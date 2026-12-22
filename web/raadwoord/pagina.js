// raadwoord: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.RAADW;
const app = document.getElementById('app');
const esc = window.W2Spel.esc;
const KEY = 'raadwoord';
const S = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })() || {};
S.dagen = S.dagen || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }
const toon = window.W2Spel.toon({ vol: 0.08 });
const tone = (f, d, vol, delay) => toon(f, d, 'triangle', vol, delay);
const sGoed = () => { tone(660, 0.12); tone(990, 0.25, 0.08, 0.1); };
const sFout = () => { tone(300, 0.2); tone(220, 0.3, 0.08, 0.12); };

const VD = E.vandaag();
const B = E.blad(VD);
let view = 'blad', gelegd = [], schud = false;
const rec = () => S.dagen[VD] || (S.dagen[VD] = { klaar: false, goed: false, soort: B.soort, woord: B.w.woord, pogingen: 0 });

function antwoord(a) {
  const r = rec(); if (r.klaar) return;
  const ok = E.goed(B, a);
  r.pogingen++;
  if (B.soort === 'letters' && !ok && r.pogingen < E.POGINGEN) {
    schud = true; sFout(); buzz([20, 40, 20]); toast('Nog niet goed. Nog ' + (E.POGINGEN - r.pogingen) + (E.POGINGEN - r.pogingen === 1 ? ' poging' : ' pogingen'));
    gelegd = []; save(); render(); setTimeout(() => { schud = false; }, 450); return;
  }
  r.klaar = true; r.goed = ok; r.keuze = a; r.t = Date.now();
  save();
  if (ok) { sGoed(); buzz([30, 30, 60]); } else { sFout(); buzz(60); }
  render();
}

const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  boek: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h5"/></svg>'
};
function vraagHTML() {
  const r = rec(), klaar = r.klaar;
  if (B.soort === 'betekenis') {
    return `<div class="vraag">${E.VRAAG.betekenis}</div><div class="woord">${esc(B.w.woord)}</div>
      <div class="opties">${B.opties.map((o, i) => { const c = klaar ? (o === B.w.betekenis ? ' goed' : o === r.keuze ? ' fout' : '') : ''; return `<button class="opt${c}" data-a="kies" data-i="${i}" ${klaar ? 'disabled' : ''}>${esc(o)}</button>`; }).join('')}</div>`;
  }
  if (B.soort === 'bestaat') {
    const echt = !B.toonNep;
    const c = v => klaar ? (v === echt ? ' goed' : v === r.keuze ? ' fout' : '') : '';
    return `<div class="vraag">${E.VRAAG.bestaat}</div><div class="woord">${esc(B.getoond)}</div>
      <div class="janee"><button class="opt${c(true)}" data-a="bestaat" data-v="1" ${klaar ? 'disabled' : ''}>Bestaat</button><button class="opt${c(false)}" data-a="bestaat" data-v="0" ${klaar ? 'disabled' : ''}>Verzonnen</button></div>`;
  }
  // letters
  const L = B.letters, n = L.length;
  const pog = E.POGINGEN - r.pogingen;
  return `<div class="vraag">${E.VRAAG.letters}</div><div class="def">“${esc(B.w.betekenis)}”</div>
    ${klaar ? '' : `<div class="slots${schud ? ' schud' : ''}">${Array.from({ length: n }, (_, i) => `<div class="slot${gelegd[i] != null ? ' vol' : ''}">${gelegd[i] != null ? esc(L[gelegd[i]]) : ''}</div>`).join('')}</div>
    <div class="stenen">${L.map((l, i) => `<button class="steen" data-a="steen" data-i="${i}" ${gelegd.includes(i) ? 'disabled' : ''}>${esc(l)}</button>`).join('')}</div>
    <div class="btnrow"><button class="btn quiet" data-a="terug" ${gelegd.length ? '' : 'disabled'} style="background:#efe6d4;color:var(--ink);border-color:#e2d8c4">Terug</button><button class="btn" data-a="leg" ${gelegd.length === n ? '' : 'disabled'}>Controleren</button></div>
    <p class="klein">${n} letters · nog ${pog} ${pog === 1 ? 'poging' : 'pogingen'}</p>`}`;
}
function leerHTML() {
  const r = rec(), w = B.w;
  const titel = r.goed ? ['Goed zo!', 'Knap!', 'Helemaal goed!'][B.nr % 3] : 'Helaas, fout';
  const nep = B.soort === 'bestaat' && B.toonNep ? `<div class="nep">“${esc(B.getoond)}” bestaat niet. Maar dit woord wél:</div>` : '';
  return `<div class="uitslag"><h2 class="${r.goed ? 'g' : 'f'}">${titel}</h2></div>
    <div class="leer">${nep}<div class="lw">${esc(w.woord)}</div><div class="lb">${esc(w.betekenis)}</div><div class="lz">“${esc(w.zin)}”</div></div>
    <p class="klein">Morgen een nieuw blaadje: ${E.SOORTNAAM[E.blad(E.plusDagen(VD, 1)).soort].toLowerCase()}.</p>`;
}
function vBlad() {
  const r = rec(), k = B.kalender, st = E.statistiek(S.dagen, VD);
  return `<div class="wrap">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button><button class="iconbtn" data-a="lijst" aria-label="Mijn woorden">${IC.boek}</button></div>
    <h1 style="font-size:36px">Raad het woord</h1>
    <div class="kal${r.klaar && view === 'blad' && rec().t && Date.now() - rec().t < 600 ? ' scheur' : ''}"><div class="ringen"><i></i><i></i><i></i><i></i></div>
      <div class="kop">${k.maand} ${k.jaar}</div>
      <div class="vel">
        <div class="datum"><b>${k.dag}</b><div><span>${k.weekdag}</span><small>Blaadje #${B.nr}</small></div></div>
        <div class="soort">${E.SOORTNAAM[B.soort]}</div>
        ${vraagHTML()}
        ${r.klaar ? leerHTML() : ''}
      </div></div>
    ${r.klaar ? `<button class="btn" data-a="deel">Delen (zonder het antwoord)</button>` : `<p class="muted" style="text-align:center;font-size:14px">Eén woord per dag. Goed of fout: daarna leer je het woord.</p>`}
    <div class="stats"><div><b>${st.reeks}</b><span>dagen goed op rij</span></div><div><b>${st.goed}</b><span>goed</span></div><div><b>${st.gespeeld}</b><span>woorden geleerd</span></div></div>
  </div>`;
}
function vLijst() {
  const d = Object.keys(S.dagen).filter(x => S.dagen[x].klaar).sort().reverse();
  return `<div class="wrap"><div class="top"><button class="back" data-a="blad">${IC.back} Raad het woord</button></div><h1 style="font-size:32px">Mijn woorden</h1>
    <div class="lijst">${d.length ? d.map(x => { const b = E.blad(x), r = S.dagen[x]; return `<div class="item"><b>${esc(b.w.woord)}</b><span>${r.goed ? '✅' : '❌'} ${E.kalender(x).dag} ${E.kalender(x).maand.slice(0, 3)}</span><p>${esc(b.w.betekenis)}</p></div>`; }).join('') : '<p class="muted">Nog geen woorden. Speel het blaadje van vandaag!</p>'}</div></div>`;
}
function render() { app.innerHTML = view === 'lijst' ? vLijst() : vBlad(); }
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  switch (b.dataset.a) {
    case 'exit': location.href = '../index.html#spellen'; return;
    case 'lijst': view = 'lijst'; break;
    case 'blad': view = 'blad'; break;
    case 'kies': antwoord(B.opties[+b.dataset.i]); return;
    case 'bestaat': antwoord(b.dataset.v === '1'); return;
    case 'steen': { const i = +b.dataset.i; if (!gelegd.includes(i) && gelegd.length < B.letters.length) { gelegd.push(i); tone(900, 0.03, 0.04); } break; }
    case 'terug': gelegd.pop(); break;
    case 'leg': if (gelegd.length === B.letters.length) antwoord(gelegd.map(i => B.letters[i]).join('')); return;
    case 'deel': {
      const t = E.deelTekst(B, rec());
      const how = window.W2 && W2.sendText ? await W2.sendText(t) : false;
      if (how === 'klembord') toast('Gekopieerd, plak het in WhatsApp');
      else if (!how) { try { await navigator.clipboard.writeText(t); toast('Gekopieerd'); } catch (err) { toast('Delen lukte niet'); } }
      return;
    }
  }
  render();
});
window.__w2back = function () { if (view !== 'blad') { view = 'blad'; render(); return true; } return false; };
render();
})();
