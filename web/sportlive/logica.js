/* Sport live — het rekenwerk zonder scherm of internet: het schema van links naar rechts, de dartsschema's van
   Wikipedia lezen, en rondes en uitslagen in het Nederlands. Getest in tests/sportlive.test.js. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---- Schema van links naar rechts ----
   rs = [{naam,maat,ties:[{a,b,live,sub}]}], kant = {id,naam,x,w}. vast = volgorde van de bron is de plek in het schema.
   vanaf = naam van de ronde waarmee het schema begint. */
function schemaBinnen(rs,ctx,vast,vanaf){
  rs=rs.filter(x=>x.maat);if(!rs.length)return'';
  const heeft=(t,id)=>t&&id&&(t.a.id===id||t.b.id===id),n=rs.length,vul=(a,m)=>{a=a.slice(0,m);while(a.length<m)a.push(null);return a};
  const een=i=>i+1<n&&rs[i].maat===rs[i+1].maat;
  let sl=rs.map(x=>vul(x.ties,x.maat));
  if(vast)for(let i=0;i+1<n&&vast;i++)if(!een(i))sl[i+1].forEach((t,j)=>{if(!t)return;[t.a.id,t.b.id].forEach(id=>{const w=id?sl[i].findIndex(q=>heeft(q,id)):-1;if(w>=0&&(w>>1)!==j)vast=false})});
  if(!vast){
    for(let i=n-2;i>=0;i--){
      const over=rs[i].ties.slice(),arr=Array(rs[i].maat).fill(null);
      const pak=id=>{const k=id?over.findIndex(t=>heeft(t,id)):-1;return k<0?null:over.splice(k,1)[0]};
      sl[i+1].forEach((t,j)=>{if(!t)return;if(een(i))arr[j]=pak(t.a.id)||pak(t.b.id);else{arr[2*j]=pak(t.a.id);arr[2*j+1]=pak(t.b.id)}});
      for(let j=0;j<arr.length&&over.length;j++)if(!arr[j])arr[j]=over.shift();
      sl[i]=arr;
    }
  }
  for(let i=0;i+1<n;i++)sl[i].forEach((t,j)=>{ // winnaar volgt ook uit de volgende ronde
    if(!t)return;const v=sl[i+1][een(i)?j:j>>1];
    if(!t.a.w&&!t.b.w&&v){if(heeft(v,t.a.id))t.a.w=true;else if(heeft(v,t.b.id))t.b.w=true}
    const w=t.a.w?t.a:t.b.w?t.b:null;
    if(w&&vast&&!een(i)&&(!v||!(j%2?v.b:v.a).naam)){const leeg={id:'',naam:''},nv=v||(sl[i+1][j>>1]={a:{...leeg},b:{...leeg}});nv[j%2?'b':'a']={id:w.id,naam:w.naam}}
  });
  const open=sl.findIndex(x=>x.some(t=>t&&t.a.naam&&t.b.naam&&!t.a.w&&!t.b.w)),acht=rs.findIndex(x=>x.maat<=8);
  let van=rs.findIndex(x=>x.naam===vanaf);if(van<0||van>n-2)van=open>=0?Math.min(open,Math.max(n-2,0)):Math.max(acht,0);
  const kant=k=>`<div class="r ${k.w?'w':''}"><span class="${k.naam?'':'v'}">${esc(k.naam||'nog onbekend')}</span><b>${esc(k.x??'')}</b></div>`;
  const kies=n>2?`<div class="keuze"><select data-ctx="${esc(ctx)}" aria-label="Vanaf welke ronde">${rs.slice(0,-1).map((x,i)=>`<option value="${esc(x.naam)}" ${i===van?'selected':''}>Vanaf ${esc(x.naam.toLowerCase())}</option>`).join('')}</select></div>`:'';
  return kies+`<div class="schema" data-ctx="${esc(ctx)}" tabindex="0" aria-label="Schema, veeg naar links voor de volgende rondes">${rs.slice(van).map((x,q)=>{const i=van+q;return`<section class="kol ${een(i)?'een':'twee'}"><h3>${esc(x.naam)}</h3>${sl[i].map((t,j)=>`<div class="slot"><div class="duel ${t&&t.live?'live':''}">${t?kant(t.a)+kant(t.b)+(t.sub?`<div class="k">${esc(t.sub)}</div>`:''):`<span class="k">${(v=>v&&v.a.naam&&v.b.naam)(sl[i+1]&&sl[i+1][een(i)?j:j>>1])?'vrijgeloot':'nog onbekend'}</span>`}</div></div>`).join('')}</section>`}).join('')}</div>`;
}


// ---- voetbal: naam van de ronde bij ESPN
const bekerRonde=(slug,c)=>/^final$/.test(slug)?['Finale',1,9]:/semi/.test(slug)?['Halve finales',2,8]:/quarter/.test(slug)?['Kwartfinales',4,7]:/(round|rd)-of-16/.test(slug)?['Achtste finales',8,6]:/(round|rd)-of-32/.test(slug)?['Laatste 32',16,5]:/knockout|play-?off/.test(slug)?['Tussenronde',8,5]:c==='ned.cup'&&slug==='second-round'?['Tweede ronde',16,5]:c==='ned.cup'&&slug==='first-round'?['Eerste ronde',32,4]:null;

// ---- darts: schema's en tabellen op de Engelse Wikipedia
const RONDE=[['Final','Finale',99],['Semi-finals?','Halve finales',98],['Quarter-finals?','Kwartfinales',97],['Sixth round','Zesde ronde',6],['Fifth round','Vijfde ronde',5],['Fourth round','Vierde ronde',4],['Third round','Derde ronde',3],['Second round','Tweede ronde',2],['First round','Eerste ronde',1],['Preliminary round','Voorronde',0]];
const MND={January:'januari',February:'februari',March:'maart',April:'april',May:'mei',June:'juni',July:'juli',August:'augustus',September:'september',October:'oktober',November:'november',December:'december'};
const nl=t=>t.replace(/[A-Z][a-z]+/g,w=>MND[w]||w).replace(/\bNight (\d+)/,'avond $1');
function ronde(t){for(const[re,n,o]of RONDE)if(new RegExp('^\\W*'+re+'\\b','i').test(t))return[n,o];const l=/^\W*Last (\d+)/i.exec(t);if(l)return['Voorronde, laatste '+l[1],-l[1]/1000];return[nl(t)||'Ronde',50]}
const kaal=t=>t.replace(/\{\{[^{}]*\}\}/g,'').replace(/<[^>]*>/g,' ').replace(/'{2,}/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
function schoon(t){
  return t.replace(/<!--[\s\S]*?-->/g,'').replace(/<ref[^>]*\/>/g,'').replace(/<ref[\s\S]*?<\/ref>/g,'').replace(/\{\{efn[^{}]*\}\}/gi,'')
    .replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]/g,'$1').replace(/\{\{nowrap\|(?:1=)?((?:[^{}]|\{\{[^{}]*\}\})*)\}\}/gi,'$1');
}
function speler(v){
  const m=/\{\{PDCFlag\|([^{}]*)\}\}/i.exec(v);
  if(!m)return{naam:kaal(v),gem:''};
  const d=m[1].split('|'),o={};let naam='';
  d.forEach((x,i)=>{const k=/^\s*(\w+)\s*=(.*)$/.exec(x);if(k)o[k[1]]=k[2].trim();else if(i===0)naam=x.trim()});
  if(!naam&&o.txt&&!/^\(/.test(o.txt))naam=o.txt;
  return{naam,gem:o.avg||''};
}
function dartsLees(bron,metTabel){
  const t=schoon(bron),uit=[];let kop='',h2='',vet='',br=null;
  const klaar=()=>{if(!br)return;
    for(const k in br.t){const[rd,n]=k.split('-').map(Number);if(n%2===0)continue;
      const a=speler(br.t[k]),b=speler(br.t[rd+'-'+(n+1)]||'');const leeg=!a.naam||!b.naam;
      const x=kaal(br.s[k]||''),y=kaal(br.s[rd+'-'+(n+1)]||''),[rn,ro]=ronde(br.kop[rd]||'');
      uit.push({a,b,x,y,rn,ro,dag:br.dag,vol:uit.length,leeg});
    }br=null};
  const regels=t.split('\n');
  for(let i=0;i<regels.length;i++){
    const l=regels[i],h=/^(={2,5})\s*(.*?)\s*\1\s*$/.exec(l);
    if(h){klaar();kop=kaal(h[2]);if(h[1].length===2)h2=kop;vet='';continue}
    if(/TeamBracket|RoundBracket/i.test(l)){klaar();br={t:{},s:{},kop:{},dag:/night|avond/i.test(kop)?nl(kop):''}}
    if(br){
      for(const m of l.matchAll(/RD(\d+)(?:-(team|score)0*(\d+))?\s*=\s*(.*?)(?=\s*\|\s*RD\d|$)/g)){
        if(!m[2])br.kop[m[1]]=kaal(m[4]);else(m[2]==='team'?br.t:br.s)[m[1]+'-'+m[3]]=m[4];
      }
      if(/^\s*\}\}\s*$/.test(l))klaar();
    }else if(metTabel){
      const v=/'{3}((?:Quarter|Semi)-finals|Final)'{3}/.exec(l);if(v)vet=v[1];
      if(/^\|[-}]/.test(l)||!/PDCFlag/.test(l))continue;
      const stuk=regels.slice(i,i+3).join(' ');
      const m=/^(.*?\{\{PDCFlag\|[^{}]*\}\}[^\d{}]*?)(?:\|[^|]*?)?\|\s*'*(\d+)'*\s*[–-]\s*'*(\d+)'*\s*\|+[^{]*(\{\{PDCFlag\|[^{}]*\}\})/.exec(stuk);
      if(m){const[rn,ro]=ronde(vet||kop);uit.push({a:speler(m[1]),b:speler(m[4]),x:m[2],y:m[3],rn,ro,dag:'',vol:uit.length})}
    }
  }
  klaar();
  const gezien=new Set(),ps=uit.filter(p=>{const k=[p.dag,p.rn,p.a.naam,p.b.naam,p.x,p.y].join('|');return p.leeg||!gezien.has(k)&&gezien.add(k)});
  const veld=n=>kaal(((new RegExp('\\|\\s*'+n+'\\s*=[ \\t]*(.*)').exec(t)||[])[1]||'').replace(/\{\{(?:flagathlete|PDCFlag)\|([^{}|]*)[^{}]*\}\}/gi,'$1'));
  return{ps,datum:nl(veld('dates').replace(/\s*\(.*?\)/g,'')),winnaar:veld('winner')};
}

// ---- Formule 1
const f1stat=x=>x==='Finished'?'':/^\+\d+ Lap/.test(x)?x.replace(/Laps?/,m=>m==='Lap'?'ronde':'ronden'):x==='Lapped'?'op een ronde':/retired/i.test(x)?'uitgevallen':/disq/i.test(x)?'gediskwalificeerd':/did not start/i.test(x)?'niet gestart':x;

const api={esc,nl,schemaBinnen,bekerRonde,dartsLees,f1stat};
if(typeof module==='object'&&module.exports)module.exports=api;else root.W2Sport=api;
})(typeof window!=='undefined'?window:globalThis);
