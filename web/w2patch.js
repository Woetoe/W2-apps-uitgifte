/* W2 Apps — het scherm bijwerken zonder alles opnieuw op te bouwen (december 2026).

   W2Patch(el, html) zet html in el, net als el.innerHTML = html, maar laat staan wat hetzelfde is gebleven. Dan knippert er
   niets, blijft een lijst staan waar hij stond en is een tik meteen te zien, ook met honderden kaarten of vakjes op het scherm.
   Stukken die bij elkaar horen worden op volgorde vergeleken; met data-sleutel="…" herkent hij een stuk dat verschuift.
   Laden vóór het script van de pagina. Test: tests/patch.test.js (in de browsertest ook met de echte spellen). */
(function (root) {
  'use strict';
  const sleutel = n => (n.nodeType === 1 && n.getAttribute('data-sleutel')) || '';
  const zelfde = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && sleutel(a) === sleutel(b);

  function kenmerken(oud, nieuw) {
    for (const { name } of [...oud.attributes]) if (!nieuw.hasAttribute(name)) oud.removeAttribute(name);
    for (const { name, value } of [...nieuw.attributes]) if (oud.getAttribute(name) !== value) oud.setAttribute(name, value);
  }
  function knoop(oud, nieuw) {
    if (oud.nodeType !== 1) { if (oud.nodeValue !== nieuw.nodeValue) oud.nodeValue = nieuw.nodeValue; return; }
    if (oud.isEqualNode(nieuw)) return;
    kenmerken(oud, nieuw);
    kinderen(oud, nieuw);
  }
  /** De kinderen van nieuw overnemen in oud (nieuw raakt daarbij leeg). */
  function kinderen(oud, nieuw) {
    let bij = oud.firstChild;
    for (const n of [...nieuw.childNodes]) {
      let k = bij;
      const s = sleutel(n);
      if (s) { while (k && sleutel(k) !== s) k = k.nextSibling; }      // verderop? dan is wat ertussen stond weg
      if (k && zelfde(k, n)) {
        while (bij !== k) { const weg = bij; bij = bij.nextSibling; weg.remove(); }
        bij = k.nextSibling; knoop(k, n);
      } else if (bij && !sleutel(bij) && !s) { const weg = bij; bij = bij.nextSibling; weg.replaceWith(n); }
      else oud.insertBefore(n, bij);
    }
    while (bij) { const weg = bij; bij = bij.nextSibling; weg.remove(); }
  }
  root.W2Patch = function (el, html) {
    const t = root.document.createElement('template'); t.innerHTML = html;
    kinderen(el, t.content);
  };
})(window);
