/* W2 Apps — gedeelde basis voor eenvoudige lijsten in Samen (Prikker, Uit eten, Bonnetjes).
   Alles staat plat in één kaart: { 'p:<id>': {…}, 's:<id>:<persoon>': {…} }. Zo botsen twee telefoons niet als ze tegelijk iets anders wijzigen.
   Laden na w2data.js, w2ui.js, samen/sync.js en samen/deel.js.
   W2Lijst({ kind, schoon: { voorvoegsel: fn(obj) → obj | null }, teken(), fotos: 'idb-naam' }) */
(function () {
  'use strict';
  const D = window.W2D;
  window.W2Lijst = function (o) {
    const S = window.Samen, GROEP = S && S.slot ? S.slot : '', KEY = o.kind + (GROEP ? '@' + GROEP : '');
    const schoon = m => { const uit = {}; for (const [k, v] of Object.entries(m || {})) { const f = o.schoon[k.split(':')[0]], x = f && v && typeof v === 'object' ? f(v) : null; if (x) uit[k] = x; } return uit; };
    const fotos = o.fotos ? D.idb(o.fotos) : null;
    let deel = null;
    const L = {
      GROEP, fotos, data: schoon(D.get(KEY, null)),
      /** Wie ben ik: je naam in deze Samen-groep, en anders de naam die je bij spellen gebruikt. */
      ik() { const me = S && S.cfg && S.cfg.me; if (me) return { id: me.id, naam: me.naam }; let id = D.get('lijst-ik', ''); if (!id) { id = D.uid(); D.set('lijst-ik', id); } let n = ''; try { n = localStorage.getItem('w2-name') || ''; } catch (e) { globalThis.W2 && W2.stil && W2.stil(e, 'opslag lezen'); } return { id, naam: n || 'Ik' }; },
      leden() { const l = S && S.data && S.data.leden ? Object.entries(S.data.leden).map(([id, m]) => ({ id, naam: m.naam })) : []; return l.length ? l : [L.ik()]; },
      soort: pre => Object.entries(L.data).filter(([k]) => k.startsWith(pre + ':')).map(([, v]) => v),
      zet(k, v) { const x = o.schoon[k.split(':')[0]](v); if (x) L.data[k] = x; L.bewaar(); },
      weg(...ks) { ks.forEach(k => { const x = L.data[k]; if (x && x.foto && fotos) fotos.del(x.foto).catch(() => {}); delete L.data[k]; }); L.bewaar(); },
      bewaar() { D.set(KEY, L.data); if (deel) deel.push(); o.teken(); },
      /** Plaatjes met data-ph vullen uit de opslag. */
      async plaatjes() { if (fotos) for (const i of document.querySelectorAll('img[data-ph]')) { const v = await fotos.get(i.dataset.ph).catch(() => null); if (v) i.src = v; } },
      start() {
        const terug = document.getElementById('back'); terug.innerHTML = window.UI.icon('back');
        if (GROEP) terug.href = '../samen/index.html?r=' + encodeURIComponent(GROEP);
        D.recent(o.kind); o.teken();
        if (!window.W2Deel) return;
        try {
          deel = window.W2Deel.koppel({
            kind: o.kind, lees: async () => L.data,
            schrijf: async m => {
              const oud = L.data; L.data = schoon(JSON.parse(JSON.stringify(m)));
              if (fotos) { const nodig = new Set(Object.values(L.data).map(x => x.foto)); Object.values(oud).forEach(x => { if (x.foto && !nodig.has(x.foto)) fotos.del(x.foto).catch(() => {}); }); }
              D.set(KEY, L.data); o.teken();
            },
            bestanden: x => (fotos && x && x.foto ? [{ id: o.kind + '-' + x.foto, naam: x.naam || '', mime: 'image/jpeg', get: async () => (await fotos.get(x.foto)) || '', put: v => fotos.put(x.foto, v) }] : []),
            bestandBinnen: () => L.plaatjes()
          });
          window.W2Deel.badge();
        } catch (e) { deel = null; if (window.W2.stil) window.W2.stil(e, o.kind + ' delen'); }
      }
    };
    return L;
  };
  /** Foto maken of kiezen en verkleinen; geeft een plaatje (data-URL) of '' als het niet lukt. */
  window.W2Lijst.kiesFoto = max => new Promise(ok => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = () => {
      const f = i.files[0]; if (!f) return; const url = URL.createObjectURL(f), img = new Image();
      img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82)); };
      img.onerror = () => { URL.revokeObjectURL(url); window.UI.toast('Deze foto kan niet geopend worden.'); ok(''); };
      img.src = url;
    };
    i.click();
  });
})();
