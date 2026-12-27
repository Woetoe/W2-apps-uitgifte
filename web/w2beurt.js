/* W2 Apps — wie is er aan de beurt? Eén balk bovenaan die in elk spel hetzelfde is, zodat je in één oogopslag ziet of
   jij moet of de ander (25 december 2026). Laden na w2.js, vóór het script van het spel.

   W2Beurt.toon(null)   → geen balk (menu, lobby, spel afgelopen)
   W2Beurt.toon({
     p,                 // nummer van wie er aan de beurt is
     ik,                // jouw nummer op deze telefoon; laat weg als jullie samen op één telefoon spelen
     naam,              // naam van wie er aan de beurt is
     cpu,               // true: de computer is aan de beurt
     mensen,            // true: er spelen andere mensen mee; dan ook een groot bericht in beeld en een rand om het scherm
     doe,               // wat je moet doen, bv. 'kies troef' (alleen als jij het bent)
     wacht,             // in plaats van "is aan de beurt", bv. 'zet de vloot nog klaar'
     stil,              // true: nu geen groot bericht (er staat al een doorgeefscherm)
     spel               // id van het potje: een nieuw potje begint opnieuw
   })
   Groen = jij, grijs met een zandloper = wachten. Samen op één telefoon heeft elke speler een eigen kleur.
   regel(o) rekent uit wat er staat (in node te testen: tests/beurt.test.js). */
(function (root) {
  'use strict';
  /** Kleur per speler als je samen op één telefoon speelt: [achtergrond, letters]. */
  const KLEUREN = [['#ffd23f', '#1d1500'], ['#4aa8ff', '#00172e'], ['#ff7a6b', '#2b0400'], ['#59d98e', '#00230f'], ['#c79bff', '#1c0538'], ['#ffa552', '#2a1200']];
  const kort = n => { const s = String(n == null ? '' : n).trim() || 'De ander'; return s.length > 18 ? s.slice(0, 17) + '…' : s; };

  /** Wat er in de balk en in het grote bericht staat: { soort: 'jij' | 'hier' | 'wacht', tekst, groot, kleur }. */
  function regel(o) {
    if (!o || o.p == null || o.p < 0) return null;
    const naam = kort(o.naam), doe = o.doe ? ': ' + o.doe : '';
    if (o.cpu) return { soort: 'wacht', em: '🤖', tekst: naam + ' is aan de beurt', groot: '' };
    if (o.ik == null) {
      return { soort: 'hier', em: '👉', tekst: o.doe ? naam + ': ' + o.doe : naam + ' is aan de beurt', groot: naam + ', jij bent!', kleur: KLEUREN[o.p % KLEUREN.length] };
    }
    if (o.p === o.ik) return { soort: 'jij', em: '👉', tekst: 'Jij bent aan de beurt' + doe, groot: 'Jij bent aan de beurt!' };
    return { soort: 'wacht', em: '⏳', tekst: o.wacht ? naam + ' ' + o.wacht : 'Wacht op ' + naam, groot: '' };
  }
  /** Groot bericht? Alleen als de beurt net naar jou (of de volgende aan deze telefoon) ging, en er mensen meespelen. */
  function grootNu(vorige, o, r) {
    if (!r || !r.groot || !o.mensen || o.stil) return false;
    return !vorige || vorige.spel !== o.spel || vorige.p !== o.p;
  }

  const CSS = `
  .w2b{position:sticky;top:0;z-index:15;display:flex;align-items:center;justify-content:center;gap:8px;flex:none;
    padding:calc(env(safe-area-inset-top,0px) + 6px) 14px 6px;min-height:calc(env(safe-area-inset-top,0px) + 40px);
    font:800 17px/1.2 "Bricolage Grotesque",system-ui,sans-serif;text-align:center;box-shadow:0 2px 10px #0005}
  .w2b[hidden]{display:none}
  .w2b span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .w2b.jij{background:#2fd26b;color:#00210d}
  .w2b.hier{background:var(--w2b-k,#ffd23f);color:var(--w2b-t,#1d1500)}
  .w2b.wacht{background:#3a3d46;color:#eceef4;font-weight:700}
  .w2b.jij i,.w2b.hier i{animation:w2b-wijs 1.1s ease-in-out infinite}
  .w2b i{font-style:normal;flex:none}
  @keyframes w2b-wijs{50%{transform:translateX(5px)}}
  body.w2b-aan>#app{margin-top:calc(-1*env(safe-area-inset-top,0px))}
  .w2b-rand{position:fixed;inset:0;z-index:14;pointer-events:none;box-shadow:inset 0 0 0 4px #2fd26b}
  .w2b-groot{position:fixed;left:50%;top:24%;z-index:40;pointer-events:none;transform:translate(-50%,-50%);width:max-content;max-width:88vw;
    padding:16px 24px;border-radius:20px;font:800 27px/1.15 "Bricolage Grotesque",system-ui,sans-serif;text-align:center;box-shadow:0 14px 44px #000b;animation:w2b-pof 1.7s ease both}
  @keyframes w2b-pof{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}20%,78%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.96)}}
  @media (prefers-reduced-motion:reduce){.w2b i{animation:none!important}.w2b-groot{animation:none}}`;

  let balk = null, rand = null, vorig = null, laatste = '';
  function maak() {
    const doc = root.document;
    const st = doc.createElement('style'); st.id = 'w2b-css'; st.textContent = CSS; doc.head.appendChild(st);
    balk = doc.createElement('div'); balk.className = 'w2b'; balk.hidden = true; balk.setAttribute('role', 'status');
    rand = doc.createElement('div'); rand.className = 'w2b-rand'; rand.hidden = true;
    doc.body.insertBefore(balk, doc.body.firstChild); doc.body.appendChild(rand);
  }
  function groot(r) {
    const doc = root.document;
    doc.querySelectorAll('.w2b-groot').forEach(x => x.remove());
    const d = doc.createElement('div'); d.className = 'w2b-groot'; d.setAttribute('aria-hidden', 'true'); d.textContent = r.groot;
    d.style.background = r.kleur ? r.kleur[0] : '#2fd26b'; d.style.color = r.kleur ? r.kleur[1] : '#00210d';
    doc.body.appendChild(d); setTimeout(() => d.remove(), 1700);
  }
  function toon(o) {
    if (!root.document || !root.document.body) return;
    const r = regel(o);
    if (!r && !balk) return;
    if (!balk) maak();
    const nu = r ? r.soort + r.em + r.tekst + (r.kleur || '') + !!o.mensen : '';
    if (nu !== laatste) {
      laatste = nu;
      balk.hidden = !r; rand.hidden = !(r && r.soort === 'jij' && o.mensen);
      root.document.body.classList.toggle('w2b-aan', !!r);
      if (r) {
        balk.className = 'w2b ' + r.soort;
        balk.style.setProperty('--w2b-k', r.kleur ? r.kleur[0] : ''); balk.style.setProperty('--w2b-t', r.kleur ? r.kleur[1] : '');
        const i = root.document.createElement('i'), s = root.document.createElement('span');
        i.textContent = r.em; s.textContent = r.tekst; balk.replaceChildren(i, s);
      }
    }
    if (!r) { vorig = null; return; }
    if (grootNu(vorig, o, r)) groot(r);
    // staat er nog een doorgeefscherm, dan komt het grote bericht pas als dat weg is
    if (!o.stil) vorig = { p: o.p, spel: o.spel };
  }

  const api = { toon, regel, grootNu, KLEUREN };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root.document) root.W2Beurt = api;
})(typeof window !== 'undefined' ? window : globalThis);
