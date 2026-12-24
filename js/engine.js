/* Alterosas: the map itself (WebGL2).
   Minas is a raised block of land with true relief; around it lies an old paper map. The ground is painted once into
   square tiles and then only shown, so moving the map stays smooth.
   1 world unit = centre to corner of a hexagon (1,387 m); x grows east, z grows south. */
(function(){
'use strict';
const P=window.P=window.P||{},Q=Math.sqrt(3),FOV=30*Math.PI/180,F=1/Math.tan(FOV/2),UM=1/1387.3;          // UM: world units per metre
const X0=-1280,Z0=-1152,DX=3584,DZ=3072,TS=512,LMAX=9,LOW=(navigator.deviceMemory||8)<4,MAXT=LOW?46:72;    // the drawn world, tile size, most detailed level, tiles kept
const FR=[0,18,888,732],PR=[-420,-400,1740,1640];                                                          // rectangles of the pictures: Minas, and the paper around it

/* ------------------------------------------------------------------ shaders */
const HEAD=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; precision highp sampler2DArray;
const vec2 F0=vec2(${FR[0]}.,${FR[1]}.),FD=vec2(${FR[2]}.,${FR[3]}.),P0=vec2(${PR[0]}.,${PR[1]}.),PD=vec2(${PR[2]}.,${PR[3]}.);
const vec2 U[6]=vec2[6](vec2(1.,0.),vec2(.5,.8660254),vec2(-.5,.8660254),vec2(-1.,0.),vec2(-.5,-.8660254),vec2(.5,-.8660254));
ivec2 cellOf(vec2 p){float q=.57735027*p.x-p.y/3.,r=p.y*2./3.;vec3 c=vec3(q,r,-q-r),k=round(c),d=abs(k-c);if(d.x>d.y&&d.x>d.z)k.x=-k.y-k.z;else if(d.y>d.z)k.y=-k.x-k.z;int row=int(k.y);return ivec2(int(k.x)+(row-(row&1))/2,row);}
vec2 ctr(ivec2 c){return vec2(1.7320508*(float(c.x)+.5*float(c.y&1)),1.5*float(c.y));}
ivec2 nbr(ivec2 c,int k){int o=c.y&1;return k==0?ivec2(c.x+1,c.y):k==3?ivec2(c.x-1,c.y):k==1?ivec2(c.x+o,c.y+1):k==2?ivec2(c.x+o-1,c.y+1):k==4?ivec2(c.x+o-1,c.y-1):ivec2(c.x+o,c.y-1);}
ivec2 cl(ivec2 c){return clamp(c,ivec2(0),ivec2(511));}
bool inGrid(ivec2 c){return all(greaterThanEqual(c,ivec2(0)))&&all(lessThan(c,ivec2(512)));}
`;
const HGT=`uniform sampler2D tField; uniform vec4 uH; uniform vec2 uZ;   /* uH: units per metre, block height, detail level */
float hgt(vec2 p){float v=textureLod(tField,clamp((p-F0)/FD,vec2(.001),vec2(.999)),uH.z).r;return uH.y+v*v*3000.*uH.x;}
void nearer(float b){float w=gl_Position.w,k=max(w-b,.01);gl_Position.z=(uZ.x+uZ.y/k)*w;}
`;
const NOI=`float h1(vec2 p){uvec2 q=uvec2(ivec2(floor(p))+ivec2(16384));uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;return float(n>>8u)/16777216.;}
vec2 h2(ivec2 c){vec2 p=vec2(c);return vec2(h1(p+3.),h1(p.yx+vec2(911.,37.)));}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
`;
/* paints one tile: colour, and in alpha whether it is Minas */
const BVS=`#version 300 es
in vec2 a; uniform vec3 uRect; out vec2 vP; void main(){vP=uRect.xy+a*uRect.z;gl_Position=vec4(a*2.-1.,0.,1.);}`;
const BFS=HEAD+NOI+`in vec2 vP; out vec4 o;
uniform usampler2D tA,tB; uniform sampler2D tRelief,tWater,tPaper,tCoast,tTint; uniform sampler2DArray tG; uniform float uPx;
vec2 GX,GY;
vec3 layer(uint v,ivec2 c,vec2 p){vec2 uv=p*.205+h2(c)*7.;return textureGrad(tG,vec3(uv,float(v)-1.),GX*.205,GY*.205).rgb;}
vec3 lit(vec3 c,float s){return s<0.?c*mix(vec3(1.),vec3(.30,.34,.46),min(1.,-s*1.55)):mix(c,min(c*1.42+vec3(.05,.04,.01),vec3(1.)),min(1.,s*1.5));}
vec3 paper(vec2 p){
  vec2 t=(p-P0)/PD,q=clamp(t,vec2(.001),vec2(.999));float ed=min(min(t.x,1.-t.x),min(t.y,1.-t.y)),kd=smoothstep(0.,.05,ed);
  float cd=(texture(tCoast,vec2(q.x,.0006+q.y*.4988)).r*255.-128.)/3.2,rp=texture(tPaper,q).r-.50196,fe=1./uPx;
  vec3 c=vec3(.902,.838,.700)*(1.+(vn(p*.011)-.5)*.10+(vn(p*.047+9.)-.5)*.07+(vn(p*uPx*.31)-.5)*.045+(vn(p*vec2(uPx*.06,uPx*.9))-.5)*.022);
  float land=smoothstep(-.6*fe-.02,.6*fe+.02,cd);vec3 sea=c*vec3(.905,.965,.985);
  float s=rp*kd*land;c=s<0.?c*mix(vec3(1.),vec3(.62,.52,.40),min(1.,-s*1.7)):c*(1.+s*.34);
  c=mix(sea,c,land);
  if(cd<0.){float n=sqrt(-cd*.62)+.12,dn=.31/max(.08,n-.12),l=abs(fract(n)-.5)*2.;l=(1.-l)*.5/dn*uPx;float al=(1.-smoothstep(.45,1.35,l))*step(.6,n)*smoothstep(7.4,1.,n);c=mix(c,vec3(.36,.38,.36),al*.55);}
  float w=clamp(15./uPx,.9,26.),mg=(texture(tCoast,vec2(clamp(q.x-w*.20/PD.x,.001,.999),.5006+clamp(q.y-w*.32/PD.y,.001,.999)*.4988)).r*255.-128.)/2.;
  c*=mix(vec3(1.),vec3(.50,.42,.36),smoothstep(w,-w*.35,mg)*kd*.85);
  return c;}
void main(){
  vec2 p=vP;GX=dFdx(p);GY=dFdy(p);ivec2 c=cellOf(p);uvec4 A0=inGrid(c)?texelFetch(tA,c,0):uvec4(0u);
  if(A0.r==0u){o=vec4(clamp(paper(p),0.,1.),0.);return;}
  vec2 d=p-ctr(c),fu=clamp((p-F0)/FD,vec2(.0005),vec2(.9995));float fe=1.2/uPx,detail=smoothstep(2.5,7.,uPx);
  float an=atan(d.y,d.x)/1.04719755;int k=int(floor(an));k=((k%6)+6)%6;float d1=dot(d,U[k]),d2=dot(d,U[(k+1)%6]),b=max(0.,(d1-.5*d2)/1.2990381),g=max(0.,(d2-.5*d1)/1.2990381);vec3 w=vec3(max(0.,1.-b-g),b,g);w/=w.x+w.y+w.z;
  ivec2 c1=cl(nbr(c,k)),c2=cl(nbr(c,(k+1)%6));uvec4 A1=texelFetch(tA,c1,0),A2=texelFetch(tA,c2,0);uvec3 v=uvec3(A0.r,A1.r,A2.r);
  /* what grows here: the pictures of three hexagons, mixed */
  vec3 nn=detail>0.?vec3(vn(p*2.6+h2(c)*31.),vn(p*2.6+h2(c1)*31.),vn(p*2.6+h2(c2)*31.)):vec3(.5);
  vec3 ww=pow(max(w+(nn-.5)*.40,vec3(1e-3)),vec3(mix(3.,5.5,detail)))*vec3(v.x>=1u&&v.x<=16u,v.y>=1u&&v.y<=16u,v.z>=1u&&v.z<=16u);float sm=ww.x+ww.y+ww.z;vec3 lc=vec3(0.);
  if(sm<=0.)lc=vec3(.42,.52,.34);else{ww/=sm;if(ww.x>.004)lc+=ww.x*layer(v.x,c,p);if(ww.y>.004)lc+=ww.y*layer(v.y,c1,p);if(ww.z>.004)lc+=ww.z*layer(v.z,c2,p);}
  lc*=texture(tTint,fu).rgb*1.9922*(1.+(vn(p*.021)-.5)*.10+(vn(p*.31)-.5)*.07+(h2(c).x-.5)*.11*smoothstep(1.8,5.,uPx));                                                                        /* large, slow changes of colour */
  float rl=texture(tRelief,fu).r-.50196;lc=lit(lc,rl*mix(2.05,mix(1.5,.85,smoothstep(22.,60.,uPx)),detail));
  /* steps between hexagons of different height */
  float e=9.;int ek=0;for(int i=0;i<6;i++){float q=.8660254-dot(d,U[i]);if(q<e){e=q;ek=i;}}
  float st=smoothstep(5.,16.,uPx);
  if(st>0.){ivec2 cn=cl(nbr(c,ek));uvec4 An=texelFetch(tA,cn,0);if(An.r>0u){float dh=(float(An.b)-float(A0.b))*12.,sun=dot(U[ek],vec2(-.55,-.83));
    if(dh>14.){float wd=clamp(dh*.0011,.02,.17),a=smoothstep(wd+fe*.6,wd-fe*.3,e)*st;vec3 cf=mix(vec3(.40,.25,.16),vec3(.66,.46,.31),clamp(.5-sun*.75,0.,1.));cf*=.86+.28*vn(vec2(dot(p,vec2(-U[ek].y,U[ek].x))*7.,e*4.));lc=mix(lc,cf,a*.80);lc*=1.-.30*st*smoothstep(wd+.16,wd,e)*(1.-a)*step(sun,-.1);}
    else if(dh<-14.)lc=mix(lc,lc*1.30+.04,st*smoothstep(.055+fe*.5,.02,e)*clamp(sun,0.,1.)*.9);}}
  /* lakes and reservoirs, with the red rim of low water */
  float sd=(texture(tWater,fu).r*255.-128.)/52.;sd+=(vn(p*2.3)-.5)*.16*detail+(vn(p*7.)-.5)*.05*detail;float aw=max(.75/uPx,.012),wa=smoothstep(-aw,aw,sd);
  lc=mix(lc,vec3(.70,.50,.34)*(1.+rl),smoothstep(-.20,-.02,sd)*.62*detail);
  if(wa>0.){vec3 wc=mix(vec3(.25,.55,.60),vec3(.075,.285,.43),smoothstep(0.,1.1,sd));float sp=vn(vec2(p.x*1.3+.3*sin(p.y*2.),p.y*4.2));wc+=vec3(.08,.10,.10)*smoothstep(.66,.9,sp)*detail;lc=mix(lc,wc,wa);}
  lc*=1.-.13*(1.-wa)*smoothstep(5.,14.,uPx)*smoothstep(.02+fe,.0,e);
  /* limits of municipalities */
  uvec4 M=texelFetch(tB,c,0);float dm=9.,dv=9.;for(int i=0;i<6;i++){float q=.8660254-dot(d,U[i]);uint t=1u<<uint(i);if((M.g&t)!=0u)dm=min(dm,q);if((M.r&t)!=0u)dv=min(dv,q);}
  lc=mix(lc,vec3(1.,.97,.86),.50*smoothstep(5.,14.,uPx)*smoothstep(.022+fe,.018,dm)*step(dm,8.));
  o=vec4(clamp(lc,0.,1.),dv<8.?clamp(dv/fe,0.,1.):1.);
}`;
/* shows the tiles: first the paper, then Minas on its block */
const GVS=HEAD+HGT+`in vec2 a; uniform mat4 uVP; uniform vec3 uRect; uniform float uTop; out vec2 vP,vT; out float vW;
void main(){vT=a;vP=uRect.xy+a*uRect.z;gl_Position=uVP*vec4(vP.x,uTop>.5?hgt(vP):0.,vP.y,1.);vW=gl_Position.w;}`;
const GFS=HEAD+NOI+`in vec2 vP,vT; in float vW; out vec4 o; uniform sampler2D tT,tP,tL0,tL1,tRelief,tFog; uniform usampler2D tB; uniform vec3 uTU,uPU,uRev; uniform float uFade,uPx,uOn0,uOn1,uMix,uDist,uHaze,uTop,uFog,uDim; uniform int uSel; uniform ivec2 uHex;
vec4 lens(sampler2D t,ivec2 c,vec2 u,float near){return near>=1.?texelFetch(t,c,0):near<=0.?texture(t,u):mix(texture(t,u),texelFetch(t,c,0),near);}
void main(){
  vec2 ut=uTU.xy+vT*uTU.z,up=uPU.xy+vT*uPU.z;vec4 T=uFade>=1.?texture(tT,ut):mix(texture(tP,up),texture(tT,ut),uFade);vec3 col=T.rgb;vec2 p=vP;
  if(uTop<.5){o=vec4(col*(1.-uDim*.18),1.);return;}
  if(T.a<.01)discard;ivec2 c=cellOf(p);if(!inGrid(c))discard;
  float on=mix(uOn0,uOn1,uMix),near=smoothstep(2.,4.5,uPx),rl=texture(tRelief,(p-F0)/FD).r-.50196;vec2 u=vec2((p.x/1.7320508+.25)/512.,(p.y/1.5+.5)/512.);
  float lu=dot(col,vec3(.3,.59,.11)),av=0.;if(on>0.||uFog>0.||uRev.z<1400.)av=dot((uFade>=1.?textureLod(tT,ut,4.5):textureLod(tP,up,4.5)).rgb,vec3(.3,.59,.11));float hp=lu-av;
  if(on>0.){vec4 a=uMix<1.&&uOn0>0.?lens(tL0,c,u,near):vec4(0.),b=uMix>0.&&uOn1>0.?lens(tL1,c,u,near):vec4(0.),q=mix(a,b,uMix);
    float sh=1.+hp*.55+rl*.75;vec3 none=vec3(.80,.79,.75)*sh,tint=(q.a>.001?q.rgb/q.a:vec3(0.))*sh;col=mix(col,mix(none,tint,clamp(q.a*1.02,0.,1.)),on);}
  float fg=0.;if(uFog>0.)fg=(near>=1.?texelFetch(tFog,c,0).r:mix(texture(tFog,u).r,texelFetch(tFog,c,0).r,near))*uFog;
  if(uRev.z<1400.){float dd=length(p-uRev.xy)+(vn(p*.05)-.5)*46.+(vn(p*.21)-.5)*14.;fg=max(fg,smoothstep(uRev.z-22.,uRev.z+22.,dd));}
  if(fg>0.){float s=rl*1.25+hp*.30;vec3 pc=vec3(.925,.862,.722)*(1.+(vn(p*.05)-.5)*.06);pc=s<0.?pc*mix(vec3(1.),vec3(.56,.45,.33),min(1.,-s*1.5)):min(pc*(1.+s*.30),vec3(1.));
    if(uFog>0.){vec2 d=p-ctr(c);uint m=texelFetch(tB,c,0).g;float dm=9.;for(int i=0;i<6;i++)if((m>>uint(i)&1u)==1u)dm=min(dm,.8660254-dot(d,U[i]));float w=clamp(.62/uPx,.02,.8);pc=mix(pc,vec3(.42,.27,.17),(1.-smoothstep(w*.6,w*1.5,dm))*mix(.20,.55,smoothstep(.5,3.,uPx))*uFog);}
    col=mix(col,pc,fg);}
  {vec2 d=p-ctr(c);float fe=1.2/uPx;uvec4 M=texelFetch(tB,c,0);
    if(uSel>=0&&uPx>1.4){bool me=int(M.b)+int(M.a)*256==uSel;if(me){float dm=9.;for(int i=0;i<6;i++)if((M.g>>uint(i)&1u)==1u)dm=min(dm,.8660254-dot(d,U[i]));float fa=smoothstep(24.,6.,uPx),wd=min(.86,max(.07,mix(2.2,4.4,fa)/uPx));col=mix(col,vec3(1.,.86,.40),.10+.26*fa+.34*smoothstep(.55,.0,dm)*step(dm,8.));col=mix(col,mix(vec3(1.,.98,.86),vec3(1.,.95,.70),fa),smoothstep(wd+fe,wd,dm)*step(dm,8.));}else col=mix(col,col*.66+vec3(.02,.03,.05),uDim);}
    if(c==uHex){float e=.8660254-max(abs(dot(d,U[0])),max(abs(dot(d,U[1])),abs(dot(d,U[2]))));col=mix(col,vec3(1.,.96,.65),.18);col=mix(col,vec3(1.,.98,.85),smoothstep(.08+fe,.08,e));}}
  col=mix(col,vec3(.86,.87,.82),clamp((vW/uDist-1.05)*uHaze,0.,.42));o=vec4(col*T.a,T.a);
}`;
/* the cut side of the block: grass, red earth, rock */
const WVS=HEAD+HGT+`in vec4 a; in vec2 b; uniform mat4 uVP; out float vT,vS,vN,vHt; void main(){float h=hgt(a.xy);float y=mix(0.,h+.10,b.x);vT=b.x;vS=b.y;vHt=h;vN=dot(a.zw,vec2(-.80,-.60));gl_Position=uVP*vec4(a.x,y,a.y,1.);}`;
const WFS=`#version 300 es
precision highp float;`+NOI+`in float vT,vS,vN,vHt; out vec4 o; uniform float uPx,uFogW;
void main(){float dn=(1.-vT)*vHt,n=vn(vec2(vS*1.6,dn*3.))*.6+vn(vec2(vS*5.,dn*9.))*.4,q=1.-vT+(n-.5)*.16;vec3 c=mix(vec3(.86,.46,.26),vec3(.72,.31,.17),smoothstep(.08,.50,q));c=mix(c,vec3(.47,.20,.14),smoothstep(.50,.95,q));
  c*=1.+.16*sin(q*34.+n*5.)*smoothstep(3.,14.,uPx*vHt*.12+2.);c=mix(c,vec3(.29,.33,.15),smoothstep(.13,.05,q));c*=.90+.26*vN;c*=1.-.40*smoothstep(.70,1.,1.-vT);c=mix(c,vec3(.78,.67,.50)*(.80+.3*vN)*(1.-.3*q),uFogW);o=vec4(c,1.);}`;
const LVS=HEAD+HGT+`in vec2 p,n; in vec3 s; uniform mat4 uVP; uniform float uPx,uTop; uniform vec3 uWid; uniform float uSmall; out float vS,vA,vH,vF; out vec2 vP;
void main(){float px=max(s.y*uWid.x*uPx,uWid.y+uWid.z*s.y),hw=px*.5/uPx,ho=hw+1./uPx;vec2 q=p+n*s.x*ho;vS=s.x*ho/hw;vH=px;vA=s.z;vP=q;vF=mix(1.,smoothstep(.10,.75,s.y*2.4+uPx*.42-.42),uSmall);gl_Position=uVP*vec4(q.x,uTop>.5?max(hgt(q),hgt(p))+.012:0.,q.y,1.);nearer(uTop>.5?.14+gl_Position.w*.0016:.0);}`;
const LFS=HEAD+`in float vS,vA,vH,vF; in vec2 vP; out vec4 o; uniform usampler2D tA; uniform int uKind; uniform float uPx,uA,uTop,uT,uEnd; uniform vec3 uC;
void main(){float a=abs(vS),w=fwidth(vS)*1.1+.0001,al=smoothstep(1.+w*.5,1.-w*.5,a)*uA*vF;vec3 c;ivec2 k=cellOf(vP);bool in_=inGrid(k)&&texelFetch(tA,k,0).r>0u;if(uKind!=6&&(uTop>.5)!=in_||vA>uEnd)discard;
  if(uKind==0)c=mix(vec3(.10,.33,.45),vec3(.27,.60,.70),smoothstep(1.,.35,a));                                              /* river */
  else if(uKind==1){c=mix(vec3(.36,.26,.17),vec3(.96,.88,.68),smoothstep(.80,.58,a)*smoothstep(2.,3.4,vH));if(vH<2.)c=vec3(.44,.31,.20);}  /* road */
  else if(uKind==2){float t=fract(vA*1.3),h=smoothstep(.0,.06,t)*smoothstep(.56,.50,t);c=vec3(.20,.17,.19);if(vH>2.2)c=mix(c,vec3(.95,.92,.85),h*smoothstep(.62,.40,a));}  /* railway */
  else if(uKind==3){c=vec3(.40,.44,.44);al*=.75;}                                                                             /* river on paper */
  else if(uKind==4){float t=fract(vA*uPx*.085);al*=smoothstep(.0,.08,t)*smoothstep(.66,.58,t)*.9;c=vec3(.42,.27,.17);}          /* state border on paper */
  else if(uKind==5){c=vec3(.30,.26,.22);al*=.9;}                                                                              /* coast on paper */
  else if(uKind==6){c=mix(vec3(.24,.17,.06),vec3(1.,.82,.30),smoothstep(.86,.60,a));}                                          /* rim of Minas */
  else if(uKind==7){float t=fract(vA*uPx*.07);c=vec3(1.,.98,.90);al*=smoothstep(.0,.08,t)*smoothstep(.66,.58,t);}  /* regions */
  else if(uKind==8){c=mix(vec3(.13,.09,.05),uC,smoothstep(.80,.60,a));float t=fract(vA*uPx*.030-uT);c=mix(c,vec3(1.),smoothstep(.62,.50,a)*smoothstep(.0,.10,t)*smoothstep(.42,.30,t)*.55);}   /* a route */
  else{float t=fract(vA*uPx*.06);c=mix(vec3(.13,.09,.05),uC,smoothstep(.80,.60,a));al*=smoothstep(.0,.06,t)*smoothstep(.62,.56,t);}
  if(uKind>2&&uKind<6){float e=min(min(vP.x+415.,1315.-vP.x),min(vP.y+395.,1235.-vP.y));al*=smoothstep(0.,130.,e);}             /* the drawing fades out where the known land ends */
  o=vec4(c*al,al);}`;
const SVS=HEAD+HGT+`in vec2 q; in vec4 i; uniform sampler2D tRect; uniform mat4 uVP; uniform vec2 uView; uniform float uFoc,uGrow,uDist,uHaze; out vec2 vUV; out float vHz;
void main(){int id=int(i.w+.5);vec4 a=texelFetch(tRect,ivec2(id,0),0),b=texelFetch(tRect,ivec2(id,1),0);vec4 c=uVP*vec4(i.x,hgt(i.xy),i.y,1.);float s=uFoc/c.w*i.z*uGrow;vec2 f=(q*b.xy-b.zw)*s;c.xy+=vec2(f.x,-f.y)/uView*2.*c.w;gl_Position=c;nearer(1.5);vUV=mix(a.xy,a.zw,q);vHz=clamp((c.w/uDist-1.05)*uHaze,0.,.42);}`;
const SFS=`#version 300 es
precision highp float; in vec2 vUV; in float vHz; out vec4 o; uniform sampler2D tS; uniform float uA;
void main(){vec4 c=texture(tS,vUV,-.45);if(c.a<.004)discard;c.rgb=mix(c.rgb,vec3(.86,.87,.82)*c.a,vHz);o=c*uA;}`;

const rnd=(a,b)=>{let t=Math.imul(a^0x9E3779B9,0x85EBCA6B)^Math.imul((b+0x7F4A7C15)|0,0xC2B2AE35);t^=t>>>15;t=Math.imul(t,0x2545F491);t^=t>>>13;t=Math.imul(t,0x9E3779B1);return((t^t>>>16)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
P.rnd=rnd;P.clamp=clamp;P.smooth=smooth;P.lerp=lerp;
const FO=1,SA=2,DR=3,GR=4,WE=5,RO=6,PA=7,MO=8,PL=9,SO=10,CA=11,CR=12,CO=13,OR=14,UR=15,MI=16,WA=17;P.CL={FO,SA,DR,GR,WE,RO,PA,MO,PL,SO,CA,CR,CO,OR,UR,MI,WA};
P.zoomShape=px=>{const l=Math.log(px);return{pitch:lerp(67,50,smooth(Math.log(.6),Math.log(16),l))*Math.PI/180,k:Math.exp(lerp(Math.log(11),Math.log(2.7),smooth(Math.log(.4),Math.log(22),l)))}};

class Map3D{
  constructor(canvas,D){
    this.cv=canvas;this.D=D;this.year=8;this.sel=-1;this.hex=-1;this.dim=0;this.nature=1;this.kinds=new Set();this.show={roads:1,rivers:1,regions:0};this.paths=[];
    this.cam={x:443,z:384,px:1};this.vw=390;this.vh=800;this.dpr=1;this.free={t:0,b:0,l:0,r:0};this.chunks=new Map();this.instKey='';this.tiles=new Map();this.ver=0;this.cost=6;this.lensMix=1;this.lens=[null,null];this.on=[0,0];this.lost=false;this.fog=null;this.fogA=0;this.rev=[555,500,1e9];this.t=0;this.prepare();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.init();this.onrestore&&this.onrestore()});this.init();
  }
  prepare(){
    const D=this.D,N=D.N,own=D.own,M=D.M,B=this.B=new Uint8Array(4*N);
    for(let i=0;i<N;i++){if(own[i]>=M)continue;let r=0,m=0;for(let k=0;k<6;k++){const j=P.nb(i,k),o=j<0?65535:own[j];if(o!==own[i]){m|=1<<k;if(o>=M)r|=1<<k}}B[4*i]=r;B[4*i+1]=m;B[4*i+2]=own[i]&255;B[4*i+3]=own[i]>>8}
    /* sums of inside cells, to know at once whether a tile holds land of Minas, paper, or both */
    const sa=this.sa=new Int32Array(513*513);for(let r=0;r<512;r++){let a=0;for(let c=0;c<512;c++){a+=own[r*512+c]<M?1:0;sa[(r+1)*513+c+1]=sa[r*513+c+1]+a}}
    /* heights and their averages at coarser levels, the same numbers for the picture and for the code */
    const im=D.img.height,w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const g=x.getImageData(0,0,w,h).data,L=[{w,h,d:new Uint8Array(w*h)}];for(let i=0;i<w*h;i++)L[0].d[i]=g[4*i];
    while(L[L.length-1].w>1||L[L.length-1].h>1){const a=L[L.length-1],b={w:Math.max(1,a.w>>1),h:Math.max(1,a.h>>1)};b.d=new Uint8Array(b.w*b.h);for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++){const i0=Math.min(a.w-1,2*i),i1=Math.min(a.w-1,2*i+1),j0=Math.min(a.h-1,2*j)*a.w,j1=Math.min(a.h-1,2*j+1)*a.w;b.d[j*b.w+i]=(a.d[j0+i0]+a.d[j0+i1]+a.d[j1+i0]+a.d[j1+i1]+2)>>2}L.push(b)}this.hl=L;
    const S=D.sprites.s;this.sid={};this.srect=Object.keys(S).map((k,i)=>{this.sid[k]=i;return S[k]});
    const l=D.lines,q=l.q;this.geo={river:this.ribbon(l.rivers,q,1),river2:this.ribbon(l.out,q,1),road:this.ribbon(l.roads,q,0),rail:this.ribbon(l.rails,q,0),border:this.ribbon(l.borders,q,0),coast:this.ribbon(l.coast,q,0),rim:this.ribbon(this.edges((a,b)=>b>=M),1,0),rimFar:this.ribbon(this.edges((a,b)=>b>=M).map(l=>this.soft(l,6)),1,1)};
    /* the wall, one quad per hexagon side on the limit */
    const E=this.edges((a,b)=>b>=M,1),wv=[],wi=[];let n=0;for(const[ax,az,bx,bz,nx,nz]of E){const s=ax*.77+az*.64,s2=bx*.77+bz*.64;wv.push(ax,az,nx,nz,0,s, ax,az,nx,nz,1,s, bx,bz,nx,nz,0,s2, bx,bz,nx,nz,1,s2);wi.push(n,n+1,n+2,n+2,n+1,n+3);n+=4}this.wall={v:new Float32Array(wv),i:new Uint32Array(wi)};
  }
  /* hexagon sides between two owners for which test(a,b) is true, joined into long lines (or raw with their outward direction) */
  edges(test,raw,own=this.D.own){const N=this.D.N,at=new Map(),E=[],key=(x,z)=>Math.round(x*50)*100000+Math.round(z*50),R=[];
    for(let i=0;i<N;i++){const a=own[i];if(a===65535||a==null)continue;for(let k=0;k<6;k++){const j=P.nb(i,k),b=j<0?65535:own[j];if(b===a||!test(a,b))continue;if(b!==65535&&j<i&&test(b,a))continue;const[x,z]=P.centre(i),q=[-30,30].map(t=>{const u=(60*k+t)*Math.PI/180;return[x+Math.cos(u),z+Math.sin(u)]});if(raw){const u=60*k*Math.PI/180;R.push([q[0][0],q[0][1],q[1][0],q[1][1],Math.cos(u),Math.sin(u)]);continue}const e={u:0,p:q};E.push(e);q.forEach(v=>{const w=key(...v);let l=at.get(w);if(!l)at.set(w,l=[]);l.push(e)})}}
    if(raw)return R;const out=[],walk=(e,a)=>{const pts=[e.p[a]];let p=e.p[1-a];e.u=1;for(;;){pts.push(p);const n=at.get(key(...p)).find(q=>!q.u);if(!n)break;n.u=1;p=key(...n.p[0])===key(...p)?n.p[1]:n.p[0]}const l=[1,...pts[0]];for(let i=1;i<pts.length;i++)l.push(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);out.push(l)};
    for(const e of E)if(!e.u)for(const a of[0,1])if(!e.u&&at.get(key(...e.p[a])).length===1)walk(e,a);for(const e of E)if(!e.u)walk(e,0);return out}
  /* a calmer version of a zigzag line, for views from far away */
  soft(l,n){let x=l[1],z=l[2];const p=[[x,z]];for(let i=3;i<l.length;i+=2){x+=l[i];z+=l[i+1];p.push([x,z])}const m=p.length,shut=Math.hypot(p[0][0]-p[m-1][0],p[0][1]-p[m-1][1])<2.1,q=[];for(let i=0;i<m;i+=3){let a=0,b=0,c=0;for(let k=-n;k<=n;k++){let j=i+k;if(shut)j=(j+m)%m;else if(j<0||j>=m)continue;a+=p[j][0];b+=p[j][1];c++}q.push([a/c,b/c])}if(shut)q.push(q[0]);const o=[l[0],...q[0]];for(let i=1;i<q.length;i++)o.push(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);return o}
  /* strips that follow the ground. round: how often corners are cut */
  ribbon(L,q,round){
    const V=[],I=[];let n=0;
    for(const l of L){let x=l[1]/q,z=l[2]/q,pts=[[x,z]];for(let i=3;i<l.length;i+=2){x+=l[i]/q;z+=l[i+1]/q;pts.push([x,z])}
      for(let it=0;it<round&&pts.length>2;it++){const o=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(i)o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<pts.length-2)o.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(pts[pts.length-1]);pts=o}
      const o=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(64,Math.ceil(d/1.1));for(let t=1;t<=k;t++)o.push([a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k])}pts=o;
      const w=l[0];let s=0;
      for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],c=pts[i];let dx=b[0]-a[0],dz=b[1]-a[1];const L_=Math.hypot(dx,dz)||1;dx/=L_;dz/=L_;let k=1;if(i&&i<pts.length-1){const ex=c[0]-a[0],ez=c[1]-a[1],el=Math.hypot(ex,ez)||1;k=Math.min(1.6,1/Math.max(.4,(ex*dx+ez*dz)/el))}if(i)s+=Math.hypot(c[0]-pts[i-1][0],c[1]-pts[i-1][1]);
        V.push(c[0],c[1],-dz*k,dx*k,1,w,s, c[0],c[1],-dz*k,dx*k,-1,w,s);if(i){const u=n+2*i;I.push(u-2,u-1,u,u-1,u+1,u)}}
      n+=2*pts.length}
    return{v:new Float32Array(V),i:new Uint32Array(I)};
  }
  /* ---------- graphics context */
  init(){
    const gl=this.gl=this.cv.getContext('webgl2',{antialias:false,alpha:false,depth:true,stencil:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');const D=this.D;
    const prog=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('shader: '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('link: '+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u,a:k=>gl.getAttribLocation(p,k)}};
    this.pb=prog(BVS,BFS);this.pg=prog(GVS,GFS);this.pl=prog(LVS,LFS);this.ps=prog(SVS,SFS);this.pw=prog(WVS,WFS);
    const T2=gl.TEXTURE_2D,NE=gl.NEAREST,LI=gl.LINEAR,LM=gl.LINEAR_MIPMAP_LINEAR,CE=gl.CLAMP_TO_EDGE,tex=this.mk=(t,mn,mg,wr=CE)=>{const x=gl.createTexture();gl.bindTexture(t,x);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,mg);gl.texParameteri(t,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wr);return x};
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);const t=this.tx={};
    t.A=tex(T2,NE,NE);this.putA();t.B=tex(T2,NE,NE);gl.texImage2D(T2,0,gl.RGBA8UI,512,512,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,this.B);
    t.L=[0,1].map(i=>{const x=tex(T2,LM,LI);gl.texImage2D(T2,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,this.lens[i]||new Uint8Array(512*512*4));gl.generateMipmap(T2);return x});
    t.fog=tex(T2,LI,LI);gl.texImage2D(T2,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,this.fog||new Uint8Array(512*512));
    t.field=tex(T2,LM,LI);this.hl.forEach((l,i)=>gl.texImage2D(T2,i,gl.R8,l.w,l.h,0,gl.RED,gl.UNSIGNED_BYTE,l.d));
    const gray=(im,mn)=>{const x=tex(T2,mn,LI);gl.texImage2D(T2,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);if(mn===LM)gl.generateMipmap(T2);return x};t.relief=gray(D.img.relief,LM);t.water=gray(D.img.water,LM);t.paper=gray(D.img.paper,LM);t.coast=gray(D.img.coast,LI);t.tint=tex(T2,LI,LI);gl.texImage2D(T2,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,D.img.tint);
    t.atlas=tex(T2,LM,LI);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(T2,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,D.img.atlas);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(T2);
    const A=gl.TEXTURE_2D_ARRAY,ts=LOW?256:512,sc=document.createElement('canvas');sc.width=sc.height=ts;const cx=sc.getContext('2d',{willReadFrequently:true});t.G=tex(A,LM,LI,gl.REPEAT);gl.texStorage3D(A,Math.log2(ts)+1,gl.RGBA8,ts,ts,16);
    for(let i=0;i<16;i++){cx.drawImage(D.img.ground,(i%4)*512,(i>>2)*512,512,512,0,0,ts,ts);gl.texSubImage3D(A,0,0,0,i,ts,ts,1,gl.RGBA,gl.UNSIGNED_BYTE,cx.getImageData(0,0,ts,ts).data)}gl.generateMipmap(A);
    const n=this.srect.length,r=new Float32Array(n*8),w=D.sprites.w,h=D.sprites.h,pp=D.sprites.ppu;this.srect.forEach((s,i)=>{r.set([(s[0]+.5)/w,(s[1]+.5)/h,(s[0]+s[2]-.5)/w,(s[1]+s[3]-.5)/h],i*4);r.set([s[2]/pp,s[3]/pp,s[4]/pp,s[5]/pp],(n+i)*4)});t.rect=tex(T2,NE,NE);gl.texImage2D(T2,0,gl.RGBA32F,n,2,0,gl.RGBA,gl.FLOAT,r);
    this.an=gl.getExtension('EXT_texture_filter_anisotropic');this.fb=gl.createFramebuffer();this.tiles.clear();this.spare=[];
    const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v},buf=(t,d,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u||gl.STATIC_DRAW);return b},M=this.NG=LOW?24:32,gv=new Float32Array((M+1)**2*2),gi=new Uint16Array(M*M*6);let k=0;for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){gv[k++]=i/M;gv[k++]=j/M}k=0;for(let j=0;j<M;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i;gi.set([a,a+M+1,a+1,a+1,a+M+1,a+M+2],k);k+=6}
    this.vg=vao(()=>{buf(gl.ARRAY_BUFFER,gv);const a=this.pg.a('a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);buf(gl.ELEMENT_ARRAY_BUFFER,gi)});
    const quad=new Float32Array([0,0,1,0,0,1,1,1]);this.vq=vao(()=>{buf(gl.ARRAY_BUFFER,quad);const a=this.pb.a('a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)});this.vp=vao(()=>{buf(gl.ARRAY_BUFFER,quad);const a=this.pg.a('a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)});
    this.line_=g=>{const b=[];return{n:g.i.length,b,v:vao(()=>{b.push(buf(gl.ARRAY_BUFFER,g.v));[['p',2,0],['n',2,8],['s',3,16]].forEach(([k,c,o])=>{const a=this.pl.a(k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,c,gl.FLOAT,false,28,o)});b.push(buf(gl.ELEMENT_ARRAY_BUFFER,g.i))})}};this.unline=g=>{gl.deleteVertexArray(g.v);for(const x of g.b)gl.deleteBuffer(x)};this.vl={};for(const k in this.geo)this.vl[k]=this.line_(this.geo[k]);if(this.regOf){this.reg=null;this.setRegions(this.regOf)}for(const p of this.paths)p.g=null;
    this.vw_=vao(()=>{buf(gl.ARRAY_BUFFER,this.wall.v);[['a',4,0],['b',2,16]].forEach(([k,c,o])=>{const a=this.pw.a(k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,c,gl.FLOAT,false,24,o)});buf(gl.ELEMENT_ARRAY_BUFFER,this.wall.i)});
    this.vs={n:0};this.vs.v=vao(()=>{buf(gl.ARRAY_BUFFER,quad);let a=this.ps.a('q');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);this.vs.b=buf(gl.ARRAY_BUFFER,16,gl.DYNAMIC_DRAW);a=this.ps.a('i');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(a,1)});this.instKey='';
    gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    /* the coarse picture of the whole map first; one tile is timed to know how fast this device paints */
    for(let j=2;j<4;j++)for(let i=2;i<5;i++)this.bake(1,i,j);const px=new Uint8Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t0=performance.now();this.bake(6,114,103);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.cost=Math.max(.5,performance.now()-t0);
  }
  putA(){const gl=this.gl,D=this.D,N=D.N,V=D.vis[this.year],a=new Uint8Array(4*N);for(let i=0;i<N;i++){a[4*i]=V[i];a[4*i+2]=D.elev[i]}gl.bindTexture(gl.TEXTURE_2D,this.tx.A);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8UI,512,512,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,a)}
  setYear(k){if(k===this.year)return;this.year=k;this.putA();this.ver=k===8?0:k+1;this.chunks.clear();this.instKey=''}
  /* theme colours: fn(cell) -> [r,g,b] or null. The old colours fade into the new ones */
  setLens(fn,fade){const D=this.D,M=D.M,L=new Uint8Array(4*D.N),gl=this.gl;if(fn)for(let i=0;i<D.N;i++){if(D.own[i]>=M)continue;const c=fn(i);if(c){L[4*i]=c[0];L[4*i+1]=c[1];L[4*i+2]=c[2];L[4*i+3]=255}}
    [this.tx.L[0],this.tx.L[1]]=[this.tx.L[1],this.tx.L[0]];this.lens=[this.lens[1],L];this.on=[this.on[1],fn?1:0];gl.bindTexture(gl.TEXTURE_2D,this.tx.L[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,L);gl.generateMipmap(gl.TEXTURE_2D);this.lensT=fade?performance.now():-1e9;this.lensMix=fade?0:1}
  /* old paper over the places where open(owner) is false; null takes it away */
  setFog(open){const D=this.D,gl=this.gl;if(!open){this.fogTo=0;this.fogOpen=null;this.chunks.clear();this.instKey='';return}const f=this.fog=new Uint8Array(D.N);for(let i=0;i<D.N;i++)f[i]=D.own[i]<D.M?(open(D.own[i])?0:255):128;/* outside: half, so the edge stays soft */
    for(let i=0;i<D.N;i++)if(D.own[i]>=D.M){let a=0,n=0;for(let k=0;k<6;k++){const j=P.nb(i,k);if(j>=0&&D.own[j]<D.M){a+=f[j];n++}}if(n)f[i]=a/n}
    gl.bindTexture(gl.TEXTURE_2D,this.tx.fog);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,f);this.fogTo=1;this.fogOpen=open;this.chunks.clear();this.instKey=''}
  /* nature: 1 trees and animals too, 0 only towns and places, -1 no houses either, so that the colour of each hexagon can be seen */
  setShow(kinds,nature,extra){this.extra=!!extra;this.kinds=new Set(kinds);this.nature=nature>0?1:0;this.bare=nature<0;this.chunks.clear();this.instKey=''}
  /* lines drawn on top: {pts:[[x,z]..], c:[r,g,b], w: pixels, kind: 8 route | 9 dashed, round} */
  setPaths(L){const gl=this.gl;for(const p of this.paths)if(p.g){this.unline(p.g);p.g=null}this.paths=L||[]}
  has(s){return this.kinds.has(s.k)&&(!s.small||this.extra)}
  /* ---------- camera */
  /* height of the ground in world units (without the block), at a level of detail */
  sample(x,z,lod){const u=clamp((x-FR[0])/FR[2],.001,.999),v=clamp((z-FR[1])/FR[3],.001,.999),L=this.hl,f=l=>{const g=L[Math.min(L.length-1,l)],a=u*g.w-.5,b=v*g.h-.5,i=Math.floor(a),j=Math.floor(b),s=a-i,t=b-j,X=q=>clamp(q,0,g.w-1),Y=q=>clamp(q,0,g.h-1)*g.w;return(g.d[Y(j)+X(i)]*(1-s)+g.d[Y(j)+X(i+1)]*s)*(1-t)+(g.d[Y(j+1)+X(i)]*(1-s)+g.d[Y(j+1)+X(i+1)]*s)*t},l0=Math.floor(lod),k=lod-l0,q=(k>0?f(l0)*(1-k)+f(l0+1)*k:f(l0))/255;return q*q*3000}
  isIn(x,z){const c=P.cellAt(x,z);return c>=0&&this.D.own[c]<this.D.M}
  /* units per metre, block height, level of detail and steepness of the view at a zoom */
  shape(px){const s=P.zoomShape(px),k=Math.cos(s.pitch);return{H:[UM*s.k,lerp(13,24,smooth(Math.log(.5),Math.log(24),Math.log(px)))/(px*k),clamp(Math.log2(7/px),0,7)],v:Math.sin(s.pitch),cot:k/Math.sin(s.pitch)}}
  height(x,z){return this.H[1]+this.sample(x,z,this.H[2])*this.H[0]}
  view(){const c=this.cam,s0=P.zoomShape(c.px),p=s0.pitch,s=Math.sin(p),k=Math.cos(p),d=this.vh/2*F/c.px;
    const slab=lerp(13,24,smooth(Math.log(.5),Math.log(24),Math.log(c.px)))/(c.px*k),lod=clamp(Math.log2(7/c.px),0,7);this.H=[UM*s0.k,slab,lod,0];this.p_=p;
    const h=slab+this.sample(c.x,c.z,5.5)*this.H[0]*smooth(.6,3,c.px),e=[c.x,h+d*s,c.z+d*k];this.v={e,s,k,d,as:this.vw/this.vh,h};const fx=F/this.v.as,M=this.M||(this.M=new Float32Array(16)),n=d*.30,f=d*7+800,A=(f+n)/(f-n),B=-2*f*n/(f-n);this.zz=[A,B];
    M[0]=fx;M[1]=0;M[3]=0;M[4]=0;M[5]=F*k;M[7]=-s;M[8]=0;M[9]=-F*s;M[11]=-k;M[12]=-fx*e[0];M[13]=-F*(e[1]*k-e[2]*s);M[15]=e[1]*s+e[2]*k;M[2]=A*M[3];M[6]=A*M[7];M[10]=A*M[11];M[14]=A*M[15]+B;return this.v}
  /* screen place of a world point; on the paper when it is outside Minas */
  project(x,z,up=0,flat){const M=this.M,y=flat?0:this.height(x,z)+up,w=M[7]*y+M[11]*z+M[15];if(w<=.01)return null;return[(M[0]*x+M[12])/w*this.vw/2+this.vw/2,this.vh/2-(M[5]*y+M[9]*z+M[13])/w*this.vh/2,w]}
  /* where the line of sight through a pixel meets a level plane */
  plane(sx,sy,y){const v=this.v,nx=(sx/this.vw*2-1)*v.as/F,ny=(1-sy/this.vh*2)/F,dy=-v.s+v.k*ny,dz=-v.k-v.s*ny,t=Math.min((y-v.e[1])/Math.min(dy,-.02),9000);return[v.e[0]+nx*t,v.e[2]+dz*t]}
  /* the same with the ground: steps along the ray until it is under the surface */
  ground(sx,sy){const v=this.v,nx=(sx/this.vw*2-1)*v.as/F,ny=(1-sy/this.vh*2)/F,dy=Math.min(-v.s+v.k*ny,-.02),dz=-v.k-v.s*ny,top=this.H[1]+3000*this.H[0],at=y=>{const t=Math.min((y-v.e[1])/dy,9000);return[v.e[0]+nx*t,v.e[2]+dz*t]};let a=top,hit=null;const n=36;for(let i=1;i<=n;i++){const y=top*(1-i/n),p=at(y);if(this.isIn(p[0],p[1])&&this.height(p[0],p[1])>=y){let lo=y,hi=a;for(let k=0;k<7;k++){const m=(lo+hi)/2,q=at(m);if(this.isIn(q[0],q[1])&&this.height(q[0],q[1])>=m)lo=m;else hi=m}hit=at(lo);break}a=y}return hit||at(0)}
  unit(w){return this.vh/2*F/w}
  mid(){const f=this.free;return[f.l+(this.vw-f.l-f.r)/2,f.t+(this.vh-f.t-f.b)/2]}
  /* the middle of the free part of the screen stays over Minas; further out the state moves to the centre */
  clampCam(){const c=this.cam,f=this.free;c.px=clamp(c.px,this.minPx,this.maxPx);this.view();const m=this.mid(),g=this.plane(m[0],m[1],this.v.h),k=1-smooth(1,2.6,c.px),hx=k*Math.min(425,(this.vw-f.l-f.r)/2/c.px*.94),hz=k*Math.min(345,(this.vh-f.t-f.b)/2/c.px/this.v.s*.94);c.x+=clamp(g[0],10+hx,876-hx)-g[0];c.z+=clamp(g[1],30+hz,735-hz)-g[1];this.view()}
  resize(w,h,dpr){this.vw=w;this.vh=h;this.dpr=dpr;const W=Math.round(w*dpr),H=Math.round(h*dpr);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}this.minPx=Math.max(.2,Math.min((w-8)/896,(h-330)/700));this.maxPx=84;this.instKey='';this.clampCam()}
  /* only the number of points of the picture */
  scale(d){this.dpr=d;const W=Math.round(this.vw*d),H=Math.round(this.vh*d);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}}
  /* waits until everything asked for is really drawn */
  sync(){const gl=this.gl,p=this.px1||(this.px1=new Uint8Array(4));gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)}
  /* ---------- tiles */
  inside(x0,z0,x1,z1){const c=(v,a)=>clamp(Math.floor(v)+a,0,512),a=c(x0/Q-1,0),b=c(x1/Q+1,1),r=c(z0/1.5-1,0),s=c(z1/1.5+1,1),S=this.sa;if(b<=a||s<=r)return[0,1];const n=S[s*513+b]-S[r*513+b]-S[s*513+a]+S[r*513+a];return[n,n<(b-a)*(s-r)||x0<0||z0<0||x1>886||z1>766?1:0]}
  bake(L,i,j){const gl=this.gl,U=1024/2**L,key=L+'/'+i+'/'+j,old=this.tiles.get(key);let x=this.spare.pop();const T2=gl.TEXTURE_2D;
    if(!x){x=this.mk(T2,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);gl.texStorage2D(T2,8,gl.RGBA8,TS,TS);if(this.an)gl.texParameterf(T2,this.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(this.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
    const u=this.pb.u,t=this.tx;gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,x,0);gl.viewport(0,0,TS,TS);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.useProgram(this.pb.p);this.bind([[T2,t.A],[T2,t.B],[T2,t.relief],[T2,t.water],[T2,t.paper],[T2,t.coast],[T2,t.tint],[gl.TEXTURE_2D_ARRAY,t.G]]);['tA','tB','tRelief','tWater','tPaper','tCoast','tTint','tG'].forEach((k,n)=>gl.uniform1i(u[k],n));
    gl.uniform3f(u.uRect,X0+i*U,Z0+j*U,U);gl.uniform1f(u.uPx,TS/U);gl.bindVertexArray(this.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindTexture(T2,x);gl.generateMipmap(T2);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(old&&old.prev)this.spare.push(old.prev);this.tiles.set(key,{x,ver:this.ver,t0:performance.now(),prev:old?old.x:null,use:this.n||0,L})}
  /* tiles that cover the screen at the wanted level, nearest to the middle first */
  cover(){const v=this.v,dp=this.cam.px*this.dpr,L=clamp(Math.ceil(Math.log2(dp/.5/1.38)-(this.cost>26?1:0)),1,LMAX),U=1024/2**L,hi=this.H[1]+1600*this.H[0],C=[[0,0],[this.vw,0],[0,this.vh],[this.vw,this.vh]],A=C.map(p=>this.plane(p[0],p[1],0)),B=C.map(p=>this.plane(p[0],p[1],hi)),z0=Math.min(A[0][1],B[0][1]),z1=Math.max(A[2][1],B[2][1]),j0=clamp(Math.floor((z0-Z0)/U),0,1e6),j1=Math.min(Math.ceil(DZ/U)-1,Math.floor((z1-Z0)/U)),m=this.mid(),g=this.plane(m[0],m[1],v.h),o=[];
    const span=(q,za)=>{const t=clamp((za-q[0][1])/(q[2][1]-q[0][1]||1),0,1);return[lerp(q[0][0],q[2][0],t),lerp(q[1][0],q[3][0],t)]};
    for(let j=j0;j<=j1;j++){const za=Z0+j*U,a=span(A,za),b=span(B,za),i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-X0)/U)),i1=Math.min(Math.ceil(DX/U)-1,Math.floor((Math.max(a[1],b[1])-X0)/U));for(let i=i0;i<=i1;i++){const x=X0+i*U,q=this.inside(x,za,x+U,za+U);o.push([L,i,j,Math.hypot(x+U/2-g[0],(za+U/2-g[1])*1.1),q[0]>0,q[1]>0])}}return o}
  /* ---------- little models on the hexagons */
  tree(i,k){const D=this.D,v=D.vis[this.year][i],r=rnd(i,k*7+1),el=D.elev[i]*12,s=this.sid,b=D.biome[i],south=(i>>9)>330;
    switch(v){case FO:return el>1180&&south?(r<.40?s.arau1:r<.66?s.arau2:r<.86?s.rain1:s.rain2):b===4?(r<.32?s.rain1:r<.64?s.rain2:r<.90?s.rain3:r<.95?s.atl1:r<.985?s.atl2:s.ipe):r<.3?s.rain2:r<.62?s.cerr1:r<.88?s.rain1:r<.95?s.atl2:s.ipe;case SA:return r<.36?s.cerr1:r<.68?s.cerr2:r<.93?s.cerr3:r<.97?s.ipe:s.buriti;case DR:return r<.4?s.caat1:r<.78?s.caat2:s.caat3;case WE:return r<.55?s.buriti:r<.8?s.wet2:s.wet1;case PL:return r<.5?s.euc1:s.euc2;case CO:return s.coffee}
    return b===4?(r<.45?s.rain3:r<.9?s.rain1:s.atl2):b===2?s.caat2:s.cerr3}
  cell(i,out){
    const D=this.D,m=D.own[i];if(m>=D.M||this.fogOpen&&!this.fogOpen(m))return;const v=D.vis[this.year][i],r=i>>9,c=i&511,x=Q*(c+.5*(r&1)),z=1.5*r,s=this.sid,N=this.nature,seat=D.seatAt.get(i),st=D.siteAt.get(i),pop=D.pop[i];
    const wet=k=>{const j=P.nb(i,k);return j<0||D.own[j]>=D.M||D.vis[this.year][j]===WA},put=(dx,dz,sc,id)=>{if(id!=null)out.push(x+dx,z+dz,sc,id)};
    const ring=(n,rad,p,sc,seed)=>{if(!N)return;for(let k=0;k<n;k++){const a=(k/n)*6.283+rnd(i,seed+k)*.7,q=Math.floor(((a+.5236)%6.283)/1.0472)%6;if(rnd(i,seed+40+k)>p||wet(q))continue;const u=rad*(.86+rnd(i,seed+20+k)*.28);put(Math.cos(a)*u,Math.sin(a)*u*.92,sc*(.86+rnd(i,seed+60+k)*.28),this.tree(i,seed+k))}};
    if(this.bare){if(st&&this.has(st)&&st.sp)this.site(i,st,out);return}
    if(seat!=null){this.town(i,pop,put,ring,seat);return}
    if(st&&this.has(st)&&st.sp){this.site(i,st,out);ring(6,.80,v<=GR?.7:.3,.72,3);return}
    if(v===UR){this.town(i,pop,put,ring,-1);return}
    if(D.smallAt.has(i)&&pop>=220&&N){put(0,.03,pop>1500?1.0:.86,[s.vila1,s.vila2,s.vila3][rnd(i,1)*3|0]);ring(4,.86,.5,.66,3);return}
    if(!N||v===WA)return;
    switch(v){
      case FO:put((rnd(i,5)-.5)*.3,(rnd(i,6)-.5)*.3,1.0,this.tree(i,0));ring(6,.60,.94,.98,3);break;case SA:put((rnd(i,5)-.5)*.5,(rnd(i,6)-.5)*.5,.88,this.tree(i,0));ring(5,.58,.60,.88,3);break;case DR:ring(5,.50,.72,.92,3);break;
      case GR:if(rnd(i,5)<.24)put((rnd(i,6)-.5)*.7,(rnd(i,7)-.5)*.6,.85,rnd(i,8)<.35?s.cattle1:this.tree(i,0));break;case WE:ring(4,.45,.75,.95,3);break;case RO:if(rnd(i,5)<.34)ring(3,.5,.5,.70,3);break;
      case PA:{const a=rnd(i,5);if(a<.26)put((rnd(i,6)-.5)*.8,(rnd(i,7)-.5)*.7,1.0,rnd(i,8)<.55?s.cattle1:s.cattle2);else if(a<.34&&pop>4)put((rnd(i,6)-.5)*.6,(rnd(i,7)-.5)*.5,.9,s.farm);if(rnd(i,9)<.42)ring(2,.55,.8,.78,3);break}
      case MO:if(rnd(i,5)<.30)put((rnd(i,6)-.5)*.5,(rnd(i,7)-.5)*.5,.95,s.farm);ring(3,.62,.5,.78,3);break;case PL:put(0,-.05,1.0,s.euc1);ring(5,.60,.85,.92,3);break;
      case SO:case CR:if(rnd(i,5)<.13)put((rnd(i,6)-.5)*.6,(rnd(i,7)-.5)*.5,.95,s.farm);else if(rnd(i,9)<.18)ring(2,.6,.8,.72,3);break;case CA:if(rnd(i,5)<.012)put(0,0,1,s.usina);break;case CO:case OR:put((rnd(i,6)-.5)*.3,(rnd(i,7)-.5)*.3,1.05,s.coffee);if(rnd(i,8)<.5)put(.35,.45,.9,s.coffee);break;case MI:if(rnd(i,5)<.62)put(0,.05,1.05,s.mine)}
  }
  /* houses and towers by the number of people counted in the hexagon */
  town(i,p,put,ring,m){const s=this.sid,a=rnd(i,1),D=this.D,h=m>=0&&D.old&&D.old.has(m);
    if(h&&p<26e3)put(0,.03,1.06,a<.5?s.colonial1??s.cid1:s.colonial2??s.cid2);
    else if(p>=3e4)put((rnd(i,2)-.5)*.12,.04+(rnd(i,3)-.5)*.1,1.08,a<.5?s.met1:s.met2);else if(p>=17e3)put((rnd(i,2)-.5)*.14,.04+(rnd(i,3)-.5)*.1,1.08,a<.5?s.big1:s.big2);else if(p>=9e3)put(0,.03,1.04,a<.5?s.med1:s.med2);else if(p>=3500||m>=0&&p>=1800)put(0,.03,1.0,[s.cid1,s.cid2,s.cid3][a*3|0]);else if(p>=300||m>=0)put(0,.03,m>=0?1.05:.95,[s.vila1,s.vila2,s.vila3][a*3|0]);else{ring(3,.6,.5,.7,3);return}
    if(p<9e3)ring(5,.86,.40,.64,3)}
  site(i,st,out){const id=this.sid[st.sp];if(id==null)return;const r=i>>9,c=i&511;out.push(Q*(c+.5*(r&1)),1.5*r+.03,st.sc||1.2,id)}
  chunk(r,k){const key=r*16+k;let a=this.chunks.get(key);if(a)return a;const o=[];for(let c=k*32;c<k*32+32;c++)this.cell(r*512+c,o);const n=o.length/4,ix=[...Array(n).keys()].sort((p,q)=>o[p*4+1]-o[q*4+1]);a=new Float32Array(o.length);ix.forEach((p,j)=>{for(let q=0;q<4;q++)a[j*4+q]=o[p*4+q]});if(this.chunks.size>5000)this.chunks.clear();this.chunks.set(key,a);return a}
  buildInstances(){const hi=this.H[1]+1600*this.H[0],C=[[0,0],[this.vw,0],[0,this.vh],[this.vw,this.vh]],A=[...C.map(p=>this.plane(p[0],p[1],this.H[1])),...C.map(p=>this.plane(p[0],p[1],hi))],xs=A.map(p=>p[0]),zs=A.map(p=>p[1]),r0=clamp(Math.floor((Math.min(...zs)-1.5)/1.5),0,511),r1=clamp(Math.ceil((Math.max(...zs)+3.5)/1.5),0,511),k0=clamp(Math.floor((Math.min(...xs)-2)/Q/32),0,15),k1=clamp(Math.floor((Math.max(...xs)+2)/Q/32),0,15),key=[r0>>2,(r1+3)>>2,k0,k1].join();
    if(key===this.instKey)return;this.instKey=key;const R0=(r0>>2)*4,R1=Math.min(511,((r1+3)>>2)*4),L=[];let n=0;for(let r=R0;r<=R1;r++)for(let k=k0;k<=k1;k++){const q=this.chunk(r,k);if(q.length){L.push(q);n+=q.length}}
    if(!this.ib||this.ib.length<n)this.ib=new Float32Array(Math.ceil(n*1.4)+64);let p=0;for(const q of L){this.ib.set(q,p);p+=q.length}const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.vs.b);gl.bufferData(gl.ARRAY_BUFFER,this.ib.subarray(0,p),gl.DYNAMIC_DRAW);this.vs.n=p/4}
  /* ---------- drawing; returns true while tiles are still to be painted or fading */
  bind(list){const gl=this.gl;list.forEach(([t,x],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(t,x)});gl.activeTexture(gl.TEXTURE0)}
  render(now,moving){
    if(this.lost)return false;const gl=this.gl,v=this.view(),px=this.cam.px,dp=px*this.dpr,T2=gl.TEXTURE_2D,t=this.tx,H=this.H;this.n=(this.n||0)+1;let busy=false;
    /* paint what is missing, a little per frame */
    const cov=this.cover(),miss=cov.filter(t=>{const q=this.tiles.get(t[0]+'/'+t[1]+'/'+t[2]);return!q||q.ver!==this.ver}).sort((a,b)=>a[3]-b[3]);let left=Math.max(1,Math.floor((moving?7:13)/this.cost));if(moving&&this.cost>9&&this.n%Math.ceil(this.cost/9))left=0;for(const t of miss){if(left--<=0)break;this.bake(t[0],t[1],t[2])}if(miss.length)busy=true;
    this.lensMix=clamp((now-(this.lensT||-1e9))/320,0,1);if(this.lensMix<1)busy=true;if(this.fogTo!=null&&this.fogA!==this.fogTo){const s=clamp(now-(this.fT||now),0,60)/420;this.fogA=this.fogTo>this.fogA?Math.min(this.fogTo,this.fogA+s):Math.max(this.fogTo,this.fogA-s);busy=true}this.fT=now;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);gl.depthMask(true);gl.clearColor(.902,.838,.700,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const haze=smooth(8,20,px)*.36,u=this.pg.u,hz=q=>{gl.uniform4f(q.uH,...H);gl.uniform2f(q.uZ,...this.zz)};
    gl.useProgram(this.pg.p);this.bind([[T2,null],[T2,null],[T2,t.L[0]],[T2,t.L[1]],[T2,t.B],[T2,t.field],[T2,t.relief],[T2,t.fog]]);['tT','tP','tL0','tL1','tB','tField','tRelief','tFog'].forEach((k,i)=>u[k]&&gl.uniform1i(u[k],i));gl.uniformMatrix4fv(u.uVP,false,this.M);hz(u);gl.uniform1f(u.uPx,dp);gl.uniform1f(u.uOn0,this.on[0]);gl.uniform1f(u.uOn1,this.on[1]);gl.uniform1f(u.uMix,this.lensMix);gl.uniform1f(u.uDist,v.d);gl.uniform1f(u.uHaze,haze);gl.uniform1f(u.uDim,this.dim);gl.uniform1i(u.uSel,this.sel);gl.uniform1f(u.uFog,this.fogA);gl.uniform3f(u.uRev,...this.rev);gl.uniform2i(u.uHex,this.hex<0?-1:this.hex&511,this.hex<0?-1:this.hex>>9);
    cov.sort((a,b)=>a[2]-b[2]);
    const tiles=top=>{gl.uniform1f(u.uTop,top?1:0);gl.bindVertexArray(top?this.vg:this.vp);for(const[L,i,j,,land,pap]of cov){if(top?!land:!pap)continue;const U=1024/2**L,q=this.tiles.get(L+'/'+i+'/'+j);let a=q,ka=0,pr=null,kb=0;if(q)q.use=this.n;
      const up=k0=>{for(let k=k0;k<=L-1;k++){const p=this.tiles.get((L-k)+'/'+(i>>k)+'/'+(j>>k));if(p){p.use=this.n;return[p,k]}}return null};if(!a){const f=up(1);if(!f)continue;[a,ka]=f}
      let fade=1;if(ka===0){fade=clamp((now-a.t0)/200,0,1);if(fade<1){busy=true;if(a.prev){pr=a.prev;kb=0}else{const f=up(1);if(f){pr=f[0].x;kb=f[1]}else fade=1}}else if(a.prev){this.spare.push(a.prev);a.prev=null}}
      const uv=(loc,k)=>{const s=2**k;gl.uniform3f(loc,(i-((i>>k)<<k))/s,(j-((j>>k)<<k))/s,1/s)};gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T2,a.x);uv(u.uTU,ka);if(fade<1){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T2,pr);uv(u.uPU,kb)}gl.uniform1f(u.uFade,fade);gl.uniform3f(u.uRect,X0+i*U,Z0+j*U,U);if(top)gl.drawElements(gl.TRIANGLES,this.NG*this.NG*6,gl.UNSIGNED_SHORT,0);else gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}};
    tiles(false);
    /* ink on the paper: coast, rivers, borders */
    const w=this.pl.u,th=this.on[1]?.45:1,lineProg=()=>{gl.enable(gl.BLEND);gl.useProgram(this.pl.p);this.bind([[T2,t.field],[T2,t.A]]);gl.uniform1i(w.tField,0);gl.uniform1i(w.tA,1);gl.uniformMatrix4fv(w.uVP,false,this.M);hz(w);gl.uniform1f(w.uPx,px)},line=(g,kind,wid,al,sm,top,col,end)=>{if(al<=.01||!g)return;gl.uniform1i(w.uKind,kind);gl.uniform1f(w.uEnd,end??1e9);gl.uniform1f(w.uTop,top);gl.uniform3f(w.uWid,...wid);gl.uniform1f(w.uA,al);gl.uniform1f(w.uSmall,sm);if(col)gl.uniform3f(w.uC,...col);gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)},V=this.vl;
    const routes=top=>{for(const p of this.paths){if(!p.g){const l=[1,...p.pts[0]];for(let i=1;i<p.pts.length;i++)l.push(p.pts[i][0]-p.pts[i-1][0],p.pts[i][1]-p.pts[i-1][1]);p.g=this.line_(this.ribbon([l],1,p.round??2))}gl.uniform1f(w.uT,p.anim?this.t:0);line(p.g,p.kind||8,[0,p.w||6,0],p.a??1,0,top,p.c||[1,.82,.3],p.end)}};
    lineProg();line(V.river2,3,[.34,.5,.8],.55,0,0);line(V.river,3,[.34,.5,.8],.55,1,0);line(V.coast,5,[.05,1.2,0],.9,0,0);line(V.border,4,[.05,1.5,0],.8,0,0);routes(0);
    /* the block: its side, then its top */
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.useProgram(this.pw.p);{const q=this.pw.u;this.bind([[T2,t.field]]);gl.uniform1i(q.tField,0);gl.uniformMatrix4fv(q.uVP,false,this.M);hz(q);gl.uniform1f(q.uPx,px);gl.uniform1f(q.uFogW,this.rev[2]<700?1-clamp((this.rev[2]-250)/400,0,1):0);gl.bindVertexArray(this.vw_);gl.drawElements(gl.TRIANGLES,this.wall.i.length,gl.UNSIGNED_INT,0)}
    gl.enable(gl.BLEND);gl.useProgram(this.pg.p);this.bind([[T2,null],[T2,null],[T2,t.L[0]],[T2,t.L[1]],[T2,t.B],[T2,t.field],[T2,t.relief],[T2,t.fog]]);tiles(true);
    if(this.tiles.size>MAXT){const L=[...this.tiles.entries()].filter(e=>e[1].L>1&&e[1].use<this.n-2).sort((a,b)=>a[1].use-b[1].use);for(const[k,q]of L.slice(0,this.tiles.size-MAXT)){this.spare.push(q.x);if(q.prev)this.spare.push(q.prev);this.tiles.delete(k)}while(this.spare.length>8)gl.deleteTexture(this.spare.pop())}
    /* rivers, regions, roads, railways, routes */
    gl.depthMask(false);lineProg();const open=1-this.fogA*.65,rv=this.rev[2]<1000?clamp((this.rev[2]-300)/400,0,1):1;
    if(this.show.rivers)line(V.river,0,[.36,.5,1.15],th*open*rv,1,1);if(this.show.regions&&this.reg)line(this.reg,7,[.05,1.15,0],(smooth(8,5,px)*.42+.18)*rv,0,1);if(this.show.roads){line(V.rail,2,[.12,1,0],smooth(5,11,px)*.95*th*open,0,1);line(V.road,1,[.055,.5,.55],smooth(3,8,px)*th*open,1,1)}line(V.rimFar,6,[.10,2.7,0],1-smooth(3,5,px),0,1);line(V.rim,6,[.10,2.6,0],smooth(3,5,px),0,1);
    routes(1);
    /* models */
    const grow=smooth(6.2,11,px)*rv;if(grow>.01){this.buildInstances();if(this.vs.n){gl.useProgram(this.ps.p);const s=this.ps.u;this.bind([[T2,t.field],[T2,t.rect],[T2,t.atlas]]);gl.uniform1i(s.tField,0);gl.uniform1i(s.tRect,1);gl.uniform1i(s.tS,2);gl.uniformMatrix4fv(s.uVP,false,this.M);hz(s);gl.uniform2f(s.uView,this.vw,this.vh);gl.uniform1f(s.uFoc,this.vh/2*F);gl.uniform1f(s.uDist,v.d);gl.uniform1f(s.uHaze,haze);gl.uniform1f(s.uGrow,.35+.65*grow);gl.uniform1f(s.uA,Math.min(1,grow*1.6)*(this.nature?1:1));gl.bindVertexArray(this.vs.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.vs.n)}}
    gl.depthMask(true);gl.bindVertexArray(null);return busy}
  /* lines between groups of municipalities; group(m) -> number */
  setRegions(group){this.regOf=group;if(this.reg)this.unline(this.reg);this.reg=null;if(!group)return;const D=this.D,o=new Uint16Array(D.N);for(let i=0;i<D.N;i++)o[i]=D.own[i]<D.M?group(D.own[i]):65535;this.reg=this.line_(this.ribbon(this.edges((a,b)=>b!==65535,0,o),1,1))}
}
P.Map3D=Map3D;
})();
