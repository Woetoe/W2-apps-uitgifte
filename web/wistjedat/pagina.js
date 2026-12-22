// wistjedat: het script van de pagina (stond eerder in index.html).
(function () {
'use strict';
const E = window.WJD;
const app = document.getElementById('app');
const esc = window.W2Spel.esc;
const KEY = 'wistjedat';
const S = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })() || {};
S.bewaard = S.bewaard || []; S.gelezen = S.gelezen || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { window.W2 && W2.stil && W2.stil(e, 'opslaan'); } };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* trillen kan niet op dit toestel: niet erg */ } };
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); }

const VD = E.vandaag();
let datum = VD, view = 'dag', feest = null;
const zie = d => d <= VD;

function blad(w, opts) {
  opts = opts || {};
  const bew = S.bewaard.includes(w.id);
  return `<article class="blad" style="--th:${w.thema.kleur}">
    <div class="meta"><span>${w.thema.emoji} ${esc(w.thema.naam)}</span><span>${esc(w.j)}</span></div>
    <h2>${esc(w.t)}</h2>
    <p>${esc(w.w)}</p>
    <div class="vertel"><b>Vertel het zo op een verjaardag</b><q>${esc(w.v)}</q></div>
    ${opts.geenActies ? '' : `<div class="acties"><button data-a="bewaar" data-id="${w.id}" aria-pressed="${bew}">${bew ? '★ Bewaard' : '☆ Voor het feestje'}</button><button data-a="deel" data-id="${w.id}">Delen</button></div>`}
  </article>`;
}
const IC = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  ster: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  boek: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>'
};
function vDag() {
  const w = E.weetjeVan(datum);
  S.gelezen[w.id] = 1; if (datum === VD) S.laatsteDag = VD; save();
  const dagen = E.weekDatums(datum);
  const i = dagen.indexOf(datum);
  const vorige = E.dagGetal(datum) > E.dagGetal('2026-11-30') ? E.plusDagen(datum, -1) : null;
  const volgende = E.plusDagen(datum, 1);
  return `<div class="wrap" style="--th:${w.thema.kleur}">
    <div class="top"><button class="back" data-a="exit">${IC.back} Spellen</button>
      <div style="display:flex;gap:8px"><button class="iconbtn" data-a="bewaard" aria-label="Bewaard">${IC.ster}</button><button class="iconbtn" data-a="themas" aria-label="Alle weken">${IC.boek}</button></div></div>
    <div class="head"><h1>Wist je dat?</h1><p class="note" style="margin-top:6px">${datum === VD ? 'Vandaag' : 'Op ' + E.mooi(datum, true)} · week ${w.week}: <span class="chip">${w.thema.emoji} ${esc(w.thema.naam)}</span></p></div>
    ${blad(w)}
    <div class="nav"><button class="btn quiet" data-a="naar" data-d="${vorige || ''}" ${vorige ? '' : 'disabled'}>‹ Vorige</button>
      <span class="note">${E.DAGEN[i]} ${i + 1}/7</span>
      <button class="btn quiet" data-a="naar" data-d="${volgende}" ${zie(volgende) ? '' : 'disabled'}>${zie(volgende) ? 'Volgende ›' : 'Morgen meer'}</button></div>
    <button class="btn" data-a="feest">🎉 Feestmodus: weetjes voor op een verjaardag</button>
    <div class="sec"><h3>Deze week</h3><span>Elke dag één weetje</span></div>
    <div class="week">${dagen.map((d, k) => { const x = E.weetjeVan(d); const open = zie(d); return `<button class="dag${d === datum ? ' nu' : ''}${open ? '' : ' dicht'}" ${open ? `data-a="naar" data-d="${d}"` : 'disabled'}><span class="d">${E.DAGEN[k].slice(0, 2)}</span><span class="n">${open ? esc(x.t) : '🔒 ' + (d === E.plusDagen(VD, 1) ? 'morgen' : E.DAGEN[k])}</span>${S.bewaard.includes(x.id) ? '<span class="st">★</span>' : ''}</button>`; }).join('')}</div>
  </div>`;
}
function vThemas() {
  const lijst = E.archief(VD);
  return `<div class="wrap"><div class="top"><button class="back" data-a="dagview">${IC.back} Wist je dat?</button></div><h1 style="font-size:32px">Alle weken</h1>
    <p class="note">Elke week een nieuw thema. Tik op een week om de weetjes te lezen die al voorbij zijn.</p>
    <div class="themas">${lijst.map(x => `<button class="tw" style="--th:${x.thema.kleur}" data-a="naar" data-d="${x.maandag}"><span class="e">${x.thema.emoji}</span><span class="n"><b>${esc(x.thema.naam)}</b><span>Week ${x.week} · vanaf ${E.mooi(x.maandag)}</span></span></button>`).join('')}</div>
    <p class="note">${E.alle().length} weetjes in ${new Set(E.alle().map(w => w.thema.id)).size} thema's. In de feestmodus kun je ze allemaal tegenkomen.</p></div>`;
}
function vBewaard() {
  const lijst = S.bewaard.map(E.zoek).filter(Boolean);
  return `<div class="wrap"><div class="top"><button class="back" data-a="dagview">${IC.back} Wist je dat?</button></div><h1 style="font-size:32px">Voor het feestje</h1>
    ${lijst.length ? `<p class="note">${lijst.length} bewaard. Handig om even door te lezen voor je naar een verjaardag gaat.</p>${lijst.map(w => blad(w)).join('')}` : '<p class="note">Nog niets bewaard. Tik bij een weetje op ☆ Voor het feestje.</p>'}</div>`;
}
// feestmodus: een willekeurig weetje uit alles, groot, met confetti
function nieuwFeest() {
  const alle = E.alle();
  const pool = alle.filter(w => !(feest && feest.gehad.includes(w.id)));
  const lijst = pool.length ? pool : alle;
  const w = lijst[Math.floor(Math.random() * lijst.length)];
  feest = feest || { gehad: [] };
  feest.id = w.id; feest.gehad.push(w.id);
  if (feest.gehad.length >= alle.length) feest.gehad = [w.id];
}
function vFeest() {
  const w = E.zoek(feest.id);
  return `<div class="feest" style="--th:${w.thema.kleur}"><div class="top"><button class="iconbtn" data-a="feestuit" aria-label="Sluiten">✕</button><b style="font-family:var(--f-display);font-size:20px">🎉 Feestmodus</b><span style="width:44px"></span></div>
    ${blad(w)}
    <button class="btn" data-a="nogeen" style="min-height:60px;font-size:19px">Nog eentje!</button>
    <div class="confetti" id="conf"></div></div>`;
}
function confetti() {
  const c = document.getElementById('conf'); if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const kl = ['#e8c26a', '#ff8fb1', '#7fd08e', '#5b9bff', '#c58cff', '#ff9a3c'];
  for (let i = 0; i < 26; i++) { const x = document.createElement('i'); x.style.left = Math.random() * 100 + '%'; x.style.background = kl[i % kl.length]; x.style.animationDelay = Math.random() * 0.6 + 's'; c.appendChild(x); }
}
function render() {
  let h = view === 'themas' ? vThemas() : view === 'bewaard' ? vBewaard() : vDag();
  if (feest) h += vFeest();
  app.innerHTML = h;
}
/** Per waarde van a: wat er gebeurt (was één grote switch). Geeft [waarde] terug om te stoppen, anders gaat het daarna verder. */
const KNOP = {
  exit() { location.href = '../index.html#spellen'; return []; },
  naar({ b }) { if (b.dataset.d && zie(b.dataset.d)) { datum = b.dataset.d; view = 'dag'; window.scrollTo(0, 0); } },
  dagview() { view = 'dag'; },
  themas() { view = 'themas'; window.scrollTo(0, 0); },
  bewaard() { view = 'bewaard'; window.scrollTo(0, 0); },
  bewaar({ b }) {
    const id = b.dataset.id, i = S.bewaard.indexOf(id);
    if (i >= 0) S.bewaard.splice(i, 1); else { S.bewaard.unshift(id); toast('Bewaard voor het feestje'); buzz(15); }
    save();
  },
  async deel({ b }) {
    const w = E.zoek(b.dataset.id);
    if (!w) return [];
    const t = E.deelTekst(w);
    const how = window.W2 && W2.sendText ? await W2.sendText(t) : false;
    if (how === 'klembord') toast('Gekopieerd, plak het in WhatsApp');
      else if (!how) { try { await navigator.clipboard.writeText(t); toast('Gekopieerd'); } catch (err) { toast('Delen lukte niet'); } }
    return [];
  },
  feest() { feest = null; nieuwFeest(); render(); confetti(); buzz(20); return []; },
  nogeen() { nieuwFeest(); render(); confetti(); buzz(15); return []; },
  feestuit() { feest = null; }
};

app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  const knop = typeof a === 'string' && Object.prototype.hasOwnProperty.call(KNOP, a) ? KNOP[a] : null;
  if (knop) {
    let r = knop({ b });
    if (r instanceof Promise) r = await r;
    if (r) return r[0];
  }
  render();
});
window.__w2back = function () {
  if (feest) { feest = null; render(); return true; }
  if (view !== 'dag' || datum !== VD) { view = 'dag'; datum = VD; render(); return true; }
  return false;
};
render();
})();
