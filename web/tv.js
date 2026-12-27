/* W2 Apps op de tv. web.js zet dit bestand op elke pagina die vanaf tv.html geopend is (sessionStorage w2-tv).
   - bediening met de pijltjes, OK en Terug van een afstandsbediening: er is altijd precies één knop gekozen;
   - spellen tekenen hun scherm steeds opnieuw: daarna wordt dezelfde knop weer gekozen (of de hoofdknop);
   - W2TV.terug() wordt door de tv-app (tv/) aangeroepen bij de knop Terug. false = de app mag dicht. */
(function () {
  'use strict';
  const HIER = document.currentScript && document.currentScript.src, START = /\/tv\.html$/.test(location.pathname);
  const WEB = 'https://woetoe.github.io/W2-apps-uitgifte/web/';
  const KIES = 'button,a[href],input,select,textarea,[role=button],[tabindex="0"]';
  // Van boven naar beneden: ligt er een blad open, dan kies je alleen daarin.
  const LAGEN = ['.w2n-back', '.scrim', '.blad', '#laag'];
  // vanzelf: de knop is niet door de kijker gekozen; komt er een hoofdknop bij ("Beginnen"), dan springt de keuze daarheen
  let vorige = null, plan = 0, vanzelf = false;

  document.documentElement.classList.add('tv');
  const st = document.createElement('style');
  st.textContent = `
    html.tv{scrollbar-width:none}html.tv ::-webkit-scrollbar{display:none}html.tv *{cursor:none}
    html.tv :focus{outline:4px solid #fff!important;outline-offset:3px}
    html.tv #boot .sla{visibility:hidden}
    html.tv .wrap{max-width:860px!important}
    html.tv .carts{grid-template-columns:repeat(4,1fr)}
    html.tv #pad{display:none!important}`;
  document.head.appendChild(st);

  const zichtbaar = el => { const r = el.getBoundingClientRect(); return !el.disabled && r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[inert]'); };
  function laag() {
    for (const s of LAGEN) for (const el of [...document.querySelectorAll(s)].reverse()) if ([...el.querySelectorAll(KIES)].some(zichtbaar)) return el;
    return document.body;
  }
  const knoppen = () => [...laag().querySelectorAll(KIES)].filter(zichtbaar);
  /** Waaraan een knop te herkennen is nadat het scherm opnieuw getekend is. */
  const merk = el => el.id || JSON.stringify([el.tagName, el.dataset, el.dataset && Object.keys(el.dataset).length ? '' : el.textContent]);
  /** Speelt er een spel zonder open blad, dan zijn de pijltjes van het spel. */
  const spelBezig = () => !!document.querySelector('#spel #cv') && laag() === document.body;

  function kies(el) {
    if (!el) return;
    vorige = merk(el);
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
  /** Is er niets (zichtbaars) gekozen: dezelfde knop als net, anders de hoofdknop. */
  function herstel() {
    plan = 0;
    if (spelBezig()) { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); return; }
    const l = knoppen(), nu = document.activeElement;
    const hoofd = l.find(el => el.matches('[data-tv-eerst]')) || l.find(el => el.matches('.btn:not(.quiet)'));
    if (!l.length || (l.includes(nu) && !(vanzelf && hoofd))) return;
    const zelfde = vanzelf ? null : l.find(el => merk(el) === vorige);
    if (!zelfde) vanzelf = true;
    const doel = zelfde || hoofd || l.find(el => !el.matches('.back')) || l[0];
    if (doel !== nu) kies(doel);
  }
  const straks = () => { if (!plan) plan = requestAnimationFrame(herstel); };

  /** De dichtstbijzijnde knop in een richting; recht vooruit telt zwaarder dan schuin. */
  function buur(van, dx, dy) {
    const a = van.getBoundingClientRect(); let beste = null, score = Infinity;
    for (const el of knoppen()) {
      if (el === van) continue;
      const b = el.getBoundingClientRect();
      const voor = dx ? dx * ((b.left + b.right) - (a.left + a.right)) / 2 : dy * ((b.top + b.bottom) - (a.top + a.bottom)) / 2;
      const gat = dx > 0 ? b.left - a.right : dx < 0 ? a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom;
      if (voor <= 1 || gat < -8) continue;
      const opzij = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
      const midden = dx ? Math.abs((b.top + b.bottom) - (a.top + a.bottom)) / 2 : Math.abs((b.left + b.right) - (a.left + a.right)) / 2;
      const s = Math.max(0, gat) + opzij * 4 + midden * 0.3;
      if (s < score) { score = s; beste = el; }
    }
    return beste;
  }

  function terug() {
    if (typeof window.__w2back === 'function' && window.__w2back()) { straks(); return true; }
    if (START || !HIER) return false;
    location.replace(new URL('tv.html', HIER).href);
    return true;
  }

  const RICHTING = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) terug(); return; }
    if (spelBezig()) return;
    const nu = document.activeElement, tekst = nu && /^(INPUT|TEXTAREA)$/.test(nu.tagName), r = RICHTING[e.key];
    if (r) {
      if (tekst && r[0]) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!knoppen().includes(nu)) herstel(); else { vanzelf = false; kies(buur(nu, r[0], r[1])); }
    } else if (e.key === 'Enter' && !tekst) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!knoppen().includes(nu)) herstel(); else if (!e.repeat) { vanzelf = false; vorige = merk(nu); nu.click(); }
    }
  }, true);

  document.addEventListener('focusin', e => { if (e.target !== document.body) vorige = merk(e.target); });
  const begin = () => { new MutationObserver(straks).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'disabled'] }); straks(); };
  if (document.body) begin(); else document.addEventListener('DOMContentLoaded', begin);
  window.addEventListener('pageshow', straks);

  /** Tekent de QR-code waarmee een telefoon meteen in de goede wachtkamer komt. */
  function qr(el, spel, code) {
    const zet = () => {
      try { el.innerHTML = window.BWIP.qrcode({ bcid: 'qrcode', text: WEB + spel + '/index.html?mee=' + code, scale: 2, backgroundcolor: 'FFFFFF', paddingwidth: 8, paddingheight: 8 }, window.BWIP.drawingSVG()); } catch (e) { el.remove(); }
    };
    if (window.BWIP) { zet(); return; }
    const s = document.createElement('script');
    s.src = new URL('reizen/bwip.js', HIER).href; s.onload = zet; s.onerror = () => el.remove();
    document.head.appendChild(s);
  }

  window.W2TV = { terug, qr, webadres: 'woetoe.github.io/W2-apps-uitgifte/web' };
})();
