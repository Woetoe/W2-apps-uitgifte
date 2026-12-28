/* W2 Apps — Huisscherm (W2 TV): klok, weer, wat eten we, boodschappen, aftellen, klusjes en je eigen foto's. Leest alleen wat de onderdelen bewaren.
   Alles schuift elke minuut een klein stukje op en is 's nachts donker, zodat er niets in een oled-tv inbrandt.
   Op een telefoon (?mee=CODE) is dit de pagina om foto's naar de tv te sturen. */
(function () {
  'use strict';
  const TV = window.W2TV, D = window.W2D, WE = window.W2Weer, S = window.Samen, F = window.TVFoto, H = window.W2Spel, esc = H.esc, app = document.getElementById('app'), $ = id => document.getElementById(id), KEY = 'w2-tv-huis';
  const V = H.lees(KEY, { uit: [], vanzelf: true, nacht: true }), bewaar = () => H.bewaar(KEY, V), VAKKEN = { weer: ['🌦️', 'Weer'], eten: ['🍲', 'Weekmenu'], lijst: ['🛒', 'Boodschappen'], tel: ['⏳', 'Aftellen en verjaardagen'], klus: ['✅', 'Klusjes en planten'], foto: ['🖼️', "Foto's"] };
  const aan = k => !V.uit.includes(k), neem = F.doos(); let view = TV ? 'scherm' : 'tel', fotos = [], fi = 0, stand = '', G = null, mee = '';

  // ---------------------------------------------------------------- wat er te zien is
  function weer() {
    const l = WE.laatste(D); if (!l) return `<div class="vak leeg"><b>Weer</b><p>Kies op je telefoon je plaats bij Weer.</p></div>`; if (!l.w) return ''; const w = l.w, r = WE.regen(w, Date.now());
    return `<div class="vak weer"><div class="nu"><span>${WE.emoji(w.nu.code, w.nu.dag)}</span><b>${esc(WE.graden(w.nu.temp))}</b></div><p>${esc(r.kort)}</p><div class="dagen">${w.dagen.slice(1, 4).map(d => `<div><small>${esc(D.date.nice(d.d, { weekday: 'short' }))}</small><span>${WE.emoji(d.code, true)}</span><small>${esc(WE.graden(d.max))}</small></div>`).join('')}</div></div>`;
  }
  const titelVan = m => (!m ? '' : m.recept || m.opt ? m.titel : String(m.tekst || '').replace(/^\S{1,2}\s/, ''));
  function eten() {
    const dg = (D.get('weekmenu', null) || {}).dagen || {}, t = D.date.parse(D.date.today()), dag = i => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, nu = titelVan(dg[dag(0)]), straks = [1, 2, 3].map(i => [dag(i), titelVan(dg[dag(i)])]).filter(x => x[1]);
    return nu || straks.length ? `<div class="vak"><b>🍲 ${nu ? 'Vanavond' : 'Weekmenu'}</b>${nu ? `<p class="gr">${esc(nu)}</p>` : ''}${straks.slice(0, nu ? 2 : 3).map(([d, x]) => `<p><small>${esc(D.date.nice(d, { weekday: 'short' }))}</small> ${esc(x)}</p>`).join('')}</div>` : '';
  }
  function lijst() {
    const d = S && S.cfg && S.data; if (!d) return ''; const l = Object.entries(d.lijsten || {}).filter(([, x]) => x && x.soort === 'boodschappen').map(x => x[0]), o = Object.values(d.items || {}).filter(i => i && l.includes(i.lijst) && !i.ok && i.status !== 'nietnodig' && i.status !== 'potentieel');
    return o.length ? `<div class="vak"><b>🛒 Nog halen <i>${o.length}</i></b><p class="lijst">${o.slice(0, 6).map(i => esc((i.aantal ? i.aantal + ' ' : '') + i.tekst)).join('<br>')}${o.length > 6 ? `<br><small>en nog ${o.length - 6}</small>` : ''}</p></div>` : '';
  }
  function dash(welke) { return D.dash.items().filter(i => { const m = i.href.split('/')[0], klus = /^(samen|huis|planten)$/.test(m); return m !== 'weekmenu' && m !== 'recepten' && m !== 'kluis' && (welke === 'klus' ? klus : !klus); }); }
  function tel() { const l = dash('tel').slice(0, 3); return l.length ? `<div class="vak tel">${l.map(i => `<div class="rg"><span class="n" style="--c:${esc(i.c)}">${i.big}</span><p>${esc(i.title)}</p></div>`).join('')}</div>` : ''; }
  function klus() { const l = dash('klus').slice(0, 4); return l.length ? `<div class="vak"><b>✅ Vandaag te doen</b>${l.map(i => `<p>${esc(i.title)}</p>`).join('')}</div>` : ''; }
  const MAAK = { weer, eten, lijst, tel, klus };
  function scherm() {
    const nu = new Date(), u = nu.getHours(), nacht = V.nacht && (u >= 23 || u < 6), l = Object.keys(MAAK).filter(aan).map(k => { try { return MAAK[k](); } catch (e) { if (W2.stil) W2.stil(e, 'huisscherm'); return ''; } }).filter(Boolean), f = aan('foto') && !nacht && fotos.length ? fotos[fi % fotos.length] : null;
    const sm = Math.floor(Date.now() / 60000), dx = [0, 6, 12, 6, 0, -6, -12, -6][sm % 8], dy = [0, 4, 8, 12, 8, 4, 0, -4][(sm >> 1) % 8], h = `<div class="huis ${f ? 'foto' : ''} ${nacht ? 'nacht' : ''}" style="--dx:${dx}px;--dy:${dy}px">${f ? `<div class="beeld" data-f="${esc(f.id)}"></div>` : ''}<div class="vlak"><div class="tijd"><time>${nu.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</time><span>${nu.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>${nacht ? '' : `<div class="vakken n${Math.min(6, l.length)}">${l.join('') || '<div class="vak leeg"><b>Log in met je telefoon</b><p>Dan zie je hier je weer, weekmenu, boodschappen en aftellen. Ga terug en kies rechtsboven Inloggen.</p></div>'}</div>`}<button class="hulp" type="button">OK voor instellingen en foto’s</button></div></div>`;
    if (h === stand) return; const oud = app.querySelector('.beeld'); stand = h; if (f && oud && oud.dataset.f === f.id) { const nieuw = document.createElement('div'); nieuw.innerHTML = h; nieuw.querySelector('.beeld').replaceWith(oud); app.replaceChildren(...nieuw.childNodes); oud.classList.add('al'); return; }
    app.innerHTML = h; if (!f) return; const b = app.querySelector('.beeld'), im = new Image(); b.style.backgroundImage = `url(${f.url})`; im.onload = () => b.classList.toggle('staand', im.naturalHeight > im.naturalWidth); im.src = f.url;
  }
  function instel() {
    stand = ''; app.innerHTML = `<div class="instel"><section><h1>Huisscherm</h1><p>Wat wil je zien?</p><div class="seg">${Object.keys(VAKKEN).map(k => `<button data-a="vak" data-k="${k}" class="${aan(k) ? 'aan' : ''}" aria-pressed="${aan(k)}">${aan(k) ? '✓' : '＋'} ${VAKKEN[k][0]} ${VAKKEN[k][1]}</button>`).join('')}</div><div class="seg"><button data-a="wissel" data-k="vanzelf" class="${V.vanzelf ? 'aan' : ''}">${V.vanzelf ? '✓' : '＋'} Vanzelf aan na 5 minuten niets doen</button><button data-a="wissel" data-k="nacht" class="${V.nacht ? 'aan' : ''}">${V.nacht ? '✓' : '＋'} ’s Nachts alleen de klok</button></div><p class="muted">Krijg je bezoek? Zet dan uit wat ze niet hoeven te zien.</p><div class="rij"><button class="btn" data-a="klaar" data-tv-eerst>Klaar</button>${fotos.length ? `<button class="btn quiet" data-a="wis">${fotos.length} ${fotos.length === 1 ? 'foto' : "foto's"} wissen</button>` : ''}</div></section>
      <aside><b>Foto’s van je telefoon</b><div id="tvqr"></div><p>Scan met je camera en kies je foto’s.</p><div class="tvcode">${G && W2.net.code() ? W2.net.code().replace(/^(...)/, '$1 ') : '…'}</div><small>${fotos.length} van ${F.MAX} op deze tv</small></aside></div>`; if (G && W2.net.code()) TV.qr($('tvqr'), 'huisscherm', W2.net.code());
  }
  const laad = async () => { try { fotos = (await F.alle()).sort((a, b) => a.t - b.t); } catch (e) { fotos = []; } };
  async function vers() { if (!navigator.onLine) return; const p = WE.hoofd(WE.opslag(D)); try { if (p && aan('weer')) await WE.haal(D, p); if (S && S.cfg && S.peek) await S.peek(); } catch (e) { if (W2.stil) W2.stil(e, 'huisscherm'); } if (view === 'scherm') scherm(); }

  // ---------------------------------------------------------------- foto's sturen (telefoon) en ontvangen (tv)
  let rij = [], klaarN = 0, totaal = 0, fout = '', antwoord = null;
  function groep() {
    G = window.W2Groep('huisscherm', { naam: 'het Huisscherm', max: 4, onChange() { if (view === 'instel') instel(); else if (view === 'tel') telefoon(); },
      async onMsg(p, m) { if (m.t !== 'foto') return; const u = neem(p, m); if (!u) return; let ok = u !== 'fout'; if (ok) try { await F.bewaar(u); await laad(); fi = fotos.length - 1; } catch (e) { ok = false; } G.sendSeat(p, { t: 'ok', id: m.id, ok }); if (view === 'instel') instel(); },
      onClientMsg(m) { if (m.t === 'ok' && antwoord) antwoord(m); } });
  }
  async function stuurAlles() {
    fout = ''; while (rij.length) {
      const f = rij[0]; telefoon(); try {
        const id = Math.random().toString(36).slice(2, 10), l = F.knip(id, await F.klein(f)), ok = new Promise((ja, nee) => { const t = setTimeout(() => nee(new Error('tijd')), 45000); antwoord = m => { if (m.id === id) { clearTimeout(t); if (m.ok) ja(); else nee(new Error('vol')); } }; }); l.forEach(b => G.sendHost(b)); await ok; klaarN++;
      } catch (e) { fout = e.message === 'tijd' ? 'De tv antwoordt niet meer. Staat het Huisscherm nog op Instellingen?' : 'Eén foto lukte niet en is overgeslagen.'; if (e.message === 'tijd') { rij = []; break; } } rij.shift();
    } telefoon();
  }
  function telefoon() {
    const h = G.status === 'connected' ? `<div class="reus">🖼️</div><h1>Foto’s naar de tv</h1>${totaal ? `<div class="balk"><i style="width:${Math.round(100 * klaarN / totaal)}%"></i></div><p>${rij.length ? `Foto ${Math.min(totaal, klaarN + 1)} van ${totaal} wordt verstuurd…` : `${klaarN} ${klaarN === 1 ? 'foto staat' : "foto's staan"} op de tv.`}</p>` : '<p>Kies de foto’s die je op je Huisscherm wilt zien. Ze worden versleuteld verstuurd en staan daarna alleen op je tv.</p>'}${fout ? `<p class="err">${fout}</p>` : ''}<label class="btn ${rij.length ? 'uit' : ''}">${totaal ? 'Meer foto’s kiezen' : 'Foto’s kiezen'}<input type="file" id="f" accept="image/*" multiple ${rij.length ? 'disabled' : ''}></label>` : `<div class="reus">🖼️</div><h1>Foto’s naar de tv</h1>${G.joinHTML()}`;
    if (h === stand) return; const a = document.activeElement, gp = a && a.dataset && a.dataset.gpIn; stand = h; app.innerHTML = `<div class="telf">${h}</div>`; const n = gp && app.querySelector('[data-gp-in]'); if (n) { n.focus(); n.setSelectionRange(99, 99); }
  }
  const KNOP = { vak(b) { const k = b.dataset.k; V.uit = aan(k) ? V.uit.concat(k) : V.uit.filter(x => x !== k); bewaar(); instel(); }, wissel(b) { V[b.dataset.k] = !V[b.dataset.k]; bewaar(); instel(); }, async wis(b) { if (b.dataset.zeker) { await F.wis(); await laad(); instel(); } else { b.dataset.zeker = 1; b.textContent = 'Zeker weten? Dan zijn ze weg'; } }, klaar() { view = 'scherm'; if (G) { G.leave(); } scherm(); } };
  function naarInstel() { view = 'instel'; if (!G) groep(); G.openHost(null); instel(); }
  app.addEventListener('click', e => { const b = e.target.closest('[data-a],[data-gp]'); if (view === 'scherm') { naarInstel(); return; } if (!b || (G && G.handleClick(b))) return; if (KNOP[b.dataset.a]) KNOP[b.dataset.a](b); });
  app.addEventListener('input', e => { if (e.target.id === 'f') { rij = [...e.target.files].slice(0, 40); totaal = rij.length; klaarN = 0; if (rij.length) stuurAlles(); } else if (G) G.handleInput(e); });
  if (TV) {
    window.__w2back = () => { if (view === 'instel') { KNOP.klaar(); return true; } if (G) G.leave(); return false; };
    if (S && S.start && S.cfg) try { S.start(); } catch (e) { if (W2.stil) W2.stil(e, 'huisscherm'); }
    W2.awake(true); scherm(); laad().then(scherm); vers(); setInterval(vers, 15 * 60000); setInterval(() => { if (view === 'scherm') scherm(); }, 5000); setInterval(() => { fi++; }, 40000);
  } else {
    mee = (/[?&]mee=([A-HJ-NP-Z2-9]{6})(&|$)/.exec(location.search) || [])[1] || ''; if (mee) { try { localStorage.setItem('w2-lobby', JSON.stringify({ spel: 'huisscherm', rol: 'join', code: mee, multi: true, at: Date.now() })); localStorage.setItem('w2-inet-join', mee); if (!localStorage.getItem('w2-name')) localStorage.setItem('w2-name', 'Telefoon'); } catch (e) { /* zonder opslag typ je de code zelf */ } history.replaceState(null, '', location.pathname); }
    groep(); G.openJoin(); if (mee) G.search(); telefoon();
  }
  window.__huis = { V, G: () => G, fotos: () => fotos };
})();
