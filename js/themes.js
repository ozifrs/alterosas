/* Alterosas: languages, themes, measures and scores. */
(function(){
'use strict';
const P=window.P=window.P||{};
/* ---------- language: T('English','Português') gives the one in use */
P.lang='pt';const T=P.T=(en,pt)=>P.lang==='en'?en:pt;
const NF={};const nf=(d,min=0)=>{const k=P.lang+d+min;return NF[k]||(NF[k]=new Intl.NumberFormat(P.lang==='en'?'en-US':'pt-BR',{maximumFractionDigits:d,minimumFractionDigits:min}))};
P.int=v=>v==null?'–':nf(0).format(Math.round(v));P.num=(v,d=1)=>v==null?'–':nf(d).format(v);P.fix=(v,d)=>v==null?'–':nf(d,d).format(v);
/* 1.234.567 -> 1,23 milhão / 1.23 million */
P.short=v=>{if(v==null)return'–';if(Math.abs(v)>=999500&&Math.abs(v)<1e6)v=Math.sign(v)*1e6;const a=Math.abs(v),f=(x,en,pt,pts)=>nf(x>=100?0:x>=10?1:2).format(x)+' '+T(en,Math.abs(x)<2?pt:pts);return a>=1e12?f(v/1e12,'trillion','trilhão','trilhões'):a>=1e9?f(v/1e9,'billion','bilhão','bilhões'):a>=1e6?f(v/1e6,'million','milhão','milhões'):a>=1e4?nf(a>=1e5?0:1).format(v/1e3)+T('k',' mil'):nf(a<10?1:0).format(v)};
/* the same in as few letters as possible, for labels on the map */
P.tiny=v=>{if(v==null)return'–';if(Math.abs(v)>=999500&&Math.abs(v)<1e6)v=Math.sign(v)*1e6;const a=Math.abs(v);return a>=1e9?nf(a>=1e10?0:1).format(v/1e9)+T('B',' bi'):a>=1e6?nf(a>=1e8?0:1).format(v/1e6)+T('M',' mi'):a>=1e3?nf(a>=1e4?0:1).format(v/1e3)+T('k',' mil'):nf(a<10?1:0).format(v)};
P.ord=n=>{if(P.lang!=='en')return P.int(n)+'º';const a=n%100,b=n%10;return P.int(n)+(a>10&&a<14?'th':b===1?'st':b===2?'nd':b===3?'rd':'th')};
/* a figure of a measure with its unit in words */
P.full=(q,v)=>q.f(v)+(q.un&&v!=null?' '+T(q.un[0],q.un[1]):'');
const pc=v=>P.num(v,Math.abs(v)<10?1:0)+'%',rs=v=>'R$ '+P.int(v);

/* ---------- colour ramps, light to dark, one hue each */
const R=P.RAMP={economia:['#FFF3CF','#FADF93','#F0C04F','#DB9A22','#B47312','#844E0C','#573206'],campo:['#F1F6D8','#D9E8A4','#B6D368','#8AB73A','#629523','#416F18','#264A10'],industria:['#FDEBDD','#F9CBAA','#F1A273','#E07743','#BC5322','#8B3813','#5B210A'],escola:['#E0F4F4','#B2E1E2','#79C8CB','#3FA7AE','#1F838C','#0F5F68','#063E46'],cultura:['#FBE8F1','#F4C2D9','#E794BA','#D3619A','#B03779','#821F58','#561039'],natureza:['#E8F4E0','#C5E3B5','#96CB84','#61AC59','#378A3E','#1D672C','#0D451C'],vida:['#ECEBFA','#CFCBF1','#AAA3E3','#8579D0','#6353B5','#463890','#2C2166'],gente:['#E4EEF8','#BED6EE','#90B9E0','#5E97CF','#3375B5','#175692','#0A3866'],cafe:['#F6EADB','#E8CBA6','#D3A472','#B67A46','#8F5729','#663A18','#40220C'],terra:['#FBEEE5','#F3D0B9','#E4A889','#CC7D58','#A95531','#7D361A','#4F1D0B'],split:['#8A4A12','#BE7B36','#E2BB87','#E9E8E2','#9CCDC6','#3F9C93','#0A6860']};

/* ---------- themes: id, icon, colour, measures */
P.THEMES=[
 {id:'economia',ic:'coins',c:'#B9770E',n:['Economy','Economia'],m:['gpc','sal','inc','emp','gdp','gini','sector']},
 {id:'campo',ic:'tractor',c:'#5F8420',n:['Farming','Campo'],m:['cofkm','mlkkm','akm','apc','ash','crop','pas']},
 {id:'industria',ic:'gears',c:'#BC5322',n:['Industry','Indústria'],m:['ipc','ish']},
 {id:'escola',ic:'flask',c:'#17767F',n:['Learning','Saber'],m:['ideb','lit','deg','enr','rnd']},
 {id:'cultura',ic:'mask',c:'#B03779',n:['Culture','Cultura'],m:['cul','mus','since']},
 {id:'natureza',ic:'park',c:'#2B7D3F',n:['Nature','Natureza'],m:['elev','nat','nch','time','basin','biome','prot']},
 {id:'vida',ic:'heart',c:'#6353B5',n:['Living','Bem viver'],m:['hdi','exp','mi','sew','wat','tra']},
 {id:'gente',ic:'person',c:'#3375B5',n:['People','Gente'],m:['grid','dens','grow','med','urb','race']}];
P.theme=id=>P.THEMES.find(t=>t.id===id);
P.BASIN={sf:['São Francisco','#D9A13C'],do:['Doce','#C2543A'],je:['Jequitinhonha','#7C5CA8'],mu:['Mucuri','#2E8B7B'],ps:['Paraíba do Sul','#3C74B6'],ib:['Itabapoana','#B23B6E'],pn:['Paranaíba','#6C9C38'],gr:['Grande','#2E8CA6'],pi:['Piracicaba','#8E6A4C'],sm:['São Mateus','#D67B98'],pa:['Pardo','#9DAA3C'],le:[['Small eastern rivers','Rios do leste'],'#868C96']};
const bn=k=>{const n=P.BASIN[k][0];return Array.isArray(n)?n:[n,n]};

/* ---------- measures. num/den give one figure per municipality and, added up, per region */
P.defineMeasures=()=>{
  const D=P.D,V=D.T,pop=m=>V.p26[m],p22=m=>V.p22[m],one=k=>m=>V[k][m],share=(k,w)=>({num:m=>V[k][m]==null||!w(m)?null:V[k][m]*w(m),den:w}),area=m=>V.km[m];
  const M=P.M={
  gpc:{n:['GDP per person','PIB por habitante'],l:['R$ a year, 2023','R$ por ano, 2023'],d:['GDP of 2023 divided by the people counted in the 2022 census','PIB de 2023 dividido pela população do Censo 2022'],num:m=>V.gdp[m]==null?null:V.gdp[m]*1000,den:p22,f:rs,t:P.tiny,b:[15e3,19e3,24e3,31e3,45e3,7e4],s:'IBGE',sc:1},
  sal:{un:['min. wages','sal. mín.'],n:['Average formal wage','Salário médio formal'],l:['In minimum wages, 2024','Em salários mínimos, 2024'],...share('sal',m=>V.emp[m]||0),av:1,f:v=>P.fix(v,1),b:[1.5,1.7,1.9,2.1,2.4,3],s:'IBGE',sc:1},
  inc:{n:['Income of household heads','Renda dos responsáveis'],l:['R$ a month, 2022','R$ por mês, 2022'],...share('inc',p22),av:1,f:rs,t:P.tiny,b:[1450,1650,1900,2150,2450,2900],s:'IBGE, Censo 2022',sc:1},
  emp:{un:['per 100 people','por 100 hab.'],n:['People at work in companies','Pessoas ocupadas em empresas'],l:['Per 100 people, 2024','Por 100 habitantes, 2024'],num:one('emp'),den:pop,k:100,f:v=>P.num(v,1),b:[10,13,16,20,26,36],s:'IBGE, CEMPRE 2024',sc:1},
  gdp:{n:['Total GDP','PIB total'],l:['R$ a year, 2023. Not adjusted for size','R$ por ano, 2023. Sem ajuste por tamanho'],num:m=>V.gdp[m]==null?null:V.gdp[m]*1000,f:v=>'R$ '+P.short(v),t:P.tiny,b:[7e7,12e7,25e7,6e8,2e9,1e10],s:'IBGE'},
  gini:{n:['Income inequality','Desigualdade de renda'],l:['Gini index, 2010. Higher is more unequal','Índice de Gini, 2010. Maior é mais desigual'],...share('gini',p22),k:.01,av:1,f:v=>P.fix(v,2),b:[.41,.44,.47,.5,.53,.57],s:'Atlas Brasil',low:1,sc:1},
  sector:{n:['Main sector','Setor principal'],l:['Largest share of value added, 2021','Maior parte do valor adicionado, 2021'],cat:[['Farming','Agropecuária'],['Industry','Indústria'],['Services','Serviços'],['Government','Administração pública']],c:['#7FA82E','#D0622B','#3375B5','#8A7CC9'],get:m=>{const a=V.va.map(q=>q[m]);return a[0]==null?null:a.indexOf(Math.max(...a))},s:'IBGE'},
  cofkm:{n:['Coffee','Café'],l:['Kilos per hectare of the whole territory, 2025','Quilos por hectare de todo o território, 2025'],d:['Coffee harvested in 2025 divided by the area of the municipality','Café colhido em 2025 dividido pela área do município'],num:m=>V.cof[m]*1000,den:m=>V.km[m]*100,f:v=>P.num(v,v<10?1:0)+' kg/ha',t:v=>P.num(v,v<10?1:0),b:[.05,5,20,60,130,260],r:'cafe',s:'IBGE, PAM 2025'},
  mlkkm:{n:['Milk','Leite'],l:['Litres per hectare of the whole territory, 2025','Litros por hectare de todo o território, 2025'],d:['Milk of 2025 divided by the area of the municipality','Leite de 2025 dividido pela área do município'],num:m=>V.mlk[m]*1000,den:m=>V.km[m]*100,f:v=>P.num(v,v<10?1:0)+' L/ha',t:v=>P.num(v,0),b:[30,80,140,220,350,600],r:'gente',s:'IBGE, PPM 2025'},
  akm:{n:['Farm output per km²','Agro por km²'],l:['R$ thousand a year, 2021','Mil R$ por ano, 2021'],d:['Value added by farming divided by the area','Valor adicionado da agropecuária dividido pela área'],num:m=>V.va[0][m],den:area,f:v=>'R$ '+P.num(v,v<10?1:0)+T('k',' mil'),t:v=>P.num(v,v<10?1:0),b:[20,40,65,100,180,300],s:'IBGE',sc:1},
  apc:{n:['Farm output per person','Agro por habitante'],l:['R$ a year, 2021','R$ por ano, 2021'],d:['Value added by farming divided by the people of the 2022 census','Valor adicionado da agropecuária dividido pela população do Censo 2022'],num:m=>V.va[0][m]==null?null:V.va[0][m]*1000,den:p22,f:rs,t:P.tiny,b:[800,1700,2800,4500,8e3,15e3],s:'IBGE',sc:1},
  ash:{n:['Farming share','Peso do agro'],l:['Of the local economy, 2021','Na economia local, 2021'],num:m=>V.va[0][m]==null?null:Math.max(0,V.va[0][m]),den:m=>V.va.reduce((a,q)=>a+Math.max(0,q[m]||0),0),k:100,f:pc,b:[5,10,15,21,28,38],s:'IBGE'},
  crop:{n:['Cropland','Lavouras'],l:['Share of the land, 2025','Parte do território, 2025'],...share('crop',area),f:pc,b:[.3,1.5,5,12,24,40],s:'MapBiomas'},
  pas:{n:['Pasture','Pastagem'],l:['Share of the land, 2025','Parte do território, 2025'],...share('pas',area),f:pc,b:[20,32,43,53,63,74],s:'MapBiomas'},
  ipc:{n:['Industry per person','Indústria por habitante'],l:['R$ a year, 2021','R$ por ano, 2021'],d:['Value added by industry, mining included, divided by the people of the 2022 census','Valor adicionado da indústria, com a mineração, dividido pela população do Censo 2022'],num:m=>V.va[1][m]==null?null:Math.max(0,V.va[1][m])*1000,den:p22,f:rs,t:P.tiny,b:[500,1000,2e3,4500,12e3,4e4],s:'IBGE',sc:1},
  ish:{n:['Industry share','Peso da indústria'],l:['Of the local economy, 2021','Na economia local, 2021'],num:m=>V.va[1][m]==null?null:Math.max(0,V.va[1][m]),den:m=>V.va.reduce((a,q)=>a+Math.max(0,q[m]||0),0),k:100,f:pc,b:[4,6,10,18,30,50],s:'IBGE'},
  ideb:{n:['School quality','Qualidade das escolas'],l:['IDEB 2025, public schools, 0 to 10','IDEB 2025, rede pública, de 0 a 10'],d:['Average of the two stages of primary school','Média dos anos iniciais e finais do fundamental'],...share('ideb',pop),av:1,f:v=>P.fix(v,1),b:[5.2,5.5,5.8,6,6.25,6.5],s:'INEP',sc:1},
  lit:{n:['Literacy','Alfabetização'],l:['People aged 15 and over, 2022','Pessoas de 15 anos ou mais, 2022'],...share('lit',p22),f:pc,b:[80,85,89,92,94,96],s:'IBGE, Censo 2022',sc:1},
  deg:{n:['Adults with a degree','Adultos com ensino superior'],l:['Aged 25 and over, 2010','Com 25 anos ou mais, 2010'],...share('deg',p22),av:1,f:pc,b:[3.2,4.2,5.2,6.4,8.5,12],s:'Atlas Brasil',sc:1},
  enr:{un:['per 100 people','por 100 hab.'],n:['University students','Estudantes universitários'],l:['Per 100 people, 2025','Por 100 habitantes, 2025'],d:['Students enrolled in on-site courses. Distance learning is left out','Matrículas em cursos presenciais. A educação a distância fica de fora'],num:one('enr'),den:pop,k:100,f:v=>P.num(v,1),b:[.01,.5,1.2,2.5,5,9],s:'INEP',sc:1},
  rnd:{un:['per 100,000','por 100 mil hab.'],n:['Research organisations','Organizações de pesquisa'],l:['Per 100,000 people, 2024','Por 100 mil habitantes, 2024'],d:['Companies and other units in research and development','Empresas e outras unidades de pesquisa e desenvolvimento'],num:one('rnd'),den:pop,k:1e5,f:v=>P.num(v,1),b:[.01,2,4,8,14,25],s:'IBGE, CEMPRE 2024',sc:1},
  cul:{un:['per 10,000','por 10 mil hab.'],n:['Cultural organisations','Organizações culturais'],l:['Per 10,000 people, 2024','Por 10 mil habitantes, 2024'],d:['Companies and other units in 15 classes of cultural activity','Empresas e outras unidades em 15 classes de atividade cultural'],num:one('cul'),den:pop,k:1e4,f:v=>P.num(v,1),b:[.5,1.5,2.6,4,6,9],s:'IBGE, CEMPRE 2024',sc:1},
  mus:{un:['per 100,000','por 100 mil hab.'],n:['Museums','Museus'],l:['Open, per 100,000 people, 2026','Abertos, por 100 mil habitantes, 2026'],num:one('mus'),den:pop,k:1e5,f:v=>P.num(v,1),b:[.01,3,6,10,18,30],s:'Ibram, MuseusBR',sc:1},
  since:{n:['First on the map','Primeira vez no mapa'],l:['First year on IBGE’s maps of municipalities','Primeiro ano nos mapas de municípios do IBGE'],d:['IBGE’s maps are from 1872, 1900, 1911, 1920, 1933, 1940 and later censuses, so a town can be older than its first map','Os mapas do IBGE são de 1872, 1900, 1911, 1920, 1933, 1940 e dos censos seguintes; uma cidade pode ser mais antiga que o primeiro mapa'],get:one('since'),f:v=>String(v),t:v=>String(v),b:[1900,1915,1935,1945,1955,1965],rv:1,s:'IBGE'},
  elev:{n:['Altitude','Altitude'],l:['Metres above sea level','Metros acima do nível do mar'],b:[300,500,700,900,1100,1400],r:'terra',cell:i=>P.binOf([300,500,700,900,1100,1400],D.elev[i]*12),f:v=>P.int(v)+' m',num:m=>V.alt[m],t:v=>P.int(v),av:1,mt:['Altitude of the town','Altitude da sede'],s:'Global Map'},
  nat:{n:['Native vegetation','Vegetação nativa'],l:['Share of the land, 2025','Parte do território, 2025'],...share('nat25',area),f:pc,b:[15,21,27,36,50,68],s:'MapBiomas',sc:1},
  nch:{un:['points','pontos'],n:['Change since 1985','Mudança desde 1985'],l:['Native vegetation, percentage points','Vegetação nativa, em pontos percentuais'],num:m=>(V.nat25[m]-V.nat85[m])*area(m),den:area,f:v=>(v>0?'+':'')+P.num(v,1),b:[-24,-12,-3,1,4,8],r:'split',s:'MapBiomas',neg:1},
  time:{n:['Land cover over the years','Uso da terra ao longo dos anos'],l:['1985 to 2025','De 1985 a 2025'],time:1,s:'MapBiomas'},
  basin:{n:['River basins','Bacias dos rios'],l:['Where the rain ends up','Para onde vai a chuva'],cat:D.basins.map(bn),c:D.basins.map(k=>P.BASIN[k][1]),cell:i=>{const b=D.flow[i]>>3&15;return b?b-1:null},s:'IBGE, Global Map',words:1},
  biome:{n:['Biomes','Biomas'],l:['Minas has three','Minas tem três'],cat:[['Caatinga','Caatinga'],['Cerrado','Cerrado'],['Atlantic Forest','Mata Atlântica']],c:['#DE7B3C','#D9A92B','#4E9B4A'],cell:i=>{const b=D.biome[i];return b>=2&&b<=4?b-2:null},s:'IBGE',words:1},
  prot:{n:['Protected land','Áreas protegidas'],l:['Parks, reserves and traditional territories','Parques, reservas e territórios tradicionais'],cat:[['Conservation unit','Unidade de conservação'],['Indigenous land','Terra indígena'],['Quilombola area','Área quilombola']],c:['#2E9A5E','#D9822B','#2F74BD'],cell:i=>D.ti[i]?1:D.uc[i]?0:D.ql[i]?2:null,s:'MMA, FUNAI, INCRA'},
  hdi:{n:['Human development','Desenvolvimento humano'],l:['Municipal HDI, 2010','IDHM, 2010'],...share('hdi',p22),k:.001,av:1,f:v=>P.fix(v,3),t:v=>P.fix(v,2),b:[.605,.635,.66,.68,.705,.735],s:'Atlas Brasil',sc:1},
  exp:{un:['years','anos'],n:['Life expectancy','Expectativa de vida'],l:['Years at birth, 2010','Anos ao nascer, 2010'],...share('exp',p22),av:1,f:v=>P.fix(v,1),b:[72,73,74,75,76,77],s:'Atlas Brasil',sc:1},
  mi:{un:['per 1,000','por mil'],n:['Infant mortality','Mortalidade infantil'],l:['Deaths per 1,000 births, 2025','Óbitos por mil nascidos vivos, 2025'],d:['In small towns one death changes the rate a lot. Towns without a figure are left blank','Em cidades pequenas, uma única morte muda muito a taxa. Municípios sem número ficam em branco'],...share('mi',pop),av:1,f:v=>P.num(v,1),b:[6,10,14,18,25,40],s:'IBGE',low:1},
  sew:{n:['Sewer network','Rede de esgoto'],l:['Homes connected, 2022','Domicílios ligados, 2022'],...share('sew',p22),f:pc,b:[28,46,60,72,82,91],s:'IBGE, Censo 2022',sc:1},
  wat:{n:['Mains water','Água da rede'],l:['Homes supplied, 2022','Domicílios atendidos, 2022'],...share('wat',p22),f:pc,b:[52,64,73,80,87,93],s:'IBGE, Censo 2022',sc:1},
  tra:{n:['Rubbish collection','Coleta de lixo'],l:['Homes served, 2022','Domicílios atendidos, 2022'],...share('tra',p22),f:pc,b:[62,75,84,91,95,98],s:'IBGE, Censo 2022',sc:1},
  grid:{n:['Where people live','Onde as pessoas moram'],l:['People in each hexagon, 2022','Pessoas em cada hexágono, 2022'],d:['IBGE’s census grid, added up to hexagons of 5 km²','Grade estatística do Censo, somada em hexágonos de 5 km²'],b:[10,30,80,250,1000,5000],cell:i=>{const v=D.pop[i];return v<1?null:P.binOf([10,30,80,250,1000,5000],v)},none:['Nobody','Ninguém'],f:P.int,s:'IBGE, Censo 2022'},
  dens:{un:['per km²','por km²'],n:['Population density','Densidade populacional'],l:['People per km², 2026','Habitantes por km², 2026'],num:pop,den:area,f:v=>P.num(v,v<10?1:0),t:P.tiny,b:[6,12,20,32,60,200],s:'IBGE'},
  grow:{n:['Population change','Variação da população'],l:['2022 census to 2026 estimate','Do Censo 2022 à estimativa de 2026'],num:m=>V.p22[m]?V.p26[m]-V.p22[m]:null,den:p22,k:100,f:v=>(v>0?'+':'')+P.num(v,1)+'%',b:[-2,-1,0,2,4,6.5],r:'split',s:'IBGE',neg:1},
  med:{un:['years','anos'],n:['Median age','Idade mediana'],l:['Years, 2022','Anos, 2022'],...share('med',p22),av:1,f:v=>P.fix(v,1),b:[34,36,37.5,39,40.5,42.5],s:'IBGE, Censo 2022'},
  urb:{n:['Urban population','População urbana'],l:['Share of people, 2022','Parte dos habitantes, 2022'],...share('urb',p22),f:pc,b:[45,58,69,79,88,95],s:'IBGE, Censo 2022'},
  race:{n:['Largest colour or race group','Maior grupo de cor ou raça'],l:['Self-declared, 2022','Autodeclarada, 2022'],cat:[['White','Branca'],['Black','Preta'],['Asian descent','Amarela'],['Brown (parda)','Parda'],['Indigenous','Indígena']],c:['#3F78C4','#6A3FA0','#C9A21A','#D0702C','#2C8F5B'],get:m=>{const a=V.race.map(q=>q[m]);return a[0]==null?null:a.indexOf(Math.max(...a))},s:'IBGE, Censo 2022'}};
  for(const[id,q]of Object.entries(M)){q.id=id;q.th=(P.THEMES.find(t=>t.m.includes(id))||{}).id;q.ramp=q.c||R[q.r||q.th]||R.gente;if(q.rv)q.ramp=[...q.ramp].reverse();if(q.num){q.get=m=>{const a=q.num(m);if(a==null||a!==a)return null;const b=q.den?q.den(m):1;return b>0?a/b*(q.k||1):null}}if(q.get)q.t=q.t||(v=>q.f(v))}
};
/* share of the state's municipalities that have a lower figure, 0 to 100 */
const SC={};P.scores=id=>{if(SC[id])return SC[id];const q=P.M[id],n=P.D.M,v=new Float64Array(n),ix=[];for(let m=0;m<n;m++){const x=q.get(m);v[m]=x==null?NaN:q.low?-x:x;if(x!=null)ix.push(m)}ix.sort((a,b)=>v[a]-v[b]);const s=new Int16Array(n).fill(-1);for(let i=0;i<ix.length;){let j=i;while(j<ix.length&&v[ix[j]]===v[ix[i]])j++;const p=Math.round(100*((i+j-1)/2)/(ix.length-1));for(let k=i;k<j;k++)s[ix[k]]=p;i=j}return SC[id]=s};
/* one score per theme: the average of its measures' scores, ranked again */
const TS={};P.SCORED=['economia','campo','industria','escola','cultura','natureza','vida'];
P.themeScores=t=>{if(TS[t])return TS[t];const L=P.theme(t).m.filter(k=>P.M[k].sc).map(P.scores),n=P.D.M,v=new Float64Array(n),ix=[];for(let m=0;m<n;m++){let a=0,c=0;for(const s of L)if(s[m]>=0){a+=s[m];c++}v[m]=c>=Math.ceil(L.length/2)?a/c:NaN;if(v[m]===v[m])ix.push(m)}ix.sort((a,b)=>v[a]-v[b]);const s=new Int16Array(n).fill(-1);ix.forEach((m,i)=>s[m]=Math.round(100*i/(ix.length-1)));return TS[t]=s};
/* the 12 regions: the same sums over their municipalities */
const RG={};P.regionValues=id=>{if(RG[id])return RG[id];const q=P.M[id],D=P.D,n=D.reg.me.length,a=new Float64Array(n),b=new Float64Array(n);if(!q.num)return RG[id]=null;for(let m=0;m<D.M;m++){const x=q.num(m);if(x==null||x!==x)continue;const u=D.T.me[m];a[u]+=x;b[u]+=q.den?q.den(m):q.av?1:0}const v=[...a].map((x,i)=>q.den||q.av?(b[i]?x/b[i]*(q.k||1):null):x),o=[...v.keys()].sort((i,j)=>(v[j]-v[i])*(q.low?-1:1)),r=[];o.forEach((i,k)=>r[i]=k+1);return RG[id]={v,r}};
P.minas=id=>{const q=P.M[id];if(!q.num)return null;let a=0,b=0;for(let m=0;m<P.D.M;m++){const x=q.num(m);if(x==null||x!==x)continue;a+=x;b+=q.den?q.den(m):q.av?1:0}return q.den||q.av?a/b*(q.k||1):a};
P.binOf=(b,v)=>{let i=0;while(i<b.length&&v>=b[i])i++;return i};
P.S5=[20,40,60,80];P.ramp5=r=>[r[0],r[1],r[2],r[4],r[5]];
})();
