/* Alterosas: what is marked on the map. Every marker gets a hexagon of its own, next to its real position. */
(function(){
'use strict';
const P=window.P=window.P||{},T=P.T;
/* groups of markers, as offered in Explore. k: kinds, in the order of the small buttons */
P.GROUPS=[
 {id:'hist',ic:'barroco',c:'#A63A2B',n:['History','História'],k:['hist','mon','mus']},
 {id:'nat',ic:'peak',c:'#1F7A45',n:['Nature','Natureza'],k:['cach','pico','gruta','geo','parq','lago','agua']},
 {id:'sab',ic:'cheese',c:'#B06F0C',n:['Flavours','Sabores'],k:['queijo','cafe','doce','bebida']},
 {id:'fest',ic:'festival',c:'#AE2F74',n:['Festivals and crafts','Festas e arte'],k:['fest','arte']},
 {id:'gente',ic:'pen',c:'#5B47A8',n:['People','Gente'],k:['gente']},
 {id:'trab',ic:'mine',c:'#4A5568',n:['Work','Trabalho'],k:['mina','bar','ind','usi']},
 {id:'mais',ic:'univ',c:'#12707F',n:['More','E mais'],k:['univ','cien','est','aero']}];
/* kind: icon, singular, plural */
P.KIND={
 hist:['barroco',['Historic town','Cidade histórica'],['Historic towns','Cidades históricas']],
 mon:['church',['Monument','Monumento'],['Monuments','Monumentos']],
 mus:['museum',['Museum','Museu'],['Museums','Museus']],
 cach:['falls',['Waterfall','Cachoeira'],['Waterfalls','Cachoeiras']],
 pico:['peak',['Peak','Pico'],['Peaks','Picos']],
 gruta:['cave',['Cave','Gruta'],['Caves','Grutas']],
 geo:['trilobite',['Geological site','Sítio geológico'],['Geological sites','Sítios geológicos']],
 parq:['park',['Protected area','Área protegida'],['Parks and reserves','Parques e reservas']],
 lago:['lake',['Lake','Represa ou lagoa'],['Lakes','Represas e lagoas']],
 agua:['water_',['Mineral spring','Águas minerais'],['Mineral springs','Águas minerais']],
 queijo:['cheese',['Cheese','Queijo'],['Cheese','Queijos']],
 cafe:['coffee',['Coffee','Café'],['Coffee','Cafés']],
 doce:['food',['Local food','Comida típica'],['Local food','Comidas típicas']],
 bebida:['cachaca',['Drinks','Bebida'],['Cachaça and wine','Cachaça e vinho']],
 fest:['festival',['Festival','Festa'],['Festivals','Festas']],
 arte:['craft',['Craft','Ofício e arte'],['Crafts','Ofícios e arte']],
 gente:['person',['Born here','Nasceu aqui'],['People','Gente']],
 mina:['mine',['Mine','Mina'],['Mines','Mineração']],
 bar:['taildam',['Mining dam','Barragem de mineração'],['Mining dams','Barragens de mineração']],
 ind:['gears',['Industry','Indústria'],['Industry','Indústria']],
 usi:['hydro',['Power plant','Usina'],['Power plants','Usinas']],
 univ:['univ',['Public university','Universidade pública'],['Universities','Universidades']],
 cien:['science',['Science','Ciência'],['Science','Ciência']],
 est:['stadium',['Stadium','Estádio'],['Stadiums','Estádios']],
 aero:['airport',['Airport','Aeroporto'],['Airports','Aeroportos']]};
for(const g of P.GROUPS)for(const k of g.k)P.KIND[k][3]=g;
P.colour=k=>P.KIND[k][3].c;
/* element symbols for mines */
P.CHEM={iron:'Fe',gold:'Au',zinc:'Zn',niobium:'Nb',lithium:'Li',graphite:'C',phosphate:'P',bauxite:'Al',uranium_closed:'U',rare_earths:'TR',tantalum:'Ta',manganese:'Mn',chromium:'Cr',nickel:'Ni'};
P.ORE={iron:['Iron ore','Minério de ferro'],gold:['Gold','Ouro'],zinc:['Zinc','Zinco'],niobium:['Niobium','Nióbio'],lithium:['Lithium','Lítio'],graphite:['Graphite','Grafita'],phosphate:['Phosphate','Fosfato'],bauxite:['Bauxite','Bauxita'],uranium_closed:['Uranium, closed','Urânio, desativada'],rare_earths:['Rare earths','Terras raras'],tantalum:['Tantalum','Tântalo'],diamond:['Diamonds','Diamante'],gems:['Gemstones','Pedras preciosas'],slate:['Slate','Ardósia']};
P.TRADE={steel:['Steel','Siderurgia'],cars:['Vehicles','Veículos'],aviation:['Helicopters','Helicópteros'],refinery:['Oil refinery','Refinaria'],fertilizer:['Fertilisers','Fertilizantes'],metal:['Metals','Metalurgia'],paper:['Pulp','Celulose'],shoes:['Shoes','Calçados'],furniture:['Furniture','Móveis'],electronics:['Electronics','Eletrônica'],fireworks:['Fireworks','Fogos de artifício'],clothing:['Clothing','Confecção'],textile:['Knitwear and weaving','Malhas e tecidos'],ceramics:['Ceramics','Cerâmica'],dairy:['Dairy','Laticínios'],food:['Food','Alimentos'],drinks:['Drinks','Bebidas'],jewellery:['Jewellery','Joias'],pharma:['Medicines','Medicamentos']};
P.WORK={sport:['Sport','Esporte'],literature:['Literature','Literatura'],music:['Music','Música'],arts:['Visual arts','Artes visuais'],politics:['Politics','Política'],cinema_tv:['Film and television','Cinema e televisão'],history:['History','História'],religion:['Religion','Religião'],education:['Education','Educação'],science:['Science','Ciência'],aviation:['Aviation','Aviação']};
const IND={steel:'steel',metal:'metal',cars:'car',aviation:'helicopter',refinery:'refinery',fertilizer:'fertilizer',paper:'paper',shoes:'shoes',furniture:'furniture',electronics:'electronics',fireworks:'fireworks',clothing:'clothing',textile:'yarn',ceramics:'bricks',dairy:'dairy',food:'food',drinks:'wine',jewellery:'jewel',pharma:'pharma'},
 MON={church:'church',sanctuary:'barroco',theatre:'theatre',modern:'pampulha',palace:'palace',station:'station',fountain:'water_',bridge:'bridge',statue:'statue',farm:'barn',archaeology:'cave',ruin:'ruins'},
 WHO={sport:'medal',literature:'pen',music:'guitar',arts:'palette',politics:'bust',cinema_tv:'cinema',history:'scroll',religion:'faith',education:'book',science:'science',aviation:'plane'};
P.whoIcon=f=>WHO[f]||'person';
P.iconOf=s=>{switch(s.k){case'mon':return/Vapor/.test(s.n)?'boat':MON[s.t]||(/Ruínas|Bicame/.test(s.n)?'ruins':'palace');case'ind':return IND[s.t]||'gears';case'usi':return{solar:'solar',pch:'mill',cgh:'turbine',thermal:'thermal',wind:'wind',ethanol:'pump'}[s.t]||'hydro';case'mina':return{gems:'gem',diamond:'jewel',slate:'slate',agalmatolite:'powder',soapstone:'pan',quartzite:'rock',topaz:'topaz'}[s.t]||'mine';case'gente':return WHO[s.f]||'person';case'fest':return/Rosário|Congad|Folia|Marujada|Caretagem/.test(s.n)?'drum':/Cinema/.test(s.n)?'film':/Vinho/.test(s.n)?'grapes':/ExpoZebu/.test(s.n)?'cattle':/Milho/i.test(s.n)?'corn':/Jabuticaba/.test(s.n)?'berry':'festival';
 case'arte':return/barro/.test(s.n)?'doll':/Tric|Tece|Fia|Renda|Bordad/i.test(s.n)?'yarn':/estanho|Prata/i.test(s.n)?'jug':'craft';case'cien':return/Observat/.test(s.n)?'telescope':/Geopar|Luzia/.test(s.n)?'fossil':'science';case'prod':return s.ic;case'doce':case'bebida':case'queijo':case'cafe':return s.ic||P.KIND[s.k][0]}return P.KIND[s.k][0]};
P.siteName=s=>T(s.ne||s.n,s.n);
/* short names for the map */
const SHORT={'Santuário do Senhor Bom Jesus de Matosinhos':'Bom Jesus de Matosinhos','Igreja de São Francisco de Assis da Pampulha':'Igreja da Pampulha','Cânion do Rio Peruaçu':'Cânion do Peruaçu','Vapor Benjamim Guimarães':'Vapor Benjamim Guimarães','Complexo de Itabira (Cauê, Conceição)':'Minas de Itabira','Sistema Minas-Rio (Serra do Sapo)':'Minas-Rio','Museu de Artes e Ofícios':'Artes e Ofícios'};
P.shortName=s=>{let n=P.siteName(s);if(s.short)n=s.short;if(SHORT[s.n]&&(P.lang==='pt'||!s.ne))n=SHORT[s.n];if(s.k==='aero')n=s.ia;if(s.k==='univ')n=s.ac;n=n.replace(/ \(.*?\)/g,'').replace(/^Parque das Águas de /,'').replace(/^(Parque|Reserva|Monumento|Estação|Refúgio) (Nacional|Estadual|Natural|Biológica|Ecológica|Natural Estadual|de Vida Silvestre)( Estadual)? (da|do|de|das|dos)? ?/,'').replace(/^RPPN /,'').replace(/^Igreja (Matriz )?(de |da |do )/,'').replace(/^Aeroporto /,'');return n.length>28?n.slice(0,27).trim()+'…':n};

P.places=(D,R)=>{
  const L=R.places,V=D.T,up=t=>t?t[0].toUpperCase()+t.slice(1):t;if(!L)return;
  D.reg.it=D.reg.it.map(n=>n.replace('Juíz','Juiz'));D.reg.im=D.reg.im.map(n=>n.replace('Juíz','Juiz'));
  D.cfem=L.cfem;D.caps=L.caps;D.people=L.people;D.foods=L.regions;D.routes=L.routes;
  const S=D.sites=[...L.sites.map(s=>({...s})),...((R.riches&&R.riches.pw)||[]).map(s=>({k:'usi',x_:1,...s}))],old=D.old=new Set(S.filter(s=>s.k==='hist').map(s=>s.m)),by=(A,f=x=>x.m)=>{const M=new Map();for(const a of A){const k=f(a),l=M.get(k);if(l)l.push(a);else M.set(k,[a])}return M};
  D.capsOf=by(D.caps);D.peopleOf=by(D.people);
  /* foods and crafts with a region of their own */
  const twin={'ig-queijo-canastra':'qma-canastra','ig-queijo-serro':'qma-serro','ig-queijo-cerrado':'qma-cerrado'},FK={cheese:'queijo',coffee:'cafe',cachaca:'bebida',honey:'doce',craft:'arte',food:'doce',other:'arte'},FI={honey:'honey',cachaca:'cachaca'},SP={queijo:'queijo',cafe:'coffee',bebida:'alambique'},fid=new Map();
  for(const f of D.foods){f.set=new Set(f.ms);const t=twin[f.id];if(t){const q=D.foods.find(o=>o.id===t);q.ig=f;f.of=q;fid.set(f.id,q);continue}fid.set(f.id,f);let k=FK[f.k]||'doce',ic=FI[f.k];if(f.id.startsWith('vinho')){k='bebida';ic='grapes'}if(f.id.startsWith('pedra'))ic='stone';if(f.id.startsWith('estanho'))ic='jug';if(f.id.startsWith('textil'))ic='yarn';if(f.id.startsWith('jabut'))ic='berry';if(f.id.startsWith('horti'))ic='garlic';if(f.id.startsWith('frutas'))ic='banana';
    let x=0,z=0;for(const m of f.ms){x+=V.cx[m];z+=V.cz[m]}x/=f.ms.length;z/=f.ms.length;const near=f.ms.reduce((a,m)=>Math.hypot(V.cx[m]-x,V.cz[m]-z)<Math.hypot(V.cx[a]-x,V.cz[a]-z)?m:a,f.ms[0]);
    S.push({k,n:f.n,ne:f.ne,short:up(f.n.replace(/^Queijo Minas Artesanal – (Entre )?/,'').replace(/^(Queijo|Requeijão) (Artesanal |Cozido Artesanal |Moreno |Cabacinha )?(da |do |de )?/,'').replace(/ \(.*\)$/,'').replace(/^Região (do |de )/,'').replace('Serra Geral do Norte de Minas','Serra Geral')),m:near,x:(x+V.cx[near])/2,z:(z+V.cz[near])/2,food:f,ic,pr:/canastra|serro$|cerrado-mineiro|salinas|mantiqueira/.test(f.id)?2:1,sp:SP[k]})}
  D.foodById=fid;D.foodsOf=m=>D.foods.filter(f=>!f.of&&f.set.has(m));
  /* titles given by law: joined with the trade they are about, when both are in the same town */
  const eat=/Ternos|Lingerie|Pijama|Tric|Têxtil|Moveleira|Cerâmica|Fio-Máquina|Selaria/i,drop=new Set();
  for(const c of D.caps){if(/Corrida|Mountain|Coral|Audiovisual|Tropeir/.test(c.t)||c.done)continue;const q=S.find(s=>s.k==='ind'&&s.m===c.m&&['food','clothing','textile','furniture','dairy','drinks','ceramics','steel'].includes(s.t));if(q){(q.caps=q.caps||[]).push(c);continue}const m=c.m,all=D.capsOf.get(m);if(eat.test(c.t))continue;if(S.some(s=>s.cap&&s.m===m))continue;S.push({k:/Cachaça|Vinho/.test(c.t)?'bebida':/Café$/.test(c.t)?'cafe':'doce',n:c.t,ne:c.e,m,x:V.x[m],z:V.z[m],cap:1,caps:all.filter(o=>!eat.test(o.t)),ic:/Rosas/.test(c.t)?'festival':undefined})}
  for(const s of S)if(s.k==='ind'&&['food','dairy'].includes(s.t))s.k='doce',s.ic=s.t==='dairy'?'dairy':'food';else if(s.k==='ind'&&s.t==='drinks')s.k='bebida',s.ic='grapes';
  /* people: one marker per town */
  for(const[m,l]of D.peopleOf)S.push({k:'gente',n:l.length>1?l.length+' pessoas de '+V.n[m]:l[0].n,ne:l.length>1?l.length+' people from '+V.n[m]:l[0].n,short:l.length>1?null:l[0].n,m,x:V.x[m],z:V.z[m],f:l.length>1&&new Set(l.map(p=>p.f)).size>1?null:l[0].f,who:l});
  S.forEach((s,i)=>s.i=i);
  /* how early a marker shows up: 3 from far away */
  const star=/^(Ouro Preto|Diamantina|Tiradentes|Santuário do Senhor Bom Jesus de Matosinhos|Igreja de São Francisco de Assis da Pampulha|Instituto Inhotim|Pico da Bandeira|Cachoeira do Tabuleiro|Gruta do Maquiné|Represa de Furnas|Represa de Três Marias|Santuário do Caraça|Vapor Benjamim Guimarães|ExpoZebu|Cânion do Rio Peruaçu|Região de Salinas|Mina Casa de Pedra)$/;
  for(const s of S){if(s.pr==null)s.pr=s.k==='hist'||s.un?2:s.k==='parq'?(s.d?2:s.v>5000?1:0):s.k==='usi'?(s.x_?0:s.v>300?1:0):s.k==='gente'?0:s.d?1:0;if(star.test(s.n)&&!s.cap&&s.k!=='gente')s.pr=3;if(/^(Carlos Drummond|João Guimarães|Juscelino|Alberto Santos|Edson Arantes|Pelé|Ary Barroso|Antônio Francisco)/.test(s.n)||s.who&&s.who.some(p=>/^(Carlos Drummond|João Guimarães Rosa|Guimarães Rosa|Juscelino|Alberto Santos|Santos Dumont|Pelé|Edson|Ary Barroso)/.test(p.n)))s.pr=Math.max(s.pr,1)}
  /* markers of one kind close together become one */
  const G=D.marks=[];for(const s of [...S].sort((a,b)=>b.pr-a.pr)){const g=G.find(q=>q.k===s.k&&q.m===s.m&&!!q.small===!!s.x_&&(s.k!=='usi'||q.L[0].t===s.t)&&s.k!=='pico'&&(s.k!=='cach'||s.inv&&q.L[0].inv)&&s.k!=='parq'&&Math.hypot(q.x-s.x,q.z-s.z)<4.2);if(g)g.L.push(s);else G.push({k:s.k,m:s.m,x:s.x,z:s.z,L:[s],pr:s.pr,...(s.x_?{small:1}:{})})}
  /* the long lists of the registers step back: they claim a place after the others and after the names of towns */
  for(const g of G){const s=g.L[0];if(s.inv||s.k==='bar'||s.st==='listed'||s.k==='geo')g.q=1}
  G.sort((a,b)=>b.pr-a.pr||(a.q||0)-(b.q||0)||(P.KIND[a.k][3].id==='nat'?0:1)-(P.KIND[b.k][3].id==='nat'?0:1));
  /* the model on the hexagon */
  const model=s=>{const n=s.n,t=s.t;if(s.sp)return s.sp;switch(s.k){case'mon':return/Bom Jesus de Matosinhos$/.test(n)?'congonhas':/Caraça/.test(n)?'caraca':/Pampulha|Casa do Baile/.test(n)?'pampulha':/Vapor/.test(n)?'vapor':/Peruaçu/.test(n)?'canion':/Ponte/.test(n)?null:t==='station'?'mariafumaca':t==='theatre'?'teatro':t==='farm'||/Mosteiro|Passadiço/.test(n)?'casarao':t==='palace'||/Thermas|Câmara/.test(n)?'palacio':t==='fountain'||t==='statue'?'capela':/Ruínas|Bicame|Capela/.test(n)?'capela':old.has(s.m)?'barroca':'igreja';
      case'mus':return/Inhotim/.test(n)?'inhotim':'museu';case'cach':return s.inv?null:'cachoeira';case'pico':return s.v>1900?'peak':'dome1';case'gruta':return s.inv?null:'caverna';case'parq':return s.pr&&!s.ie?'parque':null;case'agua':return'aguas';case'usi':return s.x_?null:t==='solar'?'solar':'hydro';case'mina':return s.st==='listed'?null:t==='gold'?'mina2':t==='gems'||t==='diamond'?'cristal':'mine';
      case'ind':return t==='steel'||t==='metal'?'siderurgica':t==='refinery'||t==='fertilizer'||t==='paper'||t==='ceramics'?'usina':t==='jewellery'?'cristal':'fabrica';case'doce':return s.t==='dairy'?'queijo':'farm';case'bebida':return'alambique';case'fest':return/ExpoZebu/.test(n)?'zebu':'festa';case'arte':return/barro|Cerâmica/.test(n)?'boneca':null;case'univ':return'univ';case'aero':return'airport';case'est':return'estadio';case'cien':return/Observat/.test(n)?'observ':/Luzia/.test(n)?'caverna':'lab'}return null};
  const far=new Set(D.T.cell),V8=D.vis[8],free=(x,z,m,wet,r)=>{let b=-1,bd=1e9;const c0=P.cellAt(x,z),R0=c0>>9,C0=c0&511;for(let dr=-r;dr<=r;dr++)for(let dc=-r;dc<=r;dc++){const rr=R0+dr,cc=C0+dc;if(rr<0||rr>511||cc<0||cc>511)continue;const c=rr*512+cc,o=D.own[c];if(o>=D.M||far.has(c)||D.siteAt.has(c)||!wet&&V8[c]===17)continue;const p=P.centre(c),d=Math.hypot(p[0]-x,p[1]-z)+(o===m?0:1.5);if(d<bd){bd=d;b=c}}return b};
  G.forEach((g,i)=>{g.i=i;const s=g.L[0];for(const q of g.L)q.g=g;
    if(s.inv||s.st==='listed'||s.k==='bar'||s.k==='geo'||s.x_){g.c=P.cellAt(g.x,g.z);if(!D.siteAt.has(g.c)&&!far.has(g.c))D.siteAt.set(g.c,g);g.sp=null;g.sc=1;return}
    if(g.k==='gente'||s.k==='hist'&&P.fold(V.n[g.m])===P.fold(s.n)||g.k==='doce'&&s.cap){g.seat=1;g.c=V.cell[g.m]}
    else{g.c=free(g.x,g.z,g.m,g.k==='lago'||g.k==='usi',4);if(g.c<0)g.c=free(g.x,g.z,g.m,true,9);D.siteAt.set(g.c,g)}
    const p=P.centre(g.c);g.x=p[0];g.z=p[1];g.sp=g.seat||g.k==='lago'?null:model(s);g.sc=({congonhas:1.15,caraca:1.05,inhotim:1.1,peak:.95,dome1:.95,mine:1.2,mina2:1.25,queijo:1.3,aguas:1.25,zebu:1.35,cristal:1.4,boneca:1.5,alambique:1.35,capela:1.4,festa:1.25,museu:1.15,parque:1.2,mariafumaca:1.15,vapor:1.15,coffee:1.4})[g.sp]||1.15});
  D.marksOf=by(G);D.sitesOf=by(S);D.damv=new Float32Array(D.M);for(const s of S)if(s.k==='bar')D.damv[s.m]+=s.v||0;
  P.markName=g=>g.L.length===1||g.k==='gente'?P.siteName(g.L[0]):T(P.KIND[g.k][2][0]+' of '+V.n[g.m],P.KIND[g.k][2][1]+' de '+V.n[g.m]);
  P.markShort=g=>g.L.length===1?P.shortName(g.L[0]):g.k==='gente'?T(g.L[0].who.length+' people',g.L[0].who.length+' pessoas'):g.L[0].pr>2?P.shortName(g.L[0]):T(P.KIND[g.k][2][0],P.KIND[g.k][2][1]);
  /* routes: lines come as steps of an eighth of a unit */
  for(const r of D.routes){const l=r.line||[],pts=[];if(l.length){let x=l[0],z=l[1];pts.push([x/8,z/8]);for(let i=2;i<l.length;i+=2){x+=l[i];z+=l[i+1];pts.push([x/8,z/8])}}r.pts=pts;for(const s of r.stops)if(s.x==null&&s.m>=0){s.x=V.x[s.m];s.z=V.z[s.m]}}
  D.routesOf=m=>D.routes.filter(r=>r.stops.some(s=>s.m===m));
};
})();
