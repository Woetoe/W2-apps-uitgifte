/* W2 Apps — eigen icoontjes op het startscherm van je telefoon (december 2026).

   Elk onderdeel kan een los icoon worden met een naam en plaatje dat je zelf kiest (eigen foto of de tegel), bv.
   "Samen met Marieke", De Dagelijkse Dosis of het kasteel. Eén tik en je bent er. Het blijft één app.
   - App (native 17): Android vraagt of je het icoon wilt toevoegen (ShortcutManager).
   - Webversie / iPhone: de pagina krijgt die naam en dat plaatje; daarna Deel › Zet op beginscherm.
   Openen: ✎ Aanpassen (of een tegel lang indrukken) › 📌 op de tegel, of een Samen-lijst/-groep lang indrukken.

   W2Snel.open({ naam, pad, art (svg), emoji, kleur }) — pad = "map/index.html" (+ ?r=groep of #…). */
(function (root) {
  'use strict';
  const doc = root.document;
  const N = root.W2Native || null;
  const PAD = /^[a-z]+\/index\.html(\?r=[A-Za-z0-9_-]{1,40})?(#[A-Za-z0-9_=-]*)?$/;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const MAAT = 216;   // pixels van het icoon; de launcher knipt er een rondje of afgerond vierkant uit

  const inApp = () => !!(N && N.pinShortcut);
  const kanApp = () => { try { return inApp() && N.pinSupported(); } catch (e) { return false; } };

  const css = doc.createElement('style');
  css.textContent = `
.sn-voor{display:flex;gap:16px;align-items:center;margin:6px 0 12px}
.sn-voor canvas{width:84px;height:84px;border-radius:50%;flex:none;box-shadow:0 4px 14px rgba(0,0,0,.4);background:#2f3447}
.sn-voor small{color:#a3a6b9;font-size:13px;line-height:1.4}
.sn-blad label{display:block;font-size:13px;font-weight:800;color:#a3a6b9;margin:6px 0 4px;text-transform:uppercase;letter-spacing:.04em}
.sn-blad input[type=text]{width:100%;box-sizing:border-box;min-height:48px;border-radius:14px;border:1px solid #3a3f55;background:#242838;color:#f2efe8;font:600 17px system-ui;padding:0 14px}
.sn-knop{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.sn-knop button{flex:1;min-height:44px;border-radius:12px;border:1px solid #3a3f55;background:transparent;color:inherit;font:700 14px system-ui;cursor:pointer;padding:0 10px}
.sn-knop button.on{border-color:#4fd1a5;color:#4fd1a5}
.sn-uitleg{font-size:14px;color:#a3a6b9;line-height:1.45;margin-top:10px}
.sk-pin{display:none;position:absolute;top:6px;right:6px;z-index:3;width:34px;height:34px;border-radius:50%;border:2px solid #14161f;background:#4fd1a5;color:#0b2a20;font:800 16px/1 system-ui,sans-serif;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.45);cursor:pointer;padding:0}
.panel.sk-bewerk .sk-pin{display:flex}
`;
  doc.head.appendChild(css);

  // ---------------------------------------------------------------- het plaatje
  function canvas() { const c = doc.createElement('canvas'); c.width = c.height = MAAT; return c; }
  const laadBeeld = src => new Promise((ok, nee) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nee; i.src = src; });
  /** Tegel-tekening (svg) in het midden, op de achtergrondkleur van de tegel. */
  async function vanSvg(svg, kleur) {
    const c = canvas(), x = c.getContext('2d');
    const kopie = svg.cloneNode(true);
    kopie.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    kopie.setAttribute('width', '84'); kopie.setAttribute('height', '84');
    const r = kopie.querySelector('rect');
    x.fillStyle = (r && r.getAttribute('fill')) || kleur || '#2f3447';
    x.fillRect(0, 0, MAAT, MAAT);
    try {
      const img = await laadBeeld('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(kopie)));
      const m = MAAT * 0.16;
      x.drawImage(img, m, m, MAAT - 2 * m, MAAT - 2 * m);
    } catch (e) {}
    return c;
  }
  function vanEmoji(emoji, kleur) {
    const c = canvas(), x = c.getContext('2d');
    x.fillStyle = kleur || '#ff7eb6'; x.fillRect(0, 0, MAAT, MAAT);
    x.font = (MAAT * 0.5) + 'px system-ui, "Noto Color Emoji", sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(emoji || '⭐', MAAT / 2, MAAT / 2 + MAAT * 0.03);
    return c;
  }
  /** Eigen foto: vierkant uit het midden, het hele icoon vol. */
  async function vanFoto(bestand) {
    const url = URL.createObjectURL(bestand);
    try {
      const img = await laadBeeld(url);
      const c = canvas(), x = c.getContext('2d'), z = Math.min(img.naturalWidth, img.naturalHeight);
      x.drawImage(img, (img.naturalWidth - z) / 2, (img.naturalHeight - z) / 2, z, z, 0, 0, MAAT, MAAT);
      return c;
    } finally { URL.revokeObjectURL(url); }
  }

  // ---------------------------------------------------------------- het blad
  let sluitHuidig = null;
  async function open(o) {
    o = o || {};
    const pad = String(o.pad || '');
    if (!PAD.test(pad)) return;
    if (sluitHuidig) sluitHuidig();
    const tegel = o.art ? await vanSvg(o.art, o.kleur) : vanEmoji(o.emoji, o.kleur);
    let beeld = tegel, foto = null;
    const scrim = doc.createElement('div');
    scrim.className = 'sk-scrim';
    const app = inApp(), kan = kanApp();
    scrim.innerHTML = `<div class="sk-blad sn-blad" role="dialog" aria-label="Icoon op je startscherm"><h3>📌 Op je startscherm</h3>
      <p>Een eigen icoon dat meteen hier opent. Kies de naam en het plaatje.</p>
      <div class="sn-voor"><canvas width="${MAAT}" height="${MAAT}" aria-label="Voorbeeld van het icoon"></canvas><small>Zo ongeveer ziet hij eruit. Je telefoon maakt er zelf een rondje of afgerond vierkant van.</small></div>
      <label for="sn-naam">Naam</label><input id="sn-naam" type="text" maxlength="25" value="${esc(String(o.naam || '').slice(0, 25))}">
      <label>Plaatje</label>
      <div class="sn-knop"><button type="button" class="sn-tegel on">De tegel</button><button type="button" class="sn-foto">📷 Eigen foto…</button></div>
      <input type="file" accept="image/*" hidden>
      ${app && !kan ? '<p class="sn-uitleg">Deze telefoon laat apps geen iconen op het startscherm zetten. Het werkt wel op de meeste Android-telefoons met Android 8 of nieuwer.</p>' : ''}
      ${!app ? '<p class="sn-uitleg">Na Klaar opent het onderdeel met deze naam en dit plaatje. Kies dan in je browser <b>Deel › Zet op beginscherm</b> (iPhone) of <b>⋮ › Toevoegen aan startscherm</b> (Android).</p>' : ''}
      <div class="sk-onder"><button type="button" class="sn-nee">Annuleren</button><button type="button" class="ja sn-ja" ${app && !kan ? 'disabled' : ''}>${app ? 'Op startscherm' : 'Klaar'}</button></div></div>`;
    const $ = s => scrim.querySelector(s);
    const teken = () => { const x = $('canvas').getContext('2d'); x.clearRect(0, 0, MAAT, MAAT); x.drawImage(beeld, 0, 0); };
    teken();
    const sluit = () => { scrim.remove(); sluitHuidig = null; if (root.__w2snBlad === sluit) root.__w2snBlad = null; };
    sluitHuidig = sluit; root.__w2snBlad = sluit;
    const kies = (welke) => { $('.sn-tegel').classList.toggle('on', welke === 'tegel'); $('.sn-foto').classList.toggle('on', welke === 'foto'); };
    $('.sn-tegel').onclick = () => { beeld = tegel; kies('tegel'); teken(); };
    $('.sn-foto').onclick = () => $('input[type=file]').click();
    $('input[type=file]').onchange = async e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try { foto = await vanFoto(f); beeld = foto; kies('foto'); teken(); } catch (x) { melding('Deze foto kon niet gelezen worden.'); }
    };
    $('.sn-nee').onclick = sluit;
    scrim.addEventListener('click', e => { if (e.target === scrim) sluit(); });
    $('.sn-ja').onclick = () => {
      const naam = $('#sn-naam').value.replace(/\s+/g, ' ').trim().slice(0, 25);
      if (!naam) { $('#sn-naam').focus(); return; }
      const png = beeld.toDataURL('image/png');
      const id = (pad.split('/')[0] + '-' + Date.now().toString(36)).toLowerCase();
      if (app) {
        let r = 'error';
        try { r = N.pinShortcut(JSON.stringify({ id, naam, pad, png: png.split(',')[1] })); } catch (x) {}
        if (r === 'ok') { sluit(); melding('Android vraagt nu of je "' + naam + '" op je startscherm wilt. Tik op Toevoegen.'); }
        else if (r === 'unsupported') melding('Deze telefoon laat apps geen iconen op het startscherm zetten.');
        else melding('Dat lukte niet (' + r + '). Probeer een andere foto of naam.');
        return;
      }
      try { sessionStorage.setItem('w2-snel', JSON.stringify({ pad: pad.split(/[?#]/)[0], naam, png, op: Date.now() })); } catch (x) {}
      sluit();
      location.href = pad;
    };
    doc.body.appendChild(scrim);
  }
  function melding(t) {
    doc.querySelectorAll('.sk-toast').forEach(x => x.remove());
    const d = doc.createElement('div'); d.className = 'sk-toast'; d.textContent = t;
    doc.body.appendChild(d); setTimeout(() => d.remove(), 5000);
  }

  // ---------------------------------------------------------------- op het startscherm van de app aanhaken
  /** Gegevens voor het blad uit een tegel of kaart op het startscherm. */
  function uitElement(el) {
    const href = (el.getAttribute && el.getAttribute('href')) || '';
    const key = el.dataset && el.dataset.keuze;
    const pad = href && !/^https?:/.test(href) ? href : key ? key + '/index.html' : '';
    const art = el.querySelector && el.querySelector(':scope > svg.art, :scope > svg');
    const b = el.querySelector && el.querySelector('b');
    const naam = (el.dataset && el.dataset.naam) || (b ? b.textContent : el.textContent || '').trim().replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s*\d+\s*nieuw$/, '');
    const em = el.querySelector && el.querySelector('.big.em');
    const kleur = (el.style && el.style.getPropertyValue('--c')) || '';
    const EMOJI = { vandaag: '☀️', kasteel: '🏰' }, KLEUR = { vandaag: '#ffa23d', kasteel: '#3a2466' };
    const k = pad.split('/')[0];
    return { pad, naam, art: art && !em ? art : null, emoji: em ? em.textContent.trim() : EMOJI[k] || '⭐', kleur: kleur.trim() || KLEUR[k] || '' };
  }
  /** Samen-lijsten en -groepen lang indrukken = als icoon op je startscherm. */
  function koppelSamen(host, naamVoorHoofd) {
    if (!host) return;
    let t = null, sx = 0, sy = 0, lang = false;
    host.addEventListener('pointerdown', e => {
      const el = e.target.closest('a.dcard, a.alle, a.samenhero');
      if (!el) return;
      sx = e.clientX; sy = e.clientY; lang = false;
      t = setTimeout(() => {
        lang = true;
        try { navigator.vibrate && navigator.vibrate(25); } catch (x) {}
        const o = uitElement(el);
        if (el.matches('a.alle, a.samenhero')) { o.pad = (el.getAttribute('href') || '').split('#')[0]; o.naam = naamVoorHoofd ? naamVoorHoofd(o.pad) : 'Samen'; o.emoji = o.emoji || '👥'; o.kleur = o.kleur || '#ff7eb6'; }
        if (/^samen\/index\.html\?r=/.test(o.pad) && !o.emoji) o.emoji = '🍻';
        open(o);
      }, 550);
    });
    host.addEventListener('pointermove', e => { if (t && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) { clearTimeout(t); t = null; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => host.addEventListener(ev, () => { clearTimeout(t); t = null; }));
    host.addEventListener('click', e => { if (lang) { lang = false; e.preventDefault(); e.stopPropagation(); } }, true);
    host.addEventListener('contextmenu', e => { if (e.target.closest('a.dcard, a.alle, a.samenhero')) e.preventDefault(); });
  }

  root.W2Snel = { open, uitElement, koppelSamen, kan: () => !inApp() || kanApp(), PAD };
})(window);
