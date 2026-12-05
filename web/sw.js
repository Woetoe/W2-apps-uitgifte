/* W2 Apps (webversie): alles op het apparaat bewaren, zodat het ook zonder internet werkt.

   VERSION en FILES worden bij elke uitgave ingevuld door tools/uitgifte.py (pad → sha256 van het bestand).
   - Installeren: alle bestanden ophalen en controleren (klopt de hash niet, bijvoorbeeld omdat de nieuwe versie
     nog niet helemaal online staat, dan mislukt het installeren en blijft de vorige versie gewoon werken; de
     volgende keer openen probeert het opnieuw). Wat niet veranderd is, komt uit de vorige versie.
   - Daarna komt elke pagina uit deze bewaarde versie (dus altijd één versie door elkaar, ook zonder internet).
   - Alleen eigen bestanden; de database (Firebase) gaat er niet doorheen. */
const VERSION = 76;
const FILES = {"aftellen/index.html":"5ce868d034531d34a0ae914caffc601222f8d42c0467379ad71f44d83677c488","ai.js":"e13bce093f4d5584d7e8007a13a53b425f4c82be42daac95778f47b3a051277b","backgammon/engine.js":"3da6d85b15011eac2b378dd71711a2c00e0dcdc85fc898f7d243a37453751a82","backgammon/index.html":"9fe02f9c2eaf3986fd933aeea5997cf315e60e21deedf38d2aa090ad5abe9f4b","bier/beheer.js":"f5e277ce803ed86149bb3f88ae90f7eb5baf0d7dfeaca707f8af2ee0783eba47","bier/claude.js":"0029950805713d67e0454f911c79d4bf05df2a69d7f81cec5b1b3ab80e8e6f11","bier/data.js":"4bc31771b2e5078e53526674b8b61d1a08cd120b1ac7b4f6e0f5f18a23b17022","bier/index.html":"27e8d6ff7df9106d50d99e20d2d189a76dfebf9757d13ac6b3d978ce3b1c31b3","bier/score.js":"6779eb8527a47489aaa612a10b4149b4cb90433c50c17a1acd231f2e74b61681","dammen/ai-worker.js":"a53ae6b6de17d732e7eb19c520958cbf0b10f89392b18299e46adefbd9bbd857","dammen/engine.js":"643de36ff520cd16b8e455ace024fe23d0d54e1452514ec81004343602c99085","dammen/index.html":"0dcb9eb8fed7545a0c57b220e619b4dc1582d85a515715055fbae6f02009c33a","dampoe/art.js":"82d8cfefa2354855a7fbebea3b1770e0058bee17ebe131058e0f588e178484f7","dampoe/engine.js":"72cc755d508ada43d7087d233780e892d39bbeff957bc5eeade6c45584fdf932","dampoe/index.html":"8e80993ab390caee8d4988542dc9f5c799fb21f3a67a4f939c8a7e6d843f73a6","feedback/index.html":"1bf4b7efa59b700282d263c56a011e4634f64fb7d92513aacb3654dc799ba994","feedback/post.js":"377895676bc302df1b0d96e1bcfbeb5feefde2d35a70551e9671957fde27baba","feedback/zegel.js":"af40fa5a9bde6851730f3155a7b17cccb6b21ce6a0286040392ed5d457372436","fonts/bricolage-grotesque-latin-600-normal.woff2":"b34fc8c1ef0ac8798455ac2979eae4b4f90f0d327e3584d1032fa77a8a9a66ca","fonts/bricolage-grotesque-latin-800-normal.woff2":"3e1b5f0a56ee995b7c1445bc54e6ec98c5dffb585ef5c4baf86731cf68e27c61","fonts/dela-gothic-one-latin-400-normal.woff2":"00ffa61fea9edb126e8e4fd3cf2b46e96ad158a0c1078b3cd22a3f6964993a88","fonts/figtree-latin-400-normal.woff2":"8f98dd642986f1fa39c45b89665a57372897c235b36028e0e4a136e43dc5f8ab","fonts/figtree-latin-500-normal.woff2":"953a6a4294b1205a1b4d4b9e5529478e8c9e1c5a67a9aa24a551414cd85b6f51","fonts/figtree-latin-600-normal.woff2":"367d713287918784702563518f59239989da815c80d3c7337686b9816635a08b","fonts/figtree-latin-700-normal.woff2":"7ec4f08d09f91d349917dd6592f6aaae66d8fe1bbd58fa24707961e79236616e","fonts/figtree-latin-800-normal.woff2":"90f6908a05e4dc417647be6d0637eb8ecb7977cab9e577ab284d02c2092111e3","fonts/fonts.css":"e6246d3dcf22d62ba429546b7ddef73c908c55c88e03cf3a69ff9cab454b8ec5","halma/engine.js":"e0a4d60f83c2a40f991c4b08b99711efabb9a759a6b931f48a78f22dd00b4b53","halma/index.html":"5ef03c9d531ef15ab85f9a382e323499bb102e12afb498b96cb491a35e9028d4","icon-180.png":"2b8700d354c2de0ad491a5ade2d0913619d6bd966107bece62ff4370d0dd1885","icon-192.png":"463afeb326dab4cfda39a5f9e6717aef68a5fc19801ec180d384a454278cc082","icon-512.png":"e694bad6eafe1877b441ffc7224c7bb2c82aeffd9b176c318bb7bbd40aa18785","index.html":"a77876abfddca03f896ae7998ca5b50a23efa8872ae7f070d7932ec9fc805efe","inet.js":"89feca99ea3bea18cc88aa7430fbca5a9e53d377b1a8159f175ab7375ab6fd6d","klaverjassen/ai-worker.js":"a79ba9f3e85df982ed6e9514f67025db5130ef803f3d7d13962b95b7b1496321","klaverjassen/engine.js":"5e132c667e5c077a668228cc5f6a84ef329724f14b2e4127de904ef5e223cbbe","klaverjassen/index.html":"bc2e91321156c8741971f6e0a98a38a695a0e9a2ca7c8860859df58ddfbf56aa","kosten/index.html":"aee63d6ce7b1aebc57e37854afbf467bfa57c691d738eb63f3ad5957d2529cfb","kosten/reken.js":"74512179fb9ab0e443f32948c66b5fd9a790b571174d58a968305b2e0ac0eda8","kronkel/engine.js":"b578959981ef5ab45daa52ca2cc7485ebbbc7e57384d4af4c809e0b9de574a89","kronkel/index.html":"66748ce03e0500451c051969b1ff6853c1cffaf4e25dfd7d7df50cc60ca58de4","kunstkamer/art.js":"bbeb16adf371f1402700d06b98d6e5d50e72e412bd7d3f9c483bdd5847511ac7","kunstkamer/engine.js":"6c13324f02d33744230447a158aa37cfe5e062ae60d0d8dbe0fb6c8866375300","kunstkamer/index.html":"be891b2d547100294ec29d53a04f9666aa7a6f56705de6def59625537fd20cc1","kunstkamer/werken/alkmaar.jpg":"662de093db7b76f55d39d99ef660f0154165af9b8ad6ce2607535c6322688130","kunstkamer/werken/astronoom.jpg":"83cdfbbe5bd2f7bbc2576f1d8d14be2d90a1b70a9b5e92291ce9e3452f49e1c4","kunstkamer/werken/binnenplaats.jpg":"e26e6aea731373f9f78ab6230a1f8924c8a783f28ce9fcafecdf32015ef72554","kunstkamer/werken/cavalier.jpg":"129024747dc4c17292cff948fb7ee48d547da2c169f034f220964b98a4e4f4d4","kunstkamer/werken/dansend.jpg":"a0a8090b3db53085b9f94dc8a2f5ca8521c8c8342f3bd57954adc8c89d4ce7d1","kunstkamer/werken/drinker.jpg":"3b5a3da4ca3993dd4fbec69a760392e5d83ace5b8bedcaf000a94306c41b4aee","kunstkamer/werken/flora.jpg":"62d63c76263cd8be243fdcec8e26e3b3606af55db94e2f13c38d3d558a1915f8","kunstkamer/werken/gebed.jpg":"9a6e23baa009454de97b678a1cef8a1362f7593a8c047d46417229b9876b44df","kunstkamer/werken/geograaf.jpg":"0296d76d3923f51acc891c3d7bce9a37bcf6761d80320f9384f6cfef361cd729","kunstkamer/werken/glaswijn.jpg":"2736a49c30dfde354d370e1dea0528ac4e41c9197b43358d25f0190565613ee8","kunstkamer/werken/hofje.jpg":"9be2ea5ebf812871288194f77bd416cb11f45fd22b44829da4b4b80f997cf60a","kunstkamer/werken/jansix.jpg":"1a13e956dc6a512b981cb29a55de1115bd180030dd6263685ae30eeb932decef","kunstkamer/werken/levensloop.jpg":"478ff6437e263bcea58718a367ccf71fcbd22d92068596033cbce94048ea7a3c","kunstkamer/werken/liefdesbrief.jpg":"b60934323a1c8b97646fe9c38f749a1882b8b611ac97a4b8d51ef351c997832d","kunstkamer/werken/melkmeisje.jpg":"6a321d455d3ff95de0f77e168929cca746b5660b193035bd07a4406142a004c7","kunstkamer/werken/nachtwacht.jpg":"dff469197950b2d99e66c80600f78e41d0728389c004ea6d39efc112eae9b0bd","kunstkamer/werken/storm.jpg":"9f72e4b6f5a56a7835e582fa122d5df4683484ac2d24b2b9a9e444986f407b65","kunstkamer/werken/tulp.jpg":"6aba8e2f106b6a5a20d62b1f917d5a781878144a06907858682cc7176c53f79f","kunstkamer/werken/vissersjongen.jpg":"f6d8019ce21609b6cd3d04feb24096928e097681ef6eae751718762288c9fed0","kunstkamer/werken/weegschaal.jpg":"6d363178f15a3707a9bcf777965a29ea0f6905c371e0a049e9efb20e6589776e","kunstkamer/werken/winter.jpg":"c15b094482fa8e04d3d28b8aba79ea24cf96e6ee64628233c107e28bbe79c4a7","kunstkamer/werken/zelfportret.jpg":"42dfb84039b08ed675e4785186f09eb2b065d6b24dea5c622481cd90ce45f857","kunstkamer/werken/zelfportret2.jpg":"8ebb99ff7d052d8afc9500d1609e4ef7600015f1f273d1fa90ebe112fadbc961","legtuit/index.html":"3240e5be8b690014173f9e75a11420338fb8ece4817e164cd9a2dd184394d36b","manifest.webmanifest":"570778daa56dfc92d5fc8f4355648115e85b58932510cdd12d8e72070275cc5d","netgame.js":"54a2f5dd62385460cc4a13ae19e33d5d3245c52a28142d46f5b608c94b6d09c8","pressure/art.js":"0946ac6191b425283b84164a4373a07243a740b98186c4ce8269fad0a458acf9","pressure/engine.js":"4fc55f23291889c4340e976120e5e13aeaa644144960e7df8a836001653d398a","pressure/index.html":"cec036bae6f8bda86acc0f50201cd2093904d5a41b79eab2cefeeb9fb4341c66","recepten/docx.js":"a38820f5efd77e74487845f52e8b0092adfca1f2d2a520e7228800a3cd83b6e6","recepten/index.html":"fc297e47d7e3f2d48f7804699b5a66e6bff1a2a231adf67f2969ec2bb558739a","recepten/web.js":"aedce86d3f4de1f1e92da9e17abca49efda72268257f9b7d30304b040f2ae51c","reizen/bwip-LICENSE.txt":"82bba405a823b6e1f9fbc499a359c9b56d8e715aed69123edbc6d4865976971f","reizen/bwip.js":"c19dd8b28a12b6a7487f5b4a90283e5542d38e3fb31bb710bfed1ab849c8419f","reizen/foto.js":"2f34b2f5e6989fefdcd9a2b6383fd852ac35f95bfff941e2c56ee7d4c3c497e4","reizen/index.html":"2d92209ff60c60e49df8b49c65505e6f42bc72aa878adb26d4acf4875174a2c0","reizen/invulbestand-reizen.xlsx":"e2754f6363e1a4524a71c5afe9fbe5f73bc49e23ebbcbb38f84591b1e03440bb","reizen/samenvoegen.js":"588f370580a3df4f6b59928362dd44c145cb9466f2822bee8b1ddb3fcd45be09","reizen/tickets.js":"b85f1fa989d7a29cecc23252dff83f88b24fd9f879ab9de4caf0104c2722af28","reizen/xlsx.js":"8f8b28c8f3f4bff58a50f652da1eecd4face45c4d0fb2e0b8eb85ec0019dceaf","samen/boodschappen.js":"b15ee4536755be5ff6494cdad6a168520a36d0e92e917dfc65dbbdd00e87aa73","samen/deel.js":"9faa55bcb1b2a7a1e11d171ee970c4e34705656d7262e518e4e3430fed4d5bf5","samen/herhaal.js":"496448128a196055bed6d78d8b52671fa173c45b1576e824240df5c5f005625b","samen/index.html":"c3a74c210ac700b83360c83ebd60446878f1be0e28af5e43013b9da336c80bc9","samen/sync.js":"7aea4b048278c8f9d03d553d632ab08f4ec5da9984bf03867fbcfaf2e108cd8f","schaken/ai-worker.js":"546348902e0b6cb477c5179d8884b5015d6dc14bdf6f379563d88c472ce07fcf","schaken/engine.js":"f59be8ec0ee8e69589ad0c9ad723abd8c4464c9e77758e1359f425107cd36849","schaken/index.html":"82bf0cf9ff4dc6f9995c01443c8b9d923c25883d0c1cc57a0854a707d42125f7","speler/avatar.js":"b1133fe33d25da6bc4463e393edb8c3efb5ad6740c3fbf92223efbe82133510b","speler/dag.js":"8c96af6deff025f127299965e520a855f994478709c82c37fa4cb8aa88f56ebd","speler/index.html":"da5177e9ffa2237ec319031522e0513b40a27222622f1700733da4b77f0ed825","speler/speler.js":"342a889cb37c4dd5d93de2882cacba057bf7635c8094b3ce05c00d0286c32eb8","tegelrummy/ai-worker.js":"2efd7fbd0eeb1f8cb49c960201f24a90600718e18da01781e54bc95be5bcc0c2","tegelrummy/engine.js":"5181ccda71f715a424ece31c7e9d9556d0af60a8dbad7719c3ccee920d8fd4d7","tegelrummy/index.html":"c9d4772805dd3042cfde989677a57a026ce419cf2ca99dea6ac3007ecd6a3f7e","vingerspel/index.html":"ffac971920e6f3853cf2914066cf7b7d6e8c7616daf4e84f6a07853327987c80","voorraad/index.html":"b13e5d85d68278d0d5f6481c214922caf4dc13bb3616c317cfc548e94b580ceb","voorraad/kast.js":"94608d8468e3824a08fe6aaa878604e42c459da320bc3c1ebcea298948251316","w2.js":"c50d32948e8ced9bc03f9a749d9df77264b11392c85b6ca70b6f3dd5275ea5b8","w2data.js":"fca09d4b9a723c2a2efe37cabfb8447ab7d09c7a57b19a52c78dbf69a3c25ad8","w2game.css":"f9003701ea75e130fde122a433b5d4d7e23497db544d8e1b840586da6c8e0754","w2ui.css":"560352cca534c7c9cf950db1699638015000c788367b434dfd23ede4dc11a7dd","w2ui.js":"8f94fe9e3812fa5aa3f93bb056325fececf97de001d3b4475e0250964de8512e","web.js":"67fc06d25798ba92582d69c2ed7910437340ed041db55e3e92fa02c36fffea61","wereldprik/engine.js":"dbd2d5f5f96077405f0c8867d748be9b6d75c60e8bb1172370bc24f2d7d00e81","wereldprik/geo.js":"a36aecf967d699bb6554d2a765da38c05b2bbc011774a0e07ff01e5a1e4b78e8","wereldprik/index.html":"aec926e4dd56acef3ffe7668f2cedd544c6e8b17b399fe0cdf2b55950f88f6cd","wereldprik/kaart110.js":"bdbe574d284240719e2d3ef00751031425fefda3d392c361814186a391ab240b","wereldprik/kaart50.js":"629e2017414f77d6ee696135439eb43f5f0f8226be7ee98328fb958b86911a0d","wereldprik/levels.js":"fcc7a85a0449b7a0be80779d824903b4e24a82ae3de49583bdbbed07cccec7a3","wereldprik/meren110.js":"b4c3e1c4e7fb5a57de931805cbac86f00bf5960f0d03ed7e6dec23a3e7dfa856","wereldprik/meren50.js":"30bf6f9e62f1e7e3e053b3c7f0c7a2e1a46e8d927c2f292c7cf5489026b9c183","wereldprik/plekken.js":"9c172865b2d5a76e5d3403a66a7f40ecd6d338b4d6cec3163c33c5dd3a610da6","wereldprik/stand.js":"4e46174356130a473cbc344b23f03b6928855949295e4e032a09792a6a8d5ccb","woordbord/LICENSE-opentaal.txt":"4633afec7da0033afad9271d3d4e2d5e531c255339517d65ffe15fbf6e4292d8","woordbord/ai-worker.js":"ad9341c2bec48230644eb010774a1e1d3f3d5460f42a85b21d092271826067e1","woordbord/dict-en.bin":"6e3e3df8387677f4e5cd421a666eb0477b5a81e3db5db499aac501f72a9e1505","woordbord/dict-nl.bin":"a2b1eeee2ccf21a6a52b2838ea7da4e05904d13cdc145cfc2904b3a119f63ba4","woordbord/engine.js":"5a7c3d25f49368285b54b07e167b66d215ce92fd16e57a48895e4b98af2434f5","woordbord/index.html":"9e556a355b9e96af28376e9df88ee8820a4ce1b193072cd86d55caa4f558bc2a","woordbord/themes.js":"898523f96654fbbd447a02cb9a7cfe44952600d3ac587ba64e4e17111ee13623","zeeslag/engine.js":"09ba6affcc7b13d2effd54780fdf48353132c68bf3181676bbbbbce0d296e55b","zeeslag/index.html":"366e9fb80aa080aca9c8f944c1af0a2107b76aa7d510711577724c05164338b7"};
const PREFIX = 'w2-web-';
const CACHE = PREFIX + VERSION;
const SCOPE = new URL('./', self.location).pathname;
const LIST = '__bestanden.json';

const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');

async function precache() {
  const cache = await caches.open(CACHE);
  // vorige versie: wat dezelfde hash heeft hoeft niet opnieuw opgehaald
  let old = null, oldFiles = {};
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    const c = await caches.open(name);
    const r = await c.match(SCOPE + LIST);
    if (!r) continue;
    try { oldFiles = await r.json(); old = c; } catch (e) {}
  }
  const paths = Object.keys(FILES);
  let next = 0;
  async function worker() {
    while (next < paths.length) {
      const p = paths[next++], want = FILES[p];
      if (await cache.match(SCOPE + p)) continue;   // al binnen bij een eerdere poging
      if (old && oldFiles[p] === want) {
        const r = await old.match(SCOPE + p);
        if (r) { await cache.put(SCOPE + p, r); continue; }
      }
      const r = await fetch(SCOPE + p + '?v=' + want.slice(0, 12), { cache: 'no-store' });
      if (!r.ok) throw new Error('ophalen mislukt: ' + p + ' (' + r.status + ')');
      const buf = await r.arrayBuffer();
      if (hex(await crypto.subtle.digest('SHA-256', buf)) !== want) throw new Error('nog niet de nieuwe versie: ' + p);
      await cache.put(SCOPE + p, new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }));
    }
  }
  await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
  await cache.put(SCOPE + LIST, new Response(JSON.stringify(FILES), { headers: { 'Content-Type': 'application/json' } }));
}

self.addEventListener('install', e => e.waitUntil(precache().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if ((name.startsWith(PREFIX) && name !== CACHE) || name === 'w2-samen-web') await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(SCOPE)) return;
  let rel = u.pathname.slice(SCOPE.length);
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(SCOPE + rel);
    if (hit) return hit;
    return fetch(req);
  })());
});

self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'status' || !e.ports || !e.ports[0]) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    e.ports[0].postMessage({ version: VERSION, ready: !!(await cache.match(SCOPE + LIST)), files: Object.keys(FILES).length });
  })());
});
