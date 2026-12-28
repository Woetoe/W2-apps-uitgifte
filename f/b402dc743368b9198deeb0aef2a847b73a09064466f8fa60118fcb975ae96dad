/* W2 TV — Kijken: één scherm met je zenders, het voetbal, je kijklijst uit Filmscore en je apps.
   Zenders speelt de tv-app zelf af (W2TVApp.kijk); wedstrijden, films en series openen in de app van de aanbieder. De tv-app haalt
   ook de lijst en de logo's op, omdat een webpagina dat bij de meeste aanbieders niet mag. */
(function () {
  'use strict';
  const I = window.W2Iptv, D = window.W2D, APP = window.W2TVApp, el = document.getElementById('app'), esc = window.UI.esc, stil = e => window.W2.stil(e, 'iptv'), toast = t => window.UI.toast(t);
  const BRON = 'https://appassets.androidplatform.net/', STAP = 60, VERS = 12 * 3600000, INSTEL = 'w2-kijk';
  const lees = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const zet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { stil(e); } };
  const onthoud = (k, v) => { try { sessionStorage.setItem('w2-tv-iptv-' + k, v); } catch (e) { stil(e); } }, weetNog = k => { try { return sessionStorage.getItem('w2-tv-iptv-' + k) || ''; } catch (e) { return ''; } };
  const naarB64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const haal = url => fetch(BRON + 'iptv-bron/' + naarB64(url)), beeld = url => BRON + 'iptv-logo/' + naarB64(url);
  const klok = t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });

  let bundels = [], scherm = '', groep = '', vraag = '', toon = STAP, lijst = [], nu = -1, wacht = 0, gidsTik = 0, apps = [], voetbal = [], voetbalTik = 0;
  const link = () => lees(I.SLEUTEL, null), fav = () => lees(I.FAV, []).filter(f => f && f.id);
  const instel = () => Object.assign({ kwal: 'fhd', comps: null, via: {}, apps: null }, lees(INSTEL, {})), bewaarInstel = o => zet(INSTEL, Object.assign(instel(), o));
  const comps = () => instel().comps || ((D.get('sportlive', {}) || {}).comps || ['eng.1', 'ned.1']).filter(c => I.COMPS[c]);
  const via = c => instel().via[c] || I.COMPS[c][1];
  const mijnApps = () => { const k = instel().apps; return k ? k.map(p => apps.find(a => a.p === p)).filter(Boolean) : I.APPS.map(n => I.appVan(apps, n)).filter((a, i, l) => a && l.indexOf(a) === i); };
  /** Mijn zenders: gevonden in de lijst van nu, op jouw volgorde. */
  const mijn = () => { const m = new Map(bundels.map(b => [b.id, b])); return fav().map(f => m.get(f.id)).filter(Boolean); };
  const isMijn = b => fav().some(f => f.id === b.id);
  const wissel = b => { const l = fav(), aan = !l.some(f => f.id === b.id); zet(I.FAV, aan ? [...l, { id: b.id, n: b.n }] : l.filter(f => f.id !== b.id)); return aan; };

  // ---------------------------------------------------------------- bewaren op de tv, zodat de lijst er meteen staat
  function kast() { return new Promise((ja, nee) => { const r = indexedDB.open('w2-iptv', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }); }
  const doe = async (soort, f) => { const d = await kast(); try { return await new Promise((ja, nee) => { const r = f(d.transaction('k', soort).objectStore('k')); r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); }); } finally { d.close(); } };

  // ---------------------------------------------------------------- zenderlijst ophalen
  class Melding extends Error {}
  function fout(s) { return s === 401 || s === 403 ? 'Je aanbieder weigert de toegang (' + s + '). Klopt je link nog?' : s === 404 ? 'Op deze link staat geen zenderlijst (404).' : s === 598 ? 'De server van je aanbieder is niet te bereiken.' : 'De server van je aanbieder geeft een fout (' + s + ').'; }
  async function json(url) { const r = await haal(url); if (!r.ok) throw new Melding(fout(r.status)); try { return await r.json(); } catch (e) { return null; } }
  async function viaXtream(x) {
    let a = null; try { a = await json(I.xApi(x)); } catch (e) { if (!(e instanceof Melding)) throw e; }
    if (!a || !a.user_info) return [];
    const b = I.bezwaar(a); if (b) throw new Melding(b);
    const [g, s] = await Promise.all([json(I.xApi(x, { action: 'get_live_categories' })), json(I.xApi(x, { action: 'get_live_streams' }))]);
    return I.vanXtream(x, g, s);
  }
  async function ophalen(url, stand) {
    const x = I.xtream(url), l = x ? await viaXtream(x) : []; if (l.length) return l;
    const r = await haal(url); if (!r.ok) throw new Melding(fout(r.status));
    const lz = I.lezer(), dec = new TextDecoder(), rd = r.body.getReader(); let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; lz.voeg(dec.decode(value, { stream: true })); n += value.length; stand(Math.round(n / 1e6)); }
    const k = lz.klaar(); if (k.zenders.length) return k.zenders;
    if (/^#EXTM3U/.test(k.eerste) && !k.films) return [{ id: 'm::Zender', n: 'Zender', g: 'Overig', u: url }];   // de link is zelf één zender
    throw new Melding(k.films ? 'In deze lijst staan alleen films en series, geen zenders.' : 'Op deze link staat geen zenderlijst.');
  }
  const neem = l => { bundels = I.bundel(l, instel().kwal); };
  let ruw = [];
  async function laad(opnieuw) {
    const url = link().url; let b = null;
    try { b = await doe('readonly', s => s.get('lijst')); } catch (e) { stil(e); }
    if (b && b.url === url) { ruw = b.zenders; neem(ruw); if (!opnieuw) klaar(); if (!opnieuw && Date.now() - b.op < VERS) return; } else { bundels = []; if (!opnieuw) uitleg('<h1>Zenders ophalen…</h1><p id="stand">Een grote lijst kan een minuut duren.</p>'); }
    try {
      const l = await ophalen(url, mb => { const s = document.getElementById('stand'); if (s && mb) s.textContent = mb + ' MB binnen…'; }), eerst = !bundels.length;
      ruw = l; neem(l); try { await doe('readwrite', s => s.put({ url, op: Date.now(), zenders: l }, 'lijst')); } catch (e) { stil(e); }
      if (eerst) klaar(); else if (opnieuw) { toast('De zenderlijst is bijgewerkt'); if (scherm === 'instel') instellen(); }
    } catch (e) {
      const t = e instanceof Melding ? e.message : 'Controleer of de tv internet heeft.';
      if (bundels.length) { if (opnieuw) toast(t); return; }
      uitleg(`<h1>Je zenders ophalen lukte niet</h1><p>${esc(t)}</p><div><button class="btn" data-a="opnieuw" type="button">Opnieuw proberen</button> <button class="btn q" data-a="typen" type="button">Andere link</button> <button class="btn q" data-a="thuis" type="button">Naar Kijken</button></div>`);
    }
  }
  /** De lijst is er: de eerste keer zelf een voorstel doen, anders naar het kijkscherm (of een film uit Filmscore). */
  function klaar() { if (scherm === 'film' || scherm === 'thuis') { if (scherm === 'thuis') thuis(); return; } if (!fav().length && I.voorstel(bundels).length) kiezen(true); else thuis(); }

  // ---------------------------------------------------------------- uitleg en link
  function uitleg(h) { scherm = 'uitleg'; el.innerHTML = `<div class="uitleg">${h}</div>`; }
  function vraagLink(typen) {
    clearInterval(wacht); const a = window.W2Account.maak();
    uitleg(typen ? `<h1>Je IPTV-link</h1><p>Handig: open de Google TV-app op je telefoon. Met het toetsenbord daarin kun je de link plakken.</p><input class="in" id="link" type="url" autocomplete="off" spellcheck="false" placeholder="http://…"><div><button class="btn" data-a="bewaar" type="button">Opslaan</button></div>`
      : `<h1>Je zenders erbij</h1><ol><li>Open W2 Apps op je telefoon.</li><li>Ga naar <b>Instellingen › W2 op tv › Tv kijken</b>.</li><li>Plak je IPTV-link en tik op Opslaan.</li></ol><p>${a.cfg() ? 'De zenders verschijnen hier vanzelf.' : 'Log eerst in op deze tv, dan komt de link vanzelf hierheen.'}</p><div><button class="btn q" data-a="typen" type="button">Liever hier invullen</button></div>`);
    if (!typen && a.cfg()) wacht = setInterval(() => a.sync().then(() => { if (link()) { clearInterval(wacht); laad(); } }).catch(stil), 4000);
  }
  function bewaarLink() { const u = I.link(document.getElementById('link').value); if (!u) { toast('Dat is geen link. Hij begint met http:// of https://'); return; } zet(I.SLEUTEL, { url: u }); scherm = ''; laad(); }

  // ---------------------------------------------------------------- het kijkscherm
  const rij = (kop, h) => (h ? `<section><h2>${kop}</h2><div class="rij">${h}</div></section>` : '');
  const logo = (b, k) => (b.l && /^https?:/.test(b.l) ? `<img src="${beeld(b.l)}" loading="lazy" alt="" data-n="${esc(b.n.slice(0, k || 2))}">` : esc(b.n.slice(0, k || 2)));
  const wanneer = t => { const d = new Date(t), dg = Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); return (dg === 0 ? 'Vandaag' : dg === 1 ? 'Morgen' : d.toLocaleDateString('nl-NL', { weekday: 'long' })) + ' ' + klok(t); };
  const films = () => ((D.get('film', {}) || {}).lijst || []).filter(f => f.status === 'kijk').sort((a, b) => (b.s == null ? -1 : b.s) - (a.s == null ? -1 : a.s));
  const poster = f => (/^https:/.test(f.poster || '') ? `<img src="${esc(f.poster)}" loading="lazy" referrerpolicy="no-referrer" alt="" data-n="🎬">` : '🎬');
  const zenderTegel = b => `<button class="zt" id="z-${esc(b.id)}" data-kijk="${esc(b.id)}" type="button"><i>${logo(b, 12)}</i><b>${esc(b.n)}</b><small data-nu="${esc(b.id)}">${esc(nuOp(b))}</small></button>`;
  const duel = w => `<button class="wt" id="w-${esc(w.id)}" data-duel="${esc(w.comp)}" type="button"><span class="${w.fase === 'in' ? 'live' : ''}">${w.fase === 'in' ? '● ' + esc(w.klok) : w.fase === 'post' ? 'Afgelopen' : wanneer(w.op)}</span>${[w.t, w.u].map(x => `<b>${x.l ? `<img src="${esc(x.l)}" loading="lazy" alt="" data-n="">` : ''}<em>${esc(x.n)}</em>${w.fase === 'pre' ? '' : `<u>${esc(x.s)}</u>`}</b>`).join('')}<small>${esc(I.COMPS[w.comp][0])} · ${esc(via(w.comp))}</small></button>`;
  const appTegel = a => `<button class="at" id="a-${esc(a.p)}" data-app="${esc(a.p)}" type="button" aria-label="${esc(a.n)}"><img src="${BRON}iptv-app/${esc(a.p)}" alt="" data-n="${esc(a.n)}"></button>`;
  function thuis() {
    const zelfde = scherm === 'thuis', was = zelfde && document.activeElement ? document.activeElement.id : weetNog('plek'), y = zelfde ? el.firstElementChild.scrollTop : 0, m = mijn(), f = films();
    scherm = 'thuis';
    const zenders = m.map(zenderTegel).join('') + (link() ? `<button class="zt meer" id="z-alle" data-a="alle" type="button"><i>☰</i><b>Alle zenders</b><small>${bundels.length || ''}</small></button>` : '<button class="zt meer" id="z-link" data-a="link" type="button"><i>＋</i><b>Zenders toevoegen</b><small>met je IPTV-link</small></button>');
    el.innerHTML = `<div class="thuis"><header><h1>Kijken</h1><span class="g"></span><button class="btn q" id="b-instel" data-a="instel" type="button">Instellen</button></header>
      ${rij('Mijn zenders', zenders)}
      ${rij('Voetbal', voetbal.slice(0, 14).map(duel).join(''))}
      ${rij('Wil ik zien', f.slice(0, 25).map(x => `<button class="ft" id="f-${esc(x.id)}" data-film="${esc(x.id)}" type="button"><i>${poster(x)}${x.s == null ? '' : `<u>${x.s}</u>`}</i><b>${esc(x.titel)}</b></button>`).join('') + `<a class="ft meer" id="f-meer" href="../film/index.html"><i>${f.length ? '⭐' : '＋'}</i><b>${f.length ? 'Filmscore' : 'Kies films in Filmscore'}</b></a>`)}
      ${rij('Apps', mijnApps().map(appTegel).join(''))}</div>`;
    const doel = (was && document.getElementById(was)) || el.querySelector('.rij button'); if (doel) doel.focus({ preventScroll: zelfde }); el.firstElementChild.scrollTop = y || el.firstElementChild.scrollTop;
    if (!zelfde) { haalVoetbal(); haalNu(); }
  }
  async function haalVoetbal() {
    clearTimeout(voetbalTik); const c = comps();
    const l = await Promise.all(c.map(k => fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + k + '/scoreboard').then(r => r.json()).then(j => I.wedstrijden(k, j, Date.now())).catch(() => null)));   // één competitie die niet lukt: de rest wel tonen
    if (l.some(Boolean)) { const n = I.sorteer(l.filter(Boolean).flat()), anders = JSON.stringify(n) !== JSON.stringify(voetbal); voetbal = n; if (anders && scherm === 'thuis') thuis(); }
    if (scherm === 'thuis') voetbalTik = setTimeout(haalVoetbal, voetbal.some(w => w.fase === 'in') ? 30000 : 300000);
  }

  // ---- wat er nu op is (alleen als de aanbieder een gids meestuurt)
  const gidsen = new Map();
  const nuOp = b => { const g = gidsen.get(b.id), t = Date.now(), p = g && g.find(x => x.van <= t && x.tot > t); return p ? p.t : ''; };
  async function haalNu() {
    const x = link() && I.xtream(link().url); if (!x) return;
    for (const b of mijn().filter(z => z.v[0].x != null && !nuOp(z)).slice(0, 40)) {
      if (scherm !== 'thuis') return;
      const oud = gidsen.get(b.id); if (oud && oud.op > Date.now() - 600000) continue;
      try { const g = I.gids(await json(I.xApi(x, { action: 'get_short_epg', stream_id: b.v[0].x, limit: 4 })), Date.now()); g.op = Date.now(); gidsen.set(b.id, g); } catch (e) { stil(e); return; }
      const k = document.querySelector(`[data-nu="${CSS.escape(b.id)}"]`); if (k) k.textContent = nuOp(b);
    }
  }

  // ---------------------------------------------------------------- een film of serie uit Filmscore
  const NF = 'w2-kijk-netflix-cache';
  /** Netflix-nummer uit Wikidata (P345 = IMDb, P1874 = Netflix). Ook "geen" onthouden we een maand. */
  async function netflixNummer(id) {
    const c = lees(NF, {}); if (c[id] && c[id].op > Date.now() - 30 * 864e5) return c[id].n;
    if (!/^tt\d+$/.test(id)) return '';
    const q = `SELECT ?n WHERE { ?f wdt:P345 "${id}"; wdt:P1874 ?n } LIMIT 1`, r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q)), j = await r.json(), b = j.results.bindings[0], n = b && /^\d+$/.test(b.n.value) ? b.n.value : '';
    c[id] = { n, op: Date.now() }; zet(NF, c); return n;
  }
  function film(id) {
    const d = D.get('film', {}) || {}, l = (d.lijst || []).find(x => x.id === id), c = d.cache && d.cache[id] && d.cache[id].d, f = Object.assign({}, c, l); scherm = 'film';
    if (!f.titel) { thuis(); return; }
    const s = f.c || {}, sub = [f.jaar, c && c.duur, c && c.genre].filter(Boolean).map(esc).join(' · ');
    el.innerHTML = `<div class="filmblad"><i>${poster(f)}</i><div><h1>${esc(f.titel)}</h1><p class="sub">${sub}</p>
      <p class="cijfers">${f.s == null ? '' : `<b>${f.s}</b>`}${s.imdb != null ? `<span>IMDb ${s.imdb.toFixed(1).replace('.', ',')}</span>` : ''}${s.rt != null ? `<span>Rotten T. ${s.rt}%</span>` : ''}</p>${c && c.plot ? `<p class="plot">${esc(c.plot)}</p>` : ''}
      <div class="kn"><button class="btn" data-a="zoekfilm" data-t="${esc(f.titel)}" type="button">▶ Waar kan ik dit kijken?</button><button class="btn" id="nf" data-a="netflix" hidden type="button">▶ Open in Netflix</button>${l && l.status === 'kijk' ? `<button class="btn q" data-a="gezien" data-id="${esc(id)}" type="button">✓ Gezien</button>` : ''}<button class="btn q" data-a="thuis" type="button">Terug</button></div></div></div>`;
    el.querySelector('.btn').focus();
    if (I.appVan(apps, 'Netflix')) netflixNummer(id).then(n => { const b = document.getElementById('nf'); if (n && b && scherm === 'film') { b.dataset.n = n; b.hidden = false; b.parentElement.prepend(b); b.focus(); } }).catch(stil);
  }
  function gezien(id) { const d = D.get('film', {}), l = d.lijst.find(x => x.id === id); if (l) { l.status = 'gezien'; l.wanneer = Date.now(); D.set('film', d); toast('Bij Gezien gezet in Filmscore'); } thuis(); }

  // ---------------------------------------------------------------- mijn zenders kiezen en ordenen
  let voor = [];
  function kiezen(eerst) {
    scherm = 'kiezen'; const v = I.voorstel(bundels), m = mijn(); voor = [...m, ...v.filter(b => !m.includes(b))];
    if (eerst) { zet(I.FAV, v.map(b => ({ id: b.id, n: b.n }))); }
    el.innerHTML = `<div class="kies"><header><div><h1>${eerst ? 'Deze zenders heb ik voor je klaargezet' : 'Mijn zenders'}</h1><p>${eerst ? 'Dubbele zenders zijn samengevoegd. Druk op een zender om hem weg te halen of terug te zetten.' : 'Druk op een zender om hem aan of uit te zetten.'}</p></div><button class="btn" data-a="thuis" data-tv-eerst type="button">Klaar</button></header>
      <div class="vak">${voor.map((b, i) => `<button class="kz" data-w="${i}" aria-pressed="${isMijn(b)}" type="button"><i>${logo(b)}</i><b>${esc(b.n)}</b><u></u></button>`).join('')}</div>
      <div class="kn"><button class="btn q" data-a="alle" type="button">Meer zenders zoeken</button>${m.length > 1 ? '<button class="btn q" data-a="volgorde" type="button">Volgorde</button>' : ''}</div></div>`;
    el.querySelector('header .btn').focus();
  }
  function volgorde(focus) {
    scherm = 'volgorde'; const l = mijn();
    el.innerHTML = `<div class="kies"><header><div><h1>Volgorde</h1><p>Zet een zender hoger met ▲ of lager met ▼.</p></div><button class="btn" data-a="thuis" type="button">Klaar</button></header><div class="ord">${l.map((b, i) => `<div><span>${i + 1}</span><b>${esc(b.n)}</b><button class="btn q" id="op-${i}" data-op="${i}" type="button" aria-label="Hoger" ${i ? '' : 'disabled'}>▲</button><button class="btn q" id="neer-${i}" data-neer="${i}" type="button" aria-label="Lager" ${i < l.length - 1 ? '' : 'disabled'}>▼</button></div>`).join('')}</div></div>`;
    const b = document.getElementById(focus || 'neer-0'); if (b && !b.disabled) b.focus(); else { const x = el.querySelector('.ord button:not([disabled])'); if (x) x.focus(); }
  }
  function verplaats(i, d) { const l = mijn(), j = i + d; [l[i], l[j]] = [l[j], l[i]]; zet(I.FAV, l.map(b => ({ id: b.id, n: b.n }))); volgorde((d < 0 ? 'op-' : 'neer-') + j); }

  // ---------------------------------------------------------------- instellen
  const KWAL = { fhd: 'Full HD', hd: 'HD (rustiger voor je internet)', uhd: '4K' };
  function instellen(focus) {
    scherm = 'instel'; const s = instel(), c = comps(), gekozen = mijnApps(), knop = (id, d, t, aan) => `<button class="kn1" id="${id}" ${d} aria-pressed="${aan}" type="button">${t}</button>`;
    const kiesbaar = [...gekozen, ...apps.filter(a => !gekozen.includes(a))];
    el.innerHTML = `<div class="kies instel"><header><div><h1>Instellen</h1></div><button class="btn" data-a="thuis" type="button">Klaar</button></header>
      <h2>Zenders</h2><div class="kn">${link() ? `<button class="btn q" id="i-mijn" data-a="kiezen" type="button">Mijn zenders (${mijn().length})</button><button class="btn q" id="i-kwal" data-a="kwal" type="button">Beeld: ${KWAL[s.kwal]}</button><button class="btn q" id="i-ver" data-a="ververs" type="button">Lijst bijwerken</button>` : '<button class="btn q" data-a="link" type="button">Zenders toevoegen</button>'}</div>
      <h2>Voetbal</h2><div class="kn">${Object.entries(I.COMPS).map(([k, [n]]) => knop('c-' + k, `data-comp="${k}"`, n, c.includes(k))).join('')}</div>
      ${c.length ? `<h2>Waar kijk je het?</h2><div class="kn">${c.map(k => `<button class="btn q" id="v-${k}" data-via="${k}" type="button">${esc(I.COMPS[k][0])}: <b>${esc(via(k))}</b></button>`).join('')}</div>` : ''}
      ${apps.length ? `<h2>Apps</h2><div class="kn">${kiesbaar.map(a => knop('p-' + esc(a.p), `data-toon="${esc(a.p)}"`, esc(a.n), gekozen.includes(a))).join('')}</div>` : ''}</div>`;
    const b = document.getElementById(focus) || el.querySelector('.kn button'); if (b) b.focus();
  }
  const VIA = ['Viaplay', 'ESPN', 'Ziggo', 'Prime Video', 'NLZIET', 'HBO Max'];
  function zetComp(k) { const c = comps(); bewaarInstel({ comps: c.includes(k) ? c.filter(x => x !== k) : [...c, k] }); voetbal = voetbal.filter(w => comps().includes(w.comp)); instellen('c-' + k); }
  function zetVia(k) { bewaarInstel({ via: Object.assign({}, instel().via, { [k]: VIA[(VIA.indexOf(via(k)) + 1) % VIA.length] }) }); instellen('v-' + k); }
  function zetApp(p) { const l = mijnApps().map(a => a.p); bewaarInstel({ apps: l.includes(p) ? l.filter(x => x !== p) : [...l, p] }); instellen('p-' + p); }
  function zetKwal() { const k = Object.keys(KWAL); bewaarInstel({ kwal: k[(k.indexOf(instel().kwal) + 1) % k.length] }); neem(ruw); instellen('i-kwal'); }

  // ---------------------------------------------------------------- alle zenders
  const kiesLijst = () => (vraag ? I.zoek(bundels, vraag) : groep === '*alle' ? bundels : bundels.filter(z => z.g === groep));
  function alle() {
    const s = weetNog('groep'), g = I.groepen(bundels); scherm = 'alle'; if (!g.length) { laad(); return; }
    groep = s === '*alle' || g.some(x => x.n === s) ? s : g[0].n; vraag = '';
    el.innerHTML = `<div class="tvk"><header><h1>Alle zenders</h1><input class="in" id="zoek" placeholder="Zoek een zender" autocomplete="off" aria-label="Zoek een zender"></header>
      <nav class="kol" id="groepen">${[['*alle', 'Alles', bundels.length], ...g.map(x => [x.n, x.n, x.a])].map(([k, n, a]) => `<button class="gr" data-g="${esc(k)}" type="button"><span>${esc(n)}</span><small>${a}</small></button>`).join('')}</nav><div class="kol" id="zenders"></div></div>`;
    teken(true); const e = el.querySelector('.zr .z') || el.querySelector('.gr'); if (e) e.focus();
  }
  const regel = (z, i) => `<div class="zr"><button class="z" data-i="${i}" type="button"><i>${logo(z)}</i><span>${esc(z.n)}</span></button><button class="f" data-f="${i}" type="button" aria-label="Bij mijn zenders" aria-pressed="${isMijn(z)}">${isMijn(z) ? '★' : '☆'}</button></div>`;
  function teken(boven) {
    lijst = kiesLijst(); if (boven) toon = STAP;
    document.querySelectorAll('.gr').forEach(b => b.setAttribute('aria-pressed', String(!vraag && b.dataset.g === groep)));
    const k = document.getElementById('zenders'); k.innerHTML = lijst.slice(0, toon).map(regel).join('') || '<p class="leegte">Geen zender gevonden.</p>'; if (boven) k.scrollTop = 0;
  }
  /** Vlak voor het einde van wat er staat: de volgende zenders erbij. */
  function meer(i) { if (i < toon - 12 || toon >= lijst.length) return; const van = toon; toon += STAP; document.getElementById('zenders').insertAdjacentHTML('beforeend', lijst.slice(van, toon).map((z, j) => regel(z, van + j)).join('')); }

  // ---------------------------------------------------------------- een zender kijken
  function speel(i) {
    const b = lijst[i]; if (!b) return; const z = b.v[0];
    nu = i; APP.kijk(JSON.stringify({ url: z.u, anders: [z.u2, ...b.v.slice(1).map(x => x.u)].filter(Boolean).slice(0, 6), ua: z.ua || '', naam: b.n, groep: nuOp(b) ? 'Nu: ' + nuOp(b) : '', nr: i + 1 }));
    clearTimeout(gidsTik); const x = z.x != null && I.xtream(link().url);
    if (x) gidsTik = setTimeout(() => json(I.xApi(x, { action: 'get_short_epg', stream_id: z.x, limit: 4 })).then(a => {
      const g = I.gids(a, Date.now()); if (nu !== i || !g.length) return; g.op = Date.now(); gidsen.set(b.id, g.slice()); g.sort((p, q) => p.van - q.van);
      const bezig = g[0].van <= Date.now() ? g.shift() : null;
      APP.gids((bezig ? `Nu: ${bezig.t} (tot ${klok(bezig.tot)})` : '') + (g[0] ? `${bezig ? '\n' : ''}Straks: ${g[0].t} (${klok(g[0].van)})` : ''));
    }).catch(stil), 600);   // bij snel doorzappen niet voor elke zender de gids opvragen
  }
  /** Wordt door de tv-app aangeroepen. */
  window.W2Kijk = {
    zap(d) { if (lijst.length) speel((nu + d + lijst.length) % lijst.length); },
    dicht() {
      clearTimeout(gidsTik); const b = lijst[nu]; if (!b) return;
      if (scherm === 'thuis') { onthoud('plek', 'z-' + b.id); const k = document.getElementById('z-' + b.id); if (k) k.focus(); haalNu(); return; }
      if (nu - toon < 300) while (nu > toon - 12 && toon < lijst.length) meer(nu);
      const k = document.querySelector(`.z[data-i="${nu}"]`); if (k) { k.focus(); k.scrollIntoView({ block: 'center' }); }
    }
  };
  function openDuel(c) { const n = via(c), a = I.appVan(apps, n); if (a) { if (!APP.openApp(a.p)) toast(a.n + ' openen lukte niet'); } else if (APP.winkel(n)) toast(n + ' staat nog niet op je tv'); else toast('Zet ' + n + ' op je tv via de Play Store'); }

  // ---------------------------------------------------------------- bediening
  const ACTIES = {
    thuis, alle, link: () => vraagLink(), typen: () => vraagLink(true), bewaar: bewaarLink, opnieuw: () => { scherm = ''; laad(); }, instel: () => instellen(), kiezen: () => kiezen(), volgorde: () => volgorde(), kwal: zetKwal,
    ververs() { toast('Zenderlijst bijwerken…'); laad(true); },
    zoekfilm(b) { if (!APP.zoekTitel(b.dataset.t)) toast('Zoeken kan niet op deze tv. Open zelf de app waar je hem wilt kijken.'); },
    netflix(b) { if (!APP.netflix(b.dataset.n)) toast('Netflix openen lukte niet'); }, gezien(b) { gezien(b.dataset.id); }
  };
  const VELDEN = {
    kijk(v) { lijst = mijn(); speel(lijst.findIndex(b => b.id === v)); }, duel: openDuel, film, app(v) { if (!APP.openApp(v)) toast('Openen lukte niet'); }, i: v => speel(+v), op: v => verplaats(+v, -1), neer: v => verplaats(+v, 1), comp: zetComp, via: zetVia, toon: zetApp,
    f(v, b) { const aan = wissel(lijst[+v]); b.setAttribute('aria-pressed', String(aan)); b.textContent = aan ? '★' : '☆'; toast(aan ? 'Bij mijn zenders gezet' : 'Weg bij mijn zenders'); },
    w(v, b) { b.setAttribute('aria-pressed', String(wissel(voor[+v]))); },
    g(v) { groep = v; vraag = ''; document.getElementById('zoek').value = ''; onthoud('groep', v); teken(true); }
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (scherm === 'thuis' && b.id) onthoud('plek', b.id);
    if (b.dataset.a) { ACTIES[b.dataset.a](b); return; }
    for (const k of Object.keys(VELDEN)) if (b.dataset[k] !== undefined) { VELDEN[k](b.dataset[k], b); return; }
  });
  el.addEventListener('input', e => { if (e.target.id === 'zoek') { vraag = e.target.value.trim(); teken(true); } });
  el.addEventListener('focusin', e => { const b = e.target.closest('[data-i],[data-f]'); if (b && scherm === 'alle') meer(+(b.dataset.i || b.dataset.f)); });
  el.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.replaceWith(e.target.dataset.n || ''); }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && scherm === 'thuis') { haalVoetbal(); haalNu(); } });
  window.__w2back = () => { if (scherm === 'thuis') return false; if (scherm === 'volgorde') { kiezen(); return true; } if (scherm === 'uitleg' && !link() && document.getElementById('link')) { vraagLink(); return true; } clearInterval(wacht); thuis(); return true; };

  // ---------------------------------------------------------------- begin
  if (!APP) uitleg('<h1>Kijken doe je op je tv</h1><p>Open W2 TV op je tv en kies Kijken. Je IPTV-link vul je in op je telefoon bij Instellingen › W2 op tv.</p>');
  else if (!APP.kijk || !APP.apps) uitleg('<h1>Werk W2 TV eerst bij</h1><p>Voor Kijken heb je de nieuwste W2 TV nodig. Installeer hem opnieuw met Downloader, over de oude heen. Je hoeft niets te verwijderen.</p><p><b>github.com/Woetoe/W2-apps-uitgifte/releases/latest/download/W2-TV.apk</b></p>');
  else {
    try { apps = JSON.parse(APP.apps()); } catch (e) { stil(e); }
    const f = /^#film=(tt\d+)$/.exec(location.hash); if (f) { history.replaceState(null, '', location.pathname); film(f[1]); }
    if (link()) laad(); else if (!f) thuis();
  }
})();
