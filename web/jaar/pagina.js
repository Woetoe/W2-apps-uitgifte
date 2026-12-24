// jaar: de terugblik als verhaal. Tik rechts voor verder, links voor terug. Het rekenwerk staat in jaar.js.
'use strict';
const { esc, $, toast } = UI, D = W2D, J = window.W2Jaar, app = $('#app'), nu = D.date.today(), jaar = J.welkJaar(nu);
D.recent('jaar');
const lees = (k => D.get(k, null)); lees.los = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const K = J.kaarten(lees, jaar, { nu, namen: (window.W2Potje && W2Potje.NAMEN) || {}, fout: e => W2.stil(e, 'jaaroverzicht') });
const VERF = [['#5b2a9d', '#c9437f'], ['#0f5a4c', '#2fae7a'], ['#1b3f8f', '#3d9bff'], ['#8a2f12', '#ff9d4a'], ['#6b1230', '#e0577a'], ['#3a3a0f', '#b9a02c'], ['#10495c', '#3fb8c9'], ['#4a1f6e', '#9c6bff']];
let i = 0, uit = new Set();
const n = K.length + 2, kies = () => K.filter(k => !uit.has(k.id));
function kaart() {
  const v = VERF[i % VERF.length]; app.style.background = `radial-gradient(120% 80% at 80% 10%, ${v[1]}, transparent 60%), linear-gradient(160deg, ${v[0]}, #0d0b16)`;
  const strepen = `<div class="strepen">${Array.from({ length: n }, (_, k) => `<i class="${k <= i ? 'op' : ''}"></i>`).join('')}</div><div class="boven"><button type="button" class="ib" id="terug" data-dicht aria-label="Sluiten">✕</button></div>`;
  let h;
  if (!K.length) h = `<div class="vel"><div class="em">🌱</div><h1>${jaar} is nog leeg</h1><p>Speel een spel, zet een film op je lijst of vink een taak af. Dan staat hier straks jouw jaar.</p></div>`;
  else if (i === 0) h = `<div class="vel"><div class="em">🎆</div><h1>Jouw ${jaar}</h1><p>Wat heb je allemaal gedaan in W2 Apps? Tik om te beginnen.</p><small>Alles is uitgerekend op je eigen telefoon.</small></div>`;
  else if (i === n - 1) h = `<div class="vel eind"><h1>${jaar} in het kort</h1><div class="kort">${K.map(k => `<button type="button" data-kort="${esc(k.id)}" class="${uit.has(k.id) ? 'uit' : ''}" aria-pressed="${!uit.has(k.id)}"><span>${k.e}</span><b>${esc(k.groot)}</b><small>${esc(k.kop)}</small></button>`).join('')}</div><p class="kl">Tik weg wat je niet wilt delen.</p><div class="kn"><button type="button" data-deel>Delen als tekst</button><button type="button" data-plaat>Als plaatje bewaren</button></div></div>`;
  else { const k = K[i - 1]; h = `<div class="vel"><div class="em">${k.e}</div><h2>${esc(k.kop)}</h2><div class="groot${k.groot.length > 5 ? ' lang' : ''}">${esc(k.groot)}</div><p>${esc(k.sub)}</p>${k.lijst.length ? `<div class="ls">${k.lijst.map(x => `<div><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}</div>` : ''}</div>`; }
  app.innerHTML = K.length ? strepen + h : '<div class="boven"><button type="button" class="ib" id="terug" data-dicht aria-label="Sluiten">✕</button></div>' + h;
}
function ga(d) { const w = Math.max(0, Math.min(n - 1, i + d)); if (w !== i && K.length) { i = w; kaart(); } }
/** Het plaatje om te delen: staand, met alleen wat je hebt laten staan. */
function plaatje() {
  const l = kies(), B = 1080, rijen = Math.ceil(l.length / 2), H = 470 + rijen * 250, c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, B, H);
  g.addColorStop(0, '#5b2a9d'); g.addColorStop(.55, '#c9437f'); g.addColorStop(1, '#ff9d4a'); x.fillStyle = g; x.fillRect(0, 0, B, H); x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = '800 120px "Bricolage Grotesque", sans-serif'; x.fillText('Mijn ' + jaar, B / 2, 190); x.font = '500 42px Figtree, sans-serif'; x.globalAlpha = .85; x.fillText('in W2 Apps', B / 2, 260); x.globalAlpha = 1;
  const past = (t, f, max, maat) => { do { x.font = f.replace('#', maat); maat -= 3; } while (x.measureText(t).width > max && maat > 20); };
  l.forEach((k, q) => { const alleen = q === l.length - 1 && l.length % 2, w = alleen ? 960 : 465, px = alleen ? 60 : 60 + (q % 2) * 495, py = 330 + Math.floor(q / 2) * 250; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.roundRect(px, py, w, 220, 36); x.fill(); x.fillStyle = '#fff'; past(k.groot, '800 #px "Bricolage Grotesque", sans-serif', w - 50, 88); x.fillText(k.groot, px + w / 2, py + 115); const t = k.e + ' ' + k.kop; past(t, '600 #px Figtree, sans-serif', w - 40, 38); x.fillText(t, px + w / 2, py + 178); });
  return c.toDataURL('image/png').split(',')[1];
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) { ga(e.clientX < innerWidth * .3 ? -1 : 1); return; } const d = b.dataset;
  if ('dicht' in d) W2.terug('../index.html#persoonlijk'); else if (d.kort) { if (uit.has(d.kort)) uit.delete(d.kort); else uit.add(d.kort); kaart(); }
  else if (!kies().length) toast('Laat minstens één ding staan.');
  else if ('deel' in d) { if (await W2.sendText(J.deelTekst(kies(), jaar)) === 'klembord') toast('Gekopieerd'); }
  else if ('plaat' in d) { await Promise.all(["600 38px Figtree", "800 88px \"Bricolage Grotesque\""].map(f => document.fonts.load(f))); const s = await D.saveAs(`Mijn ${jaar} in W2.png`, 'image/png', plaatje()); if (s === 'ok') toast('Bewaard'); }
});
document.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === ' ') ga(1); else if (e.key === 'ArrowLeft') ga(-1); });
kaart();
