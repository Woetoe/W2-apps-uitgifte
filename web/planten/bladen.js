/* W2 Apps — Planten: de bladen (dialogen): herkend, plek en pot, kamer, soort zoeken, herinneringen, wat is er mis.
   window.W2PlantBlad = { herkend, zoekSoort, plek, kamer, herinnering, mis }. Elk blad geeft een Promise met de keuze of null. */
(function (root) {
  'use strict';
  const { esc, $, $$, icon, sheet, confirm: bevestig } = root.UI, P = root.Planten;
  const optie = (v, t, nu) => `<option value="${esc(v)}"${String(v) === String(nu) ? ' selected' : ''}>${esc(t)}</option>`;
  const vink = (naam, tekst, aan) => `<label class="check pick${aan ? ' on' : ''}"><input type="checkbox" name="${naam}"${aan ? ' checked' : ''} hidden><span class="box">${icon('check')}</span><span class="t">${tekst}</span></label>`;
  function vinkjes(el) {
    el.addEventListener('click', e => { const c = e.target.closest('label.check'); if (!c) return; e.preventDefault(); const i = $('input', c); i.checked = !i.checked; c.classList.toggle('on', i.checked); i.dispatchEvent(new Event('change', { bubbles: true })); });
  }
  const zekerTekst = z => z >= 0.85 ? 'Vrij zeker' : z >= 0.6 ? 'Waarschijnlijk' : 'Onzeker, vergelijk het goed';

  /** Wat Claude zag. Geeft {soort, latijn, zorg, emoji} | {andere: {naam, latijn}} | 'zoek' | null. */
  async function herkend(r, foto) {
    const s = sheet('Is dit jouw plant?', `${foto ? `<img src="${esc(foto)}" alt="" style="width:100%;max-height:230px;object-fit:cover;border-radius:14px">` : ''}
      <div><b style="font:800 22px var(--f-display)">${esc(r.soort)}</b><div class="muted"><i>${esc(r.latijn)}</i></div></div>
      <div><span class="pill ${r.zeker >= 0.6 ? 'acc' : 'warn'}">${zekerTekst(r.zeker)}</span></div>
      ${r.gezien ? `<div>${esc(r.gezien)}</div>` : ''}
      ${r.andere.length ? `<div class="muted small">Of is het deze?</div><div class="chips">${r.andere.map((a, i) => `<button class="chip" type="button" data-ander="${i}">${esc(a.naam)}</button>`).join('')}</div>` : ''}`,
    [{ label: 'Nee, zelf zoeken', value: 'zoek', kind: 'q' }, { label: 'Ja, klopt', value: 'ja' }]);
    s.el.addEventListener('click', e => { const a = e.target.closest('[data-ander]'); if (a) s.close({ andere: r.andere[+a.dataset.ander] }); });
    const { value } = await s.done;
    return value === 'ja' ? r : value;
  }

  /** Soort kiezen uit de lijst, of een andere naam. Geeft {id} (uit de lijst) | {naam} (zelf getypt) | null. */
  async function zoekSoort(begin) {
    const rij = x => `<button type="button" class="row" data-s="${esc(x.id)}"><span class="ico">${esc(x.emoji)}</span><span class="grow"><b>${esc(x.naam)}</b><span class="sub">${esc(x.latijn)}</span></span></button>`;
    const lijst = q => { const l = P.zoekSoort(q); return (q.trim().length > 2 ? `<button type="button" class="row" data-eigen="1"><span class="ico">🪴</span><span class="grow"><b>“${esc(q.trim())}” gebruiken</b><span class="sub">Staat hij er niet bij?</span></span></button>` : '') + l.map(rij).join(''); };
    const s = sheet('Welke plant is het?', `<input class="in" name="q" type="search" placeholder="Naam van de plant" autocomplete="off" value="${esc(begin || '')}"><div class="list" id="sl">${lijst(begin || '')}</div>`, [{ label: 'Annuleren', value: null, kind: 'q' }], { focus: true });
    $('[name=q]', s.el).addEventListener('input', e => { $('#sl', s.el).innerHTML = lijst(e.target.value); });
    $('#sl', s.el).addEventListener('click', e => {
      const b = e.target.closest('[data-s]');
      if (b) return s.close({ id: b.dataset.s });
      if (e.target.closest('[data-eigen]')) s.close({ naam: $('[name=q]', s.el).value.trim() });
    });
    return (await s.done).value;
  }

  // ---------------------------------------------------------------- plek en pot
  const EMOJI = [['woon', '🛋️'], ['keuken', '🍳'], ['slaap', '🛏️'], ['bad', '🛁'], ['werk', '💻'], ['kantoor', '💻'], ['hal', '🚪'], ['gang', '🚪'], ['balkon', '🌤️'], ['tuin', '🌳'], ['zolder', '🏠'], ['eet', '🍽️']];
  const kamerEmoji = naam => (EMOJI.find(([w]) => P.N(naam).includes(w)) || [0, '🏠'])[1];
  function lichtUitleg(p) {
    const n = P.lichtVan(p), o = P.lichtOordeel(p);
    if (n == null) return 'Kies hoe het raam ligt, of zelf hoeveel licht hij krijgt.';
    return `${P.LICHT[Math.round(n)]}. ` + ({ goed: 'Dat past bij deze plant.', donker: 'Dat is minder dan hij graag heeft: hij krijgt minder vaak water.', licht: 'Dat is meer dan hij graag heeft: hij krijgt vaker water.' })[o];
  }
  const potTekst = g => `Geschat uit je foto: ongeveer ${g.cm} cm${g.waaraan ? `, vergeleken met ${g.waaraan}` : ''}. ` + (g.zeker >= 0.6 ? 'Klopt het niet, pas het dan aan.' : 'Dit is een ruwe schatting. Meet hem liever even na.');
  function plekHtml(p, data, nieuw, pot) {
    const raam = p.licht ? 'zelf' : p.raam || 'zelf';
    return `<label class="f">Naam<input class="in" name="naam" maxlength="60" value="${esc(p.naam)}"></label>
      <label class="f">Kamer<select class="in" name="kamer">${data.kamers.map(k => optie(k.id, [k.emoji, k.naam].filter(Boolean).join(' '), p.kamer)).join('')}${optie('+', '+ Nieuwe kamer', data.kamers.length ? p.kamer : '+')}</select></label>
      <label class="f" id="nk">Naam van de kamer<input class="in" name="nieuwekamer" maxlength="40" placeholder="Bijvoorbeeld Woonkamer"></label>
      <label class="f">Raam waar hij licht van krijgt<select class="in" name="raam">${P.KANT.map(r => optie(r, 'Raam op het ' + P.RAMEN[r], raam)).join('')}${optie('geen', 'Geen raam in de buurt', raam)}${optie('zelf', 'Weet ik niet: ik kies zelf het licht', raam)}</select></label>
      <label class="f" id="af">Hoe ver van het raam?<select class="in" name="afstand">${Object.entries(P.AFSTAND).map(([k, t]) => optie(k, t, p.afstand || 'm1')).join('')}</select></label>
      <label class="f" id="li">Hoeveel licht krijgt hij?<select class="in" name="licht">${Object.entries(P.LICHT).map(([k, t]) => optie(k, t, p.licht || 2)).join('')}</select></label>
      <div class="notice" id="lu"></div>
      <label class="f">Doorsnee van de pot in cm (mag leeg)<input class="in" name="pot" type="number" inputmode="numeric" min="4" max="80" value="${esc(p.pot || '')}" placeholder="Meet de bovenrand"></label>
      ${pot ? `<div class="muted small">${esc(potTekst(pot))}</div>` : ''}
      <div>${vink('terra', 'Pot van terracotta (droogt sneller)', p.terra)}${vink('warm', 'Staat naast de verwarming', p.warm)}</div>
      ${nieuw ? `<label class="f">Wanneer kreeg hij voor het laatst water?<select class="in" name="laatst">${optie('?', 'Weet ik niet', '?')}${optie('0', 'Vandaag', '?')}${optie('1', 'Gisteren', '?')}${optie('3', 'Een paar dagen geleden', '?')}${optie('7', 'Ongeveer een week geleden', '?')}</select></label>` : ''}`;
  }
  const leesPlek = f => ({
    naam: f.naam.trim(), kamer: f.kamer === '+' ? '' : f.kamer, raam: f.raam === 'zelf' ? '' : f.raam, afstand: f.afstand, licht: f.raam === 'zelf' ? +f.licht : null,
    pot: f.pot ? Math.max(4, Math.min(80, Math.round(+f.pot))) : null, terra: f.terra, warm: f.warm
  });
  /** Plek, licht en pot van een plant. Geeft {velden, nieuweKamer, laatst} of null. */
  async function plek(p, data, nieuw, pot) {
    const s = sheet(nieuw ? 'Waar staat hij?' : 'Plek en pot', plekHtml(p, data, nieuw, pot), [{ label: 'Annuleren', value: null, kind: 'q' },
      { label: 'Bewaren', value: 'ok', check: f => !f.naam.trim() ? 'Geef de plant een naam.' : f.kamer === '+' && !f.nieuwekamer.trim() ? 'Hoe heet de kamer?' : '' }]);
    vinkjes(s.el);
    const f = n => $(`[name=${n}]`, s.el);
    const teken = () => {
      const zelf = f('raam').value === 'zelf';
      $('#nk', s.el).hidden = f('kamer').value !== '+';
      $('#af', s.el).hidden = zelf || f('raam').value === 'geen';
      $('#li', s.el).hidden = !zelf;
      $('#lu', s.el).textContent = lichtUitleg({ zorg: p.zorg, raam: zelf ? '' : f('raam').value, afstand: f('afstand').value, licht: zelf ? +f('licht').value : null });
    };
    s.el.addEventListener('change', teken); teken();
    const r = await s.done;
    return r.value === 'ok' ? { velden: leesPlek(r.form), nieuweKamer: r.form.kamer === '+' ? r.form.nieuwekamer.trim() : '', laatst: r.form.laatst } : null;
  }

  /** Kamer maken of aanpassen. Geeft {naam, emoji, ramen, v, buiten} | 'weg' | null. */
  async function kamer(k, nieuw) {
    const s = sheet(nieuw ? 'Nieuwe kamer' : 'Kamer', `<label class="f">Naam<input class="in" name="naam" maxlength="40" value="${esc(k.naam || '')}" placeholder="Bijvoorbeeld Woonkamer"></label>
      <div><div class="muted small" style="margin-bottom:8px">Op welke kant zitten ramen? In het zuiden schijnt rond het middaguur de zon naar binnen, in het oosten ’s ochtends, in het westen ’s avonds.</div>
      <div class="chips" id="ramen">${P.KANT.map(r => `<button type="button" class="chip${(k.ramen || []).includes(r) ? ' on' : ''}" data-r="${r}" aria-pressed="${(k.ramen || []).includes(r)}">${esc(P.RAMEN[r][0].toUpperCase() + P.RAMEN[r].slice(1))}</button>`).join('')}</div></div>
      <label class="f">Verdieping<select class="in" name="v">${[0, 1, 2, 3].map(v => optie(v, v ? v + 'e verdieping' : 'Begane grond', k.v || 0)).join('')}</select></label>
      <div>${vink('buiten', 'Buiten (balkon of tuin)', k.buiten)}</div>`,
    [{ label: 'Annuleren', value: null, kind: 'q' }].concat(nieuw ? [] : [{ label: icon('trash'), value: 'weg', kind: 'danger' }]).concat([{ label: 'Bewaren', value: 'ok', check: f => f.naam.trim() ? '' : 'Hoe heet de kamer?' }]), { focus: !!nieuw });
    vinkjes(s.el);
    $('#ramen', s.el).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) b.setAttribute('aria-pressed', b.classList.toggle('on')); });
    const r = await s.done;
    if (r.value === 'weg') return (await bevestig(`<b>${esc(k.naam)}</b> weghalen? De planten blijven bestaan, maar hebben dan geen kamer meer.`, 'Weghalen', true)) ? 'weg' : null;
    if (r.value !== 'ok') return null;
    const naam = r.form.naam.trim();
    return { naam, emoji: kamerEmoji(naam), ramen: $$('#ramen .on', s.el).map(b => b.dataset.r), v: +r.form.v, buiten: r.form.buiten };
  }

  // ---------------------------------------------------------------- herinneringen (alleen dit toestel)
  const MODI = [['dag', 'Eén melding per dag', 'Alle planten van die dag samen, alleen als er iets moet.'], ['week', 'Vaste waterdag', 'Alles op jouw vaste dag. Dorstige planten krijgen tussendoor een eigen melding.'],
    ['plant', 'Per plant', 'Elke plant een eigen melding, met een eigen tijd als je wilt.'], ['uit', 'Geen meldingen', 'Je kijkt zelf in de app.']];
  const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
  function herinnerHtml(st, planten) {
    const per = p => { const e = st.per[p.id] || {}; return `<div class="regel"><span class="grow">${esc(p.naam)}</span><input class="in" type="time" min="06:00" max="21:59" data-tijd="${esc(p.id)}" aria-label="Tijd voor ${esc(p.naam)}" value="${esc(e.tijd || st.tijd)}" style="width:120px"${e.uit ? ' disabled' : ''}><button type="button" class="sw${e.uit ? '' : ' on'}" data-aan="${esc(p.id)}" role="switch" aria-checked="${!e.uit}" aria-label="Melding voor ${esc(p.naam)}"></button></div>`; };
    return `<div class="muted small">Dit geldt alleen voor jou, op deze telefoon. Anderen kiezen hun eigen manier.</div>
      ${MODI.map(([id, t, u]) => `<button type="button" class="kies${st.modus === id ? ' on' : ''}" data-modus="${id}" aria-pressed="${st.modus === id}"><span class="grow" style="color:inherit;font-size:16px"><b>${t}</b><span>${u}</span></span></button>`).join('')}
      ${st.modus === 'week' ? `<div class="dagen">${DAGEN.map((d, i) => `<button type="button" class="chip${st.dagen.includes(i) ? ' on' : ''}" data-dag="${i}" aria-pressed="${st.dagen.includes(i)}">${d}</button>`).join('')}</div>` : ''}
      ${st.modus && st.modus !== 'uit' ? `<label class="f">Hoe laat ongeveer?<input class="in" name="tijd" type="time" min="06:00" max="21:59" value="${esc(st.tijd)}"></label><div>${vink('mest', 'Ook voeding en verpotten melden', st.mest)}</div>` : ''}
      ${st.modus === 'plant' ? `<div>${planten.map(per).join('')}</div>` : ''}`;
  }
  /** Tik in het blad verwerken; geeft true als het opnieuw getekend moet worden. */
  function herinnerKlik(e, st) {
    const m = e.target.closest('[data-modus]'), d = e.target.closest('[data-dag]'), a = e.target.closest('[data-aan]');
    if (m) st.modus = m.dataset.modus;
    if (d) { const i = +d.dataset.dag; st.dagen = st.dagen.includes(i) ? st.dagen.filter(x => x !== i) : st.dagen.concat(i).sort(); }
    if (a) { const x = st.per[a.dataset.aan] = Object.assign({}, st.per[a.dataset.aan]); x.uit = !x.uit; }
    return !!(m || d || a);
  }
  async function herinnering(nu, planten) {
    const st = JSON.parse(JSON.stringify(P.instelling(nu)));
    const s = sheet('Hoe wil je herinnerd worden?', herinnerHtml(st, planten), [{ label: 'Later', value: null, kind: 'q' }, { label: 'Bewaren', value: 'ok', check: () => !st.modus ? 'Kies eerst een manier.' : st.modus === 'week' && !st.dagen.length ? 'Kies minstens één waterdag.' : '' }], { focus: false });
    const body = $('.body', s.el);
    vinkjes(s.el);
    body.addEventListener('change', e => {
      if (e.target.name === 'tijd') st.tijd = e.target.value;
      if (e.target.name === 'mest') st.mest = e.target.checked;
      if (e.target.dataset.tijd) st.per[e.target.dataset.tijd] = Object.assign({}, st.per[e.target.dataset.tijd], { tijd: e.target.value });
    });
    body.addEventListener('click', e => { if (herinnerKlik(e, st)) body.innerHTML = herinnerHtml(st, planten); });
    return (await s.done).value === 'ok' ? P.instelling(st) : null;
  }

  /** Voor "Wat is er mis?": wat valt op, en camera of galerij. Geeft {klacht, camera} of null. */
  async function mis(p) {
    const r = await sheet('Wat is er mis?', `<div>Maak een foto van het deel dat er niet goed uitziet, liefst met daglicht en een stukje gezond blad erbij.</div>
      <label class="f">Wat valt je op? (mag leeg)<textarea class="in" name="klacht" placeholder="Bijvoorbeeld: gele bladeren onderaan bij ${esc(p.naam)}"></textarea></label>`,
    [{ label: icon('image') + 'Galerij', value: 'gal', kind: 'q' }, { label: icon('camera') + 'Camera', value: 'cam' }], { focus: false }).done;
    return r.value ? { klacht: r.form.klacht.trim(), camera: r.value === 'cam' } : null;
  }
  /** Potmaat uit een nieuwe foto: overnemen? */
  async function potOver(g, nu) {
    return (await sheet('Grootte van de pot', `<div class="nu-groot" style="color:inherit">± ${esc(g.cm)} cm</div><div>${esc(potTekst(g))}</div>${nu ? `<div class="muted">Nu ingevuld: ${esc(nu)} cm.</div>` : ''}`, [{ label: 'Niet overnemen', value: null, kind: 'q' }, { label: 'Overnemen', value: 'ok' }]).done).value === 'ok';
  }
  /** Welke agenda? lijst = [{id, naam, account}]. Geeft {id, naam} of null, 'uit' om te ontkoppelen. */
  async function agenda(lijst, nu) {
    const s = sheet('In welke agenda?', `<div class="muted small">Per dag komt er één afspraak met alle planten die dan water moeten, voor de komende acht weken. De app werkt ze bij als je W2 Apps opent. Delen jullie een agenda? Laat dan één van jullie dit aanzetten, anders staat alles er dubbel in.</div>
      ${lijst.map((a, i) => `<button type="button" class="kies${nu && nu.id === a.id ? ' on' : ''}" data-ag="${i}"><span style="color:inherit;font-size:16px"><b>${esc(a.naam)}</b><span>${esc(a.account)}</span></span></button>`).join('')}`,
    [{ label: 'Annuleren', value: null, kind: 'q' }].concat(nu ? [{ label: 'Ontkoppelen', value: 'uit', kind: 'danger' }] : []));
    s.el.addEventListener('click', e => { const b = e.target.closest('[data-ag]'); if (b) { const a = lijst[+b.dataset.ag]; s.close({ id: a.id, naam: a.naam }); } });
    return (await s.done).value;
  }
  root.W2PlantBlad = { potOver, agenda, herkend, zoekSoort, plek, kamer, kamerEmoji, herinnering, mis };
})(window);
