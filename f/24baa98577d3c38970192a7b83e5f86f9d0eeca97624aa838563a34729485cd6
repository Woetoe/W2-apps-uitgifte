/* W2 Apps — startscherm aanpassen (december 2026).
   Iedereen kiest zelf wat er op zijn tabbladen staat: spellen, tools, ook het kasteel en De Dagelijkse Dosis.
   - ✎ Aanpassen (of een tegel lang ingedrukt houden): elke tegel krijgt linksboven een ×. Tik erop en hij is weg.
   - + Toevoegen: een lijst met alles van dat tabblad om aan of uit te vinken.
   De keuze staat alleen op dit apparaat (W2D 'start-verborgen': wat je weghaalde). Persoonlijk werkt met
   de bestaande keuze van W2Persoonlijk (persoonlijk.js), zodat wie daar al koos niets kwijtraakt.
   Werkt in de app (index.html) en in de webversie (tools/web/index.html). In node te testen (tests/startkeuze.test.js). */
(function (root) {
  'use strict';
  /** Fout die de gebruiker niet hoeft te zien, wel in het foutenlogboek. */
  const stil = (e, waar) => { if (globalThis.W2 && W2.stil) W2.stil(e, waar); };
  const SLEUTEL = 'start-verborgen';

  /** Wat je ziet: alles behalve wat je weghaalde (in de volgorde van alle). */
  const zichtbaar = (alle, verborgen) => alle.filter(k => !(verborgen || []).includes(k));
  /** Eén ding weghalen of terugzetten; geeft de nieuwe lijst met verborgen dingen. Onbekende sleutels blijven bewaard
      (een tegel van een ander tabblad, of van een versie die er nu niet is). */
  function zet(verborgen, key, tonen) {
    const v = (verborgen || []).filter(k => k !== key);
    if (!tonen) v.push(key);
    return v;
  }
  const api = { SLEUTEL, zichtbaar, zet };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }

  // ================================================================ in de pagina
  const doc = root.document;
  const D = root.W2D;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const get = (k, d) => { try { return D ? D.get(k, d) : JSON.parse(localStorage.getItem('w2d-' + k) || 'null') ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { if (D) D.set(k, v); else localStorage.setItem('w2d-' + k, JSON.stringify(v)); } catch (e) { stil(e, 'gegevens'); } };

  const css = doc.createElement('style');
  css.textContent = `
.sk-uit{display:none!important}
.panel.sk-bewerk a.tile,.panel.sk-bewerk [data-keuze]{animation:sk-wiebel .32s ease-in-out infinite alternate;position:relative}
.panel.sk-bewerk a.tile:nth-child(2n),.panel.sk-bewerk [data-keuze]:nth-child(2n){animation-delay:.16s}
@keyframes sk-wiebel{from{transform:rotate(-.6deg)}to{transform:rotate(.6deg)}}
@media (prefers-reduced-motion:reduce){.panel.sk-bewerk a.tile,.panel.sk-bewerk [data-keuze]{animation:none}}
.sk-x{display:none;position:absolute;top:6px;left:6px;z-index:3;width:34px;height:34px;border-radius:50%;border:2px solid #14161f;background:#ff5a5f;color:#fff;font:800 20px/1 system-ui,sans-serif;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.45);cursor:pointer;padding:0}
.panel.sk-bewerk .sk-x{display:flex}
.sk-knoppen{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:16px 0 4px}
.sk-knoppen button{padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:transparent;color:inherit;font:700 15px/1 var(--f-display,system-ui);cursor:pointer}
.panel.sk-bewerk .sk-knoppen .sk-klaar{background:#4fd1a5;color:#0b2a20;border-color:#4fd1a5}
.sk-leeg{text-align:center;color:var(--muted,#a3a6b9);padding:20px 12px 4px;font-size:15px}.sk-leeg b{display:block;color:var(--text,#fff);font-size:18px;margin-bottom:4px}
.sk-scrim{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
.sk-blad{width:100%;max-width:560px;max-height:86vh;display:flex;flex-direction:column;background:#1b1e2a;color:#f2efe8;border-radius:24px 24px 0 0;padding:18px 16px calc(env(safe-area-inset-bottom,0px) + 16px);box-shadow:0 -8px 30px rgba(0,0,0,.4)}
.sk-blad h3{margin:0 0 4px;font:800 21px var(--f-display,system-ui)}
.sk-blad p{margin:0 0 10px;color:#a3a6b9;font-size:14px}
.sk-lijst{overflow:auto;display:flex;flex-direction:column;gap:6px;margin:0 -4px;padding:0 4px}
.sk-r{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;background:#242838;cursor:pointer;text-align:left;border:0;color:inherit;font:inherit;width:100%}
.sk-r .ic{width:42px;height:42px;flex:none;border-radius:10px;overflow:hidden;display:grid;place-items:center;font-size:24px;background:#2f3447}
.sk-r .ic svg{width:42px;height:42px;display:block}
.sk-r .t{flex:1;min-width:0}.sk-r .t b{display:block;font-size:16px}.sk-r .t span{display:block;font-size:13px;color:#a3a6b9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sk-r .vk{width:28px;height:28px;flex:none;border-radius:8px;border:2px solid #4b5068;display:grid;place-items:center;font-weight:800}
.sk-r.aan .vk{background:#4fd1a5;border-color:#4fd1a5;color:#0b2a20}
.sk-r:not(.aan){opacity:.75}
.sk-onder{display:flex;gap:10px;margin-top:12px}
.sk-onder button{flex:1;min-height:48px;border-radius:14px;border:1px solid #3a3f55;background:transparent;color:inherit;font:700 15px var(--f-display,system-ui);cursor:pointer}
.sk-onder button.ja{background:#4fd1a5;border-color:#4fd1a5;color:#0b2a20}
.sk-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:70;background:#2f3447;color:#fff;padding:10px 12px 10px 16px;border-radius:14px;display:flex;gap:12px;align-items:center;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.4);width:max-content;max-width:min(92vw,440px)}
.sk-toast button{border:0;background:none;color:#4fd1a5;font:800 14px system-ui;cursor:pointer;padding:4px}`;
  doc.head.appendChild(css);

  const sleutel = el => el.dataset.keuze || (el.getAttribute('href') || '').split('/')[0];
  const naam = el => el.dataset.naam || ((el.querySelector('b') || el).textContent || '').trim().replace(/^[^\p{L}\p{N}]+/u, '');
  const uitleg = el => { const s = el.querySelector('.tile > div > span, span span'); return s ? s.textContent.trim() : (el.dataset.uitleg || ''); };
  const items = p => Array.from(p.querySelectorAll('a.tile, [data-keuze]')).filter(el => sleutel(el));

  let panels = [], persoonlijkId = '', bewerkt = null;

  /** Wat er in dit tabblad zichtbaar is. */
  function zichtbaarIn(p) {
    const its = items(p), alle = its.map(sleutel);
    if (p.id === persoonlijkId && root.W2Persoonlijk) return W2Persoonlijk.gekozen(alle, get);
    return zichtbaar(alle, get(SLEUTEL, []));
  }
  function wissel(p, key, tonen) {
    if (p.id === persoonlijkId && root.W2Persoonlijk) {
      const alle = items(p).map(sleutel), nu = W2Persoonlijk.gekozen(alle, get);
      if (nu.includes(key) !== tonen) W2Persoonlijk.wissel(alle, get, set, key);
    } else set(SLEUTEL, zet(get(SLEUTEL, []), key, tonen));
    teken(p);
  }
  function teken(p) {
    const aan = zichtbaarIn(p);
    items(p).forEach(el => {
      el.classList.toggle('sk-uit', !aan.includes(sleutel(el)));
      if (!el.querySelector(':scope > .sk-x')) {
        const x = doc.createElement('button');
        x.type = 'button'; x.className = 'sk-x'; x.textContent = '×';
        x.setAttribute('aria-label', naam(el) + ' weghalen');
        el.appendChild(x);
      }
      // 📌 = als eigen icoon op het startscherm van je telefoon (snelkoppeling.js)
      if (root.W2Snel && root.W2Snel.kan() && !el.querySelector(':scope > .sk-pin')) {
        const pin = doc.createElement('button');
        pin.type = 'button'; pin.className = 'sk-pin'; pin.textContent = '📌';
        pin.setAttribute('aria-label', naam(el) + ' als icoon op je startscherm');
        el.appendChild(pin);
      }
    });
    // Lege rij tegels: een melding in plaats van niets
    p.querySelectorAll('.tiles').forEach(t => {
      const leeg = !t.querySelector('a.tile:not(.sk-uit)');
      let m = t.nextElementSibling && t.nextElementSibling.classList.contains('sk-leeg') ? t.nextElementSibling : null;
      if (leeg && !m) { m = doc.createElement('div'); m.className = 'sk-leeg'; m.innerHTML = '<b>Niets op dit scherm</b>Tik op <b style="display:inline;font-size:inherit">+ Toevoegen</b> om te kiezen wat je hier wilt.'; t.after(m); }
      if (m) m.hidden = !leeg;
    });
    const oud = p.querySelector('#pk-leeg'); if (oud) oud.hidden = true;
    const k = p.querySelector('.sk-knoppen');
    if (k) {
      const uit = items(p).length - aan.length;
      k.querySelector('.sk-bew').textContent = p.classList.contains('sk-bewerk') ? 'Klaar' : '✎ Aanpassen';
      k.querySelector('.sk-bew').classList.toggle('sk-klaar', p.classList.contains('sk-bewerk'));
      k.querySelector('.sk-toe').textContent = '+ Toevoegen' + (uit ? ` (${uit})` : '');
    }
  }
  function bewerk(p, aan) {
    panels.forEach(q => { if (q !== p || !aan) q.classList.remove('sk-bewerk'); });
    if (aan) p.classList.add('sk-bewerk');
    bewerkt = aan ? p : null;
    panels.forEach(teken);
  }
  let toastT = null;
  function toast(tekst, terug) {
    doc.querySelectorAll('.sk-toast').forEach(t => t.remove());
    const t = doc.createElement('div');
    t.className = 'sk-toast';
    t.innerHTML = `<span>${esc(tekst)}</span>${terug ? '<button type="button">Ongedaan</button>' : ''}`;
    if (terug) t.querySelector('button').onclick = () => { t.remove(); terug(); };
    doc.body.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 4000);
  }
  /** De lijst om aan of uit te vinken. */
  function toevoegen(p) {
    doc.querySelectorAll('.sk-toast').forEach(t => t.remove());
    const its = items(p);
    const scrim = doc.createElement('div');
    scrim.className = 'sk-scrim';
    const titel = (p.getAttribute('aria-label') || 'dit tabblad');
    const rij = el => {
      const aan = zichtbaarIn(p).includes(sleutel(el));
      const art = el.querySelector('svg.art, svg');
      return `<button type="button" class="sk-r${aan ? ' aan' : ''}" data-k="${esc(sleutel(el))}">${root.W2Indeling && el.matches('a.tile') ? root.W2Indeling.icVak(el) : `<span class="ic">${art ? art.outerHTML.replace(/class="art"/, '') : '⭐'}</span>`}<span class="t"><b>${esc(naam(el))}</b><span>${esc(uitleg(el))}</span></span><span class="vk">${aan ? '✓' : ''}</span></button>`;
    };
    scrim.innerHTML = `<div class="sk-blad" role="dialog" aria-label="Kiezen wat er op ${esc(titel)} staat"><h3>Op ${esc(titel)}</h3><p>Vink aan wat je op dit scherm wilt zien. Wat uit staat, is niet weg: je zet het hier zo weer terug.</p>
      <div class="sk-lijst">${its.map(rij).join('')}</div><div class="sk-onder"><button type="button" class="sk-alles">Alles aan</button><button type="button" class="ja sk-dicht">Klaar</button></div></div>`;
    const sluit = () => { scrim.remove(); root.__w2skBlad = null; };
    root.__w2skBlad = sluit;
    scrim.addEventListener('click', e => {
      if (e.target === scrim || e.target.closest('.sk-dicht')) return sluit();
      if (e.target.closest('.sk-alles')) { its.forEach(el => wissel(p, sleutel(el), true)); scrim.querySelector('.sk-lijst').innerHTML = its.map(rij).join(''); return; }
      const r = e.target.closest('[data-k]');
      if (!r) return;
      const el = its.find(x => sleutel(x) === r.dataset.k);
      wissel(p, r.dataset.k, !r.classList.contains('aan'));
      r.outerHTML = rij(el);
    });
    doc.body.appendChild(scrim);
  }

  /** Aanzetten op de tabbladen (ids van de panelen). persoonlijk = id van het tabblad met de keuze van W2Persoonlijk. */
  function koppel(opts) {
    persoonlijkId = opts.persoonlijk || '';
    panels = (opts.panelen || []).map(id => doc.getElementById(id)).filter(Boolean);
    panels.forEach(p => {
      // Oude knop van Persoonlijk ("Onderdelen kiezen") is vervangen door deze twee.
      const oud = p.querySelector('#pk-kies'); if (oud) oud.hidden = true;
      const k = doc.createElement('div');
      k.className = 'sk-knoppen';
      k.innerHTML = '<button type="button" class="sk-bew">✎ Aanpassen</button><button type="button" class="sk-toe">+ Toevoegen</button>' + (root.W2Indeling ? '<button type="button" class="sk-sym">Symbolen</button>' : '');
      const na = p.querySelector('.diag') || null;
      if (na) p.insertBefore(k, na); else p.appendChild(k);
      k.querySelector('.sk-bew').onclick = () => { bewerk(p, !p.classList.contains('sk-bewerk')); if (!p.classList.contains('sk-bewerk')) root.scrollTo(0, 0); };
      k.querySelector('.sk-toe').onclick = () => toevoegen(p);
      const sym = k.querySelector('.sk-sym'); if (sym) sym.onclick = () => root.W2Indeling.symbolenBlad();
      // Tijdens aanpassen opent niets; het kruisje haalt weg.
      p.addEventListener('click', e => {
        if (!p.classList.contains('sk-bewerk')) return;
        const el = e.target.closest('a.tile, [data-keuze]');
        if (!el || !p.contains(el)) return;
        e.preventDefault(); e.stopPropagation();
        if (e.target.closest('.sk-pin') && root.W2Snel) { const o = root.W2Snel.uitElement(el); o.naam = naam(el); root.W2Snel.open(o); return; }
        if (!e.target.closest('.sk-x')) return;
        const key = sleutel(el), nm = naam(el);
        wissel(p, key, false);
        toast(`${nm} staat niet meer op je scherm.`, () => wissel(p, key, true));
      }, true);
      // Lang indrukken = aanpassen
      let t = null, sx = 0, sy = 0, lang = false;
      p.addEventListener('pointerdown', e => {
        const el = e.target.closest('a.tile, [data-keuze]');
        if (!el || p.classList.contains('sk-bewerk')) return;
        sx = e.clientX; sy = e.clientY; lang = false;
        t = setTimeout(() => { lang = true; bewerk(p, true); if (root.W2 && W2.vibrate) W2.vibrate(25); else if (navigator.vibrate) navigator.vibrate(25); }, 550);
      });
      p.addEventListener('pointermove', e => { if (t && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) { clearTimeout(t); t = null; } });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => p.addEventListener(ev, () => { clearTimeout(t); t = null; }));
      p.addEventListener('click', e => { if (lang) { lang = false; e.preventDefault(); e.stopPropagation(); } }, true);
      p.addEventListener('contextmenu', e => { if (e.target.closest('a.tile, [data-keuze]')) e.preventDefault(); });
      teken(p);
    });
    // Android-terugknop: eerst het blad dicht, dan uit aanpassen
    const vorige = root.__w2back;
    root.__w2back = () => {
      if (root.__w2snBlad) { root.__w2snBlad(); return true; }
      if (root.__w2skBlad) { root.__w2skBlad(); return true; }
      if (bewerkt) { bewerk(bewerkt, false); return true; }
      return vorige ? vorige() : false;
    };
  }
  /** Uit aanpassen (bv. bij een ander tabblad). */
  const stop = () => { if (bewerkt) bewerk(bewerkt, false); };
  /** Opnieuw tekenen (bv. als er tegels bij kwamen). */
  const vernieuw = () => panels.forEach(teken);

  root.W2Startkeuze = Object.assign(api, { koppel, stop, vernieuw });
})(typeof window !== 'undefined' ? window : globalThis);
