// Vrije Trap: het script van de pagina (menu, spelvormen, records en knoppen). De baan en de uitslag staan in
// engine.js, het tekenen in tekenen.js, het lopende spel in spel.js en de geluidjes in geluid.js.
// Spelvormen: Eindeloos (levens, reeksen, levels), Toernooi (vijf rondes) en Training (zelf de plek kiezen).
'use strict';
const VT = window.VrijeTrap, VS = window.VrijeTrapSpel, VG = window.VrijeTrapGeluid, app = document.getElementById('app'), KEY = 'w2-vrijetrap';
const WINST = 10;   // zoveel doelpunten in Eindeloos = gewonnen potje (kasteelpunten)
const STANDAARD = { best: 0, combo: 0, goals: 0, trappen: 0, toernooien: 0, level: 0, geluid: true, tril: true, gezien: 0,
  training: { willekeurig: true, afstand: 22, hoek: 0, muur: 4, keeper: true, wind: false, hulp: true, vast: true } };
const opslag = (() => {
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return Object.assign({}, STANDAARD, o, { training: Object.assign({}, STANDAARD.training, o.training) }); }
  catch (e) { return JSON.parse(JSON.stringify(STANDAARD)); }
})();
const bewaar = () => { try { localStorage.setItem(KEY, JSON.stringify(opslag)); } catch (e) { if (window.W2 && W2.stil) W2.stil(e, 'opslaan'); } };
VG.zet(opslag.geluid, opslag.tril);
const TERUG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getal = n => Math.round(n).toLocaleString('nl-NL');
/** Het lopende potje: { modus, m (stand van de spelvorm), id, gemeld } of null in het menu. */
let potje = null;

// ---------------------------------------------------------------- menu
function menu() {
  stopPotje();
  if (window.W2 && W2.awake) W2.awake(false);
  const r = opslag;
  app.innerHTML = `<div class="wrap"><div><button class="back" data-a="exit">${TERUG} Spellen</button></div>
    <div class="held"><canvas aria-hidden="true"></canvas><div><h1>Vrije Trap</h1><p>Krul hem over de muur</p></div></div>
    <button class="modus hoofd" data-a="eindeloos"><i>⚽</i><div><b>Eindeloos</b><span>Drie levens. Elke goal op rij telt dubbel, driedubbel… en het wordt steeds moeilijker.</span></div></button>
    <button class="modus" data-a="toernooi"><i>🏆</i><div><b>Toernooi</b><span>Vijf rondes van vijf trappen. Haal genoeg goals en speel de finale.</span></div></button>
    <button class="modus" data-a="training"><i>🎯</i><div><b>Training</b><span>Kies zelf de plek, de muur en de wind. Met hulplijn.</span></div></button>
    <div class="kaart"><div class="records">
      <div><b>${getal(r.best)}</b><span>Hoogste score</span></div><div><b>${r.combo}</b><span>Langste reeks goals</span></div>
      <div><b>${getal(r.goals)}</b><span>Doelpunten${r.trappen ? ' (' + Math.round(100 * r.goals / r.trappen) + '% raak)' : ''}</span></div><div><b>${r.toernooien}</b><span>Toernooien gewonnen</span></div>
    </div></div>
    <div class="kaart"><ul class="uitleg">
      <li><i>👆</i><span>Veeg vanaf de bal naar de plek in het doel waar hij heen moet.</span></li>
      <li><i>💨</i><span>Snel vegen is een hard schot, rustig vegen een zacht boogballetje.</span></li>
      <li><i>↪️</i><span>Veeg in een boog voor effect: zo krul je hem om de muur heen.</span></li>
      <li><i>🧤</i><span>Let op de wind, de springende muur en de keeper. In de kruising is extra punten.</span></li>
    </ul></div>
    <div class="wissel"><button data-a="geluid" aria-pressed="${r.geluid}">${r.geluid ? '🔊' : '🔇'} Geluid</button><button data-a="tril" aria-pressed="${r.tril}">📳 Trillen</button></div>
    <p class="muted" style="font-size:14px;text-align:center">Haal ${WINST} goals in Eindeloos of win een toernooi: dan telt het potje als gewonnen voor je kasteelpunten.</p></div>`;
  const cv = app.querySelector('.held canvas');
  requestAnimationFrame(() => { try { window.VrijeTrapTeken.plaatje(cv, VT.nieuweTrap(20261224, 6, { afstand: 24, hoek: -12, wind: false })); } catch (e) { if (window.W2 && W2.stil) W2.stil(e, 'tekenen'); } });
}

// ---------------------------------------------------------------- spelvormen
const stippen = (n, lijst) => Array.from({ length: n }, (_, i) => `<i class="${lijst[i] == null ? '' : lijst[i] ? 'g' : 'm'}"></i>`).join('');
const MODUS = {
  eindeloos: {
    begin: () => ({ st: VT.eindeloos() }),
    level: m => m.st.level,
    stand: m => `<span><small>Levens</small>${'❤️'.repeat(Math.max(0, m.st.levens))}</span><span><small>Score</small>${getal(m.st.score)}</span><span><small>Reeks</small>${m.st.combo >= 2 ? '🔥' : ''}${m.st.combo}</span><span><small>Level</small>${m.st.level}</span>`,
    uitslag(m, sim, trap) {
      const combo = sim.uitslag === 'goal' ? m.st.combo + 1 : 0, p = VT.punten(sim, trap, combo);
      m.st = VT.naTrap(m.st, sim.uitslag, p.totaal);
      if (p.totaal) return `+${getal(p.totaal)}${p.keer > 1 ? ' (×' + p.keer + ')' : ''}`;
      return m.st.levens > 0 ? `Nog ${m.st.levens} ${m.st.levens === 1 ? 'leven' : 'levens'}` : '';
    },
    na: m => (m.st.klaar ? eindeloosKlaar(m) : false)
  },
  toernooi: {
    begin: () => ({ ronde: 0, goals: 0, gedaan: 0, lijst: [], totaal: 0 }),
    level: m => VT.TOERNOOI[m.ronde].level,
    stand: m => { const R = VT.TOERNOOI[m.ronde]; return `<span><small>${esc(R.naam)}</small>${m.goals} / ${R.nodig} goals</span><span><small>Trappen</small><span class="stippen">${stippen(R.trappen, m.lijst)}</span></span>`; },
    uitslag(m, sim) {
      const raak = sim.uitslag === 'goal';
      m.gedaan++; m.lijst.push(raak); if (raak) { m.goals++; m.totaal++; }
      const nog = VT.TOERNOOI[m.ronde].nodig - m.goals;
      return nog > 0 ? `Nog ${nog} ${nog === 1 ? 'goal' : 'goals'} nodig` : 'Door naar de volgende ronde!';
    },
    na(m) { const st = VT.rondeStand(VT.TOERNOOI[m.ronde], m.goals, m.gedaan); return st === 'bezig' ? false : toernooiRonde(m, st); },
    hint: m => { const R = VT.TOERNOOI[m.ronde]; return `${R.naam}: trap ${m.gedaan + 1} van ${R.trappen}`; }
  },
  training: {
    begin: () => ({ goals: 0, trappen: 0 }),
    level: () => 6,
    stand: m => `<span><small>Training</small>${m.goals} / ${m.trappen}</span><span><small>Raak</small>${m.trappen ? Math.round(100 * m.goals / m.trappen) : 0}%</span>`,
    uitslag(m, sim) { m.trappen++; if (sim.uitslag === 'goal') m.goals++; return ''; },
    na: () => false
  }
};

/** Kasteelpunten: het potje is klaar (W2Potje in speler/potje.js; Vrije Trap heeft geen winstreeks, wel punten). */
function meldPotje(uit, moeilijk) {
  if (!potje || potje.gemeld) return;
  potje.gemeld = true;
  if (window.W2Potje) window.W2Potje.klaar('vrijetrap', uit, { id: potje.id, moeilijk: !!moeilijk });
}
function bewaarRecords(st) {
  opslag.best = Math.max(opslag.best, st.score); opslag.combo = Math.max(opslag.combo, st.besteCombo); opslag.level = Math.max(opslag.level, st.level); bewaar();
}
function eindeloosKlaar(m) {
  const st = m.st, record = st.score > opslag.best && st.score > 0;
  bewaarRecords(st);
  meldPotje(st.goals >= WINST ? 'w' : 'v', st.goals >= 25);
  return `<h2>${st.goals >= WINST ? '🏆 Wat een avond!' : 'Einde wedstrijd'}</h2>
    <div class="punten"><div><span>Score</span><b>${getal(st.score)}</b></div><div><span>Doelpunten</span><b>${st.goals} van ${st.trappen}</b></div><div><span>Langste reeks</span><b>${st.besteCombo}</b></div><div><span>Level</span><b>${st.level}</b></div></div>
    ${record ? '<b style="color:var(--accent)">Nieuw record!</b>' : `<span class="muted">Record: ${getal(opslag.best)}</span>`}
    <button class="btn" data-a="opnieuw">Nog een keer</button><button class="btn quiet" data-a="menu">Menu</button>`;
}
function toernooiRonde(m, st) {
  const R = VT.TOERNOOI[m.ronde], laatste = m.ronde === VT.TOERNOOI.length - 1;
  const knoppen = tekst => `<button class="btn" data-a="opnieuw">${tekst}</button><button class="btn quiet" data-a="menu">Menu</button>`;
  if (st === 'uit') { meldPotje('v'); return `<h2>Uitgeschakeld</h2><p>In de ${esc(R.naam.toLowerCase())} waren ${m.goals} van de ${R.nodig} goals net niet genoeg.</p>${knoppen('Nieuw toernooi')}`; }
  if (laatste) {
    opslag.toernooien++; bewaar(); meldPotje('w', m.totaal >= 20);
    return `<h2>🏆 Toernooi gewonnen!</h2><p>Je hebt de finale gewonnen, met ${m.totaal} doelpunten in het hele toernooi.</p>${knoppen('Nog een toernooi')}`;
  }
  return `<h2>Door!</h2><p>${esc(R.naam)} gewonnen. Op naar de <b>${esc(VT.TOERNOOI[m.ronde + 1].naam.toLowerCase())}</b>: de keeper is beter en de muur hoger.</p><button class="btn" data-a="volgendeRonde">Verder</button>`;
}

// ---------------------------------------------------------------- een potje spelen
function begin(modus) {
  stopPotje();
  app.innerHTML = `<div id="spel"><div id="kop"><button data-a="pauze" aria-label="Pauze">❚❚</button><div id="stand"></div><button data-a="geluidKop" aria-label="Geluid">${opslag.geluid ? '🔊' : '🔇'}</button></div>
    <div id="veld"><canvas aria-label="Vrije trap: veeg vanaf de bal"></canvas>
      <div id="info"><div id="afstand"></div><div id="wind"></div></div>
      <div id="banner"></div><div id="hint"></div>
      ${modus === 'training' ? '<div id="training"><button data-a="plek">⚙️ Plek kiezen</button><button data-a="nieuwePlek">🎲 Andere plek</button></div>' : ''}
      <div class="blad" id="blad" hidden></div></div></div>`;
  const M = MODUS[modus];
  potje = { modus, M, m: M.begin(), id: 'v' + Date.now().toString(36), gemeld: false };
  VS.start(haken(potje));
  if (window.W2 && W2.awake) W2.awake(true);
}
/** Wat spel.js van de spelvorm wil weten (zie bovenin spel.js). */
function haken(p) {
  const M = p.M, tr = opslag.training, training = p.modus === 'training';
  return {
    level: () => M.level(p.m),
    keuze: () => (training ? { muur: tr.muur, keeper: tr.keeper, wind: tr.wind, afstand: tr.willekeurig ? null : tr.afstand, hoek: tr.willekeurig ? null : tr.hoek } : {}),
    herhaal: () => training && tr.vast,
    hulp: () => training && tr.hulp,
    stand: () => M.stand(p.m),
    uitslag(sim, trap) {
      if (!training) { opslag.trappen++; if (sim.uitslag === 'goal') opslag.goals++; bewaar(); }
      return M.uitslag(p.m, sim, trap);
    },
    na: () => M.na(p.m),
    hint: () => [M.hint ? M.hint(p.m) : '', opslag.gezien < 4 ? 'Veeg vanaf de bal naar het doel · snel = hard · in een boog = effect' : ''].filter(Boolean).join('<br>'),
    gezien: () => { opslag.gezien++; bewaar(); }
  };
}
/** Stoppen met een potje (naar het menu of opnieuw): een half Eindeloos-potje of toernooi telt ook. */
function stopPotje() {
  VS.stop();
  if (!potje || potje.gemeld) { potje = null; return; }
  const m = potje.m;
  if (potje.modus === 'eindeloos' && m.st.trappen >= 3) { bewaarRecords(m.st); meldPotje(m.st.goals >= WINST ? 'w' : 'v', m.st.goals >= 25); }
  if (potje.modus === 'toernooi' && (m.ronde > 0 || m.gedaan >= 3)) meldPotje('o');
  potje = null;
}

// ---------------------------------------------------------------- Training: plek kiezen
const rijTekst = (a, v) => (a === 'afstand' ? v + ' m' : a === 'muur' ? (+v ? v + ' man' : 'geen') : +v === 0 ? 'midden' : Math.abs(v) + '° ' + (v < 0 ? 'links' : 'rechts'));
function plekKiezen() {
  const t = opslag.training, sp = VS.staat();
  if (!sp || sp.fase !== 'mik') return;
  const rij = (naam, a, [min, max, st]) => `<label class="rij"><span>${naam}</span><input type="range" data-t="${a}" min="${min}" max="${max}" step="${st}" value="${t[a]}"><b data-w="${a}">${rijTekst(a, t[a])}</b></label>`;
  const knop = (naam, a) => `<div class="rij"><span>${naam}</span><button class="toggle" data-a="trainZet" data-k="${a}" aria-pressed="${!!t[a]}" aria-label="${naam}"></button></div>`;
  sp.pauze = true; sp.veeg = null;
  VS.blad(`<h2>Plek kiezen</h2>${knop('Willekeurige plek', 'willekeurig')}${rij('Afstand', 'afstand', [16, 35, 1])}${rij('Plek', 'hoek', [-40, 40, 2])}${rij('Muur', 'muur', [0, 6, 1])}
    ${knop('Keeper', 'keeper')}${knop('Wind', 'wind')}${knop('Hulplijn bij het vegen', 'hulp')}${knop('Zelfde trap herhalen', 'vast')}<button class="btn" data-a="trainKlaar">Klaar</button>`);
  const blad = document.getElementById('blad');
  blad.querySelectorAll('input[type=range]').forEach(i => {
    i.oninput = () => {
      const a = i.dataset.t; t[a] = +i.value; if (a !== 'muur') t.willekeurig = false;
      blad.querySelector(`[data-w="${a}"]`).textContent = rijTekst(a, t[a]);
      blad.querySelector('[data-k="willekeurig"]').setAttribute('aria-pressed', String(!!t.willekeurig));
    };
  });
}

// ---------------------------------------------------------------- knoppen
const KNOP = {
  exit() { W2.terug('../index.html#spellen'); },
  eindeloos() { begin('eindeloos'); }, toernooi() { begin('toernooi'); }, training() { begin('training'); },
  menu() { menu(); },
  opnieuw() { begin(potje ? potje.modus : 'eindeloos'); },
  pauze() { const sp = VS.staat(); if (sp) VS.pauze(!sp.pauze); },
  verderSpelen() { VS.pauze(false); },
  volgendeRonde() { const m = potje.m; m.ronde++; m.goals = 0; m.gedaan = 0; m.lijst = []; VS.blad(''); VG.fluit(); VS.nieuweTrap(false); },
  plek() { plekKiezen(); },
  nieuwePlek() { const sp = VS.staat(); if (sp && sp.fase === 'mik' && !sp.pauze) VS.nieuweTrap(false); },
  trainZet(a) { const k = a.dataset.k; opslag.training[k] = !opslag.training[k]; a.setAttribute('aria-pressed', String(opslag.training[k])); },
  trainKlaar() { bewaar(); VS.blad(''); VS.staat().pauze = false; VS.nieuweTrap(false); },
  geluid(a) { opslag.geluid = !opslag.geluid; a.setAttribute('aria-pressed', String(opslag.geluid)); a.textContent = (opslag.geluid ? '🔊' : '🔇') + ' Geluid'; VG.zet(opslag.geluid, opslag.tril); bewaar(); VG.klik(); },
  geluidKop(a) { opslag.geluid = !opslag.geluid; a.textContent = opslag.geluid ? '🔊' : '🔇'; VG.zet(opslag.geluid, opslag.tril); bewaar(); },
  tril(a) { opslag.tril = !opslag.tril; a.setAttribute('aria-pressed', String(opslag.tril)); VG.zet(opslag.geluid, opslag.tril); bewaar(); VG.tril(30); }
};
app.addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a && Object.prototype.hasOwnProperty.call(KNOP, a.dataset.a)) KNOP[a.dataset.a](a);
});
/** Android-terugknop: tijdens het spel eerst pauze, vanuit pauze of een blad naar het menu, vanuit het menu terug. */
window.__w2back = () => {
  const sp = VS.staat();
  if (!potje || !sp) return false;
  if (sp.fase === 'blad' || sp.pauze) menu(); else VS.pauze(true);
  return true;
};
window.__vrijetrap = () => { const s = VS.staat(); if (s) s.potje = potje; return s; };   // voor de browsertest
if (window.W2 && W2.draaien) W2.draaien(true);
menu();
