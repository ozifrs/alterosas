/* Alterosas: loads the data files and gives the rest of the app one object, D. */
(function(){
'use strict';
const P=window.P=window.P||{};
/* file and size in kB, for the progress bar */
const FILES={world:['data/world.json',740],towns:['data/towns.json',627],lines:['data/lines.json',307],places:['data/places.json',529],riches:['data/riches.json',187],src:['data/sources.json',41],icons:['data/icons.json',253],sprites:['art/sprites.json',3],ground:['art/ground.webp',737],atlas:['art/sprites.webp',419],relief:['art/relief.webp',474],height:['art/height.png',258],water:['art/water.png',228],paper:['art/paper.webp',52],coast:['art/coast.png',61],tint:['art/tint.webp',2]};
/* one small raw-deflate decoder, for browsers without DecompressionStream('deflate-raw') */
function inflate(src,size){
  const out=new Uint8Array(size),LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
    DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  let ip=0,op=0,bb=0,bc=0;
  const bits=n=>{while(bc<n){bb|=src[ip++]<<bc;bc+=8}const v=bb&((1<<n)-1);bb>>>=n;bc-=n;return v};
  const tree=l=>{const c=new Uint16Array(16),o=new Uint16Array(16),s=new Uint16Array(l.length);for(const x of l)c[x]++;c[0]=0;for(let i=1;i<16;i++)o[i]=o[i-1]+c[i-1];l.forEach((x,i)=>{if(x)s[o[x]++]=i});return{c,s}};
  const sym=t=>{let code=0,first=0,ix=0;for(let i=1;i<16;i++){code|=bits(1);const n=t.c[i];if(code-n<first)return t.s[ix+(code-first)];ix+=n;first=(first+n)<<1;code<<=1}throw Error('inflate')};
  for(let last=0;!last;){
    last=bits(1);const type=bits(2);
    if(type===0){bb=bc=0;const n=src[ip]|src[ip+1]<<8;ip+=4;out.set(src.subarray(ip,ip+n),op);ip+=n;op+=n;continue}
    let lt,dt;
    if(type===1){const l=[];for(let i=0;i<288;i++)l.push(i<144?8:i<256?9:i<280?7:8);lt=tree(l);dt=tree(Array(30).fill(5))}
    else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=Array(19).fill(0);for(let i=0;i<hc;i++)cl[OR[i]]=bits(3);const ct=tree(cl),l=[];
      while(l.length<hl+hd){const s=sym(ct);if(s<16)l.push(s);else if(s===16){const p=l[l.length-1];for(let n=3+bits(2);n--;)l.push(p)}else for(let n=s===17?3+bits(3):11+bits(7);n--;)l.push(0)}
      lt=tree(l.slice(0,hl));dt=tree(l.slice(hl))}
    for(;;){const s=sym(lt);if(s<256)out[op++]=s;else if(s===256)break;else{const n=LB[s-257]+bits(LX[s-257]),q=sym(dt),d=DB[q]+bits(DX[q]);for(let i=0;i<n;i++,op++)out[op]=out[op-d]}}
  }
  return out;
}
async function unpack(b64,size){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  try{const r=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')));return new Uint8Array(await r.arrayBuffer())}catch(e){return inflate(u,size)}
}
const image=blob=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(blob);i.onload=()=>{ok(i)};i.onerror=()=>no(Error('An image of the map could not be read.'));i.src=u});

/* fetch everything; progress(kbDone,kbTotal) */
/* what arrived stays here, so that a second try asks only for the rest */
const raw={},got={};
P.load=async function(progress){
  const total=Object.values(FILES).reduce((a,f)=>a+f[1],0),ctl=new Set();let alive=Date.now();
  const tell=()=>{alive=Date.now();progress(Math.min(total,Object.values(got).reduce((a,b)=>a+b,0)),total)};
  /* half a minute without a single byte: the connection died without a word, so ask again */
  const dog=setInterval(()=>{if(Date.now()-alive>30000){alive=Date.now();for(const c of ctl)c.abort()}},2000);
  try{await Promise.all(Object.entries(FILES).map(async([k,[url,kb]])=>{
    for(let t=0;!raw[k];t++){const c=new AbortController();ctl.add(c);
      try{const r=await fetch(url,{signal:c.signal,cache:t?'reload':'default'});if(!r.ok)throw Error(r.status);const parts=[];let n=0;
        if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got[k]=Math.min(kb,n/1024);tell()}}
        else parts.push(await r.arrayBuffer());
        const b=new Blob(parts,{type:/webp$/.test(url)?'image/webp':/png$/.test(url)?'image/png':'application/json'});
        raw[k]=/\.json$/.test(url)?JSON.parse(await b.text()):await image(b);got[k]=kb;tell()}
      catch(e){got[k]=0;if(t>2)throw Object.assign(Error('Could not load '+url+' ('+e.message+').'),{net:1});await new Promise(z=>setTimeout(z,700*(t+1)))}
      finally{ctl.delete(c)}}
  }))}finally{clearInterval(dog)}
  return build(raw);
};
/* lines: attribute (byte), number of steps (2 bytes), first point (2 x 2 bytes), then steps of 2 signed bytes */
const lines=(u,scale)=>{const v=new DataView(u.buffer,u.byteOffset,u.byteLength),L=[];let p=0;while(p<u.length){const l=[u[p]/scale],n=v.getUint16(p+1,true);l.push(v.getInt16(p+3,true),v.getInt16(p+5,true));p+=7;for(let i=0;i<2*n;i++)l.push(v.getInt8(p+i));p+=2*n;L.push(l)}return L};

async function build(R){
  const N=512*512,W=R.world,D=P.D={N,cols:512,rows:512,S:W.S,x0:W.x0,y0:W.y0,epochs:W.epochs,ground:W.ground,ucn:W.ucn,tin:W.tin,qln:W.qln,basins:W.basins,rivers:W.rivers,src:R.src||{},img:{ground:R.ground,atlas:R.atlas,relief:R.relief,height:R.height,water:R.water,paper:R.paper,coast:R.coast,tint:R.tint},sprites:R.sprites,icons:R.icons};
  const u16=a=>new Uint16Array(a.buffer,a.byteOffset,a.byteLength>>1),LN=['rivers','out','roads','rails','borders','coast'];
  const [own,state,elev,pop,biome,uc,ti,ql,flow,riv,...rest]=await Promise.all([unpack(W.own,2*N),unpack(W.state,N),unpack(W.elev,N),unpack(W.pop,2*N),unpack(W.biome,N),unpack(W.uc,N),unpack(W.ti,N),unpack(W.ql,N),unpack(W.flow,N),unpack(W.riv,2*N),...W.vis.map(v=>unpack(v,N)),...LN.map(k=>unpack(R.lines[k][1],R.lines[k][0]))]);
  const p16=u16(pop),pp=new Uint32Array(N);for(let i=0;i<N;i++)pp[i]=p16[i]<=50000?p16[i]:50000+(p16[i]-50000)*10;
  Object.assign(D,{own:u16(own),state,elev,pop:pp,biome,uc,ti,ql,flow,riv:u16(riv)});
  const V=[];V[8]=rest[0];for(let k=1;k<9;k++){const a=V[9-k],b=rest[k],c=new Uint8Array(N);for(let i=0;i<N;i++)c[i]=a[i]^b[i];V[8-k]=c}D.vis=V;
  D.lines={...R.lines};LN.forEach((k,i)=>D.lines[k]=lines(rest[9+i],k==='rivers'||k==='out'?100:1));
  /* municipalities */
  const T=D.T=R.towns,n=D.M=T.code.length;D.reg=T.regions;D.districts=T.districts.map((d,i)=>({i,n:d[0],m:d[1],p:d[2],x:d[3],z:d[4],t:'d'}));D.villages=T.villages.map((d,i)=>({i,n:d[0],m:d[1],p:d[2],x:d[3],z:d[4],t:'v'}));
  T.cx=T.cell.map(c=>P.centre(c)[0]);T.cz=T.cell.map(c=>P.centre(c)[1]);D.seatAt=new Map(T.cell.map((c,m)=>[c,m]));D.byPop=[...Array(n).keys()].sort((a,b)=>T.p26[b]-T.p26[a]);D.rankOf=new Int32Array(n);D.byPop.forEach((m,i)=>D.rankOf[m]=i+1);D.byCode=new Map(T.code.map((c,i)=>[c,i]));
  D.smallAt=new Map();for(const d of [...D.districts,...D.villages]){const c=P.cellAt(d.x,d.z);if(c<0||D.seatAt.has(c))continue;let a=D.smallAt.get(c);if(!a)D.smallAt.set(c,a=[]);a.push(d)}D.districtsOf=Array.from({length:n},()=>[]);D.villagesOf=Array.from({length:n},()=>[]);D.districts.forEach(d=>D.districtsOf[d.m].push(d));D.villages.forEach(d=>D.villagesOf[d.m].push(d));
  D.bh=T.n.indexOf('Belo Horizonte');D.cells=new Int32Array(n);for(let i=0;i<N;i++)if(D.own[i]<n)D.cells[D.own[i]]++;
  const K=R.riches;if(K)for(const k of['fv','mc','cav','arc'])K[k]={bytes:await unpack(K[k][1],K[k][0])};
  D.siteAt=new Map();D.sites=[];if(P.places)P.places(D,R);if(P.riches)P.riches(D,R);
  return D;
}
/* numbers of variable length: seven bits a byte, the highest one says that more follow */
P.reader=u=>{let p=0;const f=()=>{let v=0,k=1;for(;;){const b=u[p++];v+=(b&127)*k;if(b<128)return v;k*=128}};f.end=()=>p>=u.length;return f};
/* what only some pages need comes in a second file, after the first view: income and addresses by hexagon, exploration permits, every mining title with its holder,
   what the law protects, traditions and the state's tourism list. P.deep() promises it; D.deep is there once it has arrived */
let job=null;P.deep=()=>job||(job=second().catch(e=>{job=null;throw e}));
async function second(){
  const r=await fetch('data/deep.json');if(!r.ok)throw Error(r.status);const J=await r.json(),D=P.D,M=D.M,un=a=>unpack(a[1],a[0]),text=u=>new TextDecoder().decode(u).split('\n'),I=J.tit;
  const [inc,pc,pm,tn,tt,th,tw,her,tra,tur]=await Promise.all([J.inc,J.per.c,J.per.m,I.n,I.t,I.h,I.w,J.her,J.tra,J.tur].map(un)),X={inc,per:{},her:text(her),tra:text(tra),tur:text(tur),slug:J.slug,wide:J.wide,adr:[],clm:[]};
  /* temperature (fifths of a degree above 8) and rainfall (steps of 20 mm), written as steps from one hexagon of the state to the next */
  for(const u of await Promise.all(J.clm.map(un))){const v=new Uint8Array(D.N);let p=0,q=0;for(let i=0;i<D.N;i++)if(D.own[i]<M)v[i]=q=q+u[p++]&255;X.clm.push(v)}
  /* addresses of the census in each hexagon: homes, farms, schools, health, worship, other establishments, building sites */
  for(const u of await Promise.all(J.adr.map(un))){const f=P.reader(u),v=new Uint16Array(D.N);let p=0;while(!f.end()){p+=f();v[p]=f()}X.adr.push(v)}
  /* permits: hexagons and km2 by town, per mineral */
  const a=P.reader(pc),b=P.reader(pm);J.per.k.forEach((k,i)=>{const cells=[],v=new Float32Array(M);let p=0;for(let n=a();n--;)cells.push(p+=a());p=0;for(let n=b();n--;){p+=b();v[p]=b()/10}X.per[k]={pe:J.per.s[i][0],rq:J.per.s[i][1],km:J.per.s[i][2],cells,v,o:[...v.keys()].filter(m=>v[m]>0).sort((x,y)=>v[y]-v[x])}});
  /* titles: number, year, kind, mineral, holder, hectares; then the hexagons each one touches */
  const n=I.c,names=text(tn),t=X.tit=[],w=P.reader(th);X.titAt=new Map();let c0=0,q=0;for(let i=0;i<n;i++){const h=tt[5*n+i]|tt[6*n+i]<<8,o={no:tt[i]|tt[n+i]<<8|tt[2*n+i]<<16,y:1900+tt[3*n+i],f:tt[4*n+i]>>6,k:I.k[tt[4*n+i]&63],h:h===65535?null:names[h],ha:(tt[7*n+i]|tt[8*n+i]<<8|tt[9*n+i]<<16)/100,L:[]};let p=c0;for(let k=w(),j=0;j<k;j++){p+=w();if(!j)c0=p;const s=tw[q++]/50;o.L.push([p,s]);const l=X.titAt.get(p);if(l)l.push([o,s]);else X.titAt.set(p,[[o,s]])}t.push(o)}
  return D.deep=X}
/* geometry on the grid: 1 world unit = centre to corner of a hexagon */
const Q=Math.sqrt(3);
P.centre=i=>{const r=i>>9,c=i&511;return[Q*(c+.5*(r&1)),1.5*r]};
P.cellAt=(x,z)=>{const q=Q/3*x-z/3,r=2/3*z,s=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(s);const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-s);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;const col=a+((b-(b&1))>>1);return col<0||col>511||b<0||b>511?-1:b*512+col};
P.nb=(i,k)=>{const r=i>>9,c=i&511,o=r&1;const cc=k===0?c+1:k===3?c-1:(k===1||k===5)?c+o:c+o-1,rr=k===0||k===3?r:k<3?r+1:r-1;return cc<0||cc>511||rr<0||rr>511?-1:rr*512+cc};
/* longitude and latitude of a world point (inverse of the Albers projection centred on Minas, GRS80 ellipsoid) */
P.lonlat=(x,z)=>{const D=P.D,a=6378137,f=1/298.257222101,e2=2*f-f*f,e=Math.sqrt(e2),rad=Math.PI/180,X=D.x0+x*D.S,Y=D.y0-z*D.S;
  const q=p=>{const s=Math.sin(p);return(1-e2)*(s/(1-e2*s*s)-Math.log((1-e*s)/(1+e*s))/(2*e))},m=p=>{const s=Math.sin(p);return Math.cos(p)/Math.sqrt(1-e2*s*s)};
  const p1=-16*rad,p2=-21.5*rad,p0=-18.6*rad,n=(m(p1)**2-m(p2)**2)/(q(p2)-q(p1)),C=m(p1)**2+n*q(p1),r0=a*Math.sqrt(C-n*q(p0))/n,sg=Math.sign(n),rh=Math.hypot(X,r0-Y),th=Math.atan2(sg*X,sg*(r0-Y)),qq=(C-(rh*n/a)**2)/n;
  let p=Math.asin(qq/2);for(let i=0;i<6;i++){const s=Math.sin(p);p+=(1-e2*s*s)**2/(2*Math.cos(p))*(qq/(1-e2)-s/(1-e2*s*s)+Math.log((1-e*s)/(1+e*s))/(2*e))}
  return[-45.45+th/n/rad,p/rad]};
P.fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
})();
