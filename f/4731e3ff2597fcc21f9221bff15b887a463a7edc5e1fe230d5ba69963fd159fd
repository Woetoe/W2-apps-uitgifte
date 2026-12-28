/* Sport live — snooker, carambole, pool en Engels biljart lezen uit de wikitekst van Wikipedia (Engels en Duits).
   Alleen rekenwerk, zonder scherm of internet. Getest in tests/sportbiljart.test.js. Het ophalen staat in biljartbron.js. */
(function(root){
'use strict';

// ---- landen: codes | Nederlands | Engels | Duits
const LANDEN=`NLD NED|Nederland|Netherlands|Niederlande
BEL|België|Belgium|Belgien
DEU GER|Duitsland|Germany|Deutschland
FRA|Frankrijk|France|Frankreich
ESP SPA|Spanje|Spain|Spanien
PRT POR|Portugal|Portugal|Portugal
ITA|Italië|Italy|Italien
AUT|Oostenrijk|Austria|Österreich
CHE SUI|Zwitserland|Switzerland|Schweiz
DNK DEN|Denemarken|Denmark|Dänemark
SWE|Zweden|Sweden|Schweden
NOR|Noorwegen|Norway|Norwegen
FIN|Finland|Finland|Finnland
POL|Polen|Poland|Polen
CZE|Tsjechië|Czech Republic|Tschechien
SVK|Slowakije|Slovakia|Slowakei
HUN|Hongarije|Hungary|Ungarn
GRC GRE|Griekenland|Greece|Griechenland
TUR|Turkije|Turkey|Türkei
EST|Estland|Estonia|Estland
LTU LIT|Litouwen|Lithuania|Litauen
LVA LAT|Letland|Latvia|Lettland
BGR BUL|Bulgarije|Bulgaria|Bulgarien
ALB|Albanië|Albania|Albanien
BIH|Bosnië en Herzegovina|Bosnia and Herzegovina|Bosnien und Herzegowina
RUS|Rusland|Russia|Russland
UKR|Oekraïne|Ukraine|Ukraine
GBR|Groot-Brittannië|Great Britain|Großbritannien
UK|Verenigd Koninkrijk|United Kingdom|Vereinigtes Königreich
ENG|Engeland|England|England
SCO|Schotland|Scotland|Schottland
WAL|Wales|Wales|Wales
NIR|Noord-Ierland|Northern Ireland|Nordirland
IRL IRE|Ierland|Ireland|Irland
MLT|Malta|Malta|Malta
USA|Verenigde Staten|United States|Vereinigte Staaten
CAN|Canada|Canada|Kanada
MEX|Mexico|Mexico|Mexiko
COL|Colombia|Colombia|Kolumbien
PER|Peru|Peru|Peru
ECU|Ecuador|Ecuador|Ecuador
BRA|Brazilië|Brazil|Brasilien
VNM VIE|Vietnam|Vietnam|Vietnam
KOR|Zuid-Korea|South Korea|Südkorea
JPN|Japan|Japan|Japan
CHN|China|China|China
HKG|Hongkong|Hong Kong|Hongkong
TPE TWN|Taiwan|Chinese Taipei|Taiwan
THA|Thailand|Thailand|Thailand
IND|India|India|Indien
IDN INA|Indonesië|Indonesia|Indonesien
MYA MMR|Myanmar|Myanmar|Myanmar
PHL PHI|Filipijnen|Philippines|Philippinen
SGP SIN|Singapore|Singapore|Singapur
MYS MAS|Maleisië|Malaysia|Malaysia
EGY|Egypte|Egypt|Ägypten
MAR|Marokko|Morocco|Marokko
ZAF RSA|Zuid-Afrika|South Africa|Südafrika
AUS|Australië|Australia|Australien
NZL|Nieuw-Zeeland|New Zealand|Neuseeland
QAT|Qatar|Qatar|Katar
SAU KSA|Saoedi-Arabië|Saudi Arabia|Saudi-Arabien
JOR|Jordanië|Jordan|Jordanien
BHR|Bahrein|Bahrain|Bahrain
EUR|Europa|Europe|Europa`.split('\n').map(r=>r.split('|')).map(r=>({codes:r[0].split(' '),nl:r[1],en:r[2],de:r[3]}));
const landVan=x=>{const t=String(x||'').trim();return LANDEN.find(l=>l.codes.includes(t)||l.en===t||l.de===t||l.nl===t)};
const landNl=x=>(landVan(x)||{nl:String(x||'').trim()}).nl;
const LANDWOORD=new RegExp('(^|[^\\p{L}-])('+LANDEN.flatMap(l=>[l.en,l.de]).sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}-])','gu');
const plaatsNl=t=>t.replace(LANDWOORD,(m,voor,l)=>voor+landNl(l)).replace(/\bLondon\b/g,'Londen');

// ---- wikitekst
const zonderRuis=t=>String(t||'').replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>/gi,'').replace(/<ref[\s\S]*?<\/ref>/gi,'').replace(/<sup>[^<]*<\/sup>/gi,'');
const zonderLinks=t=>t.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]/g,'$1');
function sjabloon(alles){ // de tekst tussen {{ en }} op het hoogste niveau in stukken knippen
  const uit=[];let d=0,b=0,s='';
  for(let i=0;i<alles.length;i++){
    const q=alles.slice(i,i+2);
    if(q==='{{'||q==='{|'){d++;s+=q;i++;continue}
    if(d&&(q==='}}'||q==='|}')){d--;s+=q;i++;continue}
    if(q==='[['){b++;s+=q;i++;continue}
    if(q===']]'){b=Math.max(0,b-1);s+=q;i++;continue}
    if(alles[i]==='|'&&!d&&!b){uit.push(s);s=''}else s+=alles[i];
  }
  uit.push(s);return uit;
}
function sluit(t,van){let d=0;for(let i=van;i<t.length-1;i++){const q=t.slice(i,i+2);if(q==='{{'){d++;i++}else if(q==='}}'){d--;i++;if(!d)return i+1}}return -1}
const wrd=x=>x.replace(/^\s*\d+\s*=/,'');
function open1(naam,a){ // één sjabloon naar gewone tekst
  const n=naam.trim(),l=n.toLowerCase(),v=k=>{const m=a.find(x=>new RegExp('^\\s*'+k+'\\s*=').test(x));return m?m.replace(/^[^=]*=/,''):''},p=a.filter(x=>!/^\s*[a-z][\w-]*\s*=/i.test(x)).map(wrd);
  if(/^(nbsp|space|0)$/.test(l))return l==='0'?'':' ';
  if(/^(nbnd|ndash|snd|spnd|dash)$/.test(l))return'–';
  if(/^(flagicon|flagdeco|flag icon|flagicon image)$/.test(l))return'';
  if(l==='flagathlete')return p[0]||'';
  if(/^(flag|flagcountry|flagu|flaglink)$/.test(l))return landNl(p[0]||v('name'));
  if(/^(nowrap|noflag|tooltip|abbr|small|big|nobold|nobr|center|resize)$/.test(l))return p[0]||'';
  if(l==='sort'||l==='lang')return p[1]||p[0]||'';
  if(/^[A-Z]{3}$/.test(n)&&landVan(n))return a.some(x=>x.trim()==='#')?'':landNl(n);
  const land=landVan(n);return land?land.nl:'';
}
function platter(t){
  let s=zonderLinks(zonderRuis(t));
  for(let i=0;i<12&&/\{\{/.test(s);i++){const w=s.replace(/\{\{([^{}]*)\}\}/g,(m,x)=>{const a=x.split('|');return open1(a[0],a.slice(1))});if(w===s)break;s=w}
  return s;
}
const tekst=t=>platter(t).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]*>/g,'').replace(/'{2,}/g,'').replace(/&nbsp;|\u00a0/g,' ').replace(/&ndash;/g,'–').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
function wie(t){ // speler of team: naam, land (code), vet
  const s=zonderLinks(zonderRuis(t));
  const c=(/\{\{\s*flagathlete\s*\|[^|{}]*\|\s*([^|{}]+)/i.exec(s)||/\{\{\s*flagicon\s*\|\s*([^|{}]+)/i.exec(s)||/\{\{\s*([A-Z]{3})\s*\|\s*#\s*\}\}/.exec(s)||[])[1]||'';
  const l=landVan(c),naam=tekst(t).replace(/\s*\(\d+\)/g,'').replace(/^•\s*/,'').trim();
  return{naam:LANDEN.some(x=>x.en===naam.split(' (')[0])?plaatsNl(naam):naam,land:l?l.codes[0]:/^[A-Z]{3}$/.test(c.trim())?c.trim():'',vet:/'{3}/.test(s)};
}

// ---- datums
const MAAND=['jan','feb','mar|mär','apr','may|mai|mei','jun','jul','aug','sep','oct|okt','nov','dec|dez'];
const maandNr=x=>MAAND.findIndex(m=>new RegExp('^('+m+')','i').test(x));
const twee=x=>String(x).padStart(2,'0');
function dagen(t,jaar){ // "20", "23 May 2026", "28 November – 6 December 2026", "6. Dezember 2026" → [van, tot] als JJJJ-MM-DD
  const s=/\{\{\s*start and end dates?\s*\|([^{}]*)\}\}/i.exec(t||'');
  if(s){const a=s[1].split('|').map(x=>x.trim()).filter(x=>/^\d+$/.test(x)).map(Number);if(a.length>=6)return[a[0]+'-'+twee(a[1])+'-'+twee(a[2]),a[3]+'-'+twee(a[4])+'-'+twee(a[5])]}
  const d=[...tekst(t).matchAll(/(\d{1,2})\.?(?:\s*(?!\d)([A-Za-zä]{3,})\.?)?(?:\s+(\d{4}))?/g)].map(m=>({d:+m[1],m:m[2]?maandNr(m[2]):-1,j:+m[3]||0}));
  if(!d.length)return['',''];
  const e=d[Math.min(1,d.length-1)],b=d[0];if(e.m<0)return['',''];if(b.m<0)b.m=e.m;
  if(!e.j)e.j=typeof jaar==='function'?jaar(e.m):jaar||0;if(!e.j)return['',''];if(!b.j)b.j=b.m>e.m?e.j-1:e.j;
  const f=x=>x.j+'-'+twee(x.m+1)+'-'+twee(x.d);return[f(b),f(e)];
}

// ---- rondes
const RANG={eerste:1,tweede:2,derde:3,vierde:4,vijfde:5,zesde:6,zevende:7},ORD={first:'eerste',second:'tweede',third:'derde',fourth:'vierde',fifth:'vijfde',sixth:'zesde',seventh:'zevende'};
const TELLER={2:'Finale',4:'Halve finales',8:'Kwartfinales',16:'Achtste finales'};
function rondeNaam(kop,duels){ // → {naam, rang (hoe lager, hoe dichter bij de finale), n (aantal spelers of 0)}
  const t=tekst(kop).toLowerCase();let n=0,m;
  if(/semi|halbfinal/.test(t))n=4;else if(/quarter|viertelfinal/.test(t))n=8;else if(/achtelfinal/.test(t))n=16;else if(/sechzehntelfinal/.test(t))n=32;
  else if((m=/(?:last|round of|best of the last)\s+(\d+)/.exec(t)))n=+m[1];else if((m=/1\/(\d+)[\s-]*final/.exec(t)))n=2*m[1];
  else if((m=/(first|second|third|fourth|fifth|sixth|seventh)\s+round/.exec(t))||(m=/round\s+(\d)/.exec(t))){const o=ORD[m[1]]||Object.keys(RANG)[m[1]-1];if(o)return{naam:o[0].toUpperCase()+o.slice(1)+' ronde',rang:1e5-RANG[o],n:0}}
  else if(/^\W*final/.test(t))n=2;
  else if(!t.replace(/best of.*|race to.*/,'').trim())n=2*duels;
  if(!n)return{naam:tekst(kop).replace(/\s*(best of|race to|spiel bis).*$/i,'')||'Ronde',rang:5e4,n:0};
  return{naam:TELLER[n]||'Laatste '+n,rang:n,n};
}
function lengte(kop){ // hoe lang duurt een partij, en hoeveel is winst
  const t=tekst(kop);let m;
  if((m=/best of (\d+)/i.exec(t)))return{t:'best of '+m[1],w:Math.floor(m[1]/2)+1};
  if((m=/(?:race|first) to (\d+)/i.exec(t)))return{t:'wie het eerst '+m[1]+' heeft',w:+m[1]};
  if((m=/(\d+)\s*(?:points|punkte)/i.exec(t)))return{t:'tot '+m[1]+' punten',w:0};
  return{t:'',w:0};
}

// ---- schema's
const EXTRA={MP:'mp',PKT:'pt',P:'pt',AUFN:'brt',ED:'gem',GD:'gem',MD:'gem',BED:'best',HS:'serie',SD:'sd'};
const KOLOM=['mp','pt','brt','gem','serie'];
function kantScore(v,delen,kolommen){ // v = waarde van scoreN, delen = {1:..,2:..} van scoreN-1 enzovoort
  const o={};
  if(Object.keys(delen).length){
    for(const k in delen)o[kolommen[k-1]||'x'+k]=tekst(delen[k]);
    return{x:o.pt||o.mp||'',mp:o.mp||'',brt:o.brt,gem:o.gem,serie:o.serie,best:o.best,sd:o.sd,vet:Object.values(delen).some(x=>/'{3}/.test(x))};
  }
  const s=String(v||''),d=tekst(s.replace(/(\d)'{3}(?=\d)/g,"$1'''/")).split('/').map(x=>x.trim());
  if(/^w$/i.test(d[0])&&/^[od]$/i.test(d[1]||''))return{x:/o/i.test(d[1])?'w.o.':'afgem.',wo:/o/i.test(d[1]),vet:/'{3}/.test(s)};
  const r={x:d[0].replace(/^r$|ret\.?$/i,'opg.').replace(/[^\d.,a-zA-Zé -]/g,''),vet:/'{3}/.test(s)};
  if(d.length===2&&+d[0]>=0&&+d[1]>0){r.brt=d[1];r.gem=(d[0]/d[1]).toFixed(3).replace('.',',')}
  if(d.length===4){r.pt=d[1];r.pct=d[3]}
  return r;
}
const getal=x=>/^\d+$/.test(x)?+x:NaN;
function wint(a,b,sa,sb,w){ // wie won er: 1, 2 of 0 (nog niet bekend)
  if(a.vet!==b.vet)return a.vet?1:2;
  if(sa.wo||sb.wo)return sa.wo?1:2;
  if(/opg|afgem/.test(sa.x)!==/opg|afgem/.test(sb.x))return/opg|afgem/.test(sa.x)?2:1;
  if(sa.vet!==sb.vet)return sa.vet?1:2;
  const x=getal(sa.mp||sa.x),y=getal(sb.mp||sb.x);
  if(!(x>=0&&y>=0)||x===y||(w&&Math.max(x,y)<w))return 0;
  return x>y?1:2;
}
function blok(inhoud){ // de tekst van één schema-sjabloon → rondes met duels
  const a=sjabloon(inhoud),maat=+(/(\d+)\s*Team|Turnierplan(\d+)|Round(?:N\s*\|\s*N)?(\d+)/i.exec(inhoud.slice(0,120))||[]).slice(1).find(Boolean)||0;
  const kop={},team={},sc={},deel={},hd=[],los=[];let begonnen=false;
  a.slice(1).forEach(x=>{
    const m=/^\s*([A-Za-z0-9][\w -]*?)\s*=([\s\S]*)$/.exec(x);
    if(!m){if(!/^\s*(\d+TeamBracket|N\d+)/i.test(x))los.push(x);return}
    const k=m[1],v=m[2].trim();let q;
    if((q=/^RD(\d+)$/.exec(k)))kop[q[1]]=v;
    else if((q=/^RD(\d+)-team0*(\d+)$/.exec(k)))team[q[1]+'-'+q[2]]=v;
    else if((q=/^RD(\d+)-score0*(\d+)$/.exec(k)))sc[q[1]+'-'+q[2]]=v;
    else if((q=/^RD(\d+)-score0*(\d+)-(\d)$/.exec(k)))(deel[q[1]+'-'+q[2]]||={})[q[3]]=v;
    else if((q=/^HD-score-(\d)$/.exec(k)))hd[q[1]-1]=EXTRA[tekst(v).toUpperCase()]||'x';
    else return;
    begonnen=true;
  });
  const n=maat||2*Math.max(1,...Object.keys(team).filter(k=>k.startsWith('1-')).map(k=>Math.ceil(k.split('-')[1]/2)));
  if(!begonnen&&los.length<5||n>256)return[];
  const kolommen=hd.length?hd:KOLOM,rondes=[],genummerd=!Object.keys(team).length&&los.length>=5;let p=0;
  const laatste=Math.max(0,...Object.keys(kop).map(Number),...Object.keys(team).map(k=>+k.split('-')[0]));
  for(let r=1,d=n/2;d>=1&&(!laatste||r<=laatste);r++,d/=2){
    const nm=rondeNaam(kop[r]||'',d),L=lengte(kop[r]||''),duels=[];
    for(let i=0;i<d;i++){
      let ta,tb,sa,sb;
      if(genummerd){const g=los.slice(p,p+5);p+=5;ta=g[1]||'';sa=kantScore(g[2],{},kolommen);tb=g[3]||'';sb=kantScore(g[4],{},kolommen)}
      else{const x=r+'-'+(2*i+1),y=r+'-'+(2*i+2);ta=team[x]||'';tb=team[y]||'';sa=kantScore(sc[x],deel[x]||{},kolommen);sb=kantScore(sc[y],deel[y]||{},kolommen)}
      const A=wie(ta),B=wie(tb),w=A.naam&&B.naam?wint(A,B,sa,sb,L.w):0;
      duels.push({a:{...A,...sa,w:w===1},b:{...B,...sb,w:w===2}});
    }
    rondes.push({...nm,lengte:L.t,duels});
  }
  return rondes;
}
const NIETHOOFD=/qualif|qualific|pre-?liminary|amateur pre|group stage|gruppen|vorrunde|round.robin/i;
const SCHEMA=/\{\{\s*(?:#invoke:[^|{}]*\|\s*)?(?:\d+TeamBracket|Turnierplan\d+|Round\d+|N\d+)/gi;
function schemas(bron){ // alle schema's van het hoofdtoernooi samen, per ronde
  const t=zonderRuis(bron),koppen=[...t.matchAll(/^(={2,5})\s*(.*?)\s*\1\s*$/gm)].map(m=>({i:m.index,n:m[1].length,t:tekst(m[2])}));
  const pad=i=>{const p=[];for(const k of koppen){if(k.i>i)break;while(p.length&&p[p.length-1].n>=k.n)p.pop();p.push(k)}return p.map(x=>x.t)};
  const los=[];let tot=0;
  for(const m of t.matchAll(SCHEMA)){if(m.index<tot)continue;const e=sluit(t,m.index);if(e<0)continue;tot=e;los.push({pad:pad(m.index),r:blok(t.slice(m.index+2,e-2))})}
  let hoofd=los.filter(x=>x.r.length&&!x.pad.some(k=>NIETHOOFD.test(k)));if(!hoofd.length)hoofd=los.filter(x=>x.r.length);
  const per=new Map(),gezien=new Set();
  hoofd.forEach(x=>x.r.forEach(r=>{
    if(!per.has(r.naam))per.set(r.naam,{naam:r.naam,rang:r.rang,n:r.n,lengte:r.lengte,duels:[]});
    r.duels.forEach(d=>{const k=[r.naam,d.a.naam,d.b.naam].join('|');if(d.a.naam&&d.b.naam){if(gezien.has(k))return;gezien.add(k)}per.get(r.naam).duels.push(d)});
  }));
  const rs=[...per.values()].sort((a,b)=>b.rang-a.rang);
  for(const r of rs){const max=r.n<=16?r.n/2:0;while(max&&r.duels.length>max){const i=r.duels.findIndex(d=>!d.a.naam&&!d.b.naam);if(i<0)break;r.duels.splice(i,1)}}
  return rs;
}

// ---- kop van een artikel: wanneer, waar en wie won
function kopLees(bron){
  const t=zonderRuis(bron),i=t.search(/\{\{\s*Infobox/i);if(i<0)return null;
  const e=sluit(t,i),v={};sjabloon(t.slice(i+2,e<0?t.length:e-2)).slice(1).forEach(x=>{const m=/^\s*([^=]+?)\s*=([\s\S]*)$/.exec(x);if(m)v[m[1].toLowerCase()]=m[2].trim()});
  const eerst=(...k)=>k.map(x=>v[x]).find(x=>x&&tekst(x)||/\{\{/.test(x||''))||'';
  let van,tot;
  if(v['eröffnung']||v.endspiel){van=dagen(v['eröffnung']||v.endspiel)[1];tot=dagen(v.endspiel||v['eröffnung'])[1]}
  else[van,tot]=dagen(eerst('dates','date')||[v.startdate,v.enddate].filter(Boolean).join(' – '));
  const w=wie(eerst('winner','champion','sieger')),r=wie(eerst('runner_up','runner-up','runnerup','2.finalist'));
  const plek=[eerst('location','city','ort'),v.country||''].map(tekst).filter(Boolean).join(', ');
  return{van:van||'',tot:tot||'',plaats:plaatsNl(plek).replace(/\s+,/g,','),w,r,score:streep(tekst(v.score||''))};
}
const streep=t=>t.replace(/(\d)\s*[-–:]\s*(?=\d)/g,'$1–').replace(/(\d),(?=\d{3}(?!\d))/g,'$1.');

// ---- tabellen
function tabellen(bron){ // → [{kop, rijen:[[cel]]}], cel = {t: ruwe tekst, h: kopcel}; samengevoegde cellen zijn hetzelfde object
  const uit=[],regels=zonderRuis(bron).split('\n');let kop='',tb=null,rij=null,cel=null;
  const nieuw=()=>{if(rij&&rij.length)tb.rij.push(rij);rij=[];cel=null};
  for(const l0 of regels){
    const l=l0.trim(),h=/^(={2,5})\s*(.*?)\s*\1$/.exec(l);
    if(h&&!tb){kop=tekst(h[2]);continue}
    if(/^\{\|/.test(l)){tb={kop,rij:[]};rij=[];cel=null;continue}
    if(!tb)continue;
    if(/^\|\}/.test(l)){nieuw();uit.push(tb);tb=null;continue}
    if(/^\|-/.test(l)){nieuw();continue}
    if(/^\|\+/.test(l))continue;
    if(/^[|!]/.test(l)){
      const hk=l[0]==='!',stuk=[];let d=0,s='';
      for(let i=1;i<l.length;i++){const q=l.slice(i,i+2);if(q==='{{'||q==='[['){d++;s+=q;i++}else if(q==='}}'||q===']]'){d--;s+=q;i++}else if(!d&&(q==='||'||(hk&&q==='!!'))){stuk.push(s);s='';i++}else s+=l[i]}
      stuk.push(s);
      stuk.forEach(x=>{const p=sjabloon(x),kale=p.length>1&&!/\{\{|\[\[/.test(p[0]);cel={attr:kale?p[0]:'',t:kale?p.slice(1).join('|'):x,h:hk};rij.push(cel)});
    }else if(cel)cel.t+='\n'+l;
  }
  return uit.map(x=>{
    const g=[];
    x.rij.forEach((r,y)=>{g[y]||=[];let c=0;r.forEach(q=>{while(g[y][c])c++;const n=k=>+(new RegExp(k+'\\s*=\\s*"?\\s*(\\d+)','i').exec(q.attr)||[0,1])[1]||1,cs=Math.min(n('colspan'),30),rs=Math.min(n('rowspan'),x.rij.length-y);
      for(let i=0;i<rs;i++)for(let j=0;j<cs;j++)(g[y+i]||=[])[c+j]=q;c+=cs})});
    return{kop:x.kop,rijen:g.map(r=>Array.from(r,q=>q||{t:'',h:false,attr:''}))};
  });
}
function metKoppen(tb){ // bovenste rijen met alleen kopcellen worden kolomnamen
  let i=0;const isKop=r=>r.some(c=>c.h)&&r.every(c=>c.h||!tekst(c.t));while(i<tb.rijen.length&&isKop(tb.rijen[i]))i++;
  const koppen=[];tb.rijen.slice(0,i).forEach(r=>r.forEach((c,k)=>{const t=tekst(c.t);if(t)koppen[k]=t}));
  return{kop:tb.kop,koppen,rijen:tb.rijen.slice(i)};
}
const kol=(k,re)=>k.findIndex(x=>x&&re.test(x));
const GROEP={"men's":'Mannen',men:'Mannen',"women's":'Vrouwen',women:'Vrouwen',junior:'Junioren','mixed teams':'Gemengde teams',doubles:'Dubbels',"senior's":'Senioren',wheelchair:'Rolstoel',"over 60's":'60-plus',winners:'',results:'',editions:'','world championships':'',champions:'',history:'','winners list':''};
function winnaars(bron){ // lijsten met winnaars per jaar, nieuwste eerst
  const uit=[];
  for(const tb of tabellen(bron).map(metKoppen)){
    const k=tb.koppen,j=[/^year$/i,/^date$/i,/^(season|edition)$/i].map(re=>kol(k,re)).find(i=>i>=0)??-1,w=kol(k,/^(winners?|champions?)$/i),r=kol(k,/^(runners?[- ]up|losers?|finalist)$/i),s=kol(k,/score|^result$/i),p=kol(k,/^(venue|location|host|city)/i),d=kol(k,/^dates$/i);
    if(j<0||w<0||r<0||s<0)continue;
    const rijen=[];
    for(const rij of tb.rijen){
      const c=i=>i>=0&&rij[i]?rij[i]:{t:''};if(rij[w]&&rij[w]===rij[r]||rij[s]&&rij[s]===rij[r])continue;
      const jaar=(/\b(1[89]\d\d|20\d\d)\b/.exec(tekst(c(j).t))||[])[1];if(!jaar)continue;
      rijen.push({jaar:+jaar,wanneer:d>=0?tekst(c(d).t):'',plaats:plaatsNl(tekst(c(p).t)),w:wie(c(w).t),r:wie(c(r).t),score:streep(tekst(c(s).t))});
    }
    if(rijen.length){const g=tb.kop.toLowerCase();uit.push({kop:g in GROEP?GROEP[g]:/tied/i.test(g)?'':tb.kop,rijen:rijen.map((x,i)=>[x,i]).sort((a,b)=>b[0].jaar-a[0].jaar||b[1]-a[1]).map(x=>x[0])})}
  }
  return uit;
}

// ---- kalender van het snookerseizoen
const TOUR={'World Snooker Tour':['Grote toernooien',0],'World Seniors Tour':['Senioren',1],"World Women's Snooker Tour":['Vrouwen',2],'WPBSA Q Tour':['Q Tour',3],'Other events':['Overig',4]};
function kalender(bron,j1){ // j1 = het jaar waarin het seizoen begint
  const uit=[];
  for(const tb of tabellen(bron).map(metKoppen)){
    const k=tb.koppen,s=kol(k,/^start$/i),f=kol(k,/^finish$/i),n=kol(k,/^(tournament|event)/i),p=kol(k,/^venue$/i),w=kol(k,/^winner$/i),u=kol(k,/score/i),r=kol(k,/^runner/i);
    if(s<0||f<0||n<0)continue;
    // mei bovenaan de tabel is het begin van het seizoen, mei onderaan het eind (WK)
    const jr=y=>m=>m>4||(m===4&&y<tb.rijen.length/2)?j1:j1+1,[tour,o]=TOUR[tb.kop]||[tb.kop,9];
    for(const [y,rij] of tb.rijen.entries()){
      const c=i=>i>=0&&rij[i]?rij[i]:{t:''},naam=tekst(c(n).t);if(!naam)continue;
      const tot=dagen(c(f).t,jr(y))[1],van=dagen(c(s).t,m=>tot&&m>+tot.slice(5,7)-1?+tot.slice(0,4)-1:tot?+tot.slice(0,4):jr(y)(m))[1];
      const l=/\[\[([^\[\]|#]+)/.exec(zonderRuis(c(n).t)),jaarPagina=l&&/^\d{4}\b/.test(l[1])?l[1].trim():'';
      const W=wie(c(w).t);uit.push({naam,pagina:jaarPagina,tour,o,van:van||tot,tot,plaats:plaatsNl(tekst(c(p).t)),w:W.naam?W:null,r:wie(c(r).t),score:streep(tekst(c(u).t))});
    }
  }
  return uit.filter(x=>x.tot).sort((a,b)=>a.van.localeCompare(b.van)||a.o-b.o);
}

// ---- Duitse titels van carambole in het Nederlands
function naamNl(titel){
  let t=titel,extra=[];
  const u=/^U-(\d+)-/.exec(t);if(u)t=t.slice(u[0].length);
  if(/ der Damen/.test(t))extra.push('vrouwen');if(/ der Junioren/.test(t))extra.push(u?'onder '+u[1]:'junioren');if(/ für Nationalmannschaften/.test(t))extra.push('landenteams');
  t=t.replace(/ der Damen| der Junioren| für Nationalmannschaften/g,'');
  const m=/^(Deutsche )?(.+?)-(Weltcup|Weltmeisterschaft|Europameisterschaft|Meisterschaft) (\d{4}\S*)$/.exec(t);if(!m)return titel;
  const spel=m[2].replace(/^Dreiband$/,'driebanden').replace(/^Einband$/,'bandstoten').replace(/^Cadre-/,'kader ').replace(/^Artistique$/,'artistiek').replace(/^Freie[ -]Partie$/,'libre').replace(/^Fünfkampf$/,'vijfkamp');
  return(m[1]?'Duits kampioenschap ':{Weltcup:'Wereldbeker ',Weltmeisterschaft:'WK ',Europameisterschaft:'EK ',Meisterschaft:'Kampioenschap '}[m[3]])+spel+(extra.length?' '+extra.join(', '):'')+' '+m[4];
}

const MNL=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
function periodeNl(van,tot,nuJaar){
  if(!tot)return'';const d=x=>+x.slice(8),m=x=>MNL[+x.slice(5,7)-1],j=x=>+x.slice(0,4);
  const eind=d(tot)+' '+m(tot)+(j(tot)!==nuJaar?' '+j(tot):'');
  if(!van||van===tot)return eind;
  return(van.slice(0,7)===tot.slice(0,7)?d(van):d(van)+' '+m(van))+'–'+eind;
}

const api={tekst,wie,dagen,rondeNaam,schemas,kopLees,tabellen,winnaars,kalender,naamNl,periodeNl,landNl};
if(typeof module==='object'&&module.exports)module.exports=api;else root.W2Biljart=api;
})(typeof window!=='undefined'?window:globalThis);
