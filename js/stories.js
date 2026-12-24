/* Alterosas: what the tab of pairs needs to know about Minas, and the pairs that are ready to open. */
(function(){
'use strict';
const P=window.P,V=()=>P.D.T,km=m=>P.D.T.km[m],NO=['none','nada'],yes=x=>x?P.T('yes','sim'):P.T('no','não'),/* none, less than the smallest step, or the figure itself */
  lt=(e,f,no=NO)=>x=>!x?P.T(...no):x<e?P.T('less than ','menos de ')+f(e):f(x);
P.PAIRCFG={none:['roy','dam'],dull:['roy','crop','pas','apc','cofkm','mlkkm','mus','her'],pop:'p26',min:5000,one:['town','município'],many:['towns','municípios'],
  group:m=>V().me[m],gname:i=>P.regionName(i,1),
  w:{one:['region','uma região'],few:['regions','regiões'],ins:['inside the regions','dentro das regiões'],each:['Inside each region','Dentro de cada região'],diff:['between one region and another','entre uma região e outra'],all:['the whole state','no estado todo']},
  extra(){const D=P.D,v=V(),c='#5F6B7A';return[
    {id:'pop',n:['Population','População'],l:['People, 2026','Habitantes, 2026'],get:m=>v.p26[m],f:P.int,t:P.tiny,c:'#3375B5',ic:'person',s:'IBGE'},
    {id:'area',n:['Area of the town','Tamanho do município'],l:['Square kilometres','Quilômetros quadrados'],get:m=>v.km[m],f:x=>P.int(x)+' km²',t:P.tiny,c,ic:'map',s:'IBGE'},
    {id:'dbh',n:['Distance to Belo Horizonte','Distância até Belo Horizonte'],l:['Kilometres in a straight line','Quilômetros em linha reta'],get:m=>v.dbh[m],f:x=>P.int(x)+' km',t:P.int,c,ic:'road',s:'IBGE'},
    {id:'nor',n:['How far north','Quanto mais ao norte'],l:['Latitude of the town','Latitude da sede'],get:m=>P.lonlat(v.cx[m],v.cz[m])[1],f:x=>P.num(Math.abs(x),1)+'° S',t:x=>P.num(Math.abs(x),1)+'°',c,ic:'map',s:'IBGE'}]},
  /* resources are divided by the area of the town, so that a large one does not lead just for being large */
  res(r){const D=P.D;
    if(r.kind==='farm')return{l:r.qk.l,get:m=>r.v[m]?r.v[m]*r.x/km(m):0,f:x=>!x?P.T('none','nada'):x<.05?P.T('less than ','menos de ')+r.qk.f(.1):r.qk.f(x),t:x=>P.num(x,x<10?1:0)};
    if(r.kind==='min'&&!r.o.length)return r.sty?{l:['Share of the land that companies are studying, 2026','Parte do território em pesquisa por empresas, 2026'],get:m=>100*Math.min(1,r.sty[m]/km(m)),f:lt(.01,x=>P.num(x,x<1?2:1)+'%'),t:x=>P.num(x,x<1?2:1)+'%'}:null;
    if(r.kind==='min')return{l:['Share of the land with a mining title, 2026','Parte do território com título de lavra, 2026'],get:m=>100*Math.min(1,(r.v[m]||0)/km(m)),f:lt(.01,x=>P.num(x,x<1?2:1)+'%'),t:x=>P.num(x,x<1?2:1)+'%'};
    if(r.kind==='tes'&&r.sub!=='st')return{l:['Number per 1,000 km², 2026','Quantidade por mil km², 2026'],get:m=>1000*(r.v[m]||0)/km(m),f:lt(.1,x=>P.num(x,1),['none','nenhum']),t:x=>P.num(x,x<10?1:0)};
    if(r.kind==='tes')return{l:['Registered in the town, 2026','Registro no município, 2026'],get:m=>r.v[m]?1:0,f:yes,t:yes,bin:1};
    if(r.k==='ethanol'){const v=new Float64Array(D.M);for(const s of P.plants(r.k))v[s.m]+=s.pd||0;return{l:['Litres a day per km² that the mills can make, 2026','Litros por dia por km² que as usinas podem produzir, 2026'],get:m=>1000*v[m]/km(m),f:lt(1,x=>P.int(x)+' L'),t:P.tiny}}
    if(r.kind==='ene'&&r.k!=='ethanol'){const v=new Float64Array(D.M);for(const s of P.plants(r.k))v[s.m]+=s.v||0;return{l:['Kilowatts per km² of the town, 2026','Quilowatts por km² do município, 2026'],get:m=>1000*v[m]/km(m),f:lt(.1,x=>P.num(x,x<10?1:0)+' kW'),t:P.tiny}}
    return null}};
P.PAIRS=[
  {a:'sch',b:'rpc',ic:'univ',c:'#17767F',s:['Study and income','Estudo e renda'],q:['Does more study go with more income?','Mais estudo anda junto com mais renda?'],
   t:['Yes. It is one of the strongest links in the state, and it holds in every region.','Sim. É uma das ligações mais fortes do estado, e vale em todas as regiões.']},
  {a:'rai',b:'rpc',ic:'water_',c:'#3375B5',s:['Rain and money','Chuva e dinheiro'],q:['Does rain bring money?','A chuva traz dinheiro?'],
   t:['It looks like it, but it is a trap. The dry north of the state is also its poorer part. Inside each region, rain and income hardly move together.','Parece que sim, mas é uma pegadinha. O norte, mais seco, é também a parte mais pobre do estado. Dentro de cada região, chuva e renda quase não andam juntas.']},
  {a:'since',b:'x-congado',ic:'drum',c:'#B5432E',s:['Congado and age','Congado e idade'],q:['Is Congado a feast of old towns?','O Congado é festa de cidade antiga?'],
   t:['More often, yes. It is registered in 67% of the oldest fifth of the towns, and in 22% of the newest. Part of this may be in the records: an older town has had more time to write its feasts down.','Muitas vezes, sim. Ele tem registro em 67% da quinta parte mais antiga dos municípios e em 22% da mais nova. Parte disso pode vir do próprio registro: a cidade antiga teve mais tempo para anotar as suas festas.']},
  {a:'gpc',b:'rpc',ic:'coins',c:'#A0640A',s:['Rich town, rich people?','Cidade rica, gente rica?'],q:['Do people earn more where the economy is larger?','As pessoas ganham mais onde a economia é maior?'],
   t:['Usually. The exceptions tell the story: the pulp mill of Belo Oriente lifts its GDP far more than the income of its families. In Raposos it is the other way round: more than half of the workers have their job in another town.','Quase sempre. As exceções contam a história: a fábrica de celulose de Belo Oriente aumenta muito mais o PIB do que a renda das famílias. Em Raposos é o contrário: mais da metade de quem trabalha tem emprego em outra cidade.']},
  {a:'rev',b:'ideb',ic:'palace',c:'#7A6BBE',s:['Town hall and schools','Prefeitura e escolas'],q:['Does a town hall with more money have better schools?','Prefeitura com mais dinheiro tem escolas melhores?'],
   t:['There is no link at all. Small towns receive more money per person, and their schools are good or weak like those of the others.','Não há ligação nenhuma. As cidades pequenas recebem mais dinheiro por habitante, e as escolas delas são boas ou fracas como as das outras.']},
  {a:'tmp',b:'x-coffee',ic:'coffee',c:'#7A4B2A',s:['Coffee and heat','Café e calor'],q:['Does coffee like the heat?','O café gosta de calor?'],
   t:['It likes mild weather. There is most coffee where the year is cool, but not in the coldest mountains: see how it rises and falls in “Level by level”.','Ele gosta de clima ameno. Há mais café onde o ano é fresco, mas não nas serras mais frias: veja como ele sobe e desce em “Nível por nível”.']},
  {a:'x-trout',b:'tmp',ic:'trout',c:'#3E7CB1',s:['Trout and cold','Truta e frio'],q:['Where can a trout live?','Onde uma truta consegue viver?'],
   t:['Only in cold water. The 13 towns that raise trout are all in the Mantiqueira, in the south of the state. Half of them have a yearly average below 17 °C; in the rest of the state, the middle is 21.6 °C.','Só em água fria. Os 13 municípios que criam truta ficam todos na Mantiqueira, no sul do estado. Metade deles tem média anual abaixo de 17 °C; no resto do estado, o meio é 21,6 °C.']},
  {a:'x-cattle',b:'nat',ic:'cattle',c:'#8A5A2B',s:['Cattle or woods?','Boi ou mata?'],q:['Is there less native vegetation where there are more cattle?','Onde há mais gado, há menos vegetação nativa?'],
   t:['Yes, almost everywhere. The two share the same land.','Sim, em quase todo lugar. Os dois dividem a mesma terra.']},
  {a:'roy',b:'rpc',ic:'mine',c:'#BC5322',s:['Ore and pockets','Minério e bolso'],q:['Do people earn more where mining pays more to the town?','As pessoas ganham mais onde a mineração paga mais à cidade?'],
   t:['Hardly. Where the town hall receives nothing, the middle income is R$ 1,087 a month per person; where it receives something, R$ 1,232. But among the towns that receive, a larger share makes almost no difference.','Quase nada. Onde a prefeitura não recebe nada, a renda do meio é de R$ 1.087 por pessoa por mês; onde recebe alguma coisa, R$ 1.232. Mas, entre as cidades que recebem, uma parte maior quase não faz diferença.']},
  {a:'x-cheesemaking',b:'elev',ic:'cheese',c:'#A9780B',s:['Cheese and hills','Queijo e serra'],q:['Is cheese made in the hills?','Queijo é coisa de serra?'],
   t:['More often, yes. Half of the 114 towns where artisanal cheesemaking is registered lie above 880 m; half of the others lie below 700 m.','Muitas vezes, sim. Metade dos 114 municípios com registro de queijo artesanal fica acima de 880 m; metade dos outros fica abaixo de 700 m.']},
  {a:'rpc',b:'grow',ic:'boot',c:'#3375B5',s:['Where people go','Para onde as pessoas vão'],q:['Do towns with more income gain more people?','Cidades com mais renda ganham mais gente?'],
   t:['Often. In the third with the lowest incomes, 27% of the towns have lost people since the 2022 census; in the third with the highest, only 3%.','Muitas vezes, sim. No terço de renda mais baixa, 27% das cidades perderam gente desde o Censo de 2022; no terço de renda mais alta, só 3%.']},
  {a:'rpc',b:'ideb',ic:'school',c:'#1F7A5A',s:['Good schools for all?','Escola boa para todos?'],q:['Can a poor town have good schools?','Uma cidade pobre pode ter boas escolas?'],
   t:['Yes. The link with income is weak, and towns such as Rubelita and Coronel Murta have low incomes and some of the best schools in the state.','Pode. A ligação com a renda é fraca, e cidades como Rubelita e Coronel Murta têm renda baixa e algumas das melhores escolas do estado.']},
  {a:'med',b:'grow',ic:'family',c:'#5B47A8',s:['Older towns','Cidades mais velhas'],q:['Do older towns grow less?','Cidades com gente mais velha crescem menos?'],
   t:['Yes, and when each town is compared with its own neighbours the link is even stronger.','Sim, e quando cada cidade é comparada com as da mesma região a ligação é ainda mais forte.']},
  {a:'x-clay-art',b:'rai',ic:'clay',c:'#A8522A',s:['Clay and drought','Barro e seca'],q:['Where does clay become art?','Onde o barro vira arte?'],
   t:['In the dry northeast of the state: 31 of the 47 towns are in the Jequitinhonha valley, famous for its clay dolls. The drought does not make the potters: the valley has both.','No nordeste seco do estado: 31 dos 47 municípios ficam no vale do Jequitinhonha, famoso pelas bonecas de barro. Não é a seca que faz o ceramista: o vale tem as duas coisas.']},
  {a:'deg',b:'gini',ic:'scroll',c:'#A3292E',s:['Diplomas and gaps','Diploma e desigualdade'],q:['Are incomes further apart where more people have a degree?','A renda é mais desigual onde mais gente tem diploma?'],
   t:['A little, and in every region. Where there are more degrees, some incomes stand far above the others.','Um pouco, e em todas as regiões. Onde há mais diplomas, algumas rendas ficam muito acima das outras.']},
  {a:'mlkkm',b:'med',ic:'dairy',c:'#2E8CA6',s:['Milk and age','Leite e idade'],q:['Are people older where there is more milk?','As pessoas são mais velhas onde há mais leite?'],
   t:['Yes, to a moderate degree. Nobody grows old because of the milk: both are common in small farming towns, above all in Campo das Vertentes and in the Zona da Mata.','Sim, moderadamente. Ninguém envelhece por causa do leite: os dois são comuns nas pequenas cidades do campo, sobretudo no Campo das Vertentes e na Zona da Mata.']},
  {a:'x-everlastings',b:'nat',ic:'flowers',c:'#8A4FB0',s:['Everlasting flowers','Sempre-vivas'],q:['Where do the everlasting flowers grow?','Onde nascem as sempre-vivas?'],
   t:['Where the land is still wild. In the 14 towns where the picking of these flowers is registered, native plants cover 68% of the land (the middle value); in the others, 28%.','Onde a terra ainda é selvagem. Nos 14 municípios onde a colheita dessas flores tem registro, a vegetação nativa cobre 68% do território (valor do meio); nos outros, 28%.']},
  {a:'tmp',b:'x-coconut',ic:'coconut',c:'#6E8B3D',s:['Coconuts love heat','Coco adora calor'],q:['Where do coconuts grow?','Onde dá coco?'],
   t:['Where it is hot. In the coolest fifth of the state, one town out of 171 harvests them. In the hottest fifth, almost half of them do.','Onde faz calor. Na quinta parte mais fresca do estado, uma cidade em 171 colhe coco. Na quinta parte mais quente, quase metade colhe.']},
  {a:'x-caves',b:'nat',ic:'cave',c:'#6B4A3A',s:['Caves and woods','Cavernas e mata'],q:['Is there more native vegetation where there are more caves?','Há mais vegetação nativa onde há mais cavernas?'],
   t:['Yes. In the 252 towns with caves on the map, native plants cover 44% of the land (the middle value); in the others, 24%.','Sim. Nos 252 municípios com cavernas no mapa, a vegetação nativa cobre 44% do território (valor do meio); nos outros, 24%.']}];
})();
