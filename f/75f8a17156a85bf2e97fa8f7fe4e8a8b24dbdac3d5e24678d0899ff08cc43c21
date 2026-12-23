// Tussenpagina voor Bak Yourself: haalt het recept op en gaat terug naar bak/. Deze pagina staat in recepten/
// omdat de Android-schil alleen een paar mappen een website laat lezen (PAGE_GET_PAGES); zo is er geen nieuwe APK nodig.
(async function () {
  'use strict';
  const url = decodeURIComponent(location.hash.slice(1)), host = WebRecept.host(url);
  document.getElementById('waar').textContent = host;
  const klaar = x => { W2D.set('bak-binnen', x); location.replace('../bak/index.html#binnen'); };
  if (!/^https?:\/\//i.test(url)) return klaar({ fout: 'Dit is geen link naar een website.' });
  const res = await W2.page.get(url);
  if (!res.status || res.status >= 400 || res.body == null) {
    const why = !res.status ? (res.fout || 'geen verbinding') : res.status === 403 || res.status === 429 ? 'de website laat de app niet binnen' : res.status === 404 ? 'de pagina bestaat niet' : 'fout ' + res.status;
    return klaar({ fout: host + ': ' + why + '.' });
  }
  try {
    const r = WebRecept.parse(res.body, res.url || url);
    klaar({ recept: { titel: r.titel, ingr: r.ingr, stappen: r.stappen, tips: r.tips, intro: r.intro, bron: url } });
  } catch (e) { klaar({ fout: e.message }); }
})();
