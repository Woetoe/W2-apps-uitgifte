/* Sport live — zeilen: de O-jol (Olympiajol) met de uitslagen van Thies Bosch.
   Geen bron die de app zelf kan uitlezen, dus de gegevens staan hier vast. Nieuwe uitslag? Zet hem bovenaan het jaar in UITSLAGEN
   (en een hele uitslag in SNEEKWEEK), pas BIJGEWERKT aan en draai tests/sportlive.test.js.
   Bronnen: olympiajol.nl, sneekweek.nl, kws-sneek.nl, o-jolle.de, zvbelterwiede.nl, wsvdespiegel.nl, gwvdevrijbuiter.nl,
   zvzuidlaardermeer.nl, inter24metre.org en Wikipedia (Vintage Yachting Games). Geen woonplaatsen opnemen. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const BIJGEWERKT='24 december 2026',THIES='Thies Bosch';

// [jaar, wedstrijd, plaats, {v: aantal boten, p: punten, r: plaats per race, k: klasse, o: opmerking}]
const UITSLAGEN=[
  [2026,'Sneekweek',17,{v:24,p:'116',r:'(dnc) dnc - 14 7 10 10 dnc dnc'}],
  [2026,'WK 2.4mR, Sneekermeer',64,{v:87,p:'172',k:'2.4mR'}],
  [2025,'EK, Belterwijde',5,{p:'54',r:'(21) (18) 3 3 11 17 2 3 12 3'}],
  [2025,'Sneekweek',7,{v:26,p:'32',r:'4 7 4 8 9 (dnc)'}],
  [2025,'Vrijbuiterweekend, Loosdrecht',5,{p:'18',r:'5 4 5 4',o:'voorlopige uitslag'}],
  [2025,'Zilveren Spiegel, Spiegelplas',6,{p:'32',r:'1 4 7 7 4 (ocs) 9'}],
  [2025,'NK, Zuidlaardermeer',7,{p:'39',r:'5 2 5 9 6 8 4 10'}],
  [2025,'Vlaams kampioenschap',1,{}],
  [2024,'Biercup, Belterwijde',1,{}],
  [2024,'Duits kampioenschap, Röbel',1,{v:65,p:'23'}],
  [2024,'NK, Braassemermeer',2,{}],
  [2024,'NK Sprint en ZZ Cup, Zuidlaardermeer',2,{}],
  [2023,'Herfstwedstrijden, Langweer',1,{}],
  [2023,'Sneekweek',8,{v:46,p:'23',r:'(9) 4 9 - 7 3'}],
  [2023,'NK Sprint en Zilveren Spiegel',1,{}],
  [2023,'Vlaams kampioenschap, Mol',1,{}],
  [2022,'Finale, Nieuwkoop',1,{}],
  [2022,'NK Sprint en Biercup, Belterwijde',1,{v:36}],
  [2022,'EK, Traunsee',2,{v:49}],
  [2022,'Duits kampioenschap, Berlijn',5,{v:90}],
  [2022,'Zilveren Spiegel, Spiegelplas',1,{v:36}],
  [2022,'Bossche Bollen, Den Bosch',1,{}],
  [2022,'Paashaas, Reeuwijk',1,{}],
  [2021,'Eiscup, Essen',2,{v:46}],
  [2021,'NK Sprint en Finale, Nieuwkoop',2,{}],
  [2021,'Herfstwedstrijden, Langweer',1,{p:'23',r:'7 4 (16) 2 1 1 1 2 5'}],
  [2021,'EK, Gardameer',2,{v:75}],
  [2020,'Duits kampioenschap, Steinhude',1,{v:61}],
  [2020,'EK, Braassemermeer',2,{v:66}],
  [2020,'NK, Grevelingen',2,{v:65}],
  [2020,'Sneeker Zeil Olympiade',4,{v:38,p:'6',r:'3 3 (dnc)',o:'jaar afgeleid uit de datum op de uitslag'}],
  [2020,'ZZ Cup, Zuidlaardermeer',1,{v:43}],
  [2019,'NK',1,{}],
  [2019,'NK Sprint',1,{}],
  [2019,'EK',3,{}],
  [2019,'Duits kampioenschap',2,{}],
  [2019,'Oostenrijks kampioenschap',2,{}],
  [2019,'Bossche Bollen, Den Bosch',1,{v:33}],
  [2019,'ZZ Cup, Zuidlaardermeer',1,{}],
  [2018,'Vintage Yachting Games, Hellerup',1,{}],
  [2018,'Finale, Nieuwkoop',2,{}],
  [2016,'Sneekweek',3,{v:26,p:'17',r:'4 5 2 4 2 (dnc)',o:'jaar afgeleid uit de datum op de uitslag'}],
  [2015,'EK, Sneek',11,{p:'70',r:'3 3 5 6 2 2 2 (dnf) (dnf) dnc'}],
  [2015,'Sneekweek',3,{p:'27',r:'6 1 2 (18) 18'}],
  [2015,'NK Sharpie, met Jan Joost Versteeg',21,{p:'118',r:'22 8 20 18 18 (dnc) dnc',k:'Sharpie'}],
  [2015,'Openingswedstrijden, Sneek',4,{v:30,p:'11',r:'7 3 1',o:'jaar afgeleid uit de datum op de uitslag'}],
  [2014,'Sneekweek',4,{p:'32',r:'10 1 12 (dns) 1 8'}],
  [2014,'ZZ Cup, Zuidlaardermeer',1,{}],
  [2012,'Vintage Yachting Games, Comomeer',3,{}],
  [2012,'Sneekweek',2,{p:'19',r:'3 7 2 5 2 (15)'}],
  [2011,'Sneekweek',7,{p:'33',r:'(36) 6 5 14 8'}]
];

// Hele uitslag per jaar: zeilnummer|naam|punten|races
const SNEEKWEEK={
2026:`715|Paul Dijkstra|11|1 2 - 1 3 (9) 2 1 1
651|Wessel Kuik|17|2 5 - 4 1 2 1 (dsq) 2
31|Onno Yntema|36|(dnc) 6 - 9 5 6 4 3 3
671|Luut de Zee|41|3 4 - 5 (dns) 12 3 6 8
22|Klaas Westerdijk|43|12 10 - 3 (dnc) 4 6 4 4
18|Frank Hänsgen|46|10 1 - 8 9 1 8 9 (dnc)
644|Bart de Zee|49|9 7 - 10 4 7 (13) 5 7
694|Fedde Sonnema|50|8 9 - 6 (10) 8 5 8 6
713|Wilco Aukes|56|4 3 - 2 6 5 11 (dnc) dnc
581|Klaas Weissenbach|64|6 17 - 13 2 15 9 2 (dnc)
18|Ton Op de Weegh|79|7 (dnc) - 11 8 3 16 dnc 9
709|Sybrand Vochteloo|87|19 8 - 12 16 20 7 (dnc) 5
595|Doeke Zwart|88|11 11 - 16 15 (ufd) 14 10 11
561|Mark Bosma|97|13 18 - 19 13 13 (22) 11 10
6|Quintus Lampe|113|16 (dnc) - 20 11 17 12 dnc 12
631|Geert Couperus|115|15 15 - (dnc) 14 19 20 7 dnc
8|Thies Bosch|116|(dnc) dnc - 14 7 10 10 dnc dnc
612|Timo Weda|118|14 12 - 7 (dnc) 16 19 dnc dnc
680|Arno Start|118|17 14 - 18 19 14 23 13 (dnc)
3|Harry Voss|124|18 16 - 17 12 21 15 (dnc) dnc
609|Erik Jan Mulder|130|20 19 - 21 18 22 18 12 (dnc)
64|Volker Kirstein|135|(dnc) dnc - 15 17 11 17 dnc dnc
577|Pier Thomas Meintema|143|5 13 - (dnc) dnc dnc dnc dnc dnc
563|Hans de Haas|160|21 (dnc) - dnc dnc 18 21 dnc dnc`,
2025:`651|Wessel Kuik|12|3 (6) 5 2 1 1
713|Wilco Aukes|12|1 (dnc) 2 3 2 4
17|Jan ten Hoeve|16|7 5 1 1 (8) 2
31|Onno Yntema|18|2 4 (7) 4 5 3
671|Luut de Zee|28|(15) 1 3 10 7 7
513|Wouter Sonnema|29|9 2 6 9 3 (dnc)
8|Thies Bosch|32|4 7 4 8 9 (dnc)
577|Pier Thomas Meintema|39|8 11 9 5 (dnc) 6
644|Bart de Zee|41|(14) 8 12 12 4 5
694|Fedde Sonnema|46|10 (16) 8 7 12 9
17|Ton Op de Weegh|49|6 12 10 (dnc) 10 11
709|Sybrand Vochteloo|53|11 9 (15) 14 11 8
612|Timo Weda|61|5 10 13 6 (dnc) ocs
693|Wim van der Wal|72|(19) 14 11 18 14 15
11|Cock van der Leden|73|16 15 (dnc) 15 17 10
631|Geert Couperus|77|17 (dsq) 16 11 6 ocs
3|Harry Voss|84|13 3 14 (dnc) dnc dnc
585|Cor Visser|85|(23) 18 22 19 13 13
533|Ronald Leusink|87|18 20 (24) 16 15 18
680|Arno Start|89|(dnc) 21 19 13 19 17
16|Joep ten Brink|90|22 17 17 (dnc) 22 12
609|Erik Jan Mulder|94|(dnc) 22 18 17 18 19
22|Klaas Westerdijk|95|12 13 (dnc) dnc 16 dnc
618|Wim Bech|96|(24) 19 23 20 20 14
626|Henk Kuiper|103|21 23 20 (dnc) 23 16
21|Jan Tekstra|110|20 (dnc) 21 21 21 dnc`,
2023:`7|Jan ten Hoeve|6|
671|Luut de Zee|14|
593|Wilco Aukes|22|
66|Henri Boere|22|
3|Harry Voss|22|
581|Klaas Weissenbach|23|
644|Bart de Zee|23|
8|Thies Bosch|23|(9) 4 9 - 7 3
17|Ton Op de Weegh|23|
631|Sybrand Vochteloo|37|`
};
const DEEL={2023:'De eerste tien van 46 boten.'};

// Jaarranglijst van de Nederlandse O-jolklasse: top 3 per jaar
const RANGLIJST=[
  [2026,'Wessel Kuik','Onno Yntema','Luut de Zee'],
  [2024,THIES,'Jan ten Hoeve','Onno Yntema'],[2023,THIES,'Jan ten Hoeve','Jan Willem van den Hondel'],
  [2022,THIES,'Jan ten Hoeve','Jan Willem van den Hondel'],[2021,THIES,'Onno Yntema','Joop de Jong'],
  [2020,THIES,'Joop de Jong','Onno Yntema'],[2019,THIES,'Luuk Kuijper','Onno Yntema'],
  [2018,THIES,'Jan Willem van den Hondel','Jan ten Hoeve'],[2017,'Jan ten Hoeve',THIES,'Ton op de Weegh'],
  [2016,'Wessel Kuik','Onno Yntema','Ton op de Weegh'],[2015,'Onno Yntema',THIES,'Ton op de Weegh'],
  [2014,'Ton op de Weegh',THIES,'Jan ten Hoeve'],[2013,'Rob Wapenaar','Ton op de Weegh',THIES],
  [2012,'Stefan de Vries','Wessel Kuik','Henk de Groot'],[2011,'Ton op de Weegh','Wessel Kuik','Jan Willem van den Hondel'],
  [2010,'Martin Baas','Ton op de Weegh','Herman van Eijk']
];

// Wedstrijden van 2027: begin (MMDD), eind (MMDD), naam, plaats, telt mee voor de ranglijst
const KALENDER=[
  ['0110','0110','Nieuwjaarswedstrijden','Nederhorst den Berg'],['0214','0214','Wintercup','Ertveldplas, Den Bosch'],
  ['0327','0328','Paashaas','Reeuwijkse Plassen'],['0403','0404','Ruhr-Pokal','Baldeneysee, Essen'],
  ['0410','0411','NK Sprint','Belterwijde',1],['0417','0418','Openingswedstrijden KWS','Sneekermeer'],
  ['0424','0425','Voorjaarswedstrijden','Heegermeer',1],['0501','0502','Gouwe Ouwe','Kralingen',1],
  ['0506','0509','Kleine Sneekweek','Sneekermeer'],['0515','0516','Fries kampioenschap','Grou'],
  ['0522','0523','Vlaams kampioenschap','Zilvermeer, België',1],['0529','0530','Bossche Bollen','Ertveldplas, Den Bosch'],
  ['0605','0606','Summerregatta','Braassemermeer'],['0612','0613','Zilveren Spiegel','Spiegelplas, Nederhorst den Berg',1],
  ['0618','0620','Oostenrijks kampioenschap','Wolfgangsee, Oostenrijk',1],['0624','0627','EK','Attersee, Oostenrijk',1],
  ['0703','0704','Vrijbuiterweekend','Loosdrecht'],['0710','0711','Goldcup (onder voorbehoud)','Vinkeveense Plassen',1],
  ['0721','0725','Kaagweek','Kagerplassen'],['0807','0812','Sneekweek','Sneekermeer'],
  ['0828','0829','ZZ Cup','Zuidlaardermeer, Kropswolde',1],['0902','0905','NK','Workum',1],
  ['0915','0918','Duits kampioenschap','Schwerin, Duitsland',1],['0918','0919','Herfstwedstrijden','Langweer'],
  ['1002','1003','Biercup','Belterwijde',1],['1009','1010','Bossche 5','Ertveldplas, Den Bosch'],
  ['1016','1017','Finale','Nieuwkoop',1],['1111','1112','Eiscup','Baldeneysee, Essen'],
  ['1113','1114','Oliebollen','Zuidlaardermeer, Kropswolde'],['1127','1128','Boterletter','Kralingse Plas']
].map(([a,b,naam,plaats,telt])=>({van:'2027-'+a.slice(0,2)+'-'+a.slice(2),tot:'2027-'+b.slice(0,2)+'-'+b.slice(2),naam,plaats,telt:!!telt}));

const VIEWS={thies:'Thies',sneekweek:'Sneekweek',ranglijst:'Jaarranglijst',kalender:'Kalender 2027'};
const MND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const wanneer=w=>{const[,m,d]=w.van.split('-').map(Number),[,n,e]=w.tot.split('-').map(Number);return w.van===w.tot?d+' '+MND[m-1]:m===n?d+'–'+e+' '+MND[m-1]:d+' '+MND[m-1]+' – '+e+' '+MND[n-1]};
const medaille=p=>p===1?'🥇':p===2?'🥈':p===3?'🥉':'';
const rij=(a,b,c,sub)=>`<div class="f1"><span>${a}</span><span>${b}</span><b>${c}</b>${sub?`<span></span><span class="k">${sub}</span><span></span>`:''}</div>`;
const UITLEG='Laagste punten wint. Tussen haakjes telt niet mee. dnc, dns, dnf, ocs, ufd en dsq: niet gevaren, niet uitgevaren, te vroeg gestart of gediskwalificeerd.';
const knop=(url,t)=>`<button type="button" class="btn q" data-link="${url}">${t}</button>`;

function thies(){
  const jaren=[...new Set(UITSLAGEN.map(u=>u[0]))],n=p=>UITSLAGEN.filter(u=>u[2]===p).length;
  return{titel:`${UITSLAGEN.length} uitslagen van Thies Bosch gevonden: ${n(1)} keer eerste, ${n(2)} keer tweede en ${n(3)} keer derde.`,
    uitleg:'O-jol, tenzij er een andere boot bij staat. Alleen wat openbaar te vinden was, dus niet elke wedstrijd staat erbij.',
    groepen:jaren.map((j,i)=>({kop:String(j),dicht:i>2,items:UITSLAGEN.filter(u=>u[0]===j).map(([,naam,p,x],q)=>({id:j+'-'+q,sig:'',html:rij(medaille(p),esc(naam),p+'e'+(x.v?' van '+x.v:''),
      [x.k,x.p&&x.p+' punten',x.r&&'races: '+x.r,x.o].filter(Boolean).map(esc).join(' · '))}))}))};
}
function sneekweek(jaar){
  const j=SNEEKWEEK[jaar]?jaar:'2026';
  return{titel:'Sneekweek '+j+', Olympiajol'+(j==='2023'?'':' A'),uitleg:(DEEL[j]?DEEL[j]+' ':'')+UITLEG,groepen:[],
    html:SNEEKWEEK[j].split('\n').map((l,i)=>{const[nr,naam,pt,r]=l.split('|');return`<div class="rij${naam===THIES?' volg':''}">${rij(i+1,esc(naam),pt+' pt','zeil '+nr+(r?' · '+esc(r):''))}</div>`}).join('')+knop('https://www.sneekweek.nl/uitslagen/','Uitslagen op sneekweek.nl')};
}
function ranglijst(){
  const h=n=>n===THIES?`<strong>${THIES}</strong>`:esc(n),w=RANGLIJST.filter(r=>r[1]===THIES).length;
  return{titel:`Jaarranglijst O-jol. Thies won hem ${w} keer op rij, van 2018 tot en met 2024.`,uitleg:'In 2026 stond Thies niet bij de eerste tien; die stand is nog voorlopig. De top 3 van 2025 is niet gevonden.',groepen:[],
    html:RANGLIJST.map(r=>`<div class="rij${r.includes(THIES)?' volg':''}"><div class="kop" style="margin:0 0 4px">${r[0]}</div>${r.slice(1).map((n,i)=>`<div>${medaille(i+1)} ${h(n)}</div>`).join('')}</div>`).join('')+knop('https://www.olympiajol.nl/','Naar olympiajol.nl')};
}
function kalender(vandaag){
  const komt=KALENDER.filter(w=>w.tot>=vandaag),i=w=>w.van<=vandaag&&w.tot>=vandaag;
  return{titel:komt.length?'Nog '+komt.length+' O-jolwedstrijden in 2027.':'Alle wedstrijden van 2027 zijn geweest.',uitleg:'Of Thies meedoet, staat er niet bij. ★ telt mee voor de jaarranglijst.',groepen:[],
    html:komt.map((w,q)=>`<div class="rij${i(w)||q===0?' volg':''}"><div class="r"><span>${esc(w.naam)}${w.telt?' ★':''}</span><b>${wanneer(w)}</b></div><div class="k">${esc(w.plaats)}${i(w)?' · <span class="live">nu bezig</span>':q===0?' · eerstvolgende':''}</div></div>`).join('')+knop('https://ojol-site.e-captain.nl/activiteiten','Kalender van de O-jolklasse')};
}
function zeilen(view,jaar,vandaag){
  const d=view==='sneekweek'?sneekweek(String(jaar)):view==='ranglijst'?ranglijst():view==='kalender'?kalender(vandaag):thies();
  return{live:false,vast:true,html:'',...d,bronTekst:'Bron: O-jolklasse, Sneekweek en de zeilverenigingen. Bijgewerkt op '+BIJGEWERKT+'; nieuwe uitslagen komen met een update van de app.'};
}
const api={UITSLAGEN,SNEEKWEEK,RANGLIJST,KALENDER,VIEWS,THIES,wanneer,zeilen};
if(typeof module==='object'&&module.exports)module.exports=api;else root.W2Zeilen=api;
})(typeof window!=='undefined'?window:globalThis);
