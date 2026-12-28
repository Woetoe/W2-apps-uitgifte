/* Sport live — schaatsen: uitslagen per afstand lezen uit de Nederlandse Wikipedia, en de koppen van NOS Schaatsen.
   Zonder scherm of internet. SchaatsLees.java doet hetzelfde voor de meldingen: verander je hier iets, doe het daar ook
   (tests/schaats.test.js legt de uitkomsten naast elkaar). */
(function(root){
'use strict';
const LAND={NL:'Nederland',NO:'Noorwegen',VS:'Verenigde Staten',US:'Verenigde Staten',CA:'Canada',CN:'China',CH:'China',JP:'Japan',KR:'Zuid-Korea',IT:'Italië',DE:'Duitsland',PL:'Polen',CZ:'Tsjechië',BE:'België',FR:'Frankrijk',AT:'Oostenrijk',KZ:'Kazachstan',EE:'Estland',HU:'Hongarije',ES:'Spanje',DK:'Denemarken',FI:'Finland',SE:'Zweden',GB:'Groot-Brittannië',NZ:'Nieuw-Zeeland'};
const MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];

/** Pagina's die dit seizoen uitslagen kunnen krijgen. Een pagina die nog niet bestaat, geeft gewoon niets. */
function paginas(jaar,maand){ // maand 1-12
  const y=maand>=7?jaar:jaar-1,e=y+1,uit=[];
  for(let i=1;i<=6;i++)uit.push('Wereldbeker schaatsen '+y+'/'+e+' – Wereldbeker '+i);
  return uit.concat(['Europese kampioenschappen schaatsen '+e,'Nederlandse kampioenschappen schaatsen allround & sprint '+e,'Nederlandse kampioenschappen schaatsen afstanden '+e,'Wereldkampioenschappen schaatsen afstanden '+e,'Wereldkampioenschappen schaatsen allround '+e,'Wereldkampioenschappen schaatsen sprint '+e]);
}

const schoon=t=>t.replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>/g,'').replace(/<ref[\s\S]*?<\/ref>/g,'').replace(/&nbsp;/g,' ').replace(/\{\{(?:nowrap|center)\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}/gi,'$1');
const kaal=t=>t.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]/g,'$1').replace(/\{\{[^{}]*\}\}/g,'').replace(/<[^>]*>/g,' ').replace(/'{2,}/g,'').replace(/\s+/g,' ').trim();
const delen=t=>t.split(/<br\s*\/?>/i).map(x=>x.trim());
const cel=t=>t.replace(/^[^\[\]{}|]*=[^\[\]{}|]*\|/,'').trim();

function tabellen(bron){
  const uit=[],kop=['',''];let t=null,rij=null;
  for(const l0 of schoon(bron).split('\n')){
    const l=l0.trim(),h=/^(={2,5})\s*(.*?)\s*\1$/.exec(l);
    if(h){const d=h[1].length===2?0:1;kop[d]=kaal(h[2]);if(!d)kop[1]='';continue}
    const std=/\{\{Tabelkop medailleoverzicht per onderdeel/i.test(l); // staat soms op dezelfde regel als het begin van de tabel
    if(l.startsWith('{|')){rij=[];t={kop:kop.join(' '),rijen:[rij]};uit.push(t);if(!std)continue}
    if(!t)continue;
    if(l.startsWith('|}')){t=null;continue}
    if(l.startsWith('|-')){rij=[];t.rijen.push(rij);continue}
    if(std){rij.push('Onderdeel','Goud','Tijd','Zilver','Tijd','Brons','Tijd');continue}
    if(l[0]==='!'||l[0]==='|')l.slice(1).split(l[0]==='!'?/!!|\|\|/:/\|\|/).forEach(c=>rij.push(cel(c)));
    else if(l&&rij.length)rij[rij.length-1]+=' '+l;
  }
  uit.forEach(x=>{x.rijen=x.rijen.filter(r=>r.length)});
  return uit;
}

/** Wat voor onderdeel is dit? Geeft {sleutel, naam, los} of null. */
function onderdeel(tekst,omgeving,titel,tel){
  const t=tekst.toLowerCase(),o=(tekst+' '+omgeving).toLowerCase();
  const wie=/vrouw|dames/.test(t)?'vrouwen':/mann|heren/.test(t)?'mannen':/gemengd/.test(o)?'':/vrouw|dames/.test(o)?'vrouwen':/mann|heren/.test(o)?'mannen':'';
  const zoek=s=>/allround/.test(s)?'allround':/(^|[^m])sprint/.test(s)?'sprint':'';
  const ti=titel.toLowerCase(),soort=zoek(o)||(/allround/.test(ti)&&/sprint/.test(ti)?'':zoek(ti));
  let wat='',nr=0,los=false;
  const m=/(?:(\d)e\s+)?(\d[\d.]*)\s*m(?:eter)?(?![a-z])/.exec(t);
  if(/achtervolging/.test(t))wat='ploegenachtervolging';
  else if(/teamsprint/.test(t))wat='teamsprint';
  else if(/massa/.test(t))wat='massastart';
  else if(/afloss|estafette/.test(t))wat='gemengde aflossing';
  else if(m){
    los=true;wat=m[2].replace(/\./g,'')+' m';nr=+m[1]||0;
    if(!nr){nr=tel[wat]=(tel[wat]||0)+1;if(!(soort==='sprint'))nr=nr>1?nr:0}
  }else if(/klassement|allround|sprint/.test(t)&&soort)wat='eindstand';
  if(!wat)return null;
  const naam=[nr?nr+'e':'',wat.replace(/^(\d+)(\d{3}) m$/,(q,a,b)=>+a>9?a+'.'+b+' m':a+b+' m'),wie,soort&&!/^(ploeg|team|massa|gemengd)/.test(wat)?soort:''].filter(Boolean).join(' ');
  return{sleutel:[wie,soort,wat,nr].join('|'),naam,los:los||wat==='massastart'||wat==='eindstand'};
}

function wie(ruw,los){ // {naam, land} uit "[[Femke Kok]]<br>{{NL}}" of een ploeg
  const d=delen(ruw),code=(/\{\{([A-Z]{2,3})(?:-VLAG)?\}\}/.exec(ruw)||[])[1]||'',namen=d.map(kaal).filter(Boolean);
  if(!namen.length)return null;
  if(!los)return{naam:LAND[code]||namen[0],land:'',ploeg:LAND[code]?namen.join(', '):namen.slice(1).join(', ')};
  return{naam:namen.join(' en '),land:code,ploeg:''};
}

/** Alle uitslagen op een pagina: [{sleutel, naam, top:[{plek, naam, land, ploeg, tijd}]}] in de volgorde van de pagina. */
function uitslagen(titel,bron){
  const uit=new Map(),zet=(o,top)=>{const oud=uit.get(o.sleutel);if(!oud||(!oud.top.some(x=>x.tijd)&&top.some(x=>x.tijd)))uit.set(o.sleutel,{sleutel:o.sleutel,naam:o.naam,top})};
  for(const t of tabellen(bron)){
    if(!t.rijen.length)continue;
    const kop=t.rijen[0].map(x=>x.toLowerCase()),vind=re=>kop.findIndex(x=>re.test(x));
    const g=vind(/goud/),z=vind(/zilver/),b=vind(/brons/),tel={};
    if(g>0&&z>g&&b>z&&vind(/^(rang|land)/)<0){
      for(const r of t.rijen.slice(1)){
        if(r.length<=z)continue;
        const o=onderdeel(kaal(delen(r[0])[0]),t.kop,titel,tel);if(!o)continue;
        const top=[g,z,b].map((k,i)=>{const w=wie(r[k]||'',o.los);return w&&{plek:i+1,...w,tijd:/tijd|punten/.test(kop[k+1]||'')?kaal(delen(r[k+1]||'')[0]):''}});
        if(top[0]&&(top[2]||(top[1]&&/ en /.test(top[1].naam))))zet(o,top.filter(Boolean));
      }
      continue;
    }
    const n=vind(/naam|schaats|rijd/),l=vind(/^land/);
    if(n<0||vind(/^(rang|plaats)/)!==0||vind(/punten/)<0)continue;
    kop.forEach((k,c)=>{
      if(!/^\d[\d.]*\s*m/.test(k))return;
      const o=onderdeel(k,t.kop,titel,tel);if(!o)return;
      const top=t.rijen.slice(1).map(r=>{const m=/^(\d[\d.:,]*)\s*\((\d+)\)/.exec(kaal(r[c]||''));const w=m&&wie(r[n]||'',true);return w&&{plek:+m[2],...w,land:l<0?'':(/\{\{([A-Z]{2,3})\}\}/.exec(r[l]||'')||[])[1]||'',tijd:m[1]}}).filter(Boolean).sort((a,q)=>a.plek-q.plek).slice(0,3);
      if(top.length===3&&top[0].plek===1&&top[2].plek<=3)zet(o,top);
    });
  }
  return[...uit.values()];
}

/** Korte naam, plaats en laatste dag van het toernooi, uit het begin van de pagina. */
function toernooi(titel,bron){
  const i=bron.indexOf('\n=='),b=schoon(i<0?bron:bron.slice(0,i));let dag=0;
  for(const m of b.matchAll(/(\d{1,2}) ([a-z]+) (20\d\d)/g)){const k=MND.indexOf(m[2]);if(k>=0)dag=Math.max(dag,Date.UTC(+m[3],k,+m[1]))}
  const p=/\|\s*plaats\s*=\s*(\[\[[^\]]*\]\])/.exec(b)||/ in (\[\[[^\]]*\]\]), \[\[/.exec(b);
  const kort=titel.replace(/^.* – /,'').replace(/^Nederlandse kampioenschappen schaatsen/,'NK').replace(/^Europese kampioenschappen schaatsen/,'EK').replace(/^Wereldkampioenschappen schaatsen/,'WK');
  return{kort,plaats:p?kaal(p[1]):'',dag};
}

// ---- NOS: alleen de kop, onveranderd en met bronvermelding (voorwaarden NOS RSS, artikel 7)
const ent=t=>t.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/,'$1').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&(?:apos|#0?39);/g,"'").replace(/&amp;/g,'&').trim();
function koppen(xml){
  return[...String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m=>{
    const v=n=>ent((new RegExp('<'+n+'[^>]*>([\\s\\S]*?)</'+n+'>').exec(m[1])||[])[1]||'');
    return{id:v('guid')||v('link'),kop:v('title'),link:v('link'),t:Date.parse(v('pubDate'))||0};
  }).filter(x=>x.kop&&/^https:\/\/nos\.nl\//.test(x.link));
}
/** Gaat deze kop over een uitslag? Een vooruitblik of een interview niet. Het blijft een gok op woorden. */
const isUitslag=k=>/(^|[^a-z])(wint|winnen|won|wonnen|winst|verslaat|leidt|leiden|leiding|klassement|gediskwalificeerd|titel)(?![a-z])|zeges?(?![a-z])|goud|zilver|brons|podium|medailles?(?![a-z])|record(?![a-z])|domineert|(nederlands|wereld|europees) ?kampioen/i.test(k);

const api={paginas,uitslagen,toernooi,koppen,isUitslag};
if(typeof module==='object'&&module.exports)module.exports=api;else root.W2Schaats=api;
})(typeof window!=='undefined'?window:globalThis);
