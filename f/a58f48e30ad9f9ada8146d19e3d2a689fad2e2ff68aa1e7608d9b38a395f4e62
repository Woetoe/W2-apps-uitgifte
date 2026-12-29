/* Eenhoorn kleurboek — de zes kleurplaten (29 december 2026). Eigen tekeningen, vakje van 400 bij 400.
   Elke vorm is een los pad. Alle paden van een vlak samen zijn het vlak: de pagina tekent eerst de randen en dan de vulling,
   zodat overlappende vormen één geheel worden. o = volgorde waarin de kleuren meedoen als een stap weinig kleuren heeft. */
(function (root) {
  'use strict';
  const K = { rood: '#e8342f', oranje: '#ff8a1f', geel: '#ffd21f', groen: '#45b14c', blauw: '#3b8be8', paars: '#9257d1', roze: '#ff86b8', bruin: '#a0673b' };
  const INK = '#3b1233';
  const E=(x,y,a,b)=>`M${x-a},${y}a${a},${b} 0 1 1 ${2*a},0a${a},${b} 0 1 1 ${-2*a},0Z`;
  const C=(x,y,r)=>E(x,y,r,r);
  const R=(x,y,w,h,r)=>`M${x+r},${y}h${w-2*r}a${r},${r} 0 0 1 ${r},${r}v${h-2*r}a${r},${r} 0 0 1 ${-r},${r}h${2*r-w}a${r},${r} 0 0 1 ${-r},${-r}v${2*r-h}a${r},${r} 0 0 1 ${r},${-r}Z`;
  const S=(x,y,r)=>'M'+[...Array(10)].map((_,i)=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.55:r;return (x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1)}).join('L')+'Z';
  const H=(x,y,s)=>`M${x},${y+s}C${x-s*1.9},${y-s*.1} ${x-s*.9},${y-s*1.3} ${x},${y-s*.45}C${x+s*.9},${y-s*1.3} ${x+s*1.9},${y-s*.1} ${x},${y+s}Z`;
  const F=(x,y,r)=>[0,1,2,3,4].map(i=>{const a=i*1.2566-1.57;return C(+(x+r*Math.cos(a)).toFixed(1),+(y+r*Math.sin(a)).toFixed(1),r*.72)});
  const arc=r=>`M${200-r},300A${r},${r} 0 0 1 ${200+r},300Z`;
  const ln=(d,w=5)=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eye=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="13" fill="${INK}"/><circle cx="${x+3}" cy="${y-5}" r="4" fill="#fff"/>`;
  const cheek=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="#ff86b8" opacity=".6"/>`;
  const HEAD='M120,190C120,105 280,105 280,190C280,240 265,330 200,330C135,330 120,240 120,190Z';
  const EARS=['M128,155C105,112 110,75 125,65C155,80 170,105 172,130Z','M272,155C295,112 290,75 275,65C245,80 230,105 228,130Z'];
  const HORN='M172,122L200,20L228,122Q200,134 172,122Z';
  /* klein eenhoorntje dat al gekleurd is */
  const mini=(x,y,s)=>{const p=(d,f)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>`;
   return `<g pointer-events="none" transform="translate(${x-200*s} ${y-210*s}) scale(${s})">${p(C(98,175,42),K.roze)+p(C(302,175,42),K.roze)+p(C(90,245,40),K.paars)+p(C(310,245,40),K.paars)+EARS.map(e=>p(e,'#fff')).join('')+p(HEAD,'#fff')+p(HORN,K.geel)+p(C(170,140,26),K.roze)+p(C(225,140,30),K.paars)+p(E(200,285,58,40),'#ffd3e6')}${eye(160,215)+eye(240,215)+ln('M182,292Q200,308 218,292',7)}</g>`};

  /* Kleurplaten: [kleur, "x,y;x,y" plek van het teken, vormen...]; kleur null = blijft wit. Een losse tekst is een tekening die niet te kleuren is. */
  const PLATEN = [
  {n:'Regenboog',o:['rood','geel','blauw','groen','oranje','roze','paars'],r:[
   ['geel','62,62',C(62,62,42)],['paars','200,60',S(200,58,44)],['roze','340,62',H(340,60,36)],
   ['rood','200,135',arc(180)],['oranje','200,165',arc(150)],['geel','200,195',arc(120)],['groen','200,225',arc(90)],[null,'',arc(60)],
   mini(200,286,.3),
   ['groen','45,374','M6,334Q200,312 394,334V394H6Z'],
   ['blauw','60,308;340,308',C(28,312,24),C(60,300,34),C(96,312,26),C(304,312,26),C(340,300,34),C(372,312,24)],
   ['roze','200,338',...F(200,362,20)],['geel','200,362',C(200,362,14)]]},
  {n: 'Eenhoorn',o:['blauw','roze','geel','paars','oranje','groen','rood'],r:[
   ['blauw','46,48',R(6,6,388,388,28)],
   ['roze','84,165',C(100,165,44)],['paars','316,165',C(300,165,44)],['geel','86,310',C(98,304,42)],['oranje','314,310',C(302,304,42)],['paars','72,236',C(80,234,44)],['roze','328,236',C(320,234,44)],
   ['groen','150,362;250,362','M200,360L128,328Q118,360 128,392Z','M200,360L272,328Q282,360 272,392Z'],
   ['oranje','134,100;266,100',...EARS],[null,'',HEAD],['geel','200,86',HORN],
   ['groen','151,145',C(158,144,25)],['paars','250,145',C(242,144,25)],['rood','200,136',C(200,138,31)],
   ['roze','200,264',E(200,284,62,43)],['rood','200,356',C(200,356,19)],
   eye(158,212)+eye(242,212)+cheek(142,244)+cheek(258,244)+ln('M178,284v3M222,284v3',9)+ln('M182,302Q200,316 218,302')+ln('M187,62l26,12',4)]},
  {n:'Taart',o:['roze','geel','rood','paars','blauw','oranje','groen'],r:[
   ['blauw','58,364;342,364',E(200,364,180,27)],
   ['geel','48,118;352,118',S(48,116,40),S(352,116,40)],
   ['roze','200,332',R(70,240,260,120,24)],
   ['paars','108,276;200,276;292,276',R(70,240,260,30,14),R(88,244,42,58,20),R(178,244,44,54,20),R(270,244,42,58,20)],
   ['oranje','140,122;260,122','M118,165C110,120 122,98 136,92C158,108 166,132 164,165Z','M282,165C290,120 278,98 264,92C242,108 234,132 236,165Z'],
   [null,'',R(105,150,190,104,24)],
   ['geel','200,98','M170,150L200,24L230,150Z'],
   ['blauw','116,170',C(116,170,24)],['groen','284,170',C(284,170,24)],['roze','152,157',C(156,156,25)],['paars','248,157',C(244,156,25)],['rood','200,152',C(200,152,28)],
   ['rood','122,332;278,332',H(122,330,22),H(278,330,22)],
   eye(165,208)+eye(235,208)+cheek(142,226)+cheek(258,226)+ln('M186,222Q200,236 214,222')]},
  {n:'In de wei',o:['roze','groen','geel','blauw','rood','oranje','paars'],r:[
   ['geel','60,60',C(60,60,42)],['blauw','172,56',C(140,62,25),C(172,50,32),C(206,62,25)],
   ['groen','44,366','M6,322Q200,286 394,322V394H6Z'],
   ['paars','66,190',C(70,192,31)],['oranje','46,236',C(50,236,31)],['rood','56,282',C(60,280,30)],
   ['paars','119,346;169,356;224,356;257,346',R(98,330,42,30,9),R(148,340,42,30,9),R(203,340,42,30,9),R(236,330,42,30,9)],
   ['roze','192,264',E(180,242,98,60),R(100,260,38,76,8),R(150,270,38,76,8),R(205,270,38,76,8),R(238,255,38,81,8),'M205,220L245,130L325,165L276,265Z',E(292,140,56,46),E(334,162,34,28),'M256,112L262,60L292,100Z'],
   ['geel','315,82','M288,100L342,18L336,110Z'],
   ['blauw','250,96',C(250,96,26)],['oranje','228,136',C(228,136,28)],['rood','214,180',C(214,180,28)],
   ['geel','134,238',S(134,238,31)],
   ['rood','332,322',...F(332,352,24)],['blauw','332,352',C(332,352,16)],
   eye(306,136)+cheek(292,166)+ln('M350,156v2',7)+ln('M328,174Q340,182 352,174')]},
  {n:'Luchtballon',o:['rood','geel','blauw','groen','roze','oranje','paars','bruin'],r:[
   ['roze','46,50',H(46,48,32)],['geel','354,52',S(354,50,36)],
   ['groen','46,370;354,370','M6,340Q100,304 200,366Q300,304 394,340V394H6Z'],
   ['paars','52,252;348,252',C(30,260,20),C(56,248,28),C(86,260,20),C(314,260,20),C(344,248,28),C(370,260,20)],
   ln('M160,270L148,330M240,270L252,330'),
   ['oranje','174,270',R(152,238,96,42,12)],
   ['rood','98,135;302,135',E(200,133,125,122)],['geel','142,135;258,135',E(200,133,80,122)],['blauw','200,135',E(200,133,34,122)],
   mini(200,322,.27),
   ['bruin','200,370',R(138,346,124,46,12)]]},
  {n:'Kasteel',o:['roze','groen','blauw','rood','geel','paars','oranje','bruin'],r:[
   ['geel','46,50',S(46,48,36)],['roze','350,54',H(350,52,32)],
   ['groen','34,370','M6,326Q200,290 394,326V394H6Z'],
   ['oranje','200,196',R(156,112,88,130,6)],
   ['roze','200,248',R(124,222,152,134,6)],
   ['paars','92,264;308,264',R(56,160,74,192,6),R(270,160,74,192,6)],
   ['rood','93,140;307,140','M44,166L93,76L142,166Z','M258,166L307,76L356,166Z'],
   ['blauw','200,92','M144,118L200,20L256,118Z'],
   ['bruin','200,322','M166,356V300A34,34 0 0 1 234,300V356Z'],
   ['geel','93,204;200,150;307,204',C(93,204,19),C(200,150,18),C(307,204,19)],
   mini(318,362,.24)]}
  ];
  const api = { K, INK, PLATEN, ster: S };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.KleurPlaten = api;
})(typeof window !== 'undefined' ? window : globalThis);
