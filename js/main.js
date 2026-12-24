/* Alterosas: start-up, camera, touch, mouse and keyboard, links and memory. */
(function(){
'use strict';
if(window.late)return;/* a part of the program is still missing: the page asks for it and then starts this file again */
/* the opening, when colour spreads over the old paper, hurries up as soon as a person touches anything */
let used=0,bloom=null;for(const t of['pointerdown','wheel','keydown','click'])addEventListener(t,()=>{used=1;if(bloom)bloom.ms=380},{capture:true,passive:true});
const P=window.P,UI=P.UI,T=P.T,$=s=>document.querySelector(s),clamp=P.clamp,calm=matchMedia('(prefers-reduced-motion:reduce)');
const A=P.app={tab:'explore',grp:null,kind:null,theme:'economia',meas:'gpc',mode:'value',names:1,roads:1,pins:1,hide:new Set(),rc:'lav',res:null,per:'tot',stu:0,auto:0,pa:'sch',pb:'rpc',pc:null,pv:'l',ps:'g',list:null,focus:null,route:null,stop:-1,been:new Set(),been0:new Set(),beenAt:0,guest:null,last:{},playing:false,anim:null,inset:{t:66,b:140,l:0,r:0}};A.been=A.been0;
let map,lab,D,raf=0,busy=false,fly=null,vel=null,ready=false,glide=0,full=2,soft=1,pace=16,paces=0,was=0;const down=new Map();
const ask=()=>{if(!raf&&ready)raf=requestAnimationFrame(frame)};A.touch=ask;

/* ------------------------------------------------ one frame, drawn only when something changed */
let last0=0;
function frame(t){
  raf=0;if(!ready||document.hidden)return;let mv=down.size>0;
  if(fly){const k=clamp((t-fly.t)/fly.ms,0,1),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2;fly.go(e);mv=true;if(k>=1){const f=fly.done;fly=null;f()}}
  else if(vel){const dt=clamp(t-vel.t,0,40);vel.t=t;map.cam.x+=vel.x*dt;map.cam.z+=vel.z*dt;map.clampCam();const f=Math.exp(-dt/230);vel.x*=f;vel.z*=f;mv=true;if(Math.hypot(vel.x,vel.z)*map.cam.px<.012)vel=null}
  if(A.anim&&!fly){mv=true;if(!A.anim(t))A.anim=null}
  if(bloom){mv=true;const k=bloom.k=Math.min(1,bloom.k+(bloom.t?t-bloom.t:0)/bloom.ms),e=k<.5?2*k*k:1-(-2*k+2)**2/2;bloom.t=t;map.rev[2]=k<1?e*760:1e9;lab.veil=clamp((k-.45)/.5,0,1);if(k===1){const f=bloom.done;bloom=null;f()}}
  const run=map.paths.some(p=>p.anim)&&t<glide;if(run)map.t=t/1000*.55;
  /* a slow graphics chip draws fewer points while the map moves, and all of them when it rests */
  if(mv){if(was&&t-was<400){pace=.88*pace+.12*(t-was);if(++paces>14&&pace>30&&soft>.5){soft*=.78;paces=0;pace=18}}was=t}else was=0;const want=full*(mv?soft:1);if(Math.abs(map.dpr-want)>.02&&(mv||!busy||soft===1))map.scale(want);
  /* names are laid out in small slices of time; on a slow device, longer ones while the map rests */
  const gap=t-last0;last0=t;const job=lab.work(mv?2.5:clamp(gap>400?16:gap,20,80)*.35);const a=map.render(t,mv||run),b=lab.draw(t,mv);busy=a||b;miniDraw();if(busy||job||fly||vel||A.anim||bloom||run)ask()}
function size(){const w=innerWidth,h=innerHeight;full=Math.min(devicePixelRatio||1,2);map.resize(w,h,full);if(lab.w!==w||lab.h!==h||lab.d0!==devicePixelRatio){lab.d0=devicePixelRatio;lab.resize(w,h,devicePixelRatio||1)}if(UI.now&&!UI.wide())UI.setStop(UI.stop,true);else UI.insets();UI.popAt();$('#sheet').classList.remove('drag');ask()}

/* ------------------------------------------------ camera */
/* the camera that puts world point (x,z) in the middle of the free part of the screen */
function aim(x,z,px){const c={...map.cam};map.cam={x,z,px:clamp(px,map.minPx,map.maxPx)};for(let i=0;i<2;i++){map.view();const h=map.isIn(x,z)?map.height(x,z):map.H[1],m=map.mid(),b=map.plane(m[0],m[1],h);map.cam={x:map.cam.x+x-b[0],z:map.cam.z+z-b[1],px:map.cam.px}}map.clampCam();const r=map.cam;map.cam=c;map.view();return r}A.aim=aim;
/* smooth path that zooms out and in again on long trips (van Wijk and Nuij) */
function flyTo(to,ms,done){vel=null;const c={...map.cam},W=innerWidth,w0=W/c.px,w1=W/to.px,dx=to.x-c.x,dz=to.z-c.z,U=Math.hypot(dx,dz),q=1.3,end=()=>{map.cam={...to};map.clampCam();A.save();if(done)done()};
  if(calm.matches||ms===0){fly=null;end();ask();return}let S,at;
  if(U<.5){S=Math.abs(Math.log(w1/w0))/q||.001;at=s=>[1-(1-s/S),w0*Math.exp(Math.sign(w1-w0)*q*s)]}
  else{const b0=(w1*w1-w0*w0+q**4*U*U)/(2*w0*q*q*U),b1=(w1*w1-w0*w0-q**4*U*U)/(2*w1*q*q*U),r0=Math.log(-b0+Math.sqrt(b0*b0+1)),r1=Math.log(-b1+Math.sqrt(b1*b1+1));S=(r1-r0)/q;at=s=>[w0/(q*q)*(Math.cosh(r0)*Math.tanh(q*s+r0)-Math.sinh(r0))/U,w0*Math.cosh(r0)/Math.cosh(q*s+r0)]}
  fly={t:performance.now(),ms:ms||clamp(S*600,380,2600),done:end,go:e=>{const[k,w]=at(e*S);map.cam.x=c.x+dx*k;map.cam.z=c.z+dz*k;map.cam.px=clamp(W/w,map.minPx,map.maxPx);map.view()}};ask()}
A.fly=(x,z,px,ms,done)=>flyTo(aim(x,z,px),ms,done);
const free=()=>{const I=A.inset;return[innerWidth-I.l-I.r,innerHeight-I.t-I.b]};
/* the whole state. Room for the tray is always kept, so changing tabs never moves the map */
const homePx=()=>{const[w,h]=free();return Math.max(map.minPx,Math.min((w-10)/892,(h-14)/((h>w*1.05?700:735)*.93)))};
A.home=ms=>flyTo(aim(443,378,homePx()),ms);
/* the whole state was in view: after the tray changed its size it is put in the middle again */
A.wide=()=>map&&map.cam.px<=homePx()*1.14&&!P.game.on;
const near=()=>innerWidth<900?17:21;
/* move only as far as needed to uncover what was tapped */
function uncover(x,z){map.view();const s=map.project(x,z),I=A.inset;if(s&&(s[1]>innerHeight-I.b-50||s[1]<I.t+30||s[0]<I.l+34||s[0]>innerWidth-34))flyTo(aim(x,z,map.cam.px),420)}
/* after the sheet grew: what it is about stays in view */
A.reveal=()=>{if(fly||A.anim||map.cam.px<3)return;const V=D.T,c=lab.sel?[lab.sel.x,lab.sel.z]:map.sel>=0?[V.cx[map.sel],V.cz[map.sel]]:map.hex>=0?P.centre(map.hex):null;if(c)uncover(c[0],c[1])};
/* tapped: stay where we are when already close, or when a map is being compared. From a list: go there */
const visit=(x,z,px,tapped)=>{if(tapped&&(map.cam.px>7||A.tab==='maps'||A.tab==='pair'||A.tab==='mine'))uncover(x,z);else flyTo(aim(x,z,Math.max(map.cam.px,px)))};
const leave=()=>{if(A.tab==='play'&&P.game.on)P.game.quit()};
A.goCity=(m,tapped)=>{leave();UI.open('city',m,tapped?{fresh:!UI.now}:{});visit(D.T.cx[m],D.T.cz[m],near(),tapped)};
A.goRegion=(k,tapped)=>{leave();if(A.tab!=='explore'&&A.tab!=='maps'&&A.tab!=='riq'&&A.tab!=='pair')UI.setTab('explore',{keep:1});const r=P.regions[k];UI.open('region',k);A.fitBox(r.x0-14,r.z0-14,r.x1+14,r.z1+14,6)};
A.goMark=(i,tapped)=>{leave();const m=D.marks[i];UI.open('mark',i);visit(m.x,m.z,near()+3,tapped)};
A.goSite=(i,tapped)=>{leave();const s=D.sites[i];if(s.food){A.goFood(s.food.id);return}UI.open('site',i);const m=s.g;if(m)visit(m.x,m.z,near()+3,tapped)};
/* does the screen show any of the places of a mineral or of a kind of power plant? */
const inView=r=>{if(r.kind==='farm'||r.sub==='ct'||r.sub==='st')return true;map.view();const I=A.inset,ok=(x,z)=>{const s=map.project(x,z);return s&&s[0]>I.l+10&&s[0]<innerWidth-10&&s[1]>I.t&&s[1]<innerHeight-I.b};if(r.kind==='ene')return P.plants(r.k).some(s=>ok(s.x,s.z));const L=P.resCells(r),n=Math.max(1,Math.floor(L.length/300));for(let i=0;i<L.length;i+=n){const p=P.centre(L[i]);if(ok(p[0],p[1]))return true}return D.marks.some(m=>m.k==='mina'&&m.L.some(s=>P.oreOf(s.t)===r.k)&&ok(m.x,m.z))};
/* a resource: its map, and its page when it was chosen in a list */
A.goRes=(k,sheet)=>{const r=P.RES&&Object.hasOwn(P.RES,k)?P.RES[k]:null;if(!r)return;leave();A.rc=r.cat;A.res=k;if(!sheet&&UI.now)UI.close(true);if(A.tab!=='riq')UI.setTab('riq',{keep:1});else{UI.tray();UI.paint(true)}if(sheet)UI.open('res',k);if(A.wide()||A.auto||!inView(r)){const b=P.resBox(r);if(b&&b[2]-b[0]<330&&b[3]-b[1]<270)A.fitBox(b[0]-30,b[1]-30,b[2]+30,b[3]+30,5.2);else A.home();A.auto=1}A.link('riqueza-'+k.replace(/_/g,'-'));A.save()};
A.goFood=id=>{leave();const f=D.foodById.get(id);if(A.tab==='mine'||A.tab==='play'||A.tab==='routes'||A.tab==='riq')UI.setTab('explore',{keep:1});UI.open('food',f.id);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const m of f.ms){a=Math.min(a,D.T.cx[m]);b=Math.min(b,D.T.cz[m]);c=Math.max(c,D.T.cx[m]);d=Math.max(d,D.T.cz[m])}A.fitBox(a-14,b-14,c+14,d+14,8)};
A.goVil=k=>{leave();const d=k[0]==='d'?D.districts[+k.slice(1)]:D.villages[+k.slice(1)];UI.open('vil',k);visit(d.x,d.z,26)};
A.goPoint=k=>{leave();const[m,i]=k.split(',').map(Number),t=D.deep&&D.deep.tur[m].split('\t')[i];if(!t)return;const q=t.split('|');UI.open('point',k);visit(q[2]/10,q[3]/10,26)};
A.goRiver=i=>{leave();const l=D.lines.names[i];UI.close();flyTo(aim(l[1],l[2],clamp(1.2*Math.pow(6e4/Math.max(40,l[3]),.40)*1.25,2.4,16)))};
A.fitBox=(x0,z0,x1,z1,mx,ms)=>{const[w,h]=free(),v=Math.sin(P.zoomShape(3).pitch);flyTo(aim((x0+x1)/2,(z0+z1)/2,clamp(Math.min((w-24)/Math.max(8,x1-x0),(h-34)/(Math.max(8,z1-z0)*v+4)),map.minPx,mx||9)),ms)};
A.fitPts=(L,mx,ms)=>{const xs=L.map(c=>c[0]),zs=L.map(c=>c[1]),e=Math.max(10,(Math.max(...xs)-Math.min(...xs))*.09);A.fitBox(Math.min(...xs)-e,Math.min(...zs)-e,Math.max(...xs)+e,Math.max(...zs)+e,mx,ms)};
A.fitList=()=>{const L=(A.list||[]).map(s=>[s.x,s.z]);if(L.length)A.fitPts(L,6)};
/* what the open sheet is about: a municipality, a marker or a hexagon */
A.select=o=>{map.sel=o.m??-1;map.hex=o.c??-1;lab.sel=o.g||null;map.dim=map.sel>=0&&P.game.on&&P.game.on.kind==='que'?.75:0;ask()};
/* the second file: asked for a moment after the start, or at once when the map needs it */
A.needDeep=()=>{if(A.asked||A.deep)return;A.asked=1;P.deep().then(d=>{A.deep=d;const r=A.tab==='riq'&&A.res&&P.RES[A.res],q=A.tab==='maps'&&P.M[A.meas];if(r&&(P.study(r)||r.kind==='min')||q&&q.deep){UI.tray();UI.paint(true)}if(UI.now&&['city','hex','res','vil','compare'].includes(UI.now[0]))UI.open(UI.now[0],UI.now[1],{keep:1})}).catch(e=>{A.asked=0;console.warn('deep.json',e)})};
/* somewhere worth seeing, never the same twice in a row */
A.surprise=()=>{leave();if(A.tab!=='explore')UI.setTab('explore',{keep:1});const L=D.marks.filter(m=>m.L[0].d&&m.k!=='usi'&&m.k!=='univ'&&m.k!=='aero');let m;do m=L[Math.random()*L.length|0];while(m===A.was);A.was=m;UI.close(true);if(m.L[0].food)A.goFood(m.L[0].food.id);else A.goMark(m.i)};
/* routes */
A.routePaths=()=>{const r=A.route;return r&&r.pts.length>1?[{pts:r.pts,c:hexOf(UI.RC[r.k]),w:7,kind:8,round:2,anim:1}]:[]};const hexOf=h=>{const n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>v/255);return c.map(v=>Math.min(1,v*1.18+.12))};
A.setRoute=(r,quiet)=>{A.route=r;A.stop=-1;map.setPaths(A.routePaths());glide=calm.matches?0:performance.now()+9000;if(quiet)return;UI.tray();UI.paint(true);if(r){const L=r.pts.length?r.pts:r.stops.filter(s=>s.x!=null).map(s=>[s.x,s.z]);A.fitPts(L,7);A.link('rota-'+r.id)}else A.link('')};
A.goStop=i=>{const r=A.route;if(!r)return;A.stop=clamp(i,0,r.stops.length-1);const s=r.stops[A.stop];lab.cfg.stops&&(lab.cfg.stops.on=A.stop);UI.tray();glide=calm.matches?0:performance.now()+6000;if(s.x!=null)flyTo(aim(s.x,s.z,innerWidth<900?9.5:12));ask()};
function zoomAt(x,y,f){A.auto=0;map.view();const a=map.ground(x,y);map.cam.px=clamp(map.cam.px*f,map.minPx,map.maxPx);map.view();const b=map.ground(x,y);map.cam.x+=a[0]-b[0];map.cam.z+=a[1]-b[1];map.clampCam();ask()}
const zoomTo=(x,y,f,ms)=>{const c={...map.cam};zoomAt(x,y,f);const to={...map.cam};map.cam=c;map.view();flyTo(to,ms||280)},zoomStep=f=>{const m=map.mid();zoomTo(m[0],m[1],f)};

/* ------------------------------------------------ touch, mouse, keys */
function input(){
  const v=$('#ov');let start=null,last=null,pinch=null,trail=[],wait=0;const pos=e=>[e.clientX,e.clientY],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const halt=()=>{if(fly)map.clampCam();if(fly&&!A.anim){const f=fly;fly=null;if(P.drop.path)f.done()}vel=null;if(A.anim){A.anim=null;if(P.drop.path){P.drop.path.end=1e9;P.drop.s=P.drop.w.len}}};
  v.addEventListener('pointerdown',e=>{if(e.button>0)return;const shut=!$('#pop').hidden;if(shut)UI.pop();try{v.setPointerCapture(e.pointerId)}catch(_){}const p=pos(e);if(e.isPrimary)down.clear();down.set(e.pointerId,p);halt();trail=[];
    if(down.size===1){const two=last&&e.timeStamp-last.t<320&&far(p,last.p)<34;if(two)clearTimeout(wait);start={p,t:e.timeStamp,moved:false,two,px:map.cam.px,shut};v.classList.add('drag')}else{clearTimeout(wait);if(start)start.moved=true;pinch=null}});
  v.addEventListener('pointermove',e=>{const old=down.get(e.pointerId),p=pos(e);if(!old){if(e.pointerType==='mouse'&&ready){const o=lab.pick(p[0],p[1]);v.classList.toggle('hot',!!o);hint(p,o)}return}
    if(e.pointerType==='mouse'&&!e.buttons){up(e);return}
    if(down.size===1&&start){if(!start.moved&&far(p,start.p)<8)return;const first=!start.moved;start.moved=true;A.auto=0;$('#toast').hidden=true;
      /* a quick flick on a slow phone may bring one move only: where it began counts too */
      if(first&&e.timeStamp-start.t<140)trail.push([start.t,0,0]);
      if(start.two){zoomAt(start.p[0],start.p[1],start.px*Math.exp((p[1]-start.p[1])*.009)/map.cam.px);down.set(e.pointerId,p);return}
      /* the ground under the finger stays under the finger: both points on one level plane */
      map.view();const o=first?start.p:old,h=map.v.h,a=map.plane(o[0],o[1],h),b=map.plane(p[0],p[1],h),k=170/map.cam.px,dx=clamp(a[0]-b[0],-k,k),dz=clamp(a[1]-b[1],-k*1.5,k*1.5);map.cam.x+=dx;map.cam.z+=dz;map.clampCam();trail.push([e.timeStamp,dx,dz]);if(trail.length>7)trail.shift()}
    down.set(e.pointerId,p);
    if(down.size===2){const[a,b]=[...down.values()],d=far(a,b),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinch){map.view();const g=map.plane(pinch.m[0],pinch.m[1],map.v.h);map.cam.px=clamp(map.cam.px*d/Math.max(20,pinch.d),map.minPx,map.maxPx);map.view();const h=map.plane(m[0],m[1],map.v.h);map.cam.x+=g[0]-h[0];map.cam.z+=g[1]-h[1];map.clampCam()}pinch={d,m}}
    ask()});
  const up=e=>{if(!down.delete(e.pointerId))return;pinch=null;if(down.size)return;v.classList.remove('drag');const s=start;start=null;
    if(s&&s.shut&&!s.moved)last=null;else if(e.type==='pointerup'&&s&&!s.moved&&e.timeStamp-s.t<700){const p=pos(e);if(s.two){last=null;zoomTo(p[0],p[1],2.2,320)}else{last={t:e.timeStamp,p};const o=P.game.on?null:lab.pick(p[0],p[1]);if(o)hit(o);else if(e.pointerType==='mouse')ground(p[0],p[1]);else wait=setTimeout(()=>ground(p[0],p[1]),230)}}
    else{last=null;if(s&&s.moved&&!s.two&&trail.length>1&&!calm.matches&&e.timeStamp-trail[trail.length-1][0]<90){const dt=e.timeStamp-trail[0][0],w=trail.slice(1).reduce((a,q)=>[a[0]+q[1],a[1]+q[2]],[0,0]);if(dt>0)vel={x:w[0]/dt,z:w[1]/dt,t:performance.now()}}}
    A.save();ask()};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('wheel',e=>{e.preventDefault();halt();const k=e.deltaMode===1?30:e.deltaMode===2?300:1;zoomAt(e.clientX,e.clientY,Math.exp(-clamp(e.deltaY*k,-160,160)*(e.ctrlKey?.010:.0022)));A.save()},{passive:false});
  for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault());
  $('#zin').onclick=()=>zoomStep(1.8);$('#zout').onclick=()=>zoomStep(1/1.8);$('#home').onclick=()=>{UI.close();A.home()};
  $('#mini').onclick=e=>{const r=$('#mini').getBoundingClientRect(),x=e.clientX?(e.clientX-r.left)/r.width:.5,y=e.clientX?(e.clientY-r.top)/r.height:.5;flyTo(aim(MX+x*MW,MZ+y*MH,map.cam.px))};
  addEventListener('keydown',e=>{const f=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName),k=e.key;if(k==='Escape'){if(!$('#pop').hidden)UI.pop();else if(UI.now){UI.close();v.focus()}else if(P.game.on)P.game.quit();return}if(f||e.ctrlKey||e.metaKey||e.altKey)return;if(k==='/'&&!P.game.on){e.preventDefault();UI.open('search',{},{fresh:1});return}
    const st=80/map.cam.px,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[k];if(mv&&!e.target.closest('#sheet,.chips,.rail')){e.preventDefault();flyTo({x:map.cam.x+mv[0],z:map.cam.z+mv[1],px:map.cam.px},170)}else if(k==='+'||k==='=')zoomStep(1.6);else if(k==='-')zoomStep(1/1.6);else if(k==='0')A.home();else if(k==='Enter'&&e.target===v){const m=map.mid(),o=P.game.on?null:lab.pick(m[0],m[1]);if(o)hit(o);else ground(m[0],m[1])}});
  addEventListener('resize',size);addEventListener('hashchange',()=>follow(location.hash));document.addEventListener('visibilitychange',ask)}
/* a name, plate or marker was tapped */
function hit(o){if(o.stop!=null){A.goStop(o.stop);return}if(o.st){UI.open('state',null,{fresh:1});return}if(o.rg!=null){A.goRegion(o.rg,true);return}if(o.vil){const d=o.vil;UI.open('vil',d.t+d.i);uncover(d.x,d.z);return}if(o.g){if(o.g.k==='prod'){const q=o.g.L[0];if(q.res&&A.res!==q.res)A.goRes(q.res);else A.goCity(o.g.m,true)}else if(o.g.L[0].food)A.goFood(o.g.L[0].food.id);else A.goMark(o.g.i,true);return}if(o.m!=null){if(A.tab==='mine'){P.mine.toggle(o.m);return}A.goCity(o.m,true)}}
/* the ground was tapped: a region from far away, a municipality closer, a hexagon close by */
function ground(x,y){map.view();const g=map.ground(x,y),c=P.cellAt(g[0],g[1]),px=map.cam.px,inn=c>=0&&D.own[c]<D.M;if(P.game.on){P.game.tap(g[0],g[1]);return}if(!inn){UI.close();return}const m=D.own[c];
  if(A.tab==='mine'){P.mine.toggle(m);return}
  /* close by, a map with a colour for each hexagon answers for the hexagon, not for the town */
  const q=A.tab==='maps'?P.M[A.meas]:null,r=A.tab==='riq'&&A.res?P.RES[A.res]:null;if(px>=10.5&&(q&&(q.deep||q.id==='grid')||r&&(r.kind==='min'||r.sub==='pt'))){UI.open('hex',c);uncover(g[0],g[1]);return}
  if(A.tab==='maps'&&A.meas!=='time'||A.tab==='riq'||A.tab==='pair'){A.goCity(m,true);return}
  if(px<1.05&&A.tab==='explore'&&!A.grp&&!A.focus){A.goRegion(D.T.me[m],true);return}if(px<10.5){A.goCity(m,true);return}
  const seat=D.seatAt.get(c),s=D.siteAt.get(c);if(seat!=null)A.goCity(seat,true);else if(s&&map.has(s)&&A.tab==='explore')A.goMark(s.i,true);else{const v=D.smallAt.get(c);if(v)UI.open('vil',v[0].t+v[0].i);else UI.open('hex',c);uncover(g[0],g[1])}}

/* small text beside a mouse pointer */
const tip=document.createElement('div');tip.id='tip';tip.hidden=true;tip.setAttribute('aria-hidden','true');$('#app').append(tip);$('#ov').addEventListener('pointerleave',()=>tip.hidden=true);$('#ov').addEventListener('pointerdown',()=>tip.hidden=true);
function hint(p,o){let a='',b='';const V=D.T,q=P.active(),val=m=>A.tab==='pair'?P.pair.tip(m):q&&q.get&&!q.cell?(q.cat?(q.get(m)==null?'':T(...q.cat[q.get(m)])):T(...q.n)+': '+(q.get(m)==null?q.res?T('none','nada'):'–':q.res&&q.res.sub==='st'?T('registered','com registro'):q.f(q.get(m)))):P.int(V.p26[m])+T(' people',' habitantes');
  if(P.game.on){tip.hidden=true;return}
  if(o&&o.g&&o.g.L[0].res){const s=o.g.L[0];a=P.siteName(s);b=V.n[o.g.m]+', '+T(['largest producer','2nd producer','3rd producer'][s.place-1],['maior produtor','2º produtor','3º produtor'][s.place-1])}
  else if(o&&o.g&&o.g.k!=='prod'){a=P.markName(o.g);b=V.n[o.g.m]}else if(o&&o.vil){a=o.vil.n;b=V.n[o.vil.m]}else if(o&&o.rg!=null){a=P.regionName(o.rg,1);b=P.regions[o.rg].L.length+T(' municipalities',' municípios')}else if(o&&(o.m!=null||o.g)){const m=o.m??o.g.m;a=V.n[m];b=val(m)}
  else{const g=map.ground(p[0],p[1]),c=P.cellAt(g[0],g[1]);if(c>=0&&D.own[c]<D.M){const m=D.own[c];if(q&&!q.time){a=V.n[m];const k=q.cell&&q.cell(c);b=q.cell?(k==null?'':q.id==='inc'?T('Income here: ','Renda aqui: ')+q.f(P.incomeAt(c)):q.id==='tmp'?P.fix(P.tempAt(c),1)+' °C':q.id==='rai'?P.int(P.rainAt(c))+' mm':q.id==='frm'?T('Farms in the hexagon: ','Propriedades no hexágono: ')+P.int(D.deep.adr[1][c]):q.cat?T(...q.cat[k]):q.id==='elev'?P.int(D.elev[c]*12)+' m':P.int(D.pop[c])+T(' people in the hexagon',' pessoas no hexágono')):val(m)}else if(map.cam.px>10){a=UI.groundName(D.vis[map.year][c]);b=V.n[m]}else if(map.cam.px>1){a=V.n[m];b=val(m)}}}
  tip.hidden=!a;if(a){tip.textContent='';const s=document.createElement('b');s.textContent=a;tip.append(s,b);tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,p[0]+16)+'px';tip.style.top=Math.min(innerHeight-60,p[1]+18)+'px'}}

/* ------------------------------------------------ small map on wide screens */
const MX=-12,MZ=10,MW=910,MH=757;let base=null;const mc=$('#mini canvas'),mx=mc.getContext('2d');
function miniBase(){const w=mc.width,h=mc.height;base=document.createElement('canvas');base.width=w;base.height=h;const x=base.getContext('2d'),im=x.createImageData(w,h),V=D.vis[map.year],L=map.on[1]?map.lens[1]:null,F=map.fogOpen,rgb=P.GC.map(c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=4*(j*w+i),c=P.cellAt(MX+(i+.5)*MW/w,MZ+(j+.5)*MH/h),m=c<0?65535:D.own[c],q=m>=D.M?[226,210,174]:F&&!F(m)?[205,184,142]:L?(L[4*c+3]?[L[4*c],L[4*c+1],L[4*c+2]]:[204,204,196]):rgb[V[c]]||[180,180,150];im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=255}x.putImageData(im,0,0)}
function miniDraw(){if(innerWidth<1340)return;const off=map.cam.px<1.7||P.game.on;$('#mini').classList.toggle('off',!!off);if(off)return;const key=map.year+'|'+A.tab+A.meas+A.mode+A.rc+A.res+A.per+(A.tab==='pair'?A.pa+A.pb+A.pc:'')+(A.focus?A.focus.size+[...A.focus][0]:'')+(A.tab==='mine'?A.been.size:'')+map.on[1];if(!base||base.key!==key){miniBase();base.key=key}mx.drawImage(base,0,0);const w=mc.width,k=w/MW,I=A.inset,c=[[I.l,I.t],[innerWidth,I.t],[innerWidth,innerHeight-I.b],[I.l,innerHeight-I.b]].map(p=>map.plane(p[0],p[1],map.v.h)).map(g=>[(g[0]-MX)*k,(g[1]-MZ)*k]);mx.beginPath();c.forEach((p,i)=>mx[i?'lineTo':'moveTo'](p[0],p[1]));mx.closePath();mx.fillStyle='rgba(242,182,50,.22)';mx.fill();mx.lineWidth=5;mx.strokeStyle='#0A1B45';mx.stroke();mx.lineWidth=2.6;mx.strokeStyle='#F2B632';mx.stroke()}

/* ------------------------------------------------ years */
A.setYear=k=>{map.setYear(k);UI.year();ask()};
A.play=on=>{clearInterval(A.timer);A.playing=on;if(on){if(map.year===8)A.setYear(0);A.timer=setInterval(()=>{if(map.year>=8)A.play(false);else A.setYear(map.year+1)},1000)}UI.year()};

/* ------------------------------------------------ links and memory */
let own='';A.link=h=>{own=h?'#'+h:A.tab==='maps'?'#mapa-'+A.meas:A.tab==='routes'&&A.route?'#rota-'+A.route.id:A.tab==='pair'?'#'+P.pair.hash():A.tab==='riq'&&A.res?'#riqueza-'+A.res.replace(/_/g,'-'):'';try{if(location.hash!==own)history.replaceState(null,'',own||location.pathname+location.search)}catch(e){}};
function follow(h){h=(h||'').slice(1);if(!h||'#'+h===own)return false;own='#'+h;const i=h.indexOf('-'),a=i<0?h:h.slice(0,i),b=i<0?'':h.slice(i+1);
  if(a==='cidade'&&D.byCode.has(+b)){A.goCity(D.byCode.get(+b));return true}if(a==='gente'&&D.byCode.has(+b)){const m=D.byCode.get(+b),k=D.marks.find(q=>q.k==='gente'&&q.m===m);if(k){A.goMark(k.i);return true}}
  if(a==='regiao'){const r=P.regions.find(r=>P.fold(P.regionName(r.i,1)).replace(/ /g,'-')===b);if(r){A.goRegion(r.i);return true}}if(a==='lugar'){const of=D.sites.filter(s=>s.k!=='gente'&&!s.food),s=of.find(s=>UI.slug(s)===b)||of.find(s=>P.fold(s.n).replace(/ /g,'-')===b);if(s){A.goSite(s.i);return true}}
  if(a==='grupo'){const j=b.lastIndexOf('-'),k=b.slice(0,j),m=D.byCode.get(+b.slice(j+1)),q=D.marks.find(x=>x.k===k&&x.m===m&&x.L.length>1);if(q){A.goMark(q.i);return true}}if(a==='sabor'&&D.foodById.has(b)){A.goFood(b);return true}
  if((a==='riqueza'||a==='produto')&&Object.hasOwn(P.RES,b.replace(/-/g,'_'))){A.goRes(b.replace(/-/g,'_'));return true}if(h==='riquezas'){UI.setTab('riq',{keep:1});return true}if(a==='rota'){const r=D.routes.find(q=>q.id===b);if(r){UI.setTab('routes',{keep:1});A.setRoute(r);return true}}
  if(a==='relacao')return P.pair.follow(b);if(a==='mapa'&&Object.hasOwn(P.M,b)){UI.setTheme(P.M[b].th,b);A.home(0);return true}if(a==='meu'){const s=P.mine.read(b);if(s.size){if(P.mine.code(A.been0)!==b){A.guest=1;A.been=s}UI.setTab('mine',{keep:1});A.home(0);return true}}if(h==='fontes'){UI.open('about');return true}if(h==='minas'){UI.open('state');return true}return false}
/* what is remembered on this device; it also survives a new version of the page */
const KEY='alterosas',fin=Number.isFinite,clean=c=>c&&fin(c.px)&&c.px>0&&fin(c.x)&&fin(c.z)?{x:+c.x.toFixed(2),z:+c.z.toFixed(2),px:+c.px.toFixed(3)}:null;
const state=()=>ready?{lang:P.lang,tab:P.game.on?'explore':A.tab,grp:A.grp,kind:A.kind,theme:A.theme,meas:A.meas,mode:A.mode,names:A.names,roads:A.roads,pins:A.pins,hide:[...A.hide],rc:A.rc,res:A.res,per:A.per,stu:A.stu,pa:A.pa,pb:A.pb,pv:A.pv,been:P.mine.code(A.been0),at:A.beenAt,best:P.game.best,cam:clean(map.cam),now:UI.now&&!['search','drop','share','list','point'].includes(UI.now[0])&&typeof UI.now[1]!=='object'?UI.now:null}:undefined;
let sv=0;A.save=()=>{clearTimeout(sv);sv=setTimeout(()=>{try{const s=state();if(s)localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}},300)};const recall=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};

/* ------------------------------------------------ start */
const say=t=>{$('#msg').textContent=t};
async function start(hot){
  const mem=hot&&hot.cam?hot:recall()||{};P.lang=mem.lang||(/^(pt|gl)/i.test(navigator.language||'pt')?'pt':/^es/i.test(navigator.language)?'pt':'en');document.documentElement.lang=P.lang==='en'?'en':'pt-BR';$('.tt').textContent=T('Minas Gerais in hexagons','Minas Gerais em hexágonos');
  try{
    const n1=v=>P.num(v/1024,1);D=await P.load((a,b)=>{$('#pen').style.setProperty('--p',100*a/b);say(T(`Loading the map: ${n1(a)} of ${n1(b)} MB`,`Carregando o mapa: ${n1(a)} de ${n1(b)} MB`))});say(T('Placing 117,318 hexagons','Montando 117.318 hexágonos'));await new Promise(r=>setTimeout(r,30));
    P.defineMeasures();if(document.fonts&&document.fonts.load)await Promise.race([Promise.all(['600 14px "Barlow Condensed"','700 14px "Barlow Condensed"','700 14px "Barlow"','700 20px "Grenze"','italic 400 14px "IM Fell DW Pica"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
    try{map=A.map=new P.Map3D($('#gl'),D)}catch(e){console.error(e);throw Error(/webgl2/.test(e.message)?T('This browser cannot draw the map, because WebGL 2 is off or missing. Try a current version of Chrome, Safari, Edge or Firefox.','Este navegador não consegue desenhar o mapa, porque o WebGL 2 está desligado ou não existe. Use uma versão atual do Chrome, Safari, Edge ou Firefox.'):T('The map could not be drawn on this device.','Não foi possível desenhar o mapa neste aparelho.'))}
    lab=A.labels=new P.Labels($('#ov'),map,D);lab.over=P.game.over;map.onrestore=ask;try{if(mem.names!=null)A.names=mem.names;if(mem.roads!=null)A.roads=mem.roads;if(mem.pins!=null)A.pins=mem.pins;if(Array.isArray(mem.hide))A.hide=new Set(mem.hide.filter(k=>Object.hasOwn(P.KIND,k)));if(P.RCAT.some(c=>c.id===mem.rc))A.rc=mem.rc;if(typeof mem.res==='string'&&Object.hasOwn(P.RES,mem.res))A.res=mem.res;if(mem.per==='km')A.per='km';if(mem.stu)A.stu=1;if(typeof mem.pa==='string'&&typeof mem.pb==='string'){A.pq=[mem.pa,mem.pb]}if(mem.pv==='v')A.pv='v';if(mem.mode)A.mode=mem.mode;if(typeof mem.been==='string'){A.been0=P.mine.read(mem.been);A.been=A.been0;A.beenAt=mem.at||0}if(mem.best&&typeof mem.best==='object')P.game.best=mem.best;
    if(typeof mem.meas==='string'&&Object.hasOwn(P.M,mem.meas)){A.theme=P.M[mem.meas].th;A.meas=mem.meas}if(P.GROUPS.some(q=>q.id===mem.grp)){A.grp=mem.grp;A.kind=P.KIND[mem.kind]?mem.kind:null}}catch(e){console.error(e)}map.setRegions(m=>D.T.me[m]);
    if(A.pq&&A.pq[0]!==A.pq[1]&&P.pair.of(A.pq[0])&&P.pair.of(A.pq[1])){A.pa=A.pq[0];A.pb=A.pq[1]}UI.wire();size();ready=true;const hash=(location.hash||'').length>1;try{UI.setTab(['explore','riq','maps','pair','routes','play','mine'].includes(mem.tab)?mem.tab:'explore',{keep:1})}catch(e){console.error(e);A.res=null;A.grp=A.kind=null;UI.setTab('explore',{keep:1})}
    map.cam=aim(443,378,homePx());map.clampCam();input();const back=clean(mem.cam);if(back&&!hash){map.cam={...back};map.clampCam()}
    /* the first visit starts on old paper; colour spreads from the capital */
    const first=!back&&!hash&&!calm.matches&&A.tab==='explore',bx=D.T.cx[D.bh],bz=D.T.cz[D.bh];if(first){map.rev=[bx,bz,0];lab.veil=0}
    const t0=performance.now();for(let i=0;i<14;i++){const j=lab.work(60),r=map.render(performance.now(),false);map.sync();if(!j&&!r||performance.now()-t0>1600)break}lab.draw(performance.now(),false);ask();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#load').classList.add('gone');setTimeout(()=>$('#load').remove(),700);
      if(hot&&hot.cam){const n=hot.now;if(n&&UI.VIEW[n[0]]&&!UI.now)try{UI.open(n[0],n[1],{fresh:1,nofocus:1})}catch(e){console.error(e)}ask();return}if(follow(location.hash)||back)return;
      if(first)setTimeout(()=>{bloom={k:0,t:0,ms:used?380:2600,done:()=>{if(!used)UI.toast(matchMedia('(pointer:coarse)').matches?T('Drag to move, pinch to zoom, tap anything','Arraste para mover, afaste os dedos para aproximar, toque em tudo'):T('Drag to move, scroll to zoom, click anything','Arraste para mover, role para aproximar, clique em tudo'))}};ask()},450)}));
    setTimeout(A.needDeep,1300);
    /* the record of visited towns kept with the account is read only when there is something to show it on */
    setTimeout(()=>{if(A.tab==='mine'||A.been0.size)P.mine.pull()},2500);
  }catch(e){console.error(e);say(e.net?T('The map did not arrive. Check the connection.','O mapa não chegou. Confira a conexão.'):e.message||T('The map could not be loaded.','Não foi possível carregar o mapa.'));const l=$('#load div');if(!l)return;let b=l.querySelector('button');if(!b){b=document.createElement('button');b.type='button';l.append(b)}b.textContent=T('Try again','Tentar de novo');b.onclick=()=>{if(!e.net){location.reload();return}b.remove();start(hot)}}}
window.claude?.hot?.snapshot?.(state);const h=window.claude?.hot;let begun=false;const go=d=>{if(!begun){begun=true;start(d)}};if(h&&h.ready){h.ready(go);setTimeout(()=>go(h.data),6000)}else go(h?.data);
P.debug={get map(){return map},get lab(){return lab},get still(){return ready&&!fly&&!vel&&!busy&&!lab.job&&!raf&&!A.anim&&!bloom},aim,flyTo,hit,ground,follow,state};
})();
