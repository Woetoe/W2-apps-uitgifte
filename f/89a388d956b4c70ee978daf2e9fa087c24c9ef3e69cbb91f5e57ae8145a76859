// gereedschap: gedeelde hulpjes van de losse hulpjes (tijd.js, tellen.js, meten.js). Elk hulpje zet zichzelf in GS.
'use strict';
/* exported GS, R, D, geluid, tril, opslag, elkeTik, foutTekst, kiesChips, plusMin, tekenKlok */
const { esc, $, $$, icon, sheet, confirm: bevestig, toast } = UI;
const D = W2D, R = window.Reken;
/** Alle hulpjes: id → { naam, groep, pad (symbool), open(host) → stop() }. */
const GS = {};
/** Onthouden per hulpje, alleen op deze telefoon. */
const opslag = (id, begin) => ({ lees: () => Object.assign({}, begin, D.get('gs-' + id, null) || {}), zet: x => D.set('gs-' + id, x) });

// ---------------------------------------------------------------- geluid: één AudioContext, gestart bij de eerste tik
const geluid = {
  ac: null,
  klaar() {
    if (!geluid.ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; geluid.ac = new A(); }
    if (geluid.ac.state === 'suspended') geluid.ac.resume().catch(() => {});
    return geluid.ac;
  },
  /** Een piep op tijdstip t van de AudioContext (weg = nu). */
  piep(hz, duur, t, hard) {
    const ac = geluid.klaar(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), s = t || ac.currentTime;
    o.type = 'square'; o.frequency.value = hz; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(hard || .2, s + .004); g.gain.setValueAtTime(hard || .2, s + duur * .7); g.gain.linearRampToValueAtTime(0, s + duur);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + duur + .02);
  },
  alarm() { const ac = geluid.klaar(); if (ac) for (let i = 0; i < 4; i++) geluid.piep(i % 2 ? 1100 : 880, .16, ac.currentTime + i * .2, .3); }
};
document.addEventListener('pointerdown', () => geluid.klaar(), { capture: true });
const tril = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan hier niet: niet erg */ } };

/** Teken elk beeld opnieuw tot stop() (de browser slaat dit zelf over als de pagina niet te zien is). */
function elkeTik(f) {
  let id = 0, aan = true;
  const lus = () => { if (!aan) return; f(Date.now()); id = requestAnimationFrame(lus); };
  lus();
  return () => { aan = false; cancelAnimationFrame(id); };
}
/** Waarom kon de camera, microfoon of locatie niet? In gewone taal. */
const foutTekst = (e, wat) => {
  const n = e && e.name;
  if (n === 'NotAllowedError' || (e && e.code === 1)) return `Je telefoon geeft geen toestemming voor de ${wat}. Zet die aan bij de instellingen van de app en probeer het opnieuw.`;
  if (n === 'NotFoundError') return `Geen ${wat} gevonden op dit apparaat.`;
  if (n === 'NotReadableError') return `De ${wat} is bezet. Sluit andere apps die hem gebruiken.`;
  return `De ${wat} doet het hier niet. In de app heb je de nieuwste versie nodig (Instellingen › Updates).`;
};
const kiesChips = (naam, l, nu) => `<div class="chips">${l.map(([v, t]) => `<button type="button" data-${naam}="${esc(v)}" class="${String(v) === String(nu) ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`;
const plusMin = (id, tekst, sub) => `<div class="pm"><button type="button" data-min="${id}" aria-label="Minder">−</button><b>${esc(tekst)}<small>${esc(sub)}</small></b><button type="button" data-plus="${id}" aria-label="Meer">+</button></div>`;
