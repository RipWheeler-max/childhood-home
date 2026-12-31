import {railLine,roofY,landingY,front,turnZ,tread,southZ,kitchenZ,southShift,yardShift,storeDoorZ,toiletZ,first,centreZ,halfZ,flueZ,counterY,porch,grow,gateShift,gateCentre,innerGate,westEdge,eastEdge,span} from '../dist/layout.js'
import {northWall,longCabinet,mural} from '../dist/layout.js'
import fs from 'node:fs';
import {Vector3,Matrix4} from '../dist/lib/three.core.min.js';
const V=(...x)=>new Vector3(...x),P=Math.PI,C=Math.cos,S=Math.sin,B=[-1,1],full=[[0,0],[1,0],[1,1],[0,1]],grey='grey',white='white',black='2b2823',gold='cb9654',ivory='e7dfc8';
let seed=769,A=new Matrix4(),name='院落 · 砖地与墙头',flag=0;
const R=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
let faces=[],tex=[];
function at(x,y,z,angle,fn,rx=0,rz=0){
let old=A;A=old.clone().multiply(new Matrix4().makeTranslation(x,y,z)).multiply(new Matrix4().makeRotationY(angle)).multiply(new Matrix4().makeRotationX(rx)).multiply(new Matrix4().makeRotationZ(rz));fn();A=old}
function mode(f,fn){let t=flag;flag=f;fn();flag=t}
const vec=p=>p.isVector3?p.clone():V(...p);
const rgb=c=>Array.isArray(c)?c.map(v=>v/255):typeof c=='string'?[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255):[c,c,c];
// 整片浇筑的水泥只认空间位置，挑檐、转角和房间分段共用纹理原点。
function castUV([x,,z],m){
 const d=m==='roofAge'?3.96:2.73
 return [(.946*x-.326*z)/d,(-.326*x-.946*z)/d]
}
function Q(ps,m=white,c=1,uv){
let pts=ps.map(vec),u=pts[1].clone().sub(pts[0]),v=pts[3].clone().sub(pts[0]),dx=u.length(),dy=v.length();
if(dx*dy<1e-9)return;
if(!uv){
 let side=Math.abs(u.z)>Math.abs(u.x),hor=Math.abs(v.y)<.001;
 if(['brick','grey','pave','stone','wall','wet','land','cement','roofAge'].includes(m)){
 let d=['wet','wall'].includes(m)?4:m=='land'?5:m=='stone'?1.75:m=='roofAge'?4.413:3;
 if(hor&&(m==='cement'||m==='roofAge'))uv=pts.map(p=>castUV(p.clone().applyMatrix4(A).toArray(),m))
 else if(m==='wall'&&!hor)uv=pts.map(p=>{
  const w=p.clone().applyMatrix4(A)
  return [(w.x+.953*w.z)/5.76+.17,(p.y+.033)/4]
 })
 else uv=pts.map(p=>[(side?p.z:p.x)/d,(hor?side?-p.x:-p.z:p.y)/d])
 }else{
 let s=R(),t=R(),sw=dx>dy&&['wood','oak','red','paint','lacquer','hallwood','mint','leather'].includes(m);
 uv=full.map(([a,b])=>sw?[s+b*dy/.85,t+a*dx/2]:[s+a*dx/.85,t+b*dy/1.84])
 }}
if(!tex.includes(m))tex.push(m);
faces.push({pts:pts.map(p=>p.applyMatrix4(A).toArray()),uv,c:m==="redGate"?rgb(c).map((value,k)=>value*[.898,.83,.872][k]):rgb(c),m:tex.indexOf(m),name,flag,dx,dy,L:[0,0,0,0]})
}
function panel(x,y,z,w,h,m,c=1,uv=full){Q([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],m,c,uv)}
function box(x,y,z,w,h,d,m=white,c=1,skip=''){
let a=x-w/2,b=x+w/2,r=z-d/2,e=z+d/2,Y=y+h;
const pp=[[[a,y,e],[b,y,e],[b,Y,e],[a,Y,e]],[[b,y,r],[a,y,r],[a,Y,r],[b,Y,r]],[[b,y,e],[b,y,r],[b,Y,r],[b,Y,e]],[[a,y,r],[a,y,e],[a,Y,e],[a,Y,r]],[[a,Y,e],[b,Y,e],[b,Y,r],[a,Y,r]],[[a,y,r],[b,y,r],[b,y,e],[a,y,e]]];
for(let i=0;i<6;i++)if(!skip.includes('fbewud'[i]))Q(pp[i],Array.isArray(m)?m[i]||m[0]:m,c)
}
function rod(a,b,r,t=r,m=white,c=1,n=8,caps=false){
a=vec(a);b=vec(b);
let D=b.clone().sub(a).normalize(),X=V().crossVectors(D,Math.abs(D.y)<.9?V(0,1,0):V(1,0,0)).normalize(),Z=V().crossVectors(D,X),last;
let len=a.distanceTo(b);
for(let i=0;i<=n;i++){
 let j=i*2*P/n,u=X.clone().multiplyScalar(C(j)).addScaledVector(Z,S(j)),p=[a.clone().addScaledVector(u,r),b.clone().addScaledVector(u,t)];
 if(i){
 Q([last[0],p[0],p[1],last[1]],m,c,[[i/n,0],[(i+1)/n,0],[(i+1)/n,len],[i/n,len]]);
 if(caps){Q([a,p[0],last[0],last[0]],m,c,full);Q([b,last[1],p[1],p[1]],m,c,full)}
 }last=p;
}}
function lathe(x,y,z,p,m,c,n=18){
for(let j=1;j<p.length;j++){
 let [b,r,M,K]=p[j],[a,s]=p[j-1],pt=(i,h,d)=>[x+S(i*2*P/n)*Math.max(d,.0002),y+h,z+C(i*2*P/n)*Math.max(d,.0002)];
 for(let i=0;i<n;i++)Q([pt(i,a,s),pt(i+1,a,s),pt(i+1,b,r),pt(i,b,r)],M||m,K||c,[[i/n,a],[(i+1)/n,a],[(i+1)/n,b],[i/n,b]])
}}
function ring(x,y,z,r,t,c,n=15,lo=0,hi=2*P){
let last;for(let i=0;i<=n;i++){let a=lo+(hi-lo)*i/n,p=[x+r*C(a),y+r*S(a),z];if(i)rod(last,p,t,t,white,c,5);last=p}
}
function floor(a,b,c,d,y,m='pave'){Q([[a,y,d],[b,y,d],[b,y,c],[a,y,c]],m,1,m=='yard'?full:null)}
function wall(a,b,z,h,m='brick',w=.24,y=0,c=1){if(b-a>1e-5)box((a+b)/2,y,z,b-a,h,w,m,c,'d')}
function side(x,a,b,h,m='brick'){box(x,0,(a+b)/2,.24,h,b-a,m,1,'d')}
function frame(x,y,w,h,m='wood'){
for(let i of B)box(x+i*(w-.087)/2,y,-.093,.087,h,.175,m);
box(x,y+h-.094,-.093,w-.17,.094,.175,m);
box(x,y,-.093,w-.17,.053,.185,m,.91)
}
function win(x,y,w,h,m='paint',n=4,r=3,trim=true){
for(let i=0;i<=n;i++)box(x+(i/n-.5)*(w-.065),y,-.127,[0,n].includes(i)?.065:i==n/2?.062:.037,h,.123,m);
for(let i=0;i<=r;i++)box(x,y+i*(h-.05)/r,-.128,w-.06,.05,.107,m);
mode(2,()=>panel(x,y+.03,-.14,w-.06,h-.06,'white','98aeac'));
if(n<5&&trim){
box(x,y-.079,-.089,w+.218,.081,.381,'cement',1.03);
box(x,y+h,-.11,w+.293,.105,.286,'cement',1.14);
for(let i of B)box(x+i*(w*.5+.045),y,-.007,.087,h,.058,'cement',1.14)
}}
function door(w,h,s=1,m='wood',type='plank'){
let x=s*w/2;
if(type==='plank'){
 for(let i=0;i<7;i++)box(s*(i+.5)*w/7,0,0,w/7-.003,h,.049,m,R(.78,1.08));
 for(let k of [.15,.89,h-.24])box(x,k,-.031,w-.023,.097,.056,m);
}else{
 for(let k of [.044,w-.044])box(s*k,0,0,.09,h,.059,m);
 for(let k of [0,.909,h-.105])box(x,k,0,w-.17,.105,.058,m);
 box(x,.1,0,w-.17,.814,.037,m,.938);
 for(let j of B){
 box(x+j*(w/2-.109),.12,.017,.029,.782,.026,m,1.13);
 box(x,j<0?.116:.884,.017,w-.196,.023,.025,m,1.15)
 }
 if(type==='screen'){
 let d=w-.17,k=h-1.11;
 for(let j of B){
 box(x+j*(d-.027)/2,1.009,0,.028,k,.047,m,1.13);
 box(x,1.009+(j>0?k-.024:0),0,d-.054,.027,.045,m,1.12)
 }
 mode(5,()=>panel(x,1.017,0,d-.03,k-.018,'screen',1,[[0,0],[d*3.9,0],[d*3.9,k*3.9],[0,k*3.9]]));
 }else box(x,1.009,0,w-.17,h-1.105,.039,m,.898)
}
for(let i of B){
 let v=s*(w-(type==='screen'?.046:.073));
 box(v,.87,.035*i,.072,.18,.014,'iron',.7);ring(v,.963,.066*i,.042,.006,'352e25',12);
 rod([v,1,.034*i],[v,1,.069*i],.012,.012,white,gold,8,true)
}}
function entry(x,y,w,h,m='wood',both=false){
frame(x,y,w,h,m);let u=w*.5-.093;
for(let s of both?B:[1])at(x-s*u,y+.056,-.14,s*(both?s<0?1.408:1.113:1.506),()=>door(u*(both?1:2)-.01,h-.16,s,m,both?'screen':'plank'))
}
function facade(w,H,open,m='brick',interior='wall',D=.24){
let prev=-w/2;
for(let [x,y,width,h] of [...open,[w/2,0,0,0]]){
 let a=x-width/2,b=x+width/2,M=[m,interior,m,m,m,m];
 wall(prev,a,-D/2,H,M,D);if(width){
 if(y)wall(a,b,-D/2,y,M,D);
 if(H>y+h)wall(a,b,-D/2,H-y-h,M,D,y+h)
 }prev=b
}}
function lamp(x,y,z,l){
rod([x,y,z],[x,y-l,z],.005,.005,white,black,6);
lathe(x,y-l,z,[[-.08,0],[-.073,.024],[-.052,.034],[-.027,.029],[0,.016],[.003,.031,white,black],[.037,.032,white,black],[.067,.017,white,black]],white,'fff3d1',10)
}
// 平房的现浇屋面与低女儿墙。横向过梁和滴水线分别成形。
const soffit=roofY-.149, kitchenSoffit=soffit, lowSoffit=landingY-.149
const concrete='cement',plaster='wall'
function baseBand(a,b,z,w=.41){
 box((a+b)/2,0,z,b-a,w,.033,concrete,.877)
 box((a+b)/2,w,z,b-a,.024,.038,concrete)
}
function pipe(x,y,z){
 rod([x,.18,z],[x,y,z],.047,.047,white,'dedfd3',14,true)
 rod([x,.184,z],[x,.086,z+.137],.047,.047,white,'dfddd4',14,true)
 rod([x,.084,z+.131],[x,.082,z+.142],.039,.039,white,'504e48',14,true)
 for(let b of [.29,1.65,2.656,y-.132])rod([x,b,z],[x,b+.051,z],.054,.054,white,b>2?'dedbc8':'919997',14,true)
}
// 沿外墙依次放样。转角共用同一条斜接缝，板底近外沿留一条凹进去的滴水槽。
// 每个点给出墙角坐标和往外挑的两个分量。入口处收头，不把挑板横在楼梯上。
function overhang(trace,Y,closed=false){
 const profile=[
  [0,0,'roofAge',1],[.018,-.009,concrete,.945],[.068,-.010,'stone',1.119],
  [.080,-.016,'stone',1.04],[.085,-.027,concrete,.938],
  [.134,-.027,concrete,.929],[.143,-.017,'stone',1.095],
  [.156,-.017,'stone',1.074],[.156,-.049,concrete,.76],
  [.140,-.052,concrete,.66],[.140,-.069,concrete,.78],[.151,-.073,concrete,1.139]
 ]
 const ring=trace.map(([x,z,u,v])=>{
  // u,v 为负时向西或向北挑出。屋面外沿比墙根低约一厘米。
  const point=(d,s)=>[x+u+Math.sign(u)*s,Y-d,z+v+Math.sign(v)*s]
  return [[x,Y,z],...profile.map(([d,s])=>point(d+.009,s)),[x,Y-.149,z]]
 })
 const last=ring[0].length-1
 for(let i=0;i<trace.length-(closed?0:1);i++){
  const a=ring[i],b=ring[(i+1)%ring.length]
  for(let j=0;j<last;j++){
   const [,,m,tint]=profile[Math.max(0,j-1)]
   const face=[a[j],b[j],b[j+1],a[j+1]]
   // 板底和挑檐顶采用世界坐标，避免内角分段时水泥纹理错台。
   const uv=j===0||j===last-1?face.map(p=>castUV(vec(p).applyMatrix4(A).toArray(),m)):undefined
   Q(face,m,tint,uv)
  }
 }
 if(!closed)for(const [r,rev] of [[ring[0],false],[ring.at(-1),true]]){
  const mid=r[0].map((v,k)=>(v+r[last-5][k])*.5)
  for(let j=0;j<=last;j++){
   const a=r[j],b=r[(j+1)%(last+1)]
   Q(rev?[b,a,mid,mid]:[a,b,mid,mid],concrete,.971,full)
  }
 }
}
// 栏墙底部空出排水孔，槽底略低于檐口，伸出段的外唇有风化和崩角。
// 局部坐标 +Z 朝墙外。每个孔由内外贯通的旧灰浆槽、孔眉和两侧实体墙构成。
function spout(x,z,angle,id){
 at(x,roofY,z,angle,()=>{
  const L=.539+.05*S(id*4),a=.111
  const edge=(s,t)=>s*(a+.008*t)
  const dip=t=>.011-.012*t-.064*Math.max(0,t-.391)/.609
  const cuts=[0,.30,.54,.69,.735,.781,.842,.93,1]
  const rims=(i,k)=>{
   const t=cuts[i],end=i===cuts.length-1
   let z=-.13+(L+.13)*t+(end?(k===1?-.021:.005):0)
   let y=dip(t),h=.088+.008*S(id*5+i+k)+.004*C(i*2.3)
   if(i===4+(id+(k+1))%3)h-=.049
   if(end)h-=k===1?.041:.017
   return [[edge(k,t),y-.038,z],[edge(k,t),y+h,z],
    [k*(a-.029+.007*t),y+h-.003,z],[k*(a-.034+.006*t),y+.009,z],
    [k*.052,y+.002,z],[0,y,z+(end?.012:0)],[0,y-.036,z+(end?.012:0)]]
  }
  for(const k of B){
   for(let i=0;i<cuts.length-1;i++){
    const A=rims(i,k),D=rims(i+1,k)
    for(let j=0;j<7;j++){
     let n=(j+1)%7,quad=[A[j],D[j],D[n],A[n]]
     const base=[.78,1.13,.65,.67,.53,.69,.70][j]
     Q(k>0?quad.reverse():quad,'cement',base+R(-.026,.026),quad.map(([x,y,z])=>[(x+y*.83)*.93+.24,z*.82+.19]))
    }
    if(i===cuts.length-2){
     const c=[k*.086,D[0][1]+.018,D[0][2]]
     for(let j=0;j<7;j++)Q([D[j],D[(j+1)%7],c,c],'stone',R(.61,1.08),full)
    }
   }
   // 顺着水口向下的水锈、苔色和零散露出的深色砂粒。
   for(let j=0;j<6;j++){
    const a=.116+j*.010,tx=k*(a+R(.001,.008)),tz=.09+j*.00023
    const len=R(.035,.142)
    Q([[tx-.005,.169,tz],[tx+.011,.169,tz],[tx+.002,.169-len,tz],[tx,.168-len,tz]],'cement',R(.89,.98))
   }
   for(let i=0;i<11;i++){
    const X=k*R(.12,.198),Y=R(.039,.194),t=R(.003,.015),Z=.093+i*.00015
    Q([[X,Y,Z],[X+t,Y+.011,Z],[X+1.6*t,Y,Z],[X+.4*t,Y-t,Z]],'stone',R(.73,.96))
   }
  }
 })
}
function railing(){
 const oldSeed=seed
 seed=96413
 const {storeWest:a,storeNorth:b,passageWest:c,kitchenSouth:d,kitchenWest:e,kitchenNorth:f,east:g,south:h,lowSide:k}=railLine
 let n=0
 function run(x,z,end,axis,outward,holes=[]){
  const along=axis==='x',start=along?x:z,mid=(start+end)/2
  function slab(l,r,y,dy,width,col){
   const u=(l+r)/2
   if(r<=l)return
   box(along?u:x,roofY+y,along?z:u,along?r-l:width,dy,along?width:r-l,'roofAge',col)
  }
  let stop=start
  for(const i of holes){
   slab(stop,i-.116,-.014,.469,.177,.963)
   slab(i-.116,i+.116,.166,.289,.177,.963)
   named('屋面 · 老水泥排水口',()=>spout(along?i:x,along?z:i,along?(outward>0?0:P):outward*P/2,n++))
   stop=i+.116
  }
  slab(stop,end,-.014,.469,.177,.963)
  slab(start-.009,end+.009,.455,.055,.209,1.038)
 }
 run(a-.088,b,c+.088,'x',-1,[-1.614,2.247])
 run(a,b+.088,turnZ+.05,'z',-1)
 run(c,d+.088,b-.088,'z',-1)
 run(e-.088,d,c+.088,'x',1)
 run(e,f+.088,d-.088,'z',-1,[5.394,8.421])
 run(e-.088,f,g+.088,'x',-1)
 run(g,f+.088,h-.088,'z',1,[3.562,13.946])
 run(k-.088,h,g+.088,'x',1,[-1.94,3.591,8.436])
 run(k,turnZ+1.105,h-.088,'z',-1)
 seed=oldSeed
}

function roof(w,d,base){
 // 同一个水泥檐口上另起灰瓦坡。末排瓦的瓦舌探出砂浆托口，雨水不会顺着白墙流。
 const e=.925,half=d/2+e,rise=1.69,a=Math.atan(rise/half),L=half/C(a),len=w+.65,peak=base+.119+rise
 for(const s of B){
  at(0,peak,0,s>0?0:P,()=>{
   box(0,-.118,(L-.048)/2,len,.117,L-.048,'stone',.872)
   box(0,-.149,L-.086,len+.014,.127,.068,concrete,.81)
   const n=Math.ceil(len/.176),k=Math.ceil(L/.279),tw=len/n,tl=L/k
   const profile=[[0,.028],[.14,.039],[.295,.012],[.76,.002],[1,.028]]
   mode(1,()=>{
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
     const x=i*tw-len/2,z=j*tl,light=R(.86,1.126),lift=R(0,.009),end=j===k-1
     const b=z+tl+.017+(end?.006*S(42*i+s):0)
     for(let t=1;t<5;t++){
      const [u,r]=profile[t-1],[v,h]=profile[t],X=x+tw*u,Z=x+tw*v
      Q([[X,r+lift+.025,b],[Z,h+lift+.025,b],[Z,h+lift,z],[X,r+lift,z]],'tile',light,[[0,.34],[.19,.34],[.19,0],[0,0]])
      if(end||t===3)Q([[X,r-.01,b],[Z,h-.01,b],[Z,h+lift+.025,b],[X,r+lift+.025,b]],'tile',light*.72)
      if(end)Q([[Z,h-.01,b],[X,r-.01,b],[X,r-.027,b-.128],[Z,h-.027,b-.128]],'tile',light*.678,full)
     }
    }
   })
   for(let i of B)box(i*len/2,-.025,L/2,.108,.115,L+.035,grey,1.018)
  },a)
  // 山墙随双坡封到檐板，山尖下方也补实。保留檐底与山墙间的阴角。
  for(let i of B){
   const X=s*(w/2-.12)+i*.1199,foot=d/2,top=peak-.069,edge=top-foot*Math.tan(a)
   for(let side of B){
    const z=side*foot
    let pts=[[X,base-.012,0],[X,base-.012,z],[X,edge,z],[X,top,0]]
    if(side*i>0)pts.reverse()
    Q(pts,plaster,.971,pts.map(([,y,z])=>[z/4,y/4]))
   }
  }
 }
 box(0,peak-.04,0,len+.195,.15,.246,grey)
 const ridges=Math.ceil((len+.18)/.34),unit=(len+.18)/ridges
 for(let i=0;i<ridges;i++){
  const x=i*unit-(len+.18)/2
  rod([x,peak+.109,0],[x+unit-.003,peak+.109,0],.102,.102,'tile',R(.92,1.14),10,i===0||i===ridges-1)
 }
}
// 外墙各退 1.15 米。堂屋保留原开间，东西屋加宽，门窗和家具独立定位。
const south=4.30+southShift,depth=8.008,fanZ=-5.694,CX=northWall.cx,half=span/2,part=northWall.half,dxK=1.024
function scale(x,y,z,fn){
 const prev=A;A=A.clone().multiply(new Matrix4().makeScale(x,y,z));fn();A=prev
}
function named(label,fn){const prev=name;name=label;fn();name=prev}
function structure(){
 name='院子 · 红砖地与白墙'
 Q([[westEdge,.001,southZ],[eastEdge,.001,southZ],[eastEdge,.001,0],[westEdge,.001,0]],'yard',1,full)
 mode(4,()=>floor(-45,45,-41,43,-.189,'land'))
 box(1.36,-.19,centreZ,span,.19,2*halfZ,'cement',.88,'ud')
 // 村道低于宅基。门前先沿缓坡升起，再迈过一道矮门槛。
 at(0,0,southShift,0,()=>{
 const ramp=(x)=>[[x,.024,13.91],[x,-.159,16.42],[x,-.184,16.52]]
 for(let j=0;j<2;j++){
  let l=ramp(3.691),r=ramp(eastEdge-.022)
  Q([l[j+1],r[j+1],r[j],l[j]],concrete,.968)
  for(let p of [l,r])Q([p[j],p[j+1],[p[j+1][0],-.19,p[j+1][2]],[p[j][0],-.19,p[j][2]]],concrete,.854)
 }
 box(5.594+gateShift,-.18,13.806,3.806+grow,.205,.219,concrete)
 })
 at(-4.68-grow,0,toiletZ/2,P/2,()=>{
  box(0,0,0,toiletZ,2.131,.24,plaster)
  box(0,0,0,toiletZ,.38,.274,concrete,.85)
  box(0,2.081,0,toiletZ,.116,.305,concrete,.958)
  box(0,2.197,0,toiletZ,.04,.336,concrete,1.073)
 })
 for(let z of [2.328,6.649,10.46])box(-4.524-grow,.38,z,.131,1.71,.289,plaster)
 at(CX,.27,0,0,()=>{
  name='北屋 · 三开间'
  box(0,-.27,-depth/2,span,.447,depth,concrete,1,'ud')
  floor(-half+.01,half-.01,-depth+.01,.012,.18)
  facade(span,3.225,[[-(4.176+grow/2),1.01,2.189,1.471],[0,.18,1.799,2.512],[(4.176+grow/2),1.01,2.189,1.471]],plaster)
  for(let s of B){
   side(s*(half-.12),-depth+.234,-.24,3.225,plaster)
   baseBand(s<0?-half:.91,s<0?-.91:half,-.003,.591)
   win(s*(4.176+grow/2),1.01,2.189,1.471)
   for(let i=-5;i<=5;i++){
    let X=(4.176+grow/2)*s+i*.184
    rod([X,1.051,-.069],[X,2.433,-.069],.007,.007,white,'405553',7)
   }
   for(let h of [1.22,1.939])box(s*(4.176+grow/2),h,-.069,2.142,.019,.019,'paint',.893)
   at(s*part,0,-depth/2,-s*P/2,()=>{
    let u=s*(depth/2-.957)
    facade(depth-.48,3.22,[[u,.18,.996,2.13]],plaster,plaster,.14)
    frame(u,.18,.996,2.13)
    named(s<0?'活动门 · 西屋':'活动门 · 东屋',()=>at(u+s*.411,.237,-.119,-s*P/2,()=>door(.801,1.944,-s,'wood','panel')))
   })
  }
  wall(-half,part,-depth+.119,3.22,['wet',plaster]);wall(part,half,-depth+.119,3.22,plaster)
  name='堂屋 · 对开木纱门框'
  frame(0,.18,1.798,2.16)
  for(let s of B)named(s>0?'活动门 · 堂屋西扇':'活动门 · 堂屋东扇',()=>at(-s*.806,.236,-.14,s*(s<0?1.408:1.113),()=>door(.796,2,s,'wood','screen')))
  win(0,2.34,1.798,.355,'wood',5,1)
  for(let s of B)box(s*1.017,.18,-.01,.221,2.512,.077,concrete,1.171)
  box(0,2.695,-.045,2.267,.257,.184,concrete,1.164)
  name='北屋 · 三级水泥台阶'
  const sillX=-1.923-grow/2
  box(sillX,-.27,porch/2,8.474+grow,.45,porch,concrete,1.01)
  box(sillX,.147,porch-.012,8.474+grow,.033,.055,concrete,1.06)
  // 从院里上来，两级各 34 厘米。第三级就是贴着堂屋门前的站台。
  for(const [z,w,h,d] of [[porch+.17,2.37,.30,.34],[(first.back+first.edge)/2,first.right-first.left,.15,first.edge-first.back]]){
   box(0,-.27,z,w,h,d,concrete,1.02)
   box(0,h-.302,z+.007,w+.04,.032,d+.016,concrete,1.063)
  }
  pipe(-5.969-grow,soffit-.27,.072)
  box(1.713,1.944,.041,.344,.458,.128,white,'abc1bb');box(1.713,2.047,.118,.285,.284,.03,white,'6f817f')
  box(1.713,2.112,.141,.154,.12,.023,white,'d2dbcd');box(1.713,2.163,.155,.105,.04,.016,white,'3a423a')
  rod([1.745,2.361,.044],[1.745,3.003,.044],.012,.012,white,'484744')
  // 室内可省去瓦坡，但顶板、檐口和灯要一直保留。俯视揭顶再一起移除。
  name='屋面 · 正房顶棚与灯'
  box(0,3.20,-depth/2,span,roofY-.27-3.20,depth,plaster)
  named('屋面 · 三间正房水泥挑檐',()=>overhang([
   [-half,-depth,-.302,-.843],[half,-depth,.302,-.843],
   [half,0,.302,.843],[-half,0,-.302,.843]
  ],roofY-.27,true))
  named('屋面 · 北屋小灰瓦',()=>at(0,0,-depth/2,0,()=>roof(span,depth,roofY-.27)))
  // 瓦片排数变了，后续家具仍沿用从前的木纹与摆放。
  seed=3941563280
  for(let x of [-4.09-grow/2,4.09+grow/2])lamp(x,3.18,-4.01,.406)
  lamp(.161,soffit-.27,.287,.21)
  box(0,3.091,-7.151,1.22,.096,.132,white,'ddddcf');rod([-.553,3.074,-7.151],[.553,3.074,-7.151],.023,.023,white,'fffdeb',10,true)
 })
 name='东边 · 厨房'
 // 北墙和灶屋门不动，南墙与迎门画一起往北挪，灶屋东墙开小高窗。
 const kMid=(kitchenZ+2.16)/2, kLen=kitchenZ-2.16
 // 厨房与门厅共用屋顶标高。抬高板底、收浅梁，保留烟黑的顶和从南面上房的平路。
 at(3.16,0,kMid,-P/2,()=>{
  const doorX=3.879-kMid // 西墙只有一扇门，门以南连续粉白灰。
  facade(kLen,kitchenSoffit+.003,[[doorX,.053,1.06,2.081]],plaster)
  baseBand(-kLen/2,doorX-.53,.007);baseBand(doorX+.53,kLen/2,.007)
  for(let i=0;i<108;i++)R() // 跳过旧窗的随机木纹，保留后续杂物的位置。
  frame(doorX,.052,1.06,2.081,'oak')
  named('活动门 · 厨房',()=>at(doorX-.437,.108,.039,-2.948,kitchenLeaf))
  side(-kLen/2+.12,-4.12-grow,-.24,kitchenSoffit+.001,plaster)
  floor(-kLen/2+.002,kLen/2-.005,-4.33-grow,.005,.052);box(doorX,.003,.06,1.142,.054,.17,concrete)
 })
 named('厨房 · 东墙高窗',()=>at(eastEdge,0,kMid,P/2,()=>{
  facade(kLen,kitchenSoffit+.002,[[0,2.048,.446,.346]],plaster)
  win(0,2.048,.446,.346,'paint',2,1,false)
  for(let i=0;i<12;i++)R()
  for(const x of [-.085,.085])rod([x,2.057,-.069],[x,2.38,-.069],.0055,.0055,'iron',.903,6)
 }))
 wall(3.16,eastEdge,kitchenZ-.12,kitchenSoffit+.002,plaster)
 name='屋面 · 灶屋烟熏顶'
 box(5.344+gateShift,kitchenSoffit-.01,kMid+.002,3.893+grow,.01,kLen-.467,'char',1.052)
 for(let z of [3.343,5.017,6.36,7.938])box(5.346+gateShift,kitchenSoffit-.068,z,3.894+grow,.059,.109,'char',.914)
 let back=kitchenZ-.246
 Q([[7.279+grow,.045,back],[3.399,.045,back],[3.399,kitchenSoffit-.008,back],[7.279+grow,kitchenSoffit-.008,back]],'smoke',1,full)
 lamp(5.23+gateShift,kitchenSoffit-.011,kMid-.15,.295)

 name='南院 · 大门内的迎门画'
 side(7.4+grow,kitchenZ,southZ,soffit+.002,plaster)
 at(0,0,yardShift,0,()=>{
 box(3.807,soffit-.334,9.121,.258,.334,2.716,plaster)
 box(3.807,soffit-.362,9.121,.298,.037,2.716,concrete,1.12)
 for(let x of [3.808,7.16+grow]){
  box(x,0,7.907,.215,soffit,.213,plaster)
  box(x,0,7.907,.24,.417,.232,concrete)
 }
 at(gateShift,0,0,0,()=>{
 const mid=5.59,W=4.45,low=.47,H=soffit-low-.003;
 box(mid,low,7.832,W,H,.054,plaster)
 panel(mid,low+.009,7.863,W-.014,H-.015,white,'833528')
 panel(mid,low+.027,7.866,W-.05,H-.051,white,'ede2c6')
 panel(mid,low+.037,7.869,W-.076,H-.063,'pine')
 for(let i=1;i<10;i++)box(mid-W*.5+i*W/10,low+.037,7.872,.004,H-.063,.003,white,'b4a18e')
 for(let i=1;i<5;i++)box(mid,low+.037+i*(H-.063)/5,7.872,W-.076,.004,.003,white,'b4a18e')
 })
 baseBand(3.679,7.275+grow,7.811)
 })
 for(let z of [kitchenZ+.142,front+.071,13.115,15.055,southZ-.253]){
  box(5.49+gateShift,soffit-.201,z,3.622+grow,.201,.145,plaster)
  box(5.49+gateShift,soffit-.222,z,3.612+grow,.026,.165,concrete,1.12)
 }
 const corridor=(southZ+kitchenZ)/2,passLen=southZ-kitchenZ
 at(7.277+grow,0,corridor,-P/2,()=>baseBand(-passLen/2+.054,passLen/2-.144,.002))
 name='南边 · 库房东门与方正库房'
 at(.86-gateShift,0,front,P,()=>{
  facade(5.64+grow,soffit+.002,[[.184,1.604,1.042,.701]],plaster)
  win(.184,1.604,1.042,.701,'paint',3,2)
  for(let i=0;i<12;i++)R()
  baseBand(-2.82-gateShift,2.82+gateShift,.001)
 })
 const mid=(front+southZ)/2,inner=southZ-front-.48
 side(-1.84-grow,front+.24,southZ-.24,soffit+.002,plaster)
 wall(-1.96-grow,3.68,southZ-.12,soffit+.002,plaster)
 floor(-1.96-grow,3.68,front,southZ,.043,concrete)
 at(3.68,0,mid,P/2,()=>{
  const u=mid-storeDoorZ
  facade(inner,soffit+.002,[[u,.045,1.079,2.106]],plaster)
  frame(u,.045,1.079,2.106,'paint')
  named('活动门 · 库房',()=>at(u-.4465,.101,-.14,1.506,()=>door(.883,1.946,1,'paint')))
  baseBand(-inner/2,u-.5395,.003);baseBand(u+.54,inner/2,.003)
  box(u,.023,.041,1.082,.033,.115,concrete)
 })
 baseBand(-1.96-grow,3.684,southZ+.001)
 at(-1.963-grow,0,(front+toiletZ)/2,-P/2,()=>baseBand((front-toiletZ)/2,(toiletZ-front)/2,.002))
 at(-grow,0,south,0,()=>{

 name='南墙边 · 红砖旱厕'
 at(-3.38,0,6.9,P,()=>{
  facade(2.84,lowSoffit+.001,[[-.707,.084,.904,1.929]],'brick','brick')
  frame(-.707,.084,.904,1.929,'paint')
  named('活动门 · 旱厕',()=>at(-1.072,.144,-.152,1.429,()=>door(.721,1.775,1,'paint')))
  side(1.30,-2.36,-.24,lowSoffit+.001,'brick')
  wall(-1.42,1.421,-2.482,lowSoffit-.352,'brick')
  wall(-1.42,1.421,-2.482,.123,'brick',.24,lowSoffit-.119)
  for(let i=-7;i<=7;i++)box(i*.186,lowSoffit-.353,-2.48,.103,.24,.228,'brick')
  box(-.707,0,.023,.902,.092,.13,'brick')
  wall(-1.149,-.25,-.124,.096,'brick',.25,2.01,.871)
 })
 box(-1.972,0,8.2,.026,lowSoffit+.003,2.128,'brick')
 box(-3.374,0,8.155,2.554,.092,2.451,concrete,.973)
 for(let i of B){
  box(-3.786+i*.328,.09,8.5,.461,.141,1.041,'brick',.854)
  box(-3.786+i*.328,.23,8.5,.438,.017,1.022,concrete,.977)
  box(-3.786,.091,8.5+i*.446,.244,.147,.157,'brick',.848)
  for(let j=0;j<8;j++)box(-3.786+i*.275,.247,8.235+.063*j,.129,.006,.012,'pave',.86)
 }
 box(-3.786,.093,8.5,.238,.008,.792,white,'272726')
 rod([-4.524,1.23,8.08],[-4.524,1.23,8.713],.018,.018,white,'737574',10,true)
 for(let t of [8.08,8.713])rod([-4.522,1.23,t],[-4.599,1.23,t],.017,.017,white,'606865')
 name='旱厕 · 厕纸架'
 // 北墙的内侧，靠门西边。木托和纸卷朝南。
 at(-3.92,0,7.166,-P/2,()=>{
  box(0,.936,0,.038,.316,.354,'wood',.819)
  for(let d of B)box(.087,1.051,.121*d,.171,.052,.031,'oak')
  rod([.161,1.083,-.156],[.161,1.083,.152],.016,.016,white,'806b53',10,true)
  rod([.161,1.083,-.097],[.161,1.083,.096],.085,.085,white,'f4f0e1',26,true)
  for(let j=0;j<5;j++){const pt=(k,i)=>[.246+.013*S(k),1.089-.044*k,.091*i];Q([pt(j,-1),pt(j+1,-1),pt(j+1,1),pt(j,1)],white,'fffbee',full)}
 })
 named('旱厕 · 放手纸的桶',()=>{
  at(-4.21,.093,7.39,0,()=>{
   lathe(0,0,0,[[0,.095],[.018,.112],[.27,.15],[.283,.157],[.292,.144],[.27,.136],[.035,.102],[.035,0]],white,'8b9d92',24)
   rod([-.13,.22,0],[-.15,.24,0],.006,.006,'iron',.9,8,true)
   for(let i=0;i<7;i++)at(R(-.075,.075),.175+R(0,.064),R(-.075,.075),R(0,6.28),()=>box(0,0,0,.09,.025,.061,white,'ddd0af'),R(-.45,.45),R(-.48,.48))
  })
 })

 // 西南角保留低台，西墙楼梯转弯处往南就能看见这块落差。
 name='屋面 · 旱厕低水泥平顶'
 box(-3.38,lowSoffit,8.2,2.84,.149,2.60,'roofAge')
 box(-4.941,landingY-.009,8.315,.128,.20,2.83,'brick')
 box(-4.941,landingY+.189,8.315,.163,.042,2.86,concrete,1.084)
 box(-3.456,landingY-.009,9.713,2.988,.18,.124,'brick')
 box(-3.456,landingY+.170,9.713,3.032,.054,.164,concrete,1.074)
 // 低顶朝巷子和西侧出短檐，靠楼梯平台那一面收住。
 overhang([[-1.96,9.5,0,.344],[-4.8,9.5,-.266,.344],[-4.8,6.90,-.266,0]],landingY)
 })
 name='屋面 · 门口连通平台'
 // 同一基准面贯通门厅、库房和灶屋。水泥护栏跟随挑檐外沿收口，仅留上房的转角通道。
 const storeX=-1.96-grow
 for(const [a,b,c,d] of [[storeX,eastEdge,front,southZ],[3.68,eastEdge,kitchenZ,front],[3.16,eastEdge,2.16,kitchenZ]]){
  box((a+b)/2,soffit,(c+d)/2,b-a,roofY-soffit,d-c,[concrete,concrete,concrete,concrete,'roofAge',plaster],1)
 }
 named('屋面 · 门厅库房灶屋连挑水泥檐',()=>overhang([
  [storeX,turnZ+.046,-.265,0],[storeX,front,-.265,-.739],
  [3.68,front,-.716,-.739],[3.68,kitchenZ,-.716,.643],
  [3.16,kitchenZ,-.716,.643],[3.16,2.16,-.716,-.356],
  [eastEdge,2.16,.383,-.356],[eastEdge,southZ,.383,.812],
  [storeX,southZ,0,.812]
 ],roofY))
 named('屋面 · 平顶外沿水泥栏板',railing)
 name='南院 · 门道水泥地'
 box(5.536+gateShift,.002,corridor-.01,3.706+grow,.024,passLen+.035,concrete,1.017)
 box(5.58+gateShift,-.001,southZ-.053,3.544+grow,.035,.321,concrete)
 lamp(1.569,soffit,mid-.265,.29);lamp(5.585+gateShift,soffit,corridor-.326,.193)
 at(0,0,southShift,0,gateHouse)
}
function kitchenLeaf(){
 // 栗色木框，上半截三格压花玻璃，下半截两块镶板。
 let m='oak',col='bd9a80'
 for(let x of [.048,.817])box(x,0,0,.094,1.911,.054,m,col)
 for(let [y,h] of [[0,.106],[.882,.122],[1.808,.103]])box(.432,y,0,.682,h,.054,m,col)
 box(.432,.103,0,.056,.782,.052,m,col)
 for(let x of [.245,.619]){
  box(x,.109,0,.309,.767,.026,'wood',1.10)
  for(let s of B){
   for(let d of B)box(x+d*.136,.149,s*.017,.017,.692,.015,m,'c5a28a')
   for(let y of [.141,.84])box(x,y,s*.017,.287,.015,.015,m,'c5a28a')
  }
 }
 for(let x of [.324,.54])box(x,1.003,0,.03,.805,.051,m,col)
 box(.432,1.477,0,.678,.033,.052,m,col)
 mode(5,()=>panel(.432,1.008,-.001,.67,.794,'screen','c4decb',[[0,0],[1.42,0],[1.42,1.62],[0,1.62]]))
 for(let d of B){
  box(.814,.871,d*.034,.063,.139,.012,'iron',.685)
  rod([.814,.949,d*.033],[.814,.949,d*.086],.022,.021,white,'a99156',12,true)
  rod([.814,.949,d*.087],[.695,.949,d*.087],.014,.012,white,'b4975a',10,true)
 }
}
function gateHouse(){
 // 门柱、过梁与外挑板凳同砌；瓷砖包到侧脸，细灰缝嵌在釉面之间。
 const x0=gateCentre,z=13.633,iron='iron',m='redGate',jamb=1.599,wide=2.495
 name='南院 · 红瓷砖门垛与过梁'
 const tiled=(x,y,Z,w,h,d,n,o)=>{
  box(x,y,Z,w,h,d,'stone',1.02)
  let a=w/n,b=h/o
  for(let j=0;j<o;j++)for(let i=0;i<n;i++){
   let X=x-w/2+a*(i+.5),Y=y+b*j
   box(X,Y+.0018,Z+d/2+.006,a-.0036,b-.0036,.014,'roseTile',R(.914,1.044),'b')
  }
 }
 for(const k of B){
  const pw=.49,x=x0+k*(jamb+pw*.5)
  const sideW=wide-jamb-pw
  box(x0+k*(jamb+pw+sideW*.5),-.017,13.686,sideW,2.531,.351,plaster)
  tiled(x,-.017,13.686,pw,2.531,.379,1,6)
  for(let j=0;j<6;j++)box(x0+k*1.594,-.016+j*2.531/6,13.74,.012,2.531/6-.004,.273,'roseTile',R(.881,1))
  named('门垛 · 连墙瓷砖坐凳',()=>{
   // 东西仅一块砖宽，紧贴门柱的南面；三块砖顺南北方向向外延伸。
   const seat=x0+k*(jamb+pw*.5)
   at(seat,0,14.49,k*P/2,()=>{
    tiled(0,-.109,0,1.22,.469,.365,3,1)
    box(0,.355,0,1.25,.045,.397,'roseTile',1.02)
    for(let t of [-1,0,1])box(t*.414,.399,0,.411,.016,.395,'roseTile',1.14)
    box(0,.37,.198,1.25,.014,.008,white,'efceb1')
    const saved=seed
    // 背面、外端也贴亮红釉砖，基座伸到坡面下，不悬空。
    box(0,-.18,0,1.22,.072,.365,'stone',1.02)
    for(let t of [-1,0,1])box(t*.405,-.109,-.19,.402,.469,.013,'roseTile',1.02,'b')
    box(-k*.617,-.109,0,.013,.469,.365,'roseTile',1.03)
    seed=saved
   })
  })
 }
 tiled(x0,2.514,13.686,4.182,.392,.379,9,1)
 box(x0,2.905,13.686,4.183,soffit-2.902,.373,plaster)
 for(const s of B)box(x0+s*(wide+jamb+.49)/2,2.514,13.686,wide-jamb-.49,soffit-2.51,.351,plaster)
 box(x0,2.893,13.654,5.012,.048,.503,'stone',1.18)
 box(x0,.026,13.664,3.212,.034,.283,concrete,1.012)
 const bolt=(x,y,t=.06,r=.009)=>rod([x,y,t-.011],[x,y,t+.004],r,r*.9,iron,1.316,7,true)
 const hinge=(x,y,Z,h)=>{
  rod([x,y,Z],[x,y+h,Z],.024,.024,iron,1.089,12,true)
  for(const j of [0,.57,.92])rod([x,y+j*h,Z],[x,y+j*h+.011,Z],.027,.027,m,.824,10)
 }
 function stripe(l,r,a,b,n){
  const step=(r-l)/n
  box((l+r)/2,a,0,r-l,b-a,.038,m,.752)
  for(let j=0;j<n;j++){
   let X=l+step*(j+.5),v=R(.91,1.098)
   box(X,a,.019,step-.006,b-a,.022,m,v,'b')
   box(X-step*.421,a,.032,.009,b-a,.008,m,v*1.062)
   box(X+step*.467,a,.029,.006,b-a,.011,m,v*.798)
  }
 }
 function frame(l,r,a,b){
  for(let x of [l+.025,r-.025])box(x,a,0,.05,b-a,.089,m,.89)
  for(let y of [a,b-.052])box((l+r)/2,y,0,r-l-.096,.052,.088,m,.879)
 }
 function lock(){
  // 闭合时两只锁鼻相挨，旧铜锁随东边小门的搭扣转动。
  at(.008,1.037,.104,.086,()=>{
   ring(0,.015,0,.034,.009,'645c52',12,0,P)
   for(let t of B)rod([t*.034,-.033,0],[t*.034,.017,0],.009,.009,iron,1.34,9)
   for(let [y,w,h,d,c] of [[-.116,.119,.084,.049,'9c703b'],[-.036,.126,.012,.056,'d4ad66'],[-.12,.129,.01,.053,'735431']])box(0,y,0,w,h,d,white,c)
   box(0,-.1,.026,.083,.049,.003,'oak',1.04)
   ring(0,-.075,.03,.018,.003,'e3bf76',10)
   bolt(0,-.075,.029,.009)
   box(0,-.086,.034,.006,.019,.005,white,'36291c')
  },0,-.132)
 }
 mode(8,()=>{
  for(let side of B){
   const west=side<0,tag=west?'西扇':'东扇',dir=-side
   const bar=(u,v,y,h,d=.095,c=.91)=>box(x0+side*(u+v)/2,y,z,v-u,h,d,m,c)
   const field=(u,v,a,b,n)=>at(x0,0,z,0,()=>stripe(west?-v:u,west?-u:v,a,b,n))
   named('活动门 · 铁门'+tag,()=>{
    field(.8,1.552,.146,2.002,7);field(.04,1.546,2.088,2.444,14)
    for(const u of [.756,1.526])bar(u,u+.061,.082,2.413)
    bar(.008,1.564,.073,.078);bar(.008,1.564,1.999,.093,.109,.814)
    bar(.008,1.553,2.43,.067);bar(.008,.062,2.081,.36)
    for(const u of [.09,.705,.854,1.472])for(const h of [.109,2.043,2.467])bolt(x0+side*u,h,z+.056)
    for(const h of [.167,.308,1.763])bar(.796,1.535,h,.052,.083,.889)
    for(const y of [.226,1.177,2.20])hinge(x0+side*1.571,y,z-.05,.155)
   })
   named('活动门 · 铁门小门'+tag,()=>at(x0+side*(innerGate+.01),0,z,0,()=>{
    const l=west?0:-innerGate,r=west?innerGate:0,X=dir*innerGate/2
    if(west)stripe(l+.048,r-.048,.199,1.948,6)
    else {
     const hl=-.535,hr=-.313,h0=.973,h1=1.192
     stripe(l+.048,r-.048,.199,h0,6);stripe(l+.048,r-.048,h1,1.948,6)
     stripe(l+.048,hl,h0,h1,2);stripe(hr,r-.048,h0,h1,2)
     frame(hl-.018,hr+.018,h0-.018,h1+.018)
     named('活动门 · 铁门小窗',()=>at(hr,0,0,0,()=>{
      box((hl-hr)/2,h0+.012,0,hr-hl-.016,h1-h0-.024,.032,m,.82)
      for(let a of [h0+.028,h1-.052])box((hl-hr)/2,a,.025,hr-hl-.028,.023,.014,m,1.14)
      for(let a of [h0+.022,h1-.061])hinge(0,a,.039,.056)
      box(hl-hr+.035,h0+.092,.036,.038,.065,.022,iron,.87)
      rod([hl-hr+.051,h0+.104,.045],[hl-hr+.051,h0+.138,.045],.009,.009,white,'6b5141',8,true)
     }))
    }
    frame(l,r,.161,1.991)
    for(const y of [.25,.476,1.814])box(X,y,0,innerGate-.048,.039,.081,m,.87)
    for(const y of [.343,1.619])hinge(.002*dir,y,-.047,.133)
    // 菱形压花钢板，留空供日后贴画
    at(X,west?1.371:1.49,.047,0,()=>{
     box(0,-.205,0,.41,.41,.021,m,.744)
     box(0,-.192,.012,.384,.384,.014,m,1.14)
     box(0,-.178,.022,.356,.356,.011,m,.977)
     for(let e of B)for(let f of B)bolt(e*.169,f*.169,.034,.007)
    },0,P/4)
    const x=dir*(innerGate-.13)
    for(let d of B){
     box(x,.785,d*.047,.078,.215,.014,iron,.922)
     for(let h of [.815,.959])rod([x,h,d*.049],[x,h,d*.111],.011,.011,iron,1.24,8)
     rod([x,.802,d*.11],[x,.973,d*.11],.014,.014,iron,1.406,9,true)
    }
    at(dir*(innerGate-.035),0,0,0,()=>{
     box(0,.994,.057,.087,.067,.017,iron,1.12)
     for(let h of [1.01,1.05])bolt(-dir*.029,h,.071)
     box(.019*dir,.998,.087,.016,.06,.063,iron,.96)
     if(!west)lock()
    })
   }))
  }
 })
}

// 第一跑沿西墙朝南直上，走完十四级才到高处平台，向东转三级。
function stairs(){
 name='西墙 · 水泥楼梯和转角平台'
 const step=roofY/17,pace=tread,corner=turnZ-south,start=front-south
 for(let i=0;i<14;i++){
  const z=start+(i+.5)*pace,h=(i+1)*step,base=i<7?.002:1.018
  box(-4.013,base,z,1.128,h-base,pace,concrete,.946)
  box(-4.016,h-.043,z,1.157,.043,pace,concrete,1.047)
  for(let k=0;k<2;k++)box(-4.012,h+.0005,z-pace*.38+.021*k,1.024,.0015,.007,concrete,.727)
 }
 box(-4.013,1.018,(corner+6.9)/2,1.128,step*14-1.018,6.9-corner,concrete,.946)
 box(-4.016,step*14-.046,(corner+6.85)/2,1.157,.046,6.85-corner,concrete,1.047)
 // 高处三步和楼面之间留出门洞净高。
 for(let i=0;i<3;i++){
  const x=-3.449+(i+.5)*.28,h=(15+i)*step
  box(x,h-.348,6.28,.28,.348,1.15,concrete,.94)
  box(x-.009,h-.042,6.28,.299,.042,1.175,concrete,1.061)
  for(let k=0;k<2;k++)box(x-.095+.021*k,h+.0005,6.28,.007,.0015,1.046,concrete,.72)
 }
 box(-2.286,soffit,6.2675,.646,roofY-soffit,1.125,'roofAge')
 box(-2.282,soffit,6.867,.644,roofY-soffit,.074,'roofAge')
 box(-2.287,lowSoffit,6.958,.642,roofY-landingY,.124,concrete)
 box(-3.052,lowSoffit,6.958,.90,.149,.124,'brick')
 for(let i=0;i<3;i++)box(-3.449+(i+.5)*.28,landingY-.007,6.908,.28,step*(i+1)+.003,.154,concrete,.94)
 name='楼梯下 · 空狗洞'
 let mid=5.075,a=.382
 // 楼梯下仅东面留拱墙，里面一直通到转角下，洞内有地、侧面和可见的深处。
 let floorZ=start+7*pace
 for(let [u,v] of [[floorZ,mid-a],[mid+a,6.90]]){
  box(-3.515,.002,(u+v)*.5,.132,1.019,v-u,concrete,.952)
 }
 box(-4.023,.004,(floorZ+6.896)/2,1.157,.025,6.896-floorZ,concrete,.739)
 box(-4.062,.003,6.841,1.009,1.016,.115,'brick',.62)
 box(-4.556,.005,(floorZ+6.898)/2,.016,1.014,6.898-floorZ,concrete,.761)
 at(-3.449,0,mid,P/2,()=>{
  for(let i=0;i<18;i++){
   let t=i*P/18,v=(i+1)*P/18,x=a*C(t),u=a*C(v),y=.477+a*S(t),b=.477+a*S(v)
   Q([[u,b,0],[x,y,0],[x,1.02,0],[u,1.02,0]],concrete,.956)
   Q([[u,b,-.132],[x,y,-.132],[x,y,0],[u,b,0]],concrete,.755)
   Q([[u,b,.003],[x,y,.003],[x*1.091,.477+(y-.477)*1.091,.003],[u*1.091,.477+(b-.477)*1.091,.003]],concrete,.812)
  }
  for(let k of B)box(k*(a+.018),.028,.001,.037,.453,.008,concrete,.842)
 })
 name='西墙 · 旧水泥护栏'
 box(-4.678,2.235,6.035,.238,landingY+.901-2.235,1.763,plaster,.97)
 box(-4.678,landingY+.884,6.035,.279,.061,1.818,'roofAge')
 // 厚实的现浇水泥侧板、方立柱和压顶，转角以上三步也连成一体。
 function rail(a,b,c,d,y,Y,width=.128){
  const len=Math.hypot(c-a,d-b)
  at(a,y,b,-Math.atan2(d-b,c-a),()=>{
   for(let [h,H,w,col] of [[-.143,.594,width,.983],[.593,.692,width+.047,1.122]]){
    let P=(u,v,t)=>[u*len,u*(Y-y)+v,t*w*.5]
    for(let t of B){
     const i=t>0?0:1
     Q([P(i,h,t),P(1-i,h,t),P(1-i,H,t),P(i,H,t)],'roofAge',col,[[0,0],[len*.44,0],[len*.44,.261],[0,.261]])
    }
    Q([P(0,H,1),P(1,H,1),P(1,H,-1),P(0,H,-1)],'roofAge',col)
    Q([P(0,h,-1),P(1,h,-1),P(1,h,1),P(0,h,1)],'roofAge',col)
   }
  })
 }
 let x=-3.496
 rail(x,start+.046,x,5.75,step,step*14)
 rail(x,5.75,-2.641,5.75,step*14,roofY)
 rail(-2.641,5.75,-1.865,5.75,roofY,roofY)
 rail(-4.524,6.81,x,6.81,step*14,step*14)
 rail(x,6.81,-2.641,6.81,step*14,roofY)
 rail(-2.641,6.81,-1.865,6.81,roofY,roofY)
 for(let [X,Z,h] of [[x,start+.051,step],[x,5.75,step*14],[x,6.81,step*14],[-2.641,5.75,roofY],[-2.641,6.81,roofY],[-1.865,5.75,roofY],[-1.865,6.81,roofY]]){
  box(X,h-.136,Z,.18,.855,.18,'roofAge',1.041)
  box(X,h+.717,Z,.212,.056,.212,'roofAge',1.118)
 }
}

function shed(){
 name='东边 · 车棚支架和后墙'
 // 棚口在西，斗的牵引杆朝院里，开间 2.16 米。北沿贴着正房南墙，南沿接厨房。
 side(7.40+grow,0,2.16,2.67,plaster)
 for(let x of [3.146,4.273,6.133,7.275,8.425]){
  let h=2.364+(x-1.39)*.052
  box(x,h-.083,1.104,.073,.091,2.195,'iron',.819)
  if(x===3.146||x===6.133){
   for(let z of [.082,2.094]){
    rod([x,0,z],[x,h,z],.039,.039,'iron',.855,12,true)
    box(x,0,z,.17,.282,.152,concrete,.795)
    rod([x,h-.464,z],[x,h-.071,z<1?.473:1.702],.02,.02,'iron',.834)
   }
  }
 }
 name='屋面 · 车棚大波纹石棉瓦'
 const slope=.052,z0=-.028,period=.178
 // 保留大瓦波峰、搭接边、薄断面及檩条上的压钉。
 for(let z of [.086,.646,1.172,1.725,2.1])rod([2.912,2.385,z],[7.49+grow,2.394+(7.49+grow-1.32)*slope,z],.031,.031,'iron',.7,8,true)
 mode(1,()=>{
  for(let n=0;n<5;n++)for(let j=0;j<3;j++){
   let left=2.653+n*1.244,right=left+1.301,light=R(.892,1.051)
   const V=(x,k,dy=0)=>[x,2.462+(x-1.32)*slope+.031*C(k*P/6)+n*.008+j*.002+dy,z0+k*period/12]
   for(let t=0;t<49;t++){
    let k=j*48+t
    Q([V(left,k+1),V(right,k+1),V(right,k),V(left,k)],concrete,light,[[0,k*.006],[.687,k*.006],[.687,(k+1)*.006],[0,(k+1)*.006]])
    Q([V(left,k,-.009),V(right,k,-.009),V(right,k+1,-.009),V(left,k+1,-.009)],concrete,light*.884,[[0,k*.006],[.687,k*.006],[.687,(k+1)*.006],[0,(k+1)*.006]])
    for(let x of [left,right])Q([V(x,k,-.009),V(x,k+1,-.009),V(x,k+1),V(x,k)],concrete,light*.77)
   }
   for(let k of [j*48,j*48+49])Q([V(left,k),V(right,k),V(right,k,-.009),V(left,k,-.009)],concrete,light*.829)
   for(let x of [3.146,4.273,6.133,7.275,8.425])if(x>left&&x<right)for(let k of [j*48+12,j*48+36])rod(V(x,k,-.005),V(x,k,.014),.021,.013,'iron',.841,8,true)
  }
 })
}
function cart(){
 name='东侧 · 四轮车的挂斗'
 at(4.823,.004,1.137,0,()=>{
  let m='enamel',rubber='272825',dark='353b37',steel='777670',bolt='b0a37e'
  rod([.112,.36,-.751],[.112,.36,.751],.051,.051,'iron',.633,10,true)
  for(let k of B){
   at(.112,.36,k*.655,k<0?P:0,()=>{
    at(0,0,0,0,()=>{
     lathe(0,0,0,[[-.09,.18],[-.11,.222],[-.109,.282],[-.082,.338],[-.058,.352],[.06,.352],[.094,.328],[.114,.272],[.113,.225],[.096,.18]],white,rubber,30)
     lathe(0,0,0,[[-.096,.188],[-.092,.211],[.107,.21],[.114,.178],[.07,.163],[.064,.146],[.101,.073],[.106,0]],'iron',1.36,24)
     for(let i=0;i<26;i++)at(0,0,0,i*P/13,()=>at(.351,0,0,0,()=>box(0,-.079,0,.016,.16,.036,white,'30302b'),i%2?.308:-.308))
    },P*.5)
    for(let i=0;i<6;i++){
     let a=i*P/3
     rod([C(a)*.078,S(a)*.078,.094],[C(a)*.078,S(a)*.078,.115],.015,.014,white,bolt,6,true)
     rod([C(a+.524)*.127,S(a+.524)*.127,.081],[C(a+.524)*.127,S(a+.524)*.127,.087],.024,.024,white,dark,10,true)
    }
    rod([0,0,.094],[0,0,.137],.054,.047,'iron',.98,12,true)
   })
   for(let j=0;j<4;j++)box(.116,.443+j*.018,k*.424,.59+.112*j,.017,.079,'iron',.739)
   box(0,.523,k*.426,2.513,.143,.086,m,.885)
   box(0,.716,k*.659,2.472,.068,.076,m,1.05)
   // 车斗四边有完整挡板和压筋，底板沿车长方向铺木条。
   box(0,.711,k*.653,2.467,.45,.036,m,1.044)
   box(k*1.224,.71,0,.034,.45,1.289,m,.978)
   for(let j=-2;j<=2;j++){
    box(j*.592,.694,k*.683,.048,.483,.051,m,.874)
    for(let h of [.763,1.115])rod([j*.592,h,k*.715],[j*.592,h,k*.735],.014,.014,white,bolt,6,true)
   }
   for(let h of [.815,.987]){
    box(0,h,k*.679,2.419,.042,.021,m,1.141)
    box(k*1.249,h,0,.025,.042,1.312,m,1.104)
   }
   for(let p of [-.511,0,.511])box(k*1.262,.72,p,.042,.44,.055,m,.835)
   box(0,1.141,k*.664,2.525,.052,.064,m,1.127)
   box(k*1.23,1.141,0,.063,.052,1.347,m,1.128)
   for(let a of B){
    rod([k*1.27,.723,.41*a],[k*1.27,.723,.54*a],.024,.024,'iron',1.18,9,true)
    box(k*1.265,1.043,a*.576,.082,.126,.056,'iron',.926)
   }
   for(let x of [-.741,.733])box(x,.674,k*.708,.132,.064,.03,'iron',1.105)
   box(1.252,.566,k*.527,.039,.092,.166,white,'932e1e')
   rod([-2.104,.409,0],[-1.067,.622,k*.491],.047,.047,m,1,6,true)
  }
  for(let i=0;i<8;i++)box(i*.337-1.156,.613,0,.069,.074,1.412,'iron',.805)
  for(let i=0;i<10;i++)box(0,.683,-.598+i*.133,2.403,.033,.13,'oak',R(.702,.994))
  box(-2.012,.355,0,.431,.105,.139,m,.91)
  box(-1.889,.005,0,.218,.029,.157,'oak',.777)
  box(-1.894,.023,0,.082,.38,.082,'iron',.886)
  at(-2.27,.407,0,0,()=>ring(0,0,0,.066,.024,'5b5a4f'),1.571)
 })
}
function table(x,y,z,w,d,h,m='wood',c=1){
for(let s of B)for(let t of B)box(x+s*(w/2-.054),y,z+t*(d/2-.054),.061,h-.04,.061,m,c);
box(x,y+h-.142,z,w-.068,.097,d-.068,m,c);box(x,y+h-.046,z,w,.046,d,m,c*1.12)
}
function pad(x,y,z,w,h,d,m,c,n=.007){
const nx=14,nz=13;
function pt(i,j){
 let u=i/nx,v=j/nz,X=2*u-1,Z=2*v-1,bend=Math.sqrt(Math.max(0,1-X**6)*Math.max(0,1-Z**6)),wave=n*(.3*S(34*u+12*v)+.96*S(16*v+4*u)+.48*C(19*u-7*v)+.24*C(41*v-11*u));
 return [x+X*w*.5*(1-.044*Z**10)+wave*.44,y+h*(.6+.4*bend)+wave,z+Z*d*.5*(1-.042*X**10)+wave*.37]
}
for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
 let a=pt(i,j),b=pt(i+1,j),e=pt(i,j+1),f=pt(i+1,j+1),ps=[e,f,b,a],r=m=='tiger'?.622:m=='rose'?.72:.85;
 Q(ps,m,c,ps.map(p=>[(p[0]-x)/r+(m=='tiger'?.5:0),-(p[2]-z)/r]));
 function seam(a,b){
  // 棉被的包边从底面卷到上面，侧边布纹和顶面同一尺度。
  const edge=(p,t)=>[x+(p[0]-x)*(1+.012*S(P*t)),y+(p[1]-y)*t,z+(p[2]-z)*(1+.044*S(P*t))]
  for(let j=0;j<3;j++){
   let lo=j/3,hi=(j+1)/3
   const u=(a[0]+a[2])/r,v=(b[0]+b[2])/r
   Q([edge(a,lo),edge(b,lo),edge(b,hi),edge(a,hi)],m,c,[[u,.28+lo*h],[v,.28+lo*h],[v,.28+hi*h],[u,.28+hi*h]])
  }
 }
 if(!i)seam(a,e);if(i==nx-1)seam(f,b);if(!j)seam(b,a);if(j==nz-1)seam(e,f)
}}
function oldBed(x,z){
let w=1.8,m='oak'
at(x,.18,z,-P/2,()=>{
for(let s of B){
 for(let t of B){
 let h=t<0?.744:.49;
 let u=s*(w/2-.037);box(u,0,t*1.003,.076,h,.079,m,.77);
 lathe(u,h-.01,t*1.003,[[0,.049],[.028,.045],[.043,.024],[.056,.031],[.087,.022],[.091,0]],m,.96,9);
 }
 box(s*(w/2-.032),.242,0,.075,.163,1.99,m,.69);
 box(0,.237,s*1.005,w-.105,.163,.064,m,.73)
}
{
 for(let i=-5;i<=5;i++)at(i*.15,.398,-1.002,0,()=>box(0,0,0,.091,.313,.032,m,R(.649,.822)),0,i===-4?.028:0)
 for(let k of B){
  box(k*.773,.419,1.02,.032,.049,.03,'oak',.74)
  box(k*.763,.297,1.045,.144,.043,.012,'iron',.773)
  for(let t of B)rod([k*.763+t*.049,.318,1.05],[k*.763+t*.049,.318,1.063],.01,.01,white,'948062',6,true)
 }
 box(0,.429,1.003,1.801,.043,.083,m,.812)
 box(0,.667,-1.004,w-.086,.061,.053,m,.7);box(-w/2+.031,0,.398,.052,.284,.082,'wood',.78)
 for(let j=0;j<14;j++)box(0,.361+R(-.007,.006),-.897+j*.139,w-.094,.048,.126,'oak',R(.73,1))
 for(let j=0;j<4;j++)box((j-1.5)*.31,.263,1.039,.016,.118,.005,m,.48)
}
mode(1,()=>{
 box(0,.406,0,1.80,.095,2.00,'check',.91)
 pad(0,.48,0,1.80,.053,2.00,'check',.91,.005)
 for(let s of B)at(s*(.414),.53,-.663,.068*s,()=>pad(0,0,0,.672,.115,.392,'cloth',s<0?'c7b29a':'aeb4ae'))
 at(.024,.53,.691,-.056,()=>{
 for(let j=0;j<(2);j++)pad(.005*j,j*.056,.004*j,w*(.901-j*.016),.101,.476,'cloth','9ea5a4',.005)
 })
})
})
}
// 东屋床保留贴西墙的床头位置。宽软靠背、内收的底座和独立床垫有各自的轮廓。
function modernBed(x,z){
 at(x,.18,z,P/2,()=>{
  const walnut='red',brown='8e766b',brass='c39d63',piping='cbbd99'
  // 每道轮廓是一圈带圆角的实物截面，床垫外缘有两道滚边。
  function upholstery(width,depth,radius,layers,top,color){
   const corners=5,N=4*(corners+1)
   const pt=(i,y,delta)=>{
    const k=Math.floor(i/(corners+1))%4,t=k*P/2+(i%(corners+1))*P/(2*corners)
    return [(k===0||k===3?1:-1)*(width/2-radius)+(radius+delta)*C(t),y,
     (k<2?1:-1)*(depth/2-radius)+(radius+delta)*S(t)]
   }
   let along=0
   for(let i=0;i<N;i++){
    const a=pt(i,0,0),b=pt(i+1,0,0),next=along+Math.hypot(b[0]-a[0],b[2]-a[2])
    for(let j=1;j<layers.length;j++){
     const [y,d,m,c]=layers[j],[h,g]=layers[j-1]
     Q([pt(i,h,g),pt(i,y,d),pt(i+1,y,d),pt(i+1,h,g)],m,c,[[along,h],[along,y],[next,y],[next,h]].map(([u,v])=>[u/.63,v/.63]))
    }
    const [y,d]=layers.at(-1),ps=[pt(i,y,d),[0,y,0],pt(i+1,y,d),pt(i+1,y,d)]
    Q(ps,top,color,ps.map(([u,_,v])=>[u/.82,v/.82]))
    along=next
   }
  }
  box(0,0,0,1.65,.117,1.879,walnut,'6a5346')
  upholstery(1.85,2.09,.065,[[.098,-.012],[.11,0,walnut,.61],[.204,0,walnut,brown],[.211,.002,white,brass],[.25,.004,walnut,.795],[.268,-.008,walnut,1.1]],walnut,.67)
  box(0,.207,-1.008,1.863,.801,.082,walnut,.85)
  box(0,1.002,-1.002,1.873,.039,.092,walnut,1.1)
  box(0,.971,-.959,1.806,.008,.009,white,brass)
  for(const k of B){
   box(.901*k,.243,-.971,.058,.761,.077,walnut,.96)
   box(.861*k,.509,-.935,.006,.453,.009,white,brass)
   // 两幅软包从木框中微微鼓起，绗扣处内收。
   const X=.424*k
   box(X,.494,-.955,.836,.474,.044,'cloth','c1a585')
   function pt(i,j){
    const u=i/24,v=j/12,d=Math.sin(P*u)*Math.sin(P*v)
    const sink=Math.exp(-((u*4-Math.round(u*4))**2+(v*2-1)**2)*19)
    return [X+.834*(u-.5),.498+v*.463,-.931+.068*Math.pow(Math.max(0,d),.4)-.025*sink*Math.min(1,d*4)]
   }
   for(let i=0;i<24;i++)for(let j=0;j<12;j++){
    const ps=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]
    Q(ps,'cloth','e2c7a3',ps.map(([x,y])=>[x,y]))
   }
   for(let i of [6,12,18]){
    const [a,b,c]=pt(i,6)
    rod([a,b,c],[a,b,c+.012],.012,.008,white,'ae895c',8,true)
   }
  }
  upholstery(1.806,1.968,.074,[[.268,-.017],[.277,.001,'quilt',.89],[.284,.004,white,piping],[.291,.001,'quilt',1],[.367,.006,'quilt',.994],[.444,.002,'quilt',1],[.451,.006,white,piping],[.457,.002,'quilt',1],[.47,-.011,'quilt',1.03],[.478,-.033,'quilt',1.03]],'quilt',1)
  mode(1,()=>{
   for(const k of B)at(k*.422,.477,-.654,-k*.046,()=>{
    pad(0,0,0,.774,.095,.444,'cloth','f3e3c9',.005)
    pad(0,.069,-.004,.728,.062,.412,'rose',1.03,.007)
   })
   at(.004,.477,.668,.008,()=>{
    for(let j=0;j<3;j++)pad(.002*j,j*.064,.004*j,1.661-j*.019,.095,.449,'rose',j===1?.942:1,.005)
   })
  })
 })
}
// 东墙组合柜，正面朝西。左两扇和右三扇长门围住中间的电视豁口。
function closet(){
 at(4.164,.18,-1.962,-P/2,()=>scale(1.33,1.025,1.20,()=>{
  const m='mint',W=3.46,step=W/8,cx=-step/2,brass='c69b52',trim='ede0bd',pale='e3e9d7'
  function handle(x,y,z,h){
   for(let t of B){
    box(x,y+t*h*.5-.018,z,.036,.036,.017,white,brass)
    rod([x,y+t*h*.5,z],[x,y+t*h*.5,z+.036],.01,.008,white,'e5c47b',8,true)
   }
   rod([x,y-h*.5,z+.036],[x,y+h*.5,z+.036],.009,.009,white,brass,9,true)
  }
  function leaf(x,y,w,h,sign,isOpen=false){
   const tall=h>1
   at(x-sign*w*.5,y,.319,isOpen?-.551*sign:0,()=>{
    const u=w*.5*sign
    box(u,0,0,w,.998*h,.041,m,1.036)
    // 贴边线、长方形芯板、浅色压框、暗金属合页
    box(u,.051,.022,w-.098,h-.102,.013,m,.766)
    box(u,.057,.03,w-.111,h-.115,.011,m,1.062)
    box(u,.078,.04,w-.146,h-.157,.009,m,1.012)
    for(let b of B){
     box(u+b*(w/2-.064),.071,.039,.005,h-.14,.006,white,trim)
     box(u,h/2+b*(h/2-.068),.039,w-.122,.007,.006,white,trim)
     box(0,h/2+b*(h/2-.109),.005,.019,.056,.035,white,'716143')
    }
    handle(sign*(w-.038),tall?.799:.24,.046,tall?.178:.113)
    if(tall){
     rod([sign*(w-.037),.623,.021],[sign*(w-.037),.623,.041],.018,.018,white,brass,12,true)
     box(sign*(w-.037),.615,.043,.003,.015,.003,white,black)
     box(u,.307,.046,w-.154,.015,.013,m,1.119)
    }
   })
  }
  box(0,.094,-.263,W,2.657,.038,m,.765)
  box(0,.016,0,W-.089,.119,.486,m,.81)
  for(let y of [.109,.142,2.028,2.076,2.737,2.788]){
   let w=y>2.7?W+.089:W+.034
   box(0,y,0,w,.043,.696,m,y===2.076?1.119:.979)
   box(0,y+.012,.351,w,.006,.009,white,trim)
  }
  for(let j of [0,2,5,8]){
   let x=-W/2+step*j
   box(x,.149,.016,.036,1.891,.6,m,.933)
   box(x,.155,.322,.038,1.883,.023,m,1.117)
  }
  for(let i=0;i<8;i++){
   let x=-W/2+step*(i+.5)
   box(x-step*.5,2.12,.01,.023,.619,.584,m,.883)
   let open=i===2
   if(open){
    for(let j=0;j<3;j++){
     pad(x,2.132+j*.143,.017,.397,.144,.506,j===1?'rose':'cloth',j===2?'b4d2d0':1,.005)
    }
   }else box(x,2.129,.282,step-.018,.597,.043,m,.701)
   leaf(x,2.127,step-.01,.597,i%2?-1:1,open)
   if(i<2||i>4){
    box(x,.176,.265,step-.016,1.857,.061,m,.654)
    leaf(x,.193,step-.011,1.819,i===0||i===5?1:-1)
   }
  }
  box(W/2,2.119,.01,.036,.619,.585,m,.938)
  box(cx,.197,-.213,step*3-.04,1.849,.03,'wood',.598)
  for(let y of [.477,.925,1.694]){
   box(cx,y,.065,step*3-.027,.048,.576,m,.984)
   box(cx,y+.034,.355,step*3-.027,.007,.013,white,trim)
  }
  // 电视下的小抽屉和放唱片的格子。
  for(let j of [-1,0,1]){
   let u=cx+j*step*.965
   box(u,.196,.292,step-.027,.269,.071,m,.977)
   box(u,.227,.329,step-.083,.207,.021,m,1.083)
   box(u,.302,.348,.181,.035,.018,white,'96815c')
   box(u,.315,.366,.138,.023,.035,white,brass)
  }
  for(let j=0;j<9;j++)box(cx+.228+j*.036,1.744,.031,.033,R(.162,.239),.214,j%3?'cloth':'check',j%2?'cda87d':'96a9ae')
  for(let k of B){
   box(cx+.409*k,.975,.025,.029,.722,.52,m,.985)
   box(cx+.375*k,.524,.031,.032,.402,.523,m,.973)
  }
  name='东屋 · 显像管电视'
  at(cx,.975,.069,0,crt)
  name='东屋 · VCD 与音箱'
  at(cx,.528,.168,0,stereo)
 }))
}
function crt(){
 // 向后收窄的显像管机壳和略有弧度的深色玻璃屏。
 const grey='8c9191',matte='545654',rim='393d3d'
 box(0,.016,-.135,.516,.442,.248,white,matte)
 box(0,.024,-.039,.616,.506,.185,white,matte)
 box(0,.026,.092,.704,.526,.245,white,'757775')
 box(0,.005,.157,.673,.027,.139,white,'393937')
 box(0,.045,.201,.717,.507,.098,white,'aeb3b0')
 box(0,.052,.249,.598,.484,.025,white,'c7c9c6')
 box(0,.086,.266,.578,.433,.019,white,rim)
 const point=(u,v)=>[.285*u*(1-.028*v**8),.302+.212*v*(1-.041*u**8),.278+.038*(1-.63*u*u-.37*v*v)]
 mode(1,()=>{
  for(let i=0;i<24;i++)for(let j=0;j<20;j++){
   const a=i/12-1,b=j/10-1,c=a+1/12,d=b+.1
   const shade=1-.168*(a*a+b*b)+.186*b
   const gleam=(a<-.42&&b>.19&&b<.83&&i!==4&&j!==15?.176:0)
   Q([point(a,b),point(c,b),point(c,d),point(a,d)],white,[41*shade+67*gleam,54*shade+73*gleam,55*shade+76*gleam],full)
  }
 })
 for(let k of B){
  box(.325*k,.095,.252,.041,.395,.009,white,'606364')
  for(let n=0;n<34;n++)box(k*.325,.102+n*.0115,.261,.043,.005,.007,white,'adb0ad')
  for(let j=0;j<7;j++)box(.353*k,.289,.133+j*.012,.006,.147,.005,white,rim)
  box(.246*k,0,.117,.126,.02,.25,white,black)
 }
 box(0,.041,.26,.548,.021,.021,white,'747878')
 for(let j=0;j<7;j++)box(-.231+j*.029,.047,.277,.021,.01,.015,white,'373936')
 box(.242,.042,.285,.032,.022,.016,white,'3b4142')
 box(.208,.049,.274,.008,.008,.01,white,'de341d')
 for(let i=0;i<6;i++)box(i*.011-.029,.102,.279,.007,.013,.006,white,'a3a597')
}
function stereo(){
 for(let k of B){
  const x=.503*k
  box(x,0,-.062,.222,.373,.316,'wood',.557)
  box(x,.008,.107,.207,.356,.028,white,'2c2c2c')
  for(let [y,r] of [[.131,.084],[.291,.047]]){
   at(x,y,.121,0,()=>{
    lathe(0,0,0,[[.001,0],[.002,r],[.013,r],[.017,.91*r,white,'777874'],[.015,.841*r],[.023,r*.749],[.009,r*.397],[.027,r*.285],[.034,0]],white,'3e4141',22)
   },P/2)
  }
  for(let a of B)for(let y of [.024,.346])rod([x+.084*a,y,.117],[x+.084*a,y,.127],.005,.005,white,gold,7,true)
 }
 for(let j of [0,1]){
  let y=.008+j*.135,c=j?'c3c6bf':'454641'
  box(0,y,-.042,.479,j?.087:.128,.332,white,c)
  box(0,y+.004,.121,.483,j?.077:.116,.023,white,c)
  if(j){
   box(-.103,y+.032,.135,.209,.026,.009,white,'242726')
   box(-.103,y+.038,.141,.196,.017,.004,white,'929692')
   box(.072,y+.025,.133,.093,.04,.008,white,black)
   for(let i=0;i<4;i++)box(.046+i*.017,y+.034,.139,.009,.015,.004,white,'4ed2b0')
   for(let i=0;i<4;i++)rod([.15+.021*i,y+.046,.127],[.15+.021*i,y+.046,.146],.007,.007,white,'424745',9,true)
  }else{
   box(-.038,y+.064,.134,.251,.04,.01,white,'1d2322')
   for(let i=0;i<5;i++)box(i*.032-.075,y+.027,.134,.018,.019,.018,white,'92918d')
   for(let u of [-.194,.17])rod([u,y+.063,.136],[u,y+.063,.178],u<0?.025:.046,u<0?.025:.046,white,'969b96',16,true)
  }
 }
 for(let k=0;k<4;k++)at(.026,.236+k*.015,-.042,-.051*k,()=>box(0,0,0,.168,.014,.141,white,k%2?'92806a':'6c8785'))
}

// 西屋窗下的老式脚踏机。飞轮、皮带、铸铁脚架及针板都有独立几何。
function sewing(){
 at(-3.716,.18,-.678,P,()=>{
  const cast='272a25',br='be934a',iron='3a3934',chrome='b8b6aa',body='191d1b',thread='a64137'
  const tube=(a,b,r=.009,c=cast,n=8)=>rod(a,b,r,r,white,c,n,true)
  for(let k of B){
   const x=.307*k
   for(let p of B){
    tube([x,.037,p*.227],[x,.36,p*.082],.025)
    tube([x,.337,p*.083],[x,.732,p*.178],.016)
    tube([x,.036,p*.228],[x,.036,p*.162],.037)
    tube([x-.021,.041,p*.212],[x+.021,.041,p*.212],.039,iron,11)
    tube([x,.104,p*.176],[x,.231,-p*.086],.011)
    tube([x,.532,p*.122],[x,.691,-p*.089],.009)
    for(let d of [-1,1])tube([x+d*.016,.249,p*.045],[x+d*.016,.57,-p*.038],.011)
   }
   tube([x,.712,-.212],[x,.712,.212],.028)
   tube([x,.118,-.186],[x,.118,.186],.018)
   at(x,.41,0,P/2,()=>ring(0,0,0,.096,.017,iron,18))
  }
  for(let [h,r] of [[.12,.016],[.42,.019],[.581,.014]])tube([-.322,h,-.058],[.322,h,-.058],r)
  // 踏板及脚踏大轮
  at(-.021,.134,.036,0,()=>{
   for(let k of B){
    box(0,0,k*.122,.366,.022,.021,white,cast)
    box(k*.169,0,0,.018,.022,.249,white,cast)
   }
   for(let i=-7;i<=7;i++)box(.021*i,.002,0,.009,.009,.233,white,iron)
  },.143)
  at(.226,.388,-.035,P/2,()=>{
   for(let r of [.184,.171])ring(0,0,0,r,.012,cast,28)
   for(let i=0;i<8;i++)tube([0,0,0],[.176*C(i*P/4),.176*S(i*P/4),0],.008,iron)
   tube([0,0,-.047],[0,0,.082],.035,cast,12)
  })
  tube([.181,.134,-.062],[.188,.306,.031],.011,iron)
  for(let k of B)tube([.222,.396,-.035+k*.187],[.228,.949,-.025+k*.088],.005,'6c4124')
  box(-.072,.713,0,.998,.053,.478,'oak',1.092)
  box(-.072,.766,0,.998,.009,.482,'oak',1.124)
  box(-.072,.657,0,.707,.054,.383,'wood',.9)
  box(-.396,.56,.006,.219,.166,.391,'wood',.865)
  for(let i=0;i<2;i++){
   box(-.396,.572+i*.075,.204,.207,.069,.029,'oak',.973)
   rod([-.396,.607+i*.075,.213],[-.396,.607+i*.075,.24],.012,.02,white,br,9,true)
  }
  for(let k of B)box(k*.179,.774,.226,.061,.002,.024,white,br)
  box(-.035,.773,-.022,.468,.018,.214,white,body)
  for(let k of B){
   box(-.035,.791,k*.092-.022,.435,.002,.003,white,br)
   box(-.035+.216*k,.791,-.022,.003,.002,.181,white,br)
  }
  lathe(.116,.791,-.022,[[0,.079],[.017,.078],[.043,.056],[.077,.045],[.127,.049],[.165,.056],[.181,.049],[.19,0]],white,body,16)
  for(let h of [.808,.817,.925])lathe(.116,h,-.022,[[0,.056],[.005,.057]],white,br,16)
  at(.147,.95,-.023,0,()=>{
   lathe(0,0,0,[[-.071,0],[-.067,.032],[-.054,.04],[.015,.048],[.094,.046],[.147,.034],[.251,.029],[.279,.037],[.318,.032],[.326,0]],white,body,18)
  },0,P/2)
  tube([-.16,.912,-.023],[-.16,.976,-.023],.041,body,14)
  tube([-.16,.855,-.023],[-.16,.948,-.023],.031,body,16)
  tube([-.192,.875,-.023],[-.192,.973,-.023],.01,chrome)
  tube([-.16,.798,-.019],[-.16,.861,-.019],.006,chrome)
  tube([-.148,.796,.004],[-.148,.867,.004],.003,chrome)
  box(-.153,.793,-.021,.096,.004,.113,white,chrome)
  box(-.16,.796,-.018,.023,.009,.064,white,iron)
  at(.226,.949,-.023,P/2,()=>{
   ring(0,0,0,.084,.011,cast,28)
   ring(0,0,.009,.084,.004,chrome,28)
   tube([0,0,-.031],[0,0,.037],.026,iron)
   for(let j=0;j<6;j++)tube([0,0,0],[.079*S(j*P/3),.079*C(j*P/3),0],.005,iron)
  })
  for(let i=0;i<14;i++){
   let x=-.112+i*.011
   box(x,.947+.006*S(i*.94),.012,.008,.009,.005,white,br)
  }
  for(let j=0;j<7;j++)ring(.116,.854,.023,.016+j*.002,.0016,br,14)
  tube([.079,.988,-.021],[.079,1.079,-.021],.003,chrome)
  lathe(.079,.999,-.021,[[0,.024],[.006,.024],[.007,.017],[.048,.017,white,thread],[.049,.024],[.055,.024],[.055,.004]],'oak',1.214,12)
  tube([.069,1.038,-.021],[-.171,1.001,-.023],.001,'854639')
  // 靠手边的一块碎布、两轴线和搁在窗前的剪刀
  for(let j=0;j<3;j++)at(-.424,.779+j*.014,-.009,.084*j,()=>pad(0,0,0,.219,.017,.256,j===2?'check':'cloth',1,.002))
  for(let i=0;i<2;i++)lathe(.318,.776,.037+.063*i,[[0,.024],[.005,.024],[.006,.018],[.064,.018,white,i?'e7cb8d':'2c4559'],[.065,.024],[.069,.024],[.069,0]],'oak',1,12)
  at(-.078,.779,.163,.178,()=>{
   for(let k of B){
    at(-.06,.002,.022*k,0,()=>ring(0,0,0,.02,.004,iron,13),P/2)
    tube([-.044,.002,.019*k],[.086,.002,-k*.009],.006,chrome)
   }
  })
  table(-.059,0,.516,.354,.256,.399,'wood',.889)
  for(let s of B)box(-.059,.104,.516+s*.084,.293,.032,.026,'wood',.844)
 })
}

function crock(x,y,z,s,closed=false){
let pr=[[0,.174],[.034,.198],[.081,.202],[.331,.292],[.492,.322],[.561,.274],[.58,.245],[.601,.25],[.616,.26],[.629,.249],[.626,.227],[.603,.224],[.573,.231],[.49,.29],[.218,.212],[.183,0]];
lathe(x,y,z,pr.map(([a,b])=>[a*s,b*s]),white,'523525',24)
for(let [h,r] of [[.543,.294],[.56,.28],[.61,.261]])lathe(x,y+h*s,z,[[0,r*s],[.009*s,r*s]],white,'865538',24)
if(closed)lathe(x,y+.63*s,z,[[0,.01],[.007*s,.27*s],[.024*s,.277*s],[.054*s,.058*s],[.083*s,.047*s],[.084*s,0]],'oak',.83,20)
else lathe(x,y+.494*s,z,[[0,.28*s],[0,.00001]],white,'485958',20)
}
function basin(x,y,z,r=.208){
lathe(x,y,z,[[0,0],[0,r*.65],[.033,r*.81],[r*.55,r],[r*.565,r*1.07,white,'30536b'],[r*.585,r,white,'30536b'],[r*.524,r*.969],[.018,r*.6],[.018,0,white,'e0c7a5']],white,ivory)
}
function rooms(){
 at(0,.27,0,0,()=>{
  name='西屋 · 旧木床';at(-2.378,-.0288,-6.54,0,()=>scale(1.32,1.16,1.322222,()=>oldBed(0,0)))
  name='西屋 · 脚踏缝纫机';at(.64-gateShift,0,0,0,sewing)

  name='东屋 · 木床';at(5.098,-.0288,-6.54,0,()=>scale(1.32,1.16,1.322222,()=>modernBed(0,0)))
  seed=2240921621 // 沿用原有柜门、花布与其他物件的纹理偏移
  name='东屋 · 妈妈的陪嫁柜';at(2.717+grow,0,-1.318,0,closet)
 })
 bureau()
 at(dxK,0,0,0,cookRoom);grainStore();storageBed()
}
// 厨房南墙前的连灶。进门时小锅在西，大锅在东，柴火堆在最东边。
const stoveZ=7.023,smallX=2.903,bigX=4.018
// 老式小手摇压面机。以桌面为零点，摇把在右手侧，夹脚从桌边外沿扣回桌板下面。
function noodlePress(){
 const saved=seed
 seed=16468
 const red='b23822',edge='872a19',steel='b1afa2',gun='58564e',bright='e3e1d2',dark='403d35'
 const shaft=(a,b,r,c,n=12,cap=true)=>rod(a,b,r,r,white,c,n,cap)
 function spindle(x,X,y,z,r,tint,n=14){shaft([x,y,z],[X,y,z],r,tint,n)}
 function foot(side){
  const x=side*.097
  box(x,0,0,.034,.009,.20,white,edge)
  box(x,.008,-.004,.027,.009,.174,white,red)
  // 铸件侧帮是连成一体的锥形，外边有厚筋，底部有两个固定螺丝。
  const path=[[-.079,.017],[-.071,.065],[-.052,.121],[-.052,.211],[-.043,.225],[.031,.225],[.049,.209],[.058,.131],[.078,.064],[.084,.017]]
  const p=(i,t)=>[x+t,...path[i].slice().reverse()]
  for(let i=0;i<path.length;i++){
   let j=(i+1)%path.length
   Q([p(i,-.009),p(j,-.009),p(j,.009),p(i,.009)],white,i%3?red:'a83220')
   for(const b of B){
    const a=p(i,.009*b),c=p(j,.009*b),d=[x+.009*b,.12,0]
    Q([a,c,d,d],white,red)
   }
   if(!(i%2))shaft(p(i,.01*side),p(j,.01*side),.003,edge,6,false)
  }
  for(const d of B){
   shaft([x,.009,d*.091],[x,.017,d*.091],.007,steel,6)
   shaft([x,.017,.055*d],[x,.097,.023*d],.006,red,7,false)
  }
 }
 for(const b of B)foot(b)
 for(let s of B){
  const z=s*.0225
  // 两根压片辊和下面的切条辊。明暗交替的窄槽在近景能分辨。
  spindle(-.088,.088,.193,z,.0218,steel,24)
  spindle(-.087,.087,.129,z,.0166,gun,16)
  for(let i=0;i<23;i++){
   const x=-.086+i*.00738+(s>0?.00369:0)
   spindle(x,x+.0037,.129,z,.0219,i%4===2?steel:'d6d0bb',10)
  }
  for(let b of B)for(const y of [.129,.193]){
   spindle(b*.106,b*.111,y,z,.014,edge,12)
   spindle(b*.111,b*.115,y,z,.0099,'d5bb84',10)
   spindle(b*.115,b*.119,y,z,.0068,gun,6)
  }
 }
 // 上端挡板、进面斜槽和底下顺着桌边探出的接面簸箕。
 spindle(-.087,.087,.232,-.044,.0064,bright,12)
 for(let [z,y,w,t] of [[-.063,.23,.075,.73],[.062,.087,.145,.27]]){
  at(0,y,z,0,()=>{
   box(0,0,0,.17,.0034,w,white,steel)
   for(const k of B)box(k*.085,0,0,.003,.013,w,white,bright)
   spindle(-.085,.085,.002,w*.5,.0027,bright,7)
  },t)
 }
 spindle(-.087,.087,.065,-.018,.0048,steel,9)
 // 厚度调节钮和锁止齿轮。
 spindle(-.139,-.115,.194,-.021,.023,dark)
 for(let i=0;i<14;i++){
  const a=2*P*i/14
  shaft([-.138,.194+.023*C(a),-.021+.023*S(a)],[-.115,.194+.023*C(a),-.021+.023*S(a)],.0021,gun,5,false)
 }
 spindle(-.141,-.139,.194,-.021,.017,steel)
 spindle(-.146,-.14,.194,-.021,.007,gun,6)
 // 折弯曲柄留出手指的间隙，末端装纺锤形木柄。
 const handle=[[.115,.193,.022],[.139,.193,.022],[.146,.19,.028],[.146,.132,.125],[.151,.128,.129],[.165,.128,.129]]
 for(let i=1;i<handle.length;i++)shaft(handle[i-1],handle[i],.0056,bright,10)
 at(.156,.128,.129,0,()=>lathe(0,0,0,[[0,.009],[.01,.011],[.028,.012],[.074,.016],[.093,.014],[.098,.009],[.098,.001]],'oak',.72,14),0,-P/2)
 // 桌板前缘在 z=.1195。上下压片正好夹住厚 46 毫米的木板。
 box(0,.0002,.079,.031,.008,.119,white,gun)
 box(0,-.082,.132,.029,.089,.013,white,gun)
 box(0,-.087,.115,.031,.012,.046,white,gun)
 shaft([0,-.111,.108],[0,-.052,.108],.005,steel,8)
 shaft([0,-.054,.108],[0,-.046,.108],.0115,gun,10)
 spindle(-.035,.035,-.109,.108,.0037,steel,7)
 seed=saved
}
function tractorBadges(){
 const keep=seed
 function badge(w,h){
  box(0,0,0,w,h,.006,white,'947148')
  panel(0,.001,.0039,w-.001,h-.002,'dongfang',1.23)
  for(const k of B)rod([k*(w/2-.009),h*.5,.0039],[k*(w/2-.009),h*.5,.0079],.0043,.003,white,'e1d6aa',8,true)
 }
 for(const k of B)at(k*.276,.862,-.482,k*P/2,()=>badge(.283,.104))
 at(0,.866,-1.196,P,()=>badge(.238,.084))
 seed=keep
}
// 门边碰花的白灰和墙面小片补灰。沿手高和墙脚聚集，保留大片白底。
function rubMarks(){
 const saved=seed
 seed=855634
 for(const [x,y,z,a,r] of [[3.158,1.18,4.536,-P/2,.12],[3.158,.54,6.085,-P/2,.16],[3.158,.51,7.916,-P/2,.24],
  [-.537,.482,front-.002,P,.204],[1.93,.605,front-.002,P,.169],[3.682,1.13,storeDoorZ+.635,P/2,.091],
  [-.064,1.175,.002,0,.123],[2.599,1.211,.002,0,.087],[-4.983,.947,.002,0,.104],
  [-5.708,1.193,5.562,P/2,.163],[8.428,.86,10.265,-P/2,.233],[3.403,1.139,4.549,P/2,.095]]){
  at(x,y,z,a,()=>{
   for(let j=0;j<32;j++){
    const X=R(-r,r),Y=R(-r*.67,r*.67)+X*.24,d=R(.001,.011)*(j%7===0?2:1)
    const t=.0001*j,L=R(.44,1.3)*d
    Q([[X-d,Y+.1*L,t],[X,Y-.52*L,t],[X+R(.9,1.7)*d,Y,t],[X+d*.63,Y+L,t]],'stone',R(.756,1.321),full)
   }
   for(let j=0;j<5;j++){
    const X=R(-r*.52,r*.52),Y=R(-r*.45,r*.52),d=R(.014,.061),t=.004+.0001*j
    Q([[X-d,Y,t],[X,Y-.004,t],[X+d,Y+.012,t],[X+.004,Y+.002,t]],'stone',R(.96,1.25),full)
   }
  })
 }
 seed=saved
}

function cookRoom(){
 at(0,0,yardShift,0,()=>{
  name='厨房 · 单火口连膛地锅'
  // 保留灶前添柴的低火口和凳子，砖墙加高，锅的大小、锅耳与收边不拉伸。
  at(2.386,0,7.561,0,()=>scale(1.23,1,1.30,()=>at(-2.386,0,-7.561,0,()=>{
  const rise=counterY-.676
  const left=2.386,right=4.667,lip=6.42
  // 东侧一个烧火口，大锅下的火膛往西连到小锅。灶的北面整面砌砖。
  box(3.526,.053,6.975,2.281,.108,1.10,'brick',.814)
  box(3.527,.16,6.477,2.281,.442+rise,.155,'brick',.948)
  box(3.527,.16,7.491,2.281,.442+rise,.154,'brick',.629)
  box(2.447,.159,6.993,.116,.447+rise,.924,'brick',.57)
  box(3.525,.157,6.976,2.259,.014,.818,'char',.73)
  for(let j of B){
   box(4.573,.158,6.986+j*.361,.184,.443+rise,.284,'brick',.814)
   box(4.675,.15,6.986+j*.226,.024,.326,.047,'iron',.64)
  }
  box(4.578,.473,6.986,.18,.129+rise,.474,'brick',.703)
  box(4.681,.456,6.986,.025,.048,.514,'iron',.677)
  box(4.723,.106,6.986,.262,.049,.564,'stone',.656)
  for(let i=0;i<10;i++){
   let z=6.986+R(-.176,.176)
   rod([4.121,.185,z],[R(4.54,4.748),R(.17,.22),z+R(-.052,.052)],.02,R(.014,.033),'char',R(.68,1.32),7,true)
  }
  for(let i=0;i<37;i++)box(R(4.691,4.963),.053,6.986+R(-.313,.313),R(.01,.03),.003,.013,'char',R(.68,2.1))
  for(let [x,a,d,r,small] of [[smallX,left,3.39,.336,true],[bigX,3.39,right,.502,false]]){
   // 平灶面挖圆口，锅底下沉。两只锅的口沿同高。
   const y=counterY, edge=6.372,back=7.561
   box((a+d)/2,counterY-.079,(edge+back)/2,d-a,.079,back-edge,'brick',1.02,'ud')
   let pts=[[d,back],[d,edge],[a,edge],[a,back]].map(([u,v])=>Math.atan2(v-stoveZ,u-x))
   for(let i=0;i<56;i++)pts.push(-P+i*2*P/56)
   pts.sort((a,b)=>a-b)
   const cap=(t,rr)=>[x+rr*C(t),y,stoveZ+rr*S(t)]
   const edgePt=t=>cap(t,Math.min((C(t)>0?d-x:a-x)/C(t),Math.abs(S(t))<1e-7?99:(S(t)>0?back-stoveZ:edge-stoveZ)/S(t)))
   for(let i=0;i<pts.length;i++){
    let j=(i+1)%pts.length,A=pts[i],D=pts[j],p=[edgePt(A),cap(A,r*.913),cap(D,r*.913),edgePt(D)]
    Q(p,'stoveTile',1.03,p.map(([u,_,v])=>[u/.27,v/.27]))
   }
   name=small?'厨房 · 西边小锅':'厨房 · 东边大锅'
   const p=[[.001,-.49],[.42,-.456],[.67,-.35],[.83,-.205],[.939,-.04],[1,.077],[1.023,.096],[1.011,.121],[.968,.124],[.956,.079],[.904,-.024],[.819,-.168],[.661,-.286],[.441,-.39],[.24,-.424],[.001,-.443]]
   lathe(x,y+.019,stoveZ,p.map(([w,h],i)=>[h*r,r*w,white,i==6||i==7?'62605a':i<=9?'393936':i===13?'272825':'2d2d2a']),white,'2d2d29',52)
   for(let k of B)at(x+k*(r-.013),y+.04,stoveZ,P/2,()=>{
    ring(0,0,0,.068,.012,'373835',14,0,P)
    for(let v of B)box(v*.065,-.028,0,.029,.045,.026,white,'35312b')
   })
   name='厨房 · 单火口连膛地锅'
  }
  })))
  // 烟道在小锅后侧贴南墙直升，室内整面抹白，穿出水泥顶后仍是露砖烟囱。
  name='厨房 · 小锅烟道'
  const channelZ=flueZ-yardShift, ductX=2.595
  const coverH=kitchenSoffit+.004-counterY
  box(ductX,counterY,channelZ,.424,coverH,.104,plaster,1.052)
  for(const i of B)box(ductX+i*.214,counterY,channelZ+.016,.009,coverH,.081,plaster,1.013)
  name='屋面 · 小锅上方的红砖烟囱'
  at(ductX,kitchenSoffit+.002,channelZ,0,()=>{
   // 没有抹水泥，错缝露砖，顶上一圈压砖和中间熏黑的方孔。
   for(let j=0;j<16;j++){
    const len=j===14?.506:.427, thick=.101,gap=.006
    at(0,j*.077,0,j%2?P/2:0,()=>{
     for(let b of B){
      for(let k of B)box(k*len*.25,0,b*(len-thick)*.5,len*.5-gap,.074,thick,'brick',[R(1.023,1.321),.925,.893][j>=14?1:0])
      box(b*(len-thick)*.5,0,0,thick,.074,len-2*thick-gap,'brick',R(.959,1.23))
      box(0,.072,b*(len-thick)*.5,len-.012,.005,thick-.012,'brick',.82)
      box(b*(len-thick)*.5,.072,0,thick-.012,.005,len-.205,'brick',.799)
     }
    })
   }
   for(let k of B){
    box(k*.112,.201,0,.011,1.022,.219,'char',.63)
    box(0,.201,k*.112,.222,1.022,.011,'char',.63)
   }
   box(0,.313,0,.233,.024,.233,white,'171613')
  })
  // 仅用脱粒后的苞米芯和两捆带秆节、干叶的玉米秆。靠东墙，空出添火口与小凳。
  name='厨房 · 玉米秆和玉米芯'
  const straw=['bea063','c4a469','b89752','d0b880','ddc381','aa864b','dcc088']
  const stalk=(x,z,h,dx,dz)=>{
   const shade=straw[Math.floor(R(0,straw.length))],r=R(.009,.015),a=R(0,6.28)
   const pt=t=>[x+t*dx+.017*S(t*4+a),.055+h*t,z+t*dz]
   for(let j=0;j<4;j++){
    const t=j/4,b=t+.25,K=r*(1-.4*t)
    rod(pt(t),pt(b),K,K*.84,white,shade,6)
    if(j===3)continue
    rod(pt(b-.012),pt(b),K*1.16,K,white,'997239',5)
    // 自叶鞘抽出后自然卷下的纸质枯叶，避免整齐的棍状轮廓。
    const leaf=a+j*2.66,A=pt(b-.01),span=R(.107,.21),rise=R(.107,.191)
    let L=(f,w)=>[Math.min(7.39,A[0]+span*C(leaf)*f+w*S(leaf)),A[1]+rise*(1.94*f-1.46*f*f),A[2]+span*S(leaf)*f-w*C(leaf)]
    const tone=straw[Math.floor(R(0,straw.length))]
    for(const [u,v,c,d] of [[0,.49,.008,.024],[.49,.875,.024,.021],[.875,1.33,.021,.001]])Q([L(u,-c),L(v,-d),L(v,d),L(u,c)],white,tone,full)
   }
  }
  const sheaf=(x,z,h)=>{
   for(let i=0;i<18;i++){
    const a=i*2.399,r=.145*Math.sqrt(i/18)
    stalk(x+r*C(a),z+r*S(a),h*R(.75,1.12),.073-.42*r*C(a),R(-.095,.095)-.32*r*S(a))
   }
   for(let b of B)lathe(x+.027,h*.39+.055+b*.008,z,[[0,.134],[.011,.134]],white,'826235',15)
  }
  sheaf(7.042,7.267,1.292);sheaf(7.044,6.882,1.076)
  // 穗轴散落一地，顶上的沿着堆坡斜放，浅色髓心可见。
  function cob(x,y,z,yaw,tilt){
   at(x,y,z,yaw,()=>{
    const r=R(.024,.032),h=R(.154,.229),t=R(.93,1.34)
    const point=(k,y,p)=>[p*C(k*P/4),p*S(k*P/4),h*(y-.5)]
    for(let k=0;k<8;k++){
     const row=(a,b,m,n)=>Q([point(k,a,m),point(k+1,a,m),point(k+1,b,n),point(k,b,n)],'cob',t,[[k/8,a],[(k+1)/8,a],[(k+1)/8,b],[k/8,b]])
     row(0,.64,r,r*.92);row(.64,1,r*.92,r*.49)
     for(const e of [0,1]){
      const R=e?r*.49:r,p=point(k,e,0),a=point(k,e,R),b=point(k+1,e,R)
      Q(e?[a,b,p,p]:[b,a,p,p],white,e?'d0a570':'e2ba8a',full)
     }
    }
   },tilt)
  }
  for(let layer=0;layer<5;layer++){
   const slope=layer*.019,direction=[1.37,-.41,-1.05,.448,1.97][layer]
   at(6.615,.079+.047*layer,6.964,direction,()=>{
    for(let i=0;i<8-layer;i++)for(let j of B){
     const u=(i-(7-layer)*.5)*.059,v=j*(.124-slope*.394)
     cob(u+R(-.016,.016),R(-.002,.005),v+R(-.02,.02),R(-.49,.49)+(R()>.5?P:0),layer?R(-.178,.178):R(-.03,.03))
    }
   })
  }
  for(const [x,z,a] of [[6.306,6.885,1.86],[6.278,7.072,.82],[6.682,6.634,2.3],[6.508,6.601,-1.1],[6.384,6.76,-.54],[6.83,6.718,.3],[6.444,7.266,1.14]])cob(x,.079,z,a,.025)
  cob(6.336,.137,6.842,1.28,-.46);cob(6.612,.157,6.746,.21,-.61)
  seed=1575706285 // 不改变灶屋的供品、碗柜和院子杂物的摆法
  name='厨房 · 灶前小木凳'
  at(5.554,.052,6.939,.19,()=>{
   box(0,.249,0,.303,.039,.423,'oak',.841)
   for(let x of B)for(let z of B)box(.103*x,0,z*.154,.049,.249,.047,'wood')
   for(let x of B)box(.103*x,.109,0,.038,.037,.309,'wood')
  })

 })
  // 东墙由北向南是旧案、透光小窗、贴老灶爷的搁板。原先外露的碗碟撤下。
  name='厨房 · 小窗下的旧案'
  at(5.964+grow,.052,4.893,-P/2,()=>{
   table(0,0,0,1.592,.559,.75,'oak',.82)
   named('厨房 · 案边手摇压面机',()=>at(.497,.75,.16,0,noodlePress))
   box(.036,.75,.012,.562,.046,.39,'oak',1.27)
   rod([-.28,.819,.033],[.373,.819,.033],.023,.021,'oak',1.36,10,true)
  })
  name='厨房 · 老灶爷与供案'
  at(6.256+grow,.37,6.615,-P/2,()=>{
   box(0,1.033,.193,1.124,.05,.376,'oak',.865)
   for(let k of B){
    box(k*.395,.731,.037,.048,.302,.064,'wood',.82)
    rod([k*.395,.761,.063],[k*.395,1.018,.317],.026,.025,'wood',.769,6)
   }
   at(0,1.293,.006,0,()=>panel(0,0,.002,.587,.781,'zaojun',1.086),0,-.009)
   for(let d of B)box(d*.263,2.063,.011,.038,.015,.002,white,'c9a56c')
   // 两只浅搪瓷盘，一个摆果子，一个摆切开的枣糕。
   for(let i of B)lathe(.263*i,1.083,.198,[[0,.012],[0,.084],[.014,.127],[.035,.165],[.041,.165,white,'36577a'],[.042,.156],[.015,.087],[.011,.001]],white,'e8e0c9',19)
   named('厨房 · 苹果与橘子',()=>{
    for(let [x,y,z,r,c] of [[-.321,.0,.14,.05,'c63719'],[-.211,0,.153,.047,'f79424'],[-.271,0,.256,.052,'ad2b18'],[-.268,.076,.175,.046,'ef7821']]){
     let v=1.089+r+y
     mode(9,()=>lathe(x,v,z,[[-.85,.02],[-.71,.72],[-.32,.927],[.26,1],[.73,.807],[.852,.369],[.621,.01]].map(([a,b])=>[a*r,b*r]),'fruit',c,17))
     rod([x,v+r*.63,z],[x+.008,v+r*1.107,z-.007],.003,.002,white,'533b25',5)
    }
   })
   named('厨房 · 枣糕',()=>{
    for(let [x,y,z,a] of [[.205,0,.202,.14],[.315,0,.204,-.067],[.262,.067,.202,1.49]])at(x,1.101+y,z,a,()=>{
     box(0,0,0,.096,.062,.154,'jujube',.99)
     box(0,.061,0,.096,.007,.154,'jujube','bc7e53')
     for(let k of B)lathe(0,.067,.038*k,[[0,.014],[.006,.015],[.011,.01],[.012,.002]],white,'762415',8)
    })
   })
  })
  named('厨房 · 斜贴小心灯火',()=>at(5.28,1.512,7.559+yardShift,P,()=>{
   at(0,0,0,0,()=>panel(0,-.116,.008,.557,.232,'warning',1.144),0,-P/4)
  }))
  cupboard();waterVat()
}


// 老式木碗柜，下面两扇实板门，上面纱门透出叠放的碗。
function cupboard(){
 name='厨房 · 北墙旧碗柜'
 at(4.948,.052,2.85,0,()=>scale(1.55,1.48,1.40,()=>{
  const wood='wood'
  for(let k of B){
   for(let t of B)box(k*.788,0,t*.209,.078,1.58,.077,wood,.91)
   box(.813*k,.166,0,.055,1.39,.498,wood,.852)
  }
  for(let [y,w,d] of [[.13,1.68,.472],[.707,1.706,.516],[1.14,1.638,.439],[1.558,1.772,.595]]){
   box(0,y,0,w,.052,d,wood,.968)
   box(0,y+.038,d*.5,w,.009,.024,'oak',.777)
  }
  box(0,.176,-.236,1.608,1.395,.035,'oak',.389)
  box(0,.112,.228,1.68,.082,.069,wood,.83)
  for(let k of B){
   let X=k*.391
   for(const upper of [false,true])named('活动门 · 碗柜'+(k<0?'左':'右')+(upper?'上':'下'),()=>{
    if(!upper){
     box(X,.191,.234,.766,.51,.052,wood,.694)
     for(let i of [-1,0,1])box(X+i*.213,.24,.265,.207,.404,.018,wood,R(.767,.986))
    }
    const floor=upper?.769:.197,h=upper?.782:.494
    for(let a of B)box(X+a*.349,floor,upper?.235:.27,.062,h,.042,wood,.89)
    for(let y of upper?[.771,1.497]:[.197,.645])box(X,y,.26,.762,.051,.032,wood,.99)
    let y=upper?1.069:.424
    box(k*.064,y,.299,.047,.089,.016,'iron',.87)
    ring(k*.064,y+.012,.332,.037,.006,'806746',12)
    rod([k*.065,y+.046,.302],[k*.065,y+.046,.341],.009,.011,white,'bc9958',6,true)
    for(let y of upper?[.862,1.33]:[.245,.562])box(k*.765,y,.291,.036,.092,.019,'iron',.864)
    if(upper)mode(5,()=>panel(X,.82,.239,.66,.681,'screen',1.034,[[0,0],[1.09,0],[1.09,1.47],[0,1.47]]))
   })
  }
  for(let k=0;k<6;k++){
   let x=(k%3-1)*.48+.072,y=k<3?.766:1.2
   const r=k===2?.142:.104
   for(let i=0;i<k%3+3;i++){
    lathe(x,y+.039*i,-.017,[[0,r*.48],[.016,r*.51],[.031,r*.79],[.08,r],[.087,r,white,'24406b'],[.088,r*.947],[.047,r*.72],[.024,.011],[.024,0]],white,'ece6d5',16)
   }
  }
 }))
}

function waterVat(){
 name='厨房 · 墙上单水龙头'
 const x=2.992,z=2.969
 const spout=(a,b,r,c='999993')=>rod(a,b,r,r,white,c,13,true)
 at(x,0,2.4,0,()=>{
  spout([0,.011,.038],[0,1.229,.038],.019,'858780')
  for(let h of [.336,.939,1.16]){
   spout([0,h,.038],[0,h+.041,.038],.026,'727873')
   box(0,h,0,.096,.023,.079,'iron',.934)
  }
  spout([0,1.221,.034],[0,1.221,.342],.022,'92948c')
  for(let d of [.058,.094,.289])spout([0,1.221,d],[0,1.221,d+.029],.03,'74786e')
  spout([0,1.221,.326],[0,1.221,.389],.041,'adada5')
  spout([0,1.221,.356],[0,1.308,.356],.016,'787a70')
  spout([0,1.262,.356],[0,1.279,.356],.026,'b4a983')
  spout([-.079,1.309,.345],[.079,1.309,.367],.011,'bcbcb3')
  for(let k of B)spout([k*.072,1.301,.356+k*.01],[k*.072,1.323,.356+k*.01],.016,'9f9e92')
  spout([0,1.221,.383],[0,1.188,.454],.022,'afb1a8')
  spout([0,1.198,.447],[0,1.132,.456],.021,'a0a69f')
  spout([0,1.134,.456],[0,1.15,.455],.026,'c7cac2')
  spout([0,1.128,.456],[0,1.134,.456],.016,'242628')
 })
 name='厨房 · 老釉水缸'
 at(x,.052,z,0,()=>{
  let sections=[[0,.258],[.012,.275],[.054,.285],[.16,.326],[.329,.395],[.502,.428],[.646,.434],[.721,.426],[.777,.405],[.8,.396],[.826,.397],[.838,.413],[.85,.42],[.87,.418],[.883,.409],[.89,.394],[.888,.378],[.875,.372],[.84,.372],[.81,.374],[.764,.387],[.716,.402],[.63,.409],[.49,.403],[.29,.354],[.104,.277],[.069,.21],[.069,0]]
  lathe(0,0,0,sections,'glaze',1.08,54)
  for(let [y,r,c] of [[.66,.434,'6e412b'],[.728,.428,'ac7647'],[.744,.422,'9c6035'],[.788,.407,'5e3625'],[.867,.421,'bc8055'],[.884,.408,'a86b42']])lathe(0,y,0,[[0,r],[.006,r+.002],[.01,r-.002]],white,c,54)
  name='厨房 · 缸里的水'
  // 水面只比缸沿低一掌，弧面顺着釉口上翻。
  const surface=(i,r,h)=>[r*C(i*P/24),h,r*S(i*P/24)]
  for(let i=0;i<48;i++)for(let [r,rr,h,t] of [[.002,.389,.741,.741],[.389,.405,.741,.746]]){
   let p=[surface(i,r,h),surface(i+1,r,h),surface(i+1,rr,t),surface(i,rr,t)]
   mode(7,()=>Q(p,'water',1.36,p.map(([x,y,z])=>[x/.805+.5,z/.805+.5])))
  }
  name='厨房 · 白搪瓷水舀'
  at(.063,.715,.043,-.94,()=>{
   // 蓝边搪瓷碗和一体长柄，柄尾搭在缸沿。
   lathe(0,0,0,[[0,.001],[0,.076],[.006,.091],[.019,.098],[.046,.104],[.118,.113],[.123,.117],[.13,.117,white,'264472'],[.132,.108,white,'284a6a'],[.12,.106],[.027,.092],[.013,.077],[.012,.001]],white,'fff7ed',54)
   box(.109,.086,0,.032,.03,.056,white,'c2c5bb')
   const v=(s,k,h)=>[s,.096+(s-.105)*.43+h,k*(.024+.005*C(17*s))]
   for(let i=0;i<10;i++){
    let a=.102+i*.029,b=a+.029
    Q([v(a,-1,0),v(a,1,0),v(b,1,0),v(b,-1,0)],white,'eaeadb',full)
    for(let k of B)Q([v(a,k,-.013),v(a,k,.003),v(b,k,.003),v(b,k,-.013)],white,'365580',full)
   }
   rod(v(.374,0,-.002),v(.374,0,.0008),.009,.009,white,'4b4e49',12,true)
   rod(v(.393,-1,-.003),v(.393,1,-.003),.006,.006,white,'2a456a',8,true)
  })
 })
}


function grainStore(){
 name='库房 · 麦圈编席'
 at(-.568,.048,front+1.343,0,()=>{
  const N=72,r=.954,height=1.006
  const pt=(i,y,b=0)=>{
    let t=i*P*2/N,rad=r+b+.013*S(3*t)+.011*C(5*t)+.018*S(P*y/height)
    return [rad*C(t),y*(1+.007*S(t*4)+.006*C(2*t)),rad*S(t)]
  }
  for(let i=0;i<N;i++){
   const u=i*5/N,v=(i+1)*5/N
   for(let j=0;j<4;j++){
    let a=height*j/4,b=height*(j+1)/4
    Q([pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a)],'mat',1.078,[[u,a],[u,b],[v,b],[v,a]])
    Q([pt(i+1,a,-.018),pt(i+1,b,-.018),pt(i,b,-.018),pt(i,a,-.018)],'mat',.943,[[v,a],[v,b],[u,b],[u,a]])
   }
   for(let [y,t,c] of [[.032,.015,'ad783f'],[.216,.007,'825331'],[.221,.008,'b18a58'],[.758,.007,'96652f'],[.769,.008,'ab8245'],[.991,.012,'895d32'],[1.008,.018,'c49862']]){
    rod(pt(i,y,y>1?-.005:.009),pt(i+1,y,y>1?-.005:.009),t,t,white,c,6)
   }
   if(i%2===0)rod(pt(i,.981,.015),pt(i+.321,1.02,.002),.005,.005,white,'e0be78',5)
  }
  // 席子的搭口和横向扎绳。
  for(let i of [6,7,7.25]){
   rod(pt(i,.015,.014),pt(i,height,.014),.012,.013,'oak',1.173,7,true)
  }
  for(let h of [.117,.218,.37,.562,.763,.928])for(let k=0;k<2;k++)rod(pt(5.911,h+k*.014,.025),pt(7.39,h+.015*k,.027),.006,.007,white,'6b4936',6)
  name='库房 · 圈里的小麦'
  const kernel=(t,p)=>{
   let [x,_,z]=pt(t,0,-.011)
   return [x*p,.774+.171*(1-p*p)+.014*C(4*t*P/36)*p+.006*S(3*t*P/36)*p,z*p]
  }
  for(let i=0;i<N;i++)for(let j=0;j<7;j++){
   let a=Math.max(.0005,j/7),b=(j+1)/7
   let p=[kernel(i,a),kernel(i+1,a),kernel(i+1,b),kernel(i,b)]
   Q(p,'wheat',1.141,p.map(([x,y,z])=>[x*1.76+.5,z*1.76+.5]))
  }
 })
 name='库房 · 置物架'
 at(2.359,0,2.915+southShift,0,()=>{
  for(let i=0;i<5;i++){
   let h=R(.48,.604)
   lathe(-1.27+i%3*.49,.046,9.32+Math.floor(i/3)*.44,[[0,.149],[.058,.208],[.179,.234],[h*.62,.228],[h*.83,.162],[h,.028],[h+.074,.089],[h+.089,.043],[h+.037,0]],'cloth','c7b279',11)
  }
  for(let i=0;i<3;i++){
   let y=.192+i*.564;box(-.871,y,10.198,1.43,.067,.448,'wood')
   if(i)for(let k=0;k<3;k++){box(-1.348+k*.484,y+.067,10.213,.428,.389,.402,'oak',R(.75,1.21));box(-1.324+k*.484,y+.339,10.0,.424,.045,.019,'wood')}
  }
  for(let x of [-1.525,-.212])for(let z of [10.017,10.347])box(x,.05,z,.069,1.8,.067,'wood')
  for(let i=0;i<7;i++)rod([ .756+R(-.116,.116),.043,9.668+i*.108],[ .761,R(1.56,2.343),9.737+i*.121],.024,.019,'oak',R(.73,1.051))
  box(.773,.045,9.763,.038,.324,.202,'iron',.83);crock(.263,.044,10.035,1.15,true)
 })
}

// 堂屋的三把木沙发，按座数生成各自的框架和靠背。
function sofa(x,z,yaw,n){
 const m='lacquer',w=n===3?2.205:.871,span=(w-.142)/n
 at(x,.18,z,yaw,()=>{
  for(let s of B){
   let u=s*(w/2-.049)
   for(let t of B){
    let q=t*.259
    box(u,0,q,.075,.371,.077,m,.875)
    box(u,.022,q,.085,.056,.087,m,.791)
    box(u,.087,q,.081,.023,.082,m,1.13)
    box(u,.373,q,.062,.225,.068,m,.991)
    if(t>0){
     lathe(u,.412,q,[[0,.043],[.021,.044],[.04,.03],[.099,.046],[.124,.04],[.154,.026],[.174,.043],[.201,.043]],m,1.126,10)
     rod([u,.602,.28],[u,.602,.354],.049,.049,m,1.093,14,true)
    }else box(u,.482,q,.073,.417,.077,m)
   }
   rod([u,.625,-.289],[u,.625,.317],.067,.062,m,1.107,16,true)
   lathe(u,.572,.318,[[0,.021],[.012,.051],[.05,.064],[.086,.052],[.111,.017],[.114,0]],m,1.156,14)
   for(let i=-2;i<=2;i++)box(u,.427,.085*i,.022,.168,.019,m,.936)
   box(u,.146,0,.037,.046,.486,m,.82)
   box(u,.301,0,.071,.079,.593,m,.849)
   box(0,.287,.262*s,w-.12,.081,.055,m,.937)
   box(0,.291,.29*s,w-.15,.016,.016,m,1.11)
  }
  box(0,.363,0,w-.044,.044,.627,m,.915)
  rod([-w*.48,.384,.302],[w*.48,.384,.302],.046,.046,m,1.077,14,true)
  for(let i=0;i<n;i++){
   let pos=(i+.5-n/2)*span
   pad(pos,.425,.05,span-.014,.086,.516,'tiger',1.144,.003)
  }
  for(let i=0;i<6;i++)box(0,.405,.261-i*.101,w-.103,.021,.098,m,.956+.03*(i%2))
  at(0,.424,-.219,0,()=>{
   for(let j=0;j<=n;j++)box((j-n/2)*span,0,0,.038,.466,.054,m,1.043)
   for(let j=0;j<n;j++){
    let u=(j+.5-n*.5)*span
    box(u,.01,0,span-.037,.05,.038,m,.835)
    box(u,.317,0,span-.026,.113,.043,m,.935)
    box(u,.332,.023,span-.076,.082,.017,m,1.113)
    box(u,.341,.032,span-.095,.062,.012,m,.959)
    for(let i=-3;i<=3;i++){
     box(u+i*span*.119,.061,-.007,.022,.267,.034,m,1.039)
     if(i%2==0)box(u+i*span*.119,.135,.008,.03,.071,.019,m,1.14)
    }
    at(u,.369,.043,0,()=>box(0,-.018,0,.034,.034,.01,white,'cc9a52'),0,P/4)
   }
   rod([-w*.507,.481,0],[w*.507,.481,0],.067,.067,m,1.157,16,true)
   for(let j of B)lathe(j*w*.489,.405,0,[[0,.037],[.064,.079],[.113,.071],[.149,.037],[.156,.001]],m,1.141,12)
  },-.102)
 })
}
function tea(x,z,w,d,h){
 let m='lacquer'
 at(x,.18,z,0,()=>{
  for(let u of B)for(let v of B){
   let a=u*(w/2-.057),b=v*(d/2-.058)
   box(a,.024,b,.06,h-.054,.059,m,.864)
   box(a,0,b,.066,.06,.064,m,1.043)
   box(a,h-.135,b,.072,.033,.074,m,.981)
  }
  box(0,.122,0,w-.086,.033,d-.089,m,.79)
  box(0,h-.111,0,w-.102,.072,d-.102,m,.912)
  box(0,h-.052,0,w,.052,d,m,1.11)
  box(0,h-.013,0,w+.012,.013,d+.014,m,1.18)
  box(0,h+.001,0,w-.073,.009,d-.071,m,.923)
  for(let k of B){
   box(0,h+.01,k*(d/2-.043),w-.085,.001,.004,white,'bd9761')
   box(k*(w/2-.043),h+.01,0,.004,.001,d-.083,white,'bd9761')
  }
 })
}
function glassTable(x,z){
 at(x,.18,z,0,()=>{
  const steel='bbb7a0',brass='dcb976'
  // 两层透明台面，保留侧面玻璃厚度和磨边，不在下面放整片木板。
  for(let [y,w,d] of [[.125,.661,1.218],[.454,.816,1.437]]){
   const X=w/2,Z=d/2
   mode(6,()=>Q([[-X,y,Z],[X,y,Z],[X,y,-Z],[-X,y,-Z]],white,1,full))
   for(let k of B){
    box(0,y-.013,Z*k,w,.012,.006,white,'77a8a4')
    box(X*k,y-.013,0,.006,.012,d,white,'77a8a4')
    box(0,y-.002,Z*k,w,.003,.005,white,'d3eaeb')
    box(X*k,y-.002,0,.005,.003,d,white,'d3eaeb')
   }
  }
  for(let k of B){
   box(.291*k,.095,0,.026,.021,1.161,'lacquer',1.053)
   box(0,.095,.569*k,.621,.021,.028,'lacquer')
   for(let v of B){
    let a=.287*k,b=.562*v
    lathe(a,0,b,[[0,.031],[.022,.036],[.041,.039],[.065,.031],[.081,.03],[.099,.043],[.117,.043],[.142,.031],[.166,.048],[.186,.051],[.214,.043],[.334,.039],[.362,.045],[.389,.05],[.407,.04],[.418,.036]],'lacquer',1.141,14)
    for(let h of [.015,.135,.372,.404])lathe(a,h,b,[[0,.046],[.009,.046]],white,brass,16)
    rod([a,.413,b],[a,.451,b],.033,.039,white,steel,14,true)
    rod([a,.454,b],[a,.458,b],.032,.031,white,'d5d5c9',14,true)
   }
  }
  lathe(-.006,.457,-.21,[[0,.002],[0,.144],[.011,.16],[.019,.143],[.014,.006]],white,'c6cbbf',26)
  for(let a of [-.083,.051]){
   lathe(a,.476,-.21,[[0,.006],[0,.036],[.007,.041],[.083,.044],[.089,.044,white,'274e67'],[.089,.04,white,'274e67'],[.014,.04],[.012,0]],white,ivory,16)
   ring(a+.043,.526,-.211,.022,.004,ivory,13,-1.55,1.55)
  }
 })
}
function pictureWall(){
 // 一整座上下两排的木质大画框。云是口述记得的主题，其他景色为暂拟。
 at(0,mural.bottom-.27,mural.z,0,()=>{
  const w=3.284,h=mural.top-mural.bottom
  box(0,0,0,w,h,.039,'wood',.763)
  box(0,.054,.027,w-.117,h-.106,.014,white,'e5d7af')
  for(let k of B){
   box(k*(w/2-.026),0,.04,.061,h,.062,'wood',.772)
   box(0,h/2+k*(h/2-.03)-.03,.04,w,.06,.062,'wood',.772)
   box(k*(w/2-.058),.043,.066,.008,h-.089,.019,white,gold)
   box(0,h/2+k*(h/2-.056)-.005,.066,w-.104,.009,.02,white,gold)
  }
  function frame(x,y,W,H,m,clip=full){
   for(let k of B){
    box(x+k*(W/2-.011),y,.057,.023,H,.031,'wood',.796)
    box(x,y+H/2+k*(H/2-.012)-.01,.057,W,.022,.031,'wood',.796)
    box(x+k*(W/2-.027),y+.018,.059,.006,H-.033,.016,white,'dab475')
    box(x,y+H/2+k*(H/2-.028)-.003,.059,W-.045,.006,.016,white,'e7c584')
   }
   panel(x,y+.037,.049,W-.073,H-.074,m,m==='clouds'?1.165:1.113,clip)
  }
  // 下幅保留完整山水。上排五幅的分隔随画芯上缘走，外框上下各留出一段白墙。
  frame(0,mural.lowerY,mural.lowerW,mural.lowerH,'clouds')
  const row=mural.lowerY+mural.lowerH+.035
  const studies=[['pine',.006,.195,.427,.907],['landscape',.511,.042,.913,.925],['clouds',.321,.419,.69,.993],['landscape',.025,.01,.402,.855],['pine',.566,.123,.983,.89]]
  studies.forEach(([m,a,b,c,d],j)=>frame((j-2)*.621,row,.599,h-row-.085,m,[[a,b],[c,b],[c,d],[a,d]]))
  box(0,row-.028,.053,w-.112,.022,.029,'wood',.766)
 })
}
function bureau(){
 name='西屋 · 浅绿写字柜'
 at(-5.213,.45,-3.663,P/2,()=>scale(1.28,1.17,1.20,()=>{
  const m='mint',edge='d8d0a8'
  box(0,.757,-.007,2.14,.057,.795,m,1.096)
  box(0,.762,.391,2.17,.052,.019,white,edge)
  for(let d of B){
   let x=d*.767
   box(x,.052,-.044,.548,.707,.626,m,.916)
   box(x,.003,-.055,.519,.05,.598,'wood',.765)
   for(let j=0;j<(d<0?3:1);j++){
    let h=d<0?.217:.656,y=.08+j*.224
    box(x,y,.278,.509,h,.042,m,1.1)
    box(x,y+.019,.304,.466,h-.043,.014,m,.975)
    let k=y+h*.64
    for(let a of B)rod([x+.054*a,k,.312],[x+.054*a,k,.344],.012,.009,white,'967d48')
    rod([x-.058,k,.344],[x+.058,k,.344],.008,.008,white,'c7ac66',10,true)
   }
   box(d*1.021,.818,-.214,.049,1.048,.378,m,.965)
  }
  box(0,.815,-.387,2.028,1.024,.036,m,.817)
  for(let y of [.827,1.432,1.857])box(0,y,-.211,2.14,.042,.399,m,1.065)
  for(let x of [-.468,.462])box(x,.86,-.218,.039,1.012,.325,m,.987)
  for(let i=0;i<5;i++){
   let x=(i-2)*.403
   box(x,1.48,-.025,.395,.369,.036,m,1.023)
   box(x,1.518,-.003,.323,.293,.016,m,1.093)
   rod([x,1.55,0],[x,1.55,.036],.02,.016,white,'b48f48',10,true)
  }
  for(let d of B){
   box(.741*d,1.129,-.195,.524,.023,.331,m)
   for(let j=0;j<6;j++){
    let x=d*.74+(j-2.5)*.059
    box(x,1.152,-.186,.052,R(.171,.246),.207,white,['905549','b9985e','d9d1b0','677e79','9a654d','b5c3b1'][j])
   }
  }
  box(0,.681,.252,.936,.074,.047,m)
  at(.074,.814,.182,-.084,()=>{
   box(0,0,0,.403,.016,.275,white,'758784')
   for(let j of B)box(j*.098,.016,.001,.193,.005,.261,white,'fff6db')
   for(let i=0;i<11;i++)for(let d of B)box(d*.098,.022,i*.021-.114,.167,.001,.001,white,'6891a6')
   rod([.073,.027,.101],[.165,.027,-.027],.004,.004,white,'b18b38',7,true)
  })
  lathe(-.39,.814,.161,[[0,.033],[.111,.041],[.115,.037],[.04,.033]],white,'919786',14)
  for(let j=0;j<5;j++)rod([-.391,.876,.16],[-.386+R(-.054,.037),R(.965,1.038),.149+R(-.021,.023)],.004,.004,white,j%2?'c34026':'344977',6,true)
 }))
}
function papers(){
 name='堂屋 · 西墙的奖状'
 at(-2.196,0,0,P/2,()=>{
  const w=.575,h=.395;
  for(let j=0;j<4;j++)for(let k=0;k<5;k++){
   const a=(j*5+k)%8,u0=(a%2)*.5+.001,u1=u0+.497,v1=1-Math.floor(a/2)*.25-.001,v0=v1-.248
   at(3.126+k*(w+.012),1.035+j*(h+.012),.004+R(0,.001),0,()=>{
    panel(0,0,0,w,h,'awards',1.10,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
   },0,R(-.006,.006))
  }
  name='堂屋 · 七月挂历'
  at(2.234,1.193,.032,0,()=>{
   box(0,-.008,0,.535,.757,.019,white,'ddd3b4')
   panel(0,0,.013,.529,.75,'calendar',1.203)
   box(0,.737,.021,.554,.023,.024,'iron',.922)
   for(let s of B)rod([s*.181,.751,.02],[0,.849,.006],.003,.003,white,'63544b',6)
   rod([0,.858,-.034],[0,.858,.013],.007,.006,white,'523627',8,true)
   for(let j=0;j<17;j++)at((j-8)*.031,.742,.021,P/2,()=>ring(0,0,0,.015,.0017,'45362a',7))
  })
 })
}
function snacks(){
 name='堂屋 · 茶几上的瓜子和糖'
 at(0,.635,fanZ,0,()=>{
  for(let [x,z,r] of [[-.077,.231,.164],[.144,.464,.11]]){
   lathe(x,0,z,[[0,r*.53],[.008,r*.746],[.051,r],[.058,r,white,'4e7981'],[.059,r*.957],[.016,r*.711],[.016,.001]],white,'f2e8cd',24)
  }
  for(let i=0;i<144;i++){
   let a=2.4*i,r=.135*Math.sqrt(i/144),x=-.077+r*C(a),z=.231+r*S(a)
   at(x,.083-r*.299+R(-.003,.003),z,R(0,6.28),()=>{
    let m=i%4?'3c3631':'8c887a'
    rod([-.014,0,0],[-.004,0,0],.001,.006,white,m,5)
    rod([-.004,0,0],[.012,0,0],.006,.0004,white,m,6,true)
    rod([-.01,.003,0],[.005,.004,0],.0009,.00065,white,'cec7ac',4)
   },R(-.5,.5),R(-.31,.35))
  }
  for(let i=0;i<15;i++){
   let a=i*2.4,r=.074*Math.sqrt(i/15),m=['c32d21','dd9124','31774e','9c2133','dc5831','537da6'][i%6]
   at(.144+C(a)*r,.052+i*.0028,.461+S(a)*r,a+1,()=>{
    rod([-.021,0,0],[.021,0,0],.016,.016,white,m,9,true)
    for(let d of B){
     rod([.021*d,0,0],[.026*d,0,0],.013,.004,white,'e1c48f',8)
     rod([.026*d,0,0],[.043*d,0,0],.004,.013,white,m,6)
     rod([.011*d,0,0],[.014*d,0,0],.0166,.0166,white,'f7cb6d',9)
    }
   },0,R(-.42,.44))
  }
 })
}
// 门厅东北角：东方红老式敞座小四轮拖拉机；型号、颜色与精确尺度暂拟。
function tractor(){
 name='门厅 · 东北角旧拖拉机'
 const before=seed
 // 车身局部 -Z 是车头。前轮面朝北墙的迎门画，宽后轮和牵引点靠大门。
 at(7.346,.045,kitchenZ+2.55,0,()=>scale(1.235,1.235,1.235,()=>{
  const paint='redGate',cast='iron',cream='e7d2a4',dark='373635',rim='d8c9a5',tire='cement'
  const bar=(a,b,r,c=1,m=cast,n=8)=>rod(a,b,r,r,m,c,n,true)
  function wheel(k,big){
   const x=k*(big?.58:.477),z=big?.688:-.872,y=big?.556:.327
   const r=y-.022,w=big?.14:.085,h=r*.56
   at(x,y,z,0,()=>{
    // 肩部、胎壁、两条胎圈和内凹轮辋共用轮轴，突起的人字花纹分左右两列。
    at(0,0,0,0,()=>{
     const shape=[[0,r],[w*.64,r*.997],[w*.87,r*.964],[w*.99,r*.878],[w*1.03,r*.744],[w*.96,r*.643],[w*.90,h]]
     lathe(0,0,0,[...shape.slice(1).reverse().map(([a,b])=>[-a,b]),...shape],tire,'424345',big?32:24)
     for(let side of B){
      const a=w*side
      lathe(0,0,0,[[a*.87,h*1.03],[a*.98,h*1.025],[a*.99,h*.94],[a*.6,h*.89],[a*.53,h*.75],[a*.79,h*.52],[a*.92,h*.45],[a*.92,0]],white,side==k?rim:'837f6f',big?28:18)
      lathe(0,0,0,[[a*1.012,r*.784],[a*1.04,r*.771],[a*1.022,r*.754]],tire,'595857',24)
     }
    },0,-P/2)
    const N=big?17:14
    for(let j=0;j<N;j++)for(let side of B){
     const a=(j+(side>0?.15:0))*2*P/N
     at(0,0,0,0,()=>at(w*side*.43,r-.007,0,side*.55,()=>{
       box(0,-.011,0,w*1.16,big?.046:.035,big?.055:.037,tire,j%4===0?'615d57':'524f49','d')
     },0,-.123*side),a)
    }
    bar([0,0,0],[k*(w+.028),0,0],h*.425,.88,paint,14)
    bar([k*(w+.027),0,0],[k*(w+.066),0,0],h*.247,1.16,cast,12)
    for(let i=0;i<(big?8:5);i++){
     const a=2*P*i/(big?8:5),Y=h*.327*C(a),Z=h*.327*S(a)
     bar([k*(w+.025),Y,Z],[k*(w+.045),Y,Z],big?.013:.009,1.8,cast,6)
     if(big)bar([k*.099,Y*1.95,Z*1.95],[k*.116,Y*1.95,Z*1.95],.023,.63,cast,9)
    }
   })
   if(big){
    // 冲压弧形后挡泥板，外沿有一道浅色包边。
    const pt=(X,a,r)=>[k*X,y+C(a)*r,z+S(a)*r]
    for(let j=0;j<15;j++){
     let a=-1.178+.145*j,b=a+.145,inner=.377,outer=.764,d=.638
     Q([pt(inner,a,d),pt(outer,a,d),pt(outer,b,d),pt(inner,b,d)],paint,1.22)
     Q([pt(outer,a,d),pt(outer,a,d-.047),pt(outer,b,d-.047),pt(outer,b,d)],paint,1.06)
     Q([pt(inner,a,d),pt(inner,a,d-.25),pt(inner,b,d-.25),pt(inner,b,d)],paint,.74)
     Q([pt(.765,a,d-.029),pt(.765,a,d-.038),pt(.765,b,d-.038),pt(.765,b,d-.029)],white,cream)
    }
    box(k*.392,.53,.642,.039,.579,.72,paint,.88)
    box(k*.59,.901,1.202,.159,.069,.043,cast)
    box(k*.59,.913,1.227,.136,.047,.026,white,'a43820')
    bar([k*.45,1.218,.54],[k*.45,1.218,.882],.014,1.5)
    for(let Z of [.54,.882])bar([k*.45,1.124,Z],[k*.45,1.218,Z],.014,1.5)
   }
  }
  for(let k of B){wheel(k,true);wheel(k,false)}
  for(let [z,y,w,r] of [[.688,.556,.59,.104],[-.872,.327,.465,.05]])bar([-w,y,z],[w,y,z],r,.73)
  box(0,.336,.41,.386,.309,1.14,cast,.68)
  for(let k of B){
   box(k*.21,.365,-.497,.08,.115,1.635,cast,.87)
   box(k*.348,.46,.126,.261,.048,.423,cast,1.015)
   for(let i=0;i<6;i++)box(k*.368,.508,i*.048,.147,.012,.016,cast,.83)
   box(k*.427,.271,.194,.163,.033,.208,cast,1.18)
   bar([k*.358,.28,.186],[k*.34,.47,.178],.017,.83)
   bar([k*.337,.307,-.823],[k*.335,.43,.047],.015,1.34)
  }
  box(0,.367,-1.289,.881,.132,.13,cast,.72)
  for(let i=-3;i<=3;i++)box(.064*i,.369,-1.286,.054,.171,.159,cast,1.09)
  box(0,.429,-.787,.485,.333,.81,cast,.842)
  // 柴油机缸体、冷却片、皮带和侧飞轮。
  for(let i=0;i<8;i++)box(0,.536+i*.029,-.61,.536,.013,.337,cast,1.09)
  for(let k of B){
   bar([k*.214,.599,-.558],[k*.283,.599,-.558],.196,.9,cast,22)
   bar([k*.285,.599,-.558],[k*.302,.599,-.558],.159,.78,paint,22)
   bar([k*.298,.599,-.558],[k*.316,.599,-.558],.092,.99,cast,16)
   bar([k*.233,.585,-.194],[k*.312,.585,-.194],.076,1.37,cast,12)
   for(let t of B)bar([k*.307,.598+t*.093,-.558],[k*.307,.585+t*.072,-.194],.012,dark,white)
   for(let j=0;j<6;j++)bar([k*.295,.599+.123*S(j*P/3),-.558+.123*C(j*P/3)],[k*.306,.599+.123*S(j*P/3),-.558+.123*C(j*P/3)],.014,1.54,cast,6)
  }
  // 略带斜度的折边机罩，机头窄，油箱端高。
  let sections=[[-1.192,.222,.979],[-1.12,.264,1.054],[-.955,.274,1.071],[-.36,.272,1.114],[-.205,.243,1.086],[-.154,.213,1.018]]
  const profile=([z,w,h])=>[[-w,.769,z],[-w,h-.069,z],[.05-w,h-.012,z],[0,h,z],[w-.05,h-.012,z],[w,h-.069,z],[w,.769,z]]
  for(let i=1;i<sections.length;i++){
   let a=profile(sections[i-1]),b=profile(sections[i])
   for(let j=0;j<6;j++)Q([a[j],a[j+1],b[j+1],b[j]],paint,[1.22,1.42,1.41,1.38,1.28,1.09][j])
   for(let k of B){
    const edge=([z,w,h],dy)=>[k*(w+.001),.804+dy,z]
    Q([edge(sections[i-1],0),edge(sections[i],0),edge(sections[i],.025),edge(sections[i-1],.025)],white,cream)
   }
  }
  box(0,.756,-.633,.421,.253,.966,paint,.93)
  box(0,.512,-1.114,.539,.389,.107,paint,1.1)
  box(0,.553,-1.173,.449,.302,.019,white,'241f1a')
  for(let j=-7;j<=7;j++)box(j*.029,.557,-1.186,.011,.296,.016,cast,1.84)
  box(0,.858,-1.178,.441,.117,.027,paint,1.24)
  named('门厅 · 东方红机罩铭牌',tractorBadges)
  for(let i=0;i<24;i++)R()
  for(let k of B){
   for(let j=0;j<8;j++)at(.277*k,.86,-.99+j*.049,0,()=>box(0,0,0,.008,.107,.018,cast,.59),.136)
   bar([k*.242,.729,-1.03],[k*.338,.845,-1.051],.024,.76)
   bar([k*.321,.846,-1.009],[k*.321,.846,-1.144],.094,1.17,paint,16)
   bar([k*.321,.846,-1.134],[k*.321,.846,-1.159],.093,'acaca0',white,18)
   rod([k*.321,.846,-1.16],[k*.321,.846,-1.18],.076,.055,white,'f4e4bd',18,true)
   for(let j=-2;j<=2;j++)box(k*.321+j*.02,.81,-1.182,.004,.069,.003,white,'fff3dd')
  }
  lathe(.009,1.079,-.338,[[0,.052],[.04,.052],[.045,.04],[.045,.001]],cast,.68,12)
  lathe(.155,.996,-.723,[[0,.051],[.119,.037],[.145,.061],[.388,.06],[.405,.032],[.634,.032],[.634,.024],[.512,.024]],cast,.65,14)
  rod([.155,1.61,-.723],[.155,1.69,-.795],.032,.03,cast,.7,12)
  bar([.155,1.687,-.792],[.155,1.691,-.796],.024,'1f1c19',white,12)
  lathe(-.197,.977,-.476,[[0,.036],[.312,.033],[.338,.072],[.371,.068],[.389,0]],cast,.826,12)
  // 方向机、三辐方向盘、换挡杆和靠背。
  box(0,.522,-.045,.329,.355,.199,paint,.91)
  bar([0,.69,-.1],[0,1.179,.169],.031,.665)
  at(0,1.179,.169,0,()=>{
   ring(0,0,0,.188,.016,'312f29',26)
   for(let i=0;i<3;i++)bar([0,0,.031],[.176*S(i*2*P/3),.176*C(i*2*P/3),0],.011,1.24)
   bar([0,0,-.025],[0,0,.035],.04,.789)
  },-1.064)
  for(let k of B){
   bar([k*.127,.595,.045],[k*.219,.885,.262],.01,1.54)
   bar([k*.219,.873,.254],[k*.225,.918,.286],.025,.45)
  }
  bar([0,.52,.681],[0,.854,.681],.086,.8)
  box(0,.785,.699,.424,.027,.369,paint,.69)
  pad(0,.809,.679,.433,.085,.38,'leather','afa694',.003)
  at(0,.862,.858,0,()=>pad(0,0,0,.424,.257,.067,'leather','958673',.004),.207)
  for(let k of B)bar([k*.151,.773,.844],[k*.151,1.088,.947],.018,.78)
  box(0,.36,1.076,.244,.026,.36,cast,.78)
  for(let k of B)bar([k*.299,.416,.863],[k*.303,.28,1.328],.034,1.12)
 }))
 seed=before
}
// 西院的压水井。手柄向北收起，东向井嘴正对盆口，井台南侧仍留上楼的空地。
function yardWell(){
 const body='enamel',metal='iron',jade='88c3a2',rubber='484039'
 name='院里 · 铸铁压水井'
 at(-5.19,0,9.36,0,()=>{
  box(.04,.002,0,.69,.058,.65,'cement',.77)
  box(0,.06,0,.434,.212,.448,'cement',.855)
  box(0,.272,0,.467,.038,.49,'cement',.926)
  lathe(0,.31,0,[[0,.159],[.032,.159],[.043,.135],[.071,.101],[.153,.082],[.178,.114],[.208,.114],[.214,.101],[.23,.123],[.259,.123],[.266,.109],[.676,.108],[.705,.129],[.732,.129],[.737,.101,metal,1.49],[.571,.091,metal,.55],[.566,0,metal,.27]],body,jade,24)
  for(let s of B)for(let k of B){
   const x=s*.102,z=k*.087
   rod([x,.338,z],[x,.364,z],.015,.015,metal,1.24,6,true)
   box(s*.096,.61,k*.041,.012,.384,.012,body,jade)
  }
  const pipe=(a,b,r,t=r,m=body,c=jade,n=14)=>rod(a,b,r,t,m,c,n)
  pipe([.069,.927,0],[.147,.914,0],.078,.065)
  pipe([.136,.917,0],[.514,.867,0],.061,.046)
  pipe([.509,.867,0],[.565,.823,0],.047,.046)
  pipe([.561,.832,0],[.565,.777,0],.047,.044)
  pipe([.565,.799,0],[.565,.77,0],.051,.051,metal,1.57)
  rod([.565,.771,0],[.565,.772,0],.039,.039,metal,.22,16,true)
  pipe([0,.885,0],[0,1.207,0],.014,.014,metal,1.9)
  for(let k of B){
   pipe([k*.031,.936,.078],[k*.031,1.14,.147],.024,.024)
   pipe([k*.019,1.136,.15],[k*.019,1.226,-.077],.017,.019,metal,.81)
  }
  for(let [y,z] of [[1.14,.147],[1.195,0]])rod([-.066,y,z],[.066,y,z],.024,.024,metal,1.37,8,true)
  pipe([0,1.205,-.029],[0,1.49,-.77],.026,.018,metal,.812)
  rod([0,1.424,-.599],[0,1.509,-.815],.027,.028,white,rubber,12,true)
  for(let j=0;j<4;j++)pipe([0,1.493-.007*j,-.777+.018*j],[0,1.495-.007*j,-.782+.018*j],.029,.029,metal,1.34,12)
 })
 name='院里 · 盛满水的绿色大塑料盆'
 at(-4.19,.006,9.36,0,()=>scale(1.48,1.38,1.48,()=>{
  const green='0d944c',light='29bc69'
  lathe(0,0,0,[[.008,0],[0,.295],[.015,.308],[.022,.308],[.027,.302],[.055,.332],[.136,.371],[.252,.405],[.291,.413],[.292,.433],[.274,.433],[.274,.442],[.301,.442],[.309,.437,white,light],[.31,.412,white,'5ed78a'],[.301,.404,white,light],[.267,.400],[.138,.36],[.045,.308],[.034,0]],white,green,48)
  for(let k of B)at(0,.279,k*.425,0,()=>{box(0,0,0,.177,.024,.055,white,green);box(0,.023,0,.17,.005,.046,white,light)})
  // 水面反映真实院墙和天空。水面绕落水点起细纹，盆沿有一道水线。
  mode(7,()=>{for(let i=0;i<54;i++){
   let p=j=>[.403*S(j*P/27),.278,.403*C(j*P/27)],uv=([x,y,z])=>[.5+x/.81,.5-z/.81];
   let q=[[0,.278,0],p(i),p(i+1),p(i+1)]
   Q(q,'basin',1,q.map(uv))
  }})
  lathe(0,0,0,[[.277,.401],[.282,.403],[.284,.404]],white,'76d4af',48)
  for(let r of [.038,.08,.136])for(let i=0;i<24;i++){
   let pt=k=>[-.294+r*S(k*P/12),.2786+.0003*S(k*4),.006+r*C(k*P/12)]
   if(pt(i)[0]>-.378 && i%6!==0)rod(pt(i),pt(i+1),.00085,.00075,white,i<13?'99c8b7':'619d8e',4)
  }
 }))
}

function storageBed(){
 name='库房 · 西南角木床'
 at(-.562-grow,.044,12.605+southShift,0,()=>{
  for(let d of B){
   for(let e of B)box(d*.993,0,e*.876,.077,d<0?.817:.564,.077,'wood')
   box(d*.99,.351,0,.066,.211,1.787,'wood')
   box(0,.302,d*.878,1.938,.13,.061,'wood')
   box(0,.112,d*.878,1.98,.034,.027,'oak',.8)
  }
  box(-.99,.56,0,.072,.18,1.78,'wood')
  box(0,.368,0,2.015,.022,1.795,'oak')
  // 库房床即杂物架，露出床板，不放被褥。
  for(let j=0;j<11;j++)box(0,.392,-.825+j*.165,1.965,.029,.159,'oak',R(.65,.91))
  at(-.54,.421,-.41,.08,()=>{box(0,0,0,.69,.33,.62,'wood',.72);box(0,.32,0,.73,.034,.66,'oak',.91);for(let k of B)box(k*.255,.012,.319,.036,.3,.024,'iron',.75)})
  at(.48,.42,.35,-.16,()=>{box(0,0,0,.57,.3,.42,'white','ad8860');box(0,.3,0,.58,.025,.43,'oak',.8);for(let k of B)box(k*.12,0,.218,.039,.325,.014,'wood',.94)})
  for(let k of B)at(.57,.435,k*.53,k*.27,()=>rod([-.22,0,0],[.22,0,0],.055,.045,'wood',.87,9,true))
  at(-.42,.422,.51,-.16,()=>{basin(0,0,0,.235);for(let i=0;i<5;i++)box(R(-.11,.11),.025,R(-.11,.11),.16,.017,.035,'iron',.86)})

 })
}
// 堂屋北墙。以柜身中心为原点，正面朝南。分开旧漆、压边、门芯和五金，便于按后续口述改款。
function hallCabinet(){
 const m='hallwood',dark='red',metal='b38a4c',edge='d1ab68',blackened='735334'
 const {width:w,depth:d}=longCabinet
 const timber=(x,y,z,a,b,c,v=1)=>box(x,y,z,a,b,c,m,v)
 // 台板、腰线和底座的前缘做双层倒角，端部有小圆角。
 function board(y,W,D,h,bevel,tint){
  const N=20, r=.021
  function pt(i,Y,delta){
   const k=Math.floor(i/5)%4,t=k*P/2+i%5*P/8
   return [(k===0||k===3?1:-1)*(W/2-r)+(r-delta)*C(t),Y,(k<2?1:-1)*(D/2-r)+(r-delta)*S(t)]
  }
  const layers=[[y,bevel,.70],[y+bevel,0,.89],[y+h-bevel,0,1],[y+h,bevel,1.10]]
  for(let i=0;i<N;i++){
   for(let j=1;j<layers.length;j++){
    const [a,b]=layers[j-1],[c,e,v]=layers[j]
    Q([pt(i,a,b),pt(i,c,e),pt(i+1,c,e),pt(i+1,a,b)],m,tint*v)
   }
   for(const k of [0,3]){
    const a=layers[k][0],b=pt(i,a,bevel),c=pt(i+1,a,bevel),u=[0,a,0]
    const f=k?[u,c,b,b]:[u,b,c,c]
    Q(f,m,tint*(k?1:.68),f.map(([x,_,z])=>[.63+z/.77,.46+x/1.82]))
   }
  }
 }
 // 门芯沿四周斜切收边。
 function raised(x,y,z,W,H,v){
  const frame=(pad,Z)=>B.flatMap((s,i)=>(i?[1,-1]:[-1,1]).map(t=>[x+t*(W/2-pad),y+s*(H/2-pad),Z]))
  const profile=[[0,z,.73],[.006,z+.005,1.11],[.012,z+.005,1.10],[.017,z,.85],[.025,z,.72],[.039,z+.009,1.06]]
  let last=frame(0,z)
  for(const [inset,Z,c] of profile.slice(1)){
   const cur=frame(inset,Z)
   for(let i=0;i<4;i++){let j=(i+1)%4;Q([last[i],last[j],cur[j],cur[i]],m,c*v)}
   last=cur
  }
  const u=R(.01,.59),t=R(.02,.56)
  Q(last,m,v,[[u,t],[u+.38,t],[u+.38,t+.40],[u,t+.40]])
 }
 const stud=(x,y,z,r,c)=>rod([x,y,z],[x,y,z+.004],r,r*.88,white,c,12,true)
 function pull(x,y,z,span){
  for(let k of B){
   const p=x+k*span
   stud(p,y,z,.0165,blackened);stud(p,y,z+.003,.013,metal);stud(p,y,z+.007,.007,edge)
   rod([p,y,z+.009],[p,y,z+.022],.004,.005,white,metal,8,true)
  }
  const line=[[-1,0],[-.99,-.012],[-.84,-.022],[-.6,-.024],[0,-.027],[.6,-.024],[.84,-.022],[.99,-.012],[1,0]]
  for(let j=1;j<line.length;j++){
   const pt=([u,v])=>[x+span*u,y+v,z+.022-v*.27]
   rod(pt(line[j-1]),pt(line[j]),.0038,.0038,white,edge,7,true)
  }
 }
 // 一整块通长台面。玻璃格的宽度沿用旧柜，两翼按实际开间排成对开木门。
 const post=w/2-.057,divider=.339,bay=(post-divider)/2
 const legs=[divider,divider+bay,post-.043]
 for(let a of B)for(let b of B)for(const support of legs){
  let x=support*a,z=.173*b
  timber(x,0,z,.082,.124,.084,.79)
  box(x,.009,z,.088,.021,.089,dark,.80)
  timber(x,.088,z,.099,.028,.096,1.07)
 }
 box(0,.087,0,w-.15,.042,.362,dark,.61)
 board(.112,w-.053,.439,.043,.009,.87)
 timber(0,.154,0,w-.09,.033,.397,.83)
 board(.18,w-.054,.448,.022,.005,1)
 box(0,.198,-.199,2*post,.598,.022,dark,.68)
 function hinged(x,side,W,tint){
  // 铜把手在开合缝旁，铰链在外侧立柱上。
  timber(x,.207,.202,W,.402,.037,tint)
  raised(x,.408,.220,W-.040,.361,tint*.973)
  const u=x-side*(W/2-.049)
  box(u,.426,.233,.023,.103,.004,white,blackened)
  for(let b of B){
   stud(u,.482+b*.036,.234,.011,metal)
   rod([u,.482+b*.036,.238],[u,.482+b*.036,.262],.0048,.005,white,metal,7)
  }
  for(let y of [.236,.559])box(x+side*(W/2+.004),y,.222,.009,.022,.008,white,'94714a')
  rod([u,.446,.262],[u,.518,.262],.005,.005,white,edge,8,true)
 }
 function drawer(x,W,tint){
  timber(x,.637,.206,W,.143,.034,tint)
  timber(x,.65,.224,W-.028,.116,.009,.84)
  timber(x,.654,.231,W-.036,.108,.008,tint*.978)
  pull(x,.711,.236,x?.081:.067)
 }
 box(0,.611,.179,2*post,.179,.045,dark,.535)
 timber(0,.61,.208,2*post,.022,.029,.907)
 for(let k of B){
  for(let i=0;i<=2;i++){
   const x=k*(divider+i*bay)
   timber(x,.198,0,.038,.60,.417,.87)
   timber(x,.199,.21,i===2?.055:.04,.589,.024,.97)
   if(i===2)timber(x+k*.014,.204,.225,.009,.573,.009,.79)
  }
  for(let i=0;i<2;i++){
   const x=k*(divider+(i+.5)*bay),W=bay-.064
   box(x,.199,.177,bay-.035,.412,.036,dark,.62)
   for(const s of B)hinged(x+s*(W+.008)/4,s,(W-.008)/2,R(.985,1.034))
   drawer(x,W,R(1.02,1.056))
  }
  for(let z of [-.176,.176])timber((post+.022)*k,.215,z,.012,.552,.028,.89)
  for(let h of [.221,.746])timber((post+.022)*k,h,0,.012,.022,.332,.93)
 }
 // 中段滑玻璃分前后两道，留出老式影音设备的两层空格。
 for(let h of [.204,.402,.613]){
  box(0,h,-.002,.641,.021,.385,dark,.871)
  timber(0,h,.188,.642,.021,.013,1.014)
 }
 for(let h of [.214,.607]){
  box(0,h,.205,.65,.012,.037,dark,.84)
  box(0,h+.006,.226,.64,.004,.002,white,'bd9c69')
 }
 for(let k of B){
  const z=k<0?.213:.202
  mode(6,()=>panel(.156*k,.225,z,.331,.381,white,1))
  box(-.009*k,.225,z+.002,.004,.38,.004,white,'817462')
  for(let b of B)box(.266*k+b*.006,.368,z+.004,.003,.081,.004,white,b<0?'64584d':'bcb7a3')
  box(.266*k,.366,z+.003,.009,.085,.004,white,'847969')
 }
 // 中间的浅抽和一枚小铜锁。
 drawer(0,.625,1.04)
 stud(0,.754,.236,.015,metal);stud(0,.754,.24,.010,edge)
 stud(0,.755,.244,.004,'422e1c');box(0,.746,.247,.003,.009,.003,white,'402d1d')
 timber(0,.78,0,w-.074,.024,.428,.78)
 board(.795,w-.053,.446,.024,.006,1.04)
 board(longCabinet.height-.044,w,d,.044,.011,1.082)
}

function hall(){
 name='堂屋 · 左边三人实木沙发'
 sofa(-1.665,fanZ,P/2,3)
 name='堂屋 · 右边两把单人实木沙发'
 for(let z of [fanZ-.777,fanZ+.777])sofa(1.667,z,-P/2,1)
 name='堂屋 · 沙发间的小茶几'
 tea(1.66,fanZ,.52,.459,.558)
 at(1.658,.748,fanZ,0,()=>{
  lathe(0,0,0,[[0,.068],[.018,.077],[.04,.077],[.049,.073],[.298,.073],[.316,.078],[.338,.076],[.374,.04],[.383,.04,white,gold],[.398,.035,'oak',1],[.398,0,'oak',1]],white,'bc3028')
  for(let h of [.058,.29])lathe(0,h,0,[[0,.074],[.009,.074]],white,'e4b573')
  ring(.07,.204,0,.081,.012,'a3261e',11,-1.59,1.59)
 })
 name='堂屋 · 透明玻璃大茶几'
 glassTable(.004,fanZ)
 name='堂屋 · 镶框风景画'
 scale(mural.scaleX,1,1,pictureWall);papers();snacks()
 name='堂屋 · 东墙挂钟'
 at(2.197,2.29,-2.12,-P/2,()=>{
  // 旧圆形挂钟，造型和时刻暂拟；位置是用户确认。
  rod([0,0,-.014],[0,0,.048],.185,.185,'wood',.82,40,true)
  rod([0,0,.049],[0,0,.053],.164,.164,white,'e9e3cc',40,true)
  for(let i=0;i<60;i++){let a=i*P/30,r=i%5?.147:.126;rod([r*S(a),r*C(a),.056],[.156*S(a),.156*C(a),.056],i%5?.0018:.004,i%5?.0018:.004,white,'423d31',5)}
  rod([0,0,.062],[.052,.058,.062],.006,.003,white,'302b22',7,true);rod([0,0,.064],[-.092,.081,.064],.003,.002,white,'382c23',7,true)
  rod([0,0,.062],[.024,-.133,.062],.0015,.001,white,'8e2b22',5);rod([0,0,.055],[0,0,.071],.011,.008,white,'4a4030',12,true)
 })

 name='屋面 · 堂屋吊扇底座'
 at(0,3.16,-1.30,0,()=>{
  rod([0,0,0],[0,-.436,0],.016,.015,white,'73968c',12,true)
  lathe(0,-.112,0,[[0,.041],[.013,.055],[.106,.101],[.119,.103]],white,'a9c9b7',24)
  lathe(0,-.426,0,[[0,.079],[.034,.056],[.069,.039],[.087,.032],[.093,.012]],white,'81a798',18)
 })
 name='屋面 · 堂屋三叶大吊扇'
 at(0,2.673,-1.30,.283,()=>{
  lathe(0,0,0,[[-.086,0],[-.083,.044],[-.057,.091],[-.034,.117],[-.02,.128,white,'dac289'],[-.012,.132],[.02,.132],[.04,.106,white,'759986'],[.076,.068],[.089,.017]],white,'8fb2a4',28)
  for(let i=0;i<3;i++)at(0,0,0,i*2*P/3,()=>{
   box(.17,-.015,0,.188,.021,.058,white,'58716a')
   at(.187,0,0,0,()=>{
    let pts=[[0,-.044],[.45,-.074],[.52,-.068],[.565,-.052],[.577,-.015],[.567,.064],[.548,.089],[.501,.092],[.002,.054]]
    for(let j=1;j<pts.length-1;j++){
     const p=k=>[pts[k][0],0,pts[k][1]]
     Q([p(0),p(j),p(j+1),p(j+1)],white,'abcebf',full)
    }
    for(let j=0;j<pts.length;j++){
     let [x,z]=pts[j],[a,b]=pts[(j+1)%pts.length]
     rod([x,0,z],[a,0,b],.004,.004,white,'7e9a93',4)
    }
    for(let x of [.018,.046])rod([x,-.006,0],[x,.005,0],.007,.007,white,'606a59',6,true)
   },.131)
  })
 })
}

// 车棚里朝西的小鸽棚。正面两口敞开，窄木条封两头。拍摄高度刚够伏到斗沿上。
function loft(){
 name='车棚 · 东墙木鸽棚'
 // 东头两侧和上沿紧贴棚架。前网门朝西，鸽子可见但不再像陈列品。
 at(eastEdge-.247,1.42,1.08,-P/2,()=>{
  const w=2.04,d=.84,h=1.24
  for(let i=0;i<12;i++){let x=(i-5.5)*w/12;
   box(x,-.052,d/2,w/12-.004,.052,d,'oak',R(.62,.86))
   box(x,0,.023,w/12-.008,h-R(0,.032),.041,'oak',R(.37,.67))
   box(x,h-.032,d/2,w/12-.009,.043,d,'wood',R(.43,.70))
  }
  for(let k of B){
   for(let j=0;j<6;j++)box(k*(w*.5-.022),R(0,.018),(j+.5)*d/6,.043,h-.017,d/6-.009,'oak',R(.35,.76))
   box(k*.95,-.1,d/2,.073,.102,d,'oak',.72)
  }
  for(let i of [-1,0,1])box(i*.985,0,d-.024,.054,h,.052,'wood',.805)
  for(let y of [.002,h-.055])box(0,y,d-.022,w,.055,.06,'wood',.85)
  function grid(cx,width,height,Y,Z){
   for(let i=0;i<=13;i++){const x=cx-width/2+i*width/13;rod([x,Y,Z],[x+.006*S(i),Y+height,Z+R(-.004,.004)],.0033,.0031,'iron',R(.60,.95),5)}
   for(let i=0;i<=16;i++){const y=Y+i*height/16;rod([cx-width/2,y,Z],[cx+width/2,y+.006*C(i),Z+R(-.003,.005)],.0033,.0031,'iron',R(.56,.92),5)}
  }
  grid(-.5,.934,h-.115,.061,d-.014)
  named('活动门 · 鸽棚网门',()=>{
   const cx=.5,ww=.944
   for(let k of B){box(cx+k*(ww/2-.021),.056,d,.042,h-.113,.047,'oak',.77);box(cx,.056+(k>0?h-.158:0),d,ww-.06,.045,.047,'oak',.79)}
   grid(cx,ww-.085,h-.205,.101,d+.002)
   for(let y of [.19,.86])box(.967,y,d+.026,.047,.091,.024,'iron',.75)
   box(.061,.51,d+.029,.075,.041,.028,'iron',.84)
  })
  lathe(-.42,.012,.64,[[0,.09],[.014,.115],[.045,.187],[.057,.186],[.057,.169],[.04,.115],[.04,0]],white,'8a7655',22)
  lathe(-.42,.054,.64,[[0,.158],[.006,.148],[.008,0]],white,'c9aa65',24)
  for(let i=0;i<120;i++){let a=R(0,6.28),r=R(0,.155),x=-.42+C(a)*r,z=.64+S(a)*r;rod([x,.063,z],[x+R(-.013,.013),.069,z+.009],.005,.003,white,i%3?'c5ad66':'dea34e',5)}
  for(let i=0;i<30;i++){let x=R(-.89,.87),z=R(.15,.72);rod([x,.004,z],[x+R(-.024,.024),.004,z+.012],.002,.001,white,'c5aa6f',4)}
  at(-.39,.006,.37,-.36,()=>mode(10,()=>pigeon(false)))
  at(.47,.006,.54,2.12,()=>mode(10,()=>pigeon(true)))
 })
}
function pigeon(light){
 name=light?'鸽棚 · 浅灰鸽子':'鸽棚 · 青灰鸽子'
 const back=light?'a5a39b':'757a7d',breast=light?'c3c0b1':'90918d',tip=light?'6c6961':'414345'
 const egg=(x,y,z,u,v,w,c,tilt=0,n=11,k=8)=>{
  const plumage=u>.015&&v>.018
  if(plumage){n+=4;k+=3}
  at(x,y,z,0,()=>scale(u,v,w,()=>lathe(0,0,0,Array.from({length:k+1},(_,i)=>[-C(i*P/k),S(i*P/k)]),plumage?'feather':white,c,n)),tilt)
 }
 const line=(a,b,r,s,c)=>rod(a,b,r,s,white,c,6)
 for(let d of B){
  let x=d*.022
  line([x,.046,.008],[x,.009,.017],.0052,.0036,'bb5a4b')
  for(let i of [-1,0,1])line([x,.007,.017],[x+.018*i,.004,.046-.009*Math.abs(i)],.0036,.0008,'b45742')
  line([x,.008,.017],[x,.004,-.005],.003,.001,'b76558')
 }
 // 收拢的长尾、两条深翼斑和几根初级飞羽。
 for(let i=-3;i<=3;i++)egg(i*.008,.064,-.115,.011,.004,.089,tip,-.215,6,5)
 egg(0,.097,0,.057,.06,.108,breast,-.363,16,11)
 egg(0,.127,-.017,.052,.034,.086,back,-.278,12)
 for(let d of B){
  egg(.041*d,.109,-.032,.021,.043,.087,back,-.39,14)
  // 覆羽沿着肩背交叠，向长飞羽过渡。
  for(let j=0;j<6;j++){
   const t=(j-2.5)/3,shade=light?['c0c1bf','b8b8b6','cac9c4']:['9298a1','7b8290','858c99']
   egg(d*(.058-.007*t*t),.115+t*.034,-.031-.0022*j,.004,.0095,.033+.003*j,shade[j%3],-.38-.058*t,7,5)
  }
  for(let j=0;j<5;j++)egg(d*(.033+.004*j),.076+.006*j,-.108+.007*j,.0075,.009,.07,j%2?tip:'626778',-.325,7,5)
  for(let t of [0,1])egg(d*(.061-t*.004),.101-.009*t,-.061-.021*t,.0033,.022,.0061,tip,.51,7,5)
 }
 egg(0,.155,.058,.04,.067,.045,light?'b9b8b6':'446966',-.325,14)
 egg(0,.177,.074,.036,.045,.037,light?'a2a6a8':'524a65',-.207,12)
 egg(0,.209,.082,.031,.032,.04,light?'c5c7cb':'646b74',-.16,16,10)
 for(const d of B){
  const x=d*.0287
  egg(x,.217,.091,.0036,.0064,.0064,'d4a279',0,10,6)
  egg(x*1.04,.217,.091,.0031,.0052,.0052,'df7026',0,10,6)
  egg(x*1.094,.217,.091,.002,.0035,.0034,'211c19',0,7,5)
  egg(x*1.157,.2184,.092,.0006,.00093,.001,'ffffff',0,5,4)
 }
 line([0,.208,.109],[0,.198,.143],.0102,.001,'47403b')
 egg(0,.211,.117,.0078,.0068,.0103,'d8ccb7',.363,8,6)
}


function trees(){
 // 固定上版树冠的随机序列，挪树不改变原先的分叉与柿子位置。
 seed=2775567346
 // 榆树主枝先上升再向外铺展，树皮、二次分杈、透光叶簇分别生成。
 const limb=(a,b,r,t)=>rod(a,b,r,t,'bark',R(.859,1.116),r>.16?13:r>.052?9:5)
 const growTo=(a,b,r,t,swell)=>{
  let k=a.clone().lerp(b,R(.34,.64)).add(V(R(-swell,swell),R(-.5*swell,swell),R(-swell,swell)))
  const tEnd=t;let knot;const axis=b.clone().sub(a).normalize(),side=V().crossVectors(axis,V(.03,1,.004)).normalize()
  const N=r>.061?6:3,M=r>.061?9:5,phase=R(0,6)
  let last
  for(let i=0;i<=N;i++){
   const s=i/N,u=1-s,v=a.clone().multiplyScalar(u*u).addScaledVector(k,2*u*s).addScaledVector(b,s*s)
   let d=k.clone().sub(a).multiplyScalar(u).addScaledVector(b.clone().sub(k),s).normalize()
   let z=V().crossVectors(side,d).normalize(),x=V().crossVectors(z,d).normalize()
   const ring=Array.from({length:M},(_,j)=>{
    const t=2*P*j/M,w=(r*u+tEnd*s)*(1+.055*S(3*t+phase)+.029*C(i*2+t))
    return v.clone().addScaledVector(x,w*C(t)).addScaledVector(z,w*S(t))
   })
   if(last)for(let j=0;j<M;j++){
    let l=(j+1)%M
    Q([last[j],last[l],ring[l],ring[j]],'bark',.957,[[j/M,(i-1)/N],[(j+1)/M,(i-1)/N],[(j+1)/M,i/N],[j/M,i/N]])
   }
   if(i===Math.round(N/2))knot=v
   last=ring
  }
  return knot
 }
 name='院外 · 东墙大榆树'
 const treesA=A;A=A.clone().multiply(new Matrix4().makeTranslation(0,0,3.65))
 const root=V(10.23,-.24,5.63),base=V(10.162,1.036,5.687),fork=V(10.416,2.397,5.597)
 limb(root,base,.558,.413);limb(base,fork,.425,.358)
 const crotches=[V(10.56,3.70,5.205),V(9.55,3.179,6.08),V(11.05,3.369,6.22)]
 for(let i=0;i<3;i++)growTo(fork,crotches[i],i===0?.274:.208,.151,.24)
 for(let i=0;i<7;i++){
  let a=i*2.397,r=R(1.8,3.285)
  const p=fork.clone().add(V(r*C(a),R(1.965,3.606),r*S(a)))
  const k=growTo(crotches[i%3],p,.164,.077,.832)
  for(let j=0;j<5;j++){
   let t=a-.933+j*.477,d=R(1.438,3.397)
   const b=p.clone().add(V(d*C(t),R(.864,2.906),d*S(t)))
   growTo(j===1?k:p,b,.071,.032,.952)
   for(let u=0;u<6;u++){
    const v=t+2.389*u,h=R(.63,1.872)
    let c=b.clone().add(V(h*C(v),R(-.81,1.716),h*S(v)))
    c.y=Math.max(5.344,c.y)
    limb(b,c,.034,.006)
    mode(3,()=>{
     for(let i=0;i<14;i++){
      const a=R(0,6.28),d=R(0,.813),ht=R(-.756,.819),g=R(.78,1.16)+ht*.14
      const O=c.clone().add(V(C(a)*d,ht,S(a)*d)),X=V(-S(a),R(-.42,.41),C(a)).multiplyScalar(R(.318,.543)),Y=V(C(a)*.698,R(-.35,.94),S(a)*.698)
      const p=(i,j)=>O.clone().addScaledVector(X,i).addScaledVector(Y,j)
      Q([p(-1,-.303),p(1,-.303),p(1,.936),p(-1,.936)],'twig',[R(175,246)*g,R(208,253)*g,R(174,242)*g],[[0,0],[.495,0],[.495,1],[0,1]])
     }
    })
   }
  }
 }
 A=treesA;name='院外 · 门房边的柿子树'
 A=A.clone().multiply(new Matrix4().makeTranslation(-5.4,0,-.12))
 const trunk=V(1.14,-.194,southZ+1.307),elbow=V(1.282,1.15,southZ+1.197),main=V(1.133,2.142,southZ+1.272)
 limb(trunk,elbow,.206,.167);limb(elbow,main,.168,.131)
 // 叶柄着生在细枝上。果子带有四裂宿存萼，压低枝梢。
 function leaf(o,a,h,d){
  const U=V(-S(a),R(-.65,.65),C(a)).multiplyScalar(.542*d),Y=V(C(a),h,S(a)).normalize().multiplyScalar(1.16*d)
  const c=R(),col=c<.12?[252,150,71]:[R(182,254),R(213,255),R(166,247)]
  mode(3,()=>{
   for(let i of B){
    const k=i*.91
    let p=(s,f)=>o.clone().addScaledVector(U,s).addScaledVector(Y,f).add(V(0,-.078*d*Math.abs(s)-.125*d*f*f,0))
    Q([p(0,-.057),p(k,-.057),p(k,1),p(0,1)],'twig',col,[[.75,0],[.75+i*.24,0],[.75+i*.24,1],[.75,1]])
   }
  })
 }
 function fruit(o,r){
  const a=R(0,6.28),x=o.x+.017*C(a),y=o.y-r-.045,z=o.z+.017*S(a)
  limb(o,V(x,y+r*.745,z),.0046,.0031)
  const c=[R(235,255),R(86,154),R(16,42)],near=z<southZ+.13
  mode(9,()=>lathe(x,y,z,[[-.822,.016],[-.756,.442],[-.503,.835],[-.123,1],[.117,1.007],[.325,.971],[.683,.724],[.752,.358],[.638,.014]].map(([v,k])=>[v*r,k*r]),'fruit',c,near?17:8))
  for(let j=0;j<4;j++)at(x,y+.739*r,z,a+j*P/2,()=>{
   Q([[-.013,.002,.002],[-.014,.001,r*.467],[0,-r*.237,r*.896],[.018,.001,r*.427]],white,'60672b',full)
  })
 }
 const forks=[V(1.82,2.747,18.946),V(.474,2.653,18.506),V(1.254,3.062,18.145)]
 for(let i=0;i<3;i++)growTo(main,forks[i],i===2?.101:.079,.065,.16)
 // 南檐伸到树冠下，靠门厅的这一杈从檐外往上长，再向水泥栏板探。
 const swing=[[.063,1.868,roofY+.535],[1.24,1.603,3.159],[2.658,1.71,3.354],[3.524,1.53,3.736],[4.239,1.976,4.193],[5.24,1.887,4.213],[.696,.77,4.281],[3.05,.79,4.463],[2.01,1.242,4.219],[4.643,1.068,4.578],[5.96,1.22,4.556]]
 for(const [a,r,h] of swing){
  const p=V(main.x+r*C(a),h,main.z+r*S(a))
  const mid=growTo(forks[a<2.28||a>5.6?0:a<3.73?1:2],p,.055,.026,.394)
  for(let i=0;i<5;i++){
   let b=a+(i-2)*.703,root=i===0?mid:p
   const pt=root.clone().add(V(.71*C(b),R(.059,.74),.71*S(b)))
   if(pt.z<southZ+.81)pt.y=Math.max(pt.y,roofY+.753)
   growTo(root,pt,.021,.009,.205)
   for(let j=0;j<4;j++){
    const t=b+j*2.36,d=R(.367,.752)
    let tip=pt.clone().add(V(d*C(t),R(-.431,.417),d*S(t)))
    if(tip.z<southZ+.684)tip.y=Math.max(tip.y,roofY+.723)
    if(tip.x>3.81&&tip.z>southZ+.18)tip.y=Math.max(3.153,tip.y)
    limb(pt,tip,.012,.003)
    const bear=R()<.401
    if(bear)fruit(tip,R(.046,.061))
    if(bear&&j===2)fruit(tip.clone().lerp(pt,.355),R(.042,.052))
    for(let k=0;k<9;k++){
     const u=pt.clone().lerp(tip,.146+.106*k),dir=t+2.44*k
     leaf(u,dir,R(-.876,1.05),R(.176,.244))
    }
   }
  }
 }
 A=treesA
}


function life(){
name='院里 · 墙根的草'
function leaf(x,y,z,a,w,h,r,c){
function p(t,i){return [x+t*r*C(a)-w*i*S(a),y+h*t,z+t*r*S(a)+w*i*C(a)]}
Q([p(0,-.69),p(0,.69),p(1,.76),p(1,-.76)],'leaf',c,full)
}
mode(3,()=>{for(let i=0;i<47;i++){
 let x=i<17?R(-4.5-grow,-4.29-grow):i<31?R(2.954,3.145):R(-4.1,1.67),z=i<17?R(.72,9.72):i<31?R(3.927,6.246):porch+.012+R(0,.041),h=R(.04,.12)
 for(let j=0;j<6;j++)leaf(x,.002,z,j*2.4,.015,h*R(.3,1.2),h*R(.25,.89),[R(65,126),R(94,159),R(28,68)])
 leaf(R(-3.2,1.78),.004,R(.75,10.6),R(0,6.28),R(.02,.042),.006,.087,[R(116,183),R(76,134),30])
}})
name='院里 · 电线'
function sag(a,b,k){let p=a;for(let i=1;i<=15;i++){let u=a.map((x,j)=>x+(b[j]-x)*i/15-(j==1?k*S(i*P/15):0));rod(p,u,.006,.006,white,'423f35',5);p=u}}
for(let i=0;i<2;i++){sag([-4.69-grow,3.272,.048],[3.00,3.285,.039],.075+i*.044);sag([3.00,3.279,.028],[3.146,2.591,3.091],.096+i*.045)}

name='院外 · 巷子'
mode(1,()=>{
box(0,0,18.474+southShift,38,2.23,.27,grey,.93);box(0,2.21,18.474+southShift,38,.116,.39,grey,.82)
for(let x of [-18.27,-12.11,16.25,22.20]){box(x,0,6.02+southShift/2,5.9,2.965,11.79+southShift,'wall',.91);box(x,2.896,5.97+southShift/2,6.31,.221,12.4+southShift,grey,.92)}
for(let x of [-9.23,0,9.33]){box(x,0,-12,8.9,3.168,4.9,'wall',.93);box(x,3.13,-12,9.16,.23,5.29,grey,.97)}
for(let x of [-6.11,9.167]){rod([x,0,16.99+southShift],[x,7.63,16.99+southShift],.125,.073,'stone',.88,10);box(x,7.19,16.99+southShift,.09,.067,1.37,'iron')}
for(let j of [-1,0,1])sag([-6.11,7.26,16.99+southShift+j*.597],[9.167,7.26,16.99+southShift+j*.597],.497)
})
}
structure();named('院落 · 门边的白灰磕痕',rubMarks);at(-grow,0,south,0,stairs);shed();at(1.78,0,0,0,cart);loft();tractor();rooms();at(CX,.27,0,0,hall);life();trees();yardWell();
// 末尾追加，保留其它家具、砖地和树叶的随机序列。柜背与画框保持净空。
named('堂屋 · 北墙老式电视柜',()=>at(CX,northWall.floor,longCabinet.z,0,hallCabinet))
let rate=82,sz=3072,picks=faces.filter(f=>!f.flag&&f.dx*f.dy>.018&&Math.min(f.dx,f.dy)>.043).sort((a,b)=>b.dy-a.dy)
function pack(){
 let x=0,y=0,line=0;
 for(let f of picks){
 let w=Math.ceil(rate*f.dx)+1,h=Math.ceil(rate*f.dy)+1
 if(x+w+4>sz){x=0;y+=line;line=0}if(y+h+4>sz)return false;
 f.L=[x+2,y+2,w,h];x+=w+4;line=Math.max(line,h+4)
 }return true
}
while(!pack())rate-=2
let data=new Float32Array(faces.length*29);
faces.forEach((f,i)=>data.set([...f.pts.flat(),...f.uv.flat(),...f.c,f.m,...f.L,f.flag],i*29))
fs.writeFileSync('tmp/quads',new Uint8Array(data.buffer))
fs.writeFileSync('tmp/names.json',JSON.stringify(faces.map(f=>f.name)))
fs.writeFileSync('tmp/materials',tex.join('\n'))
fs.writeFileSync('tmp/masks',Buffer.from(faces.map(f=>f.name.startsWith('院外')||f.name.endsWith('电线')?2:f.name.startsWith('屋面')?1:0)))
console.log(faces.length,rate,tex)
