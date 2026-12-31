import {railLine as rim,roofY,front,tread,turnZ,southZ,kitchenZ,toiletZ,storeDoorZ,first,landingZ,flueZ,porch,grow,gateShift,gateCentre,westEdge,eastEdge} from './layout.js?v=19'
import {initial,doorBounds} from './doors.js'
import {northWall,longCabinet} from './layout.js?v=19'
// 南北两排房屋以同一对东西墙为界。楼面与地面共用坐标，分别判断能否通行。
const obstacles=[
 [westEdge,.46,-.247,.014],[2.26,eastEdge,-.247,.014],
 [-.987,-.847,-8.008,-1.455],[3.567,3.707,-8.008,-1.455],[-.987,-.847,-.459,-.22],[3.567,3.707,-.459,-.22],
 [-4.101,-3.037,-.949,-.386],[-3.803,-3.393,-1.346,-.964],
 [-3.785,-.99,-7.75,-5.329],[-5.707,-4.732,-5.053,-2.274],
 [3.71,6.49,-7.778,-5.302],[7.31,8.46,-5.644,-.919],
 [-.65,.077,-6.851,-4.537],[2.645,3.372,-6.976,-4.412],[.957,1.776,-6.418,-4.97],
 // 通长老柜。两端封到隔墙，柜前另计抽屉拉手。
 [northWall.cx-longCabinet.width/2,northWall.cx+longCabinet.width/2,
  northWall.innerZ,longCabinet.z+longCabinet.depth/2+longCabinet.pull],
 // 灶屋北墙下的水缸、碗柜，东墙的案板和柴，南边连膛地锅、木凳。
 [3.16,eastEdge,2.16,2.4],[3.16,eastEdge,kitchenZ-.24,kitchenZ],[3.69,3.924,kitchenZ,kitchenZ+.213],[7.16+grow,eastEdge,kitchenZ,southZ+.03],
 [3.16,3.4,2.382,3.405],[3.16,3.4,4.35,kitchenZ],
 [3.598,4.436,2.523,3.395],[4.60,7.35,2.43,3.28],[7.859,8.43,4.09,5.69],[8.055,8.43,6.05,7.178],
 [3.41,6.215,kitchenZ-1.83,kitchenZ-.24],[7.196,8.43,7.155,kitchenZ-.24],[6.36,6.79,kitchenZ-1.081,kitchenZ-.661],
 [3.066,3.226,2.015,2.171],[3.066,3.226,.004,.177],[5.335,8.104,.309,1.926],
 [4.224,5.35,.98,1.283],[4.975,5.36,.558,1.74],
 // 库房四面平直。东面开门，西南角放床。
 [-1.96-grow,3.68,front,front+.24],[-1.96-grow,-1.711-grow,front,southZ],[3.44,3.68,front,storeDoorZ-.445],[3.44,3.68,storeDoorZ+.447,southZ],
 [-1.546,.41,front+.365,front+2.321],[-2.755,-.673,southZ-2.10,southZ-.26],[.815,3.31,southZ-1.8,southZ-.38],
 [-5.98,-4.245,toiletZ,toiletZ+.245],[-3.378,-3.115,toiletZ,toiletZ+.245],
 [-5.564,-4.033,toiletZ+1.065,toiletZ+2.319],[-6.01,3.68,southZ-.24,southZ+.02],
 [3.68,gateCentre-1.59,southZ-.41,southZ+.189],[gateCentre+1.59,eastEdge,southZ-.41,southZ+.189],
 [4.13,4.54,southZ+.065,southZ+1.325],[7.81,8.22,southZ+.065,southZ+1.325],
 [6.374,8.317,kitchenZ+.86,kitchenZ+4.206],
 [-5.497,-4.774,9.034,9.688],[-5.25,-5.133,8.541,9.31],[-4.845,-3.533,8.69,10.031],
 [-4.50,-4.02,southZ+.95,southZ+1.46],[-5.52,-5.20,toiletZ+.32,toiletZ+.65],
 [-4.708,-4.567,front-.013,toiletZ+.015],[-5.97,-4.61,turnZ+.219,toiletZ+.012]
]
const baseCount=obstacles.length,padding=.146
export function setDoors(state){
 obstacles.length=baseCount
 obstacles.push(...doorBounds(state))
}
setDoors(initial)
export const join=[-5.162,turnZ-.075],turn=[-5.162,landingZ],exit=[-2.61,landingZ]
export function deck(x,z,was=false){
 if(was)return !(x< -4.71&&z<turnZ-.155)
 return x< -4.71&&z>=turnZ-.155&&z<turnZ+.195
}
// 屋面用连通矩形表示，铺到外移后的栏板内侧。烟囱两侧各留一条路。
const outer=rim.east-.29,near=rim.kitchenNorth+.29,far=rim.kitchenSouth-.29
const deckAreas=[
 [-5.552,-4.897,turnZ-.375,landingZ+.296],
 [-5.552,-2.33,landingZ-.27,landingZ+.296],
 [rim.storeWest+.29,outer,rim.storeNorth+.29,turnZ-.26],
 [rim.lowSide+.29,outer,rim.storeNorth+.29,rim.south-.29],
 [rim.passageWest+.29,outer,rim.kitchenSouth-.37,front+.869],
 [rim.kitchenWest+.29,outer,near,flueZ-.491],
 [rim.kitchenWest+.29,3.16,near,far],
 [4.095,outer,near,far]
]
const deckContains=(x,z,[l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b
export function open(x,z,high=false){
 if(high)return deckAreas.some(area=>deckContains(x,z,area))
 if(z< -7.605||z>southZ+4.324||x< -5.549||x>8.27)return false
 for(let [l,r,t,d] of obstacles)if(x>l-padding&&x<r+padding&&z>t-padding&&z<d+padding)return false
 return true
}
export function place(x,z,high=false){
 if(high){
  if(x< -4.73&&z<turnZ+.085)return 'stairs'
  if(x< -2.43&&z>=turnZ-.26&&z<toiletZ+.2)return 'landing'
  return 'terrace'
 }
 if(z<-.12)return x< -.917?'west':x>3.637?'main':'hall'
 if(x>3.24&&z>2.16&&z<kitchenZ)return 'cook'
 if(z>southZ-.136)return 'gate'
 if(x< -3.068&&z>=toiletZ)return 'toilet'
 if(x>=-3.068&&x<3.63&&z>front)return 'store'
 if(x>3.63&&z>kitchenZ)return z>=storeDoorZ+.282?'passage':'print'
 if(x< -4.59&&z>5.63||x<-.36&&x> -4.6&&z>5.63&&z<toiletZ)return 'stairs'
 if(x>2.43&&z>.4&&z<2.16)return 'cart'
 return 'yard'
}
const sat=v=>Math.min(1,Math.max(0,v))
export function groundHeight(x,z,high=false){
 const b=place(x,z,high)
 if(high||x< -4.7&&z>front-.118&&z<turnZ+.22){
  if(high&&x>=-3.759)return roofY
  return (14*sat((z-front+.046)/(14*tread))+3*sat((x+4.674)/.84))*roofY/17
 }
 if(z>southZ)return -.189+.215*sat((southZ+2.72-z)/2.61)*sat((x-3.51)*5.5)
 if(b==='toilet')return .093
 if(b==='store'||b==='cook')return .05
 if(b==='print'||b==='passage')return .026
 // 前两级同高同进深，第三级接堂屋地面。
 const t=(l,r,k)=>.15*sat((Math.min(x-l,r-x,k-z)+.09)/.18)
 const lower=t(first.left,first.right,first.edge)
 const middle=t(first.left,first.right,first.back)
 const top=sat((3.764-x)/.18)*sat((porch+.09-z)/.18)
 const steps=lower+middle
 return Math.max(steps+(.45-steps)*top,.45*sat((.113-z)/.18))
}
export function sight(x,z,high=false){
 const b=place(x,z,high)
 let g=1.089
 if(z<.64)g+=1.043*sat((.142-z)*1.35)
 if(!high){
  if(b==='cook')g+=.982*sat((x-3.147)*1.58)
  if(b==='toilet')g+=.843*sat((z-toiletZ)*1.67)
  if(b==='store')g+=1.11
  if(x>3.63&&z>kitchenZ)g+=.872*sat((southZ+.476-z)*1.35)*sat((x-3.61)*1.58)
  if(b==='cart')g+=.149+.524*sat((x-1.722)*.68)
 }
 return [1.54+groundHeight(x,z,high),g]
}
function straight(x,z,u,v){
 if(!open(u,v))return false
 const dx=u-x,dz=v-z
 for(let [l,r,t,b] of obstacles){
  l-=padding;r+=padding;t-=padding;b+=padding
  if(Math.max(x,u)<=l||Math.min(x,u)>=r||Math.max(z,v)<=t||Math.min(z,v)>=b)continue
  let near=0,far=1
  if(dx){
   const a=(l-x)/dx,c=(r-x)/dx
   near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c))
  }
  if(dz){
   const a=(t-z)/dz,c=(b-z)/dz
   near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c))
  }
  if(near<far+1e-9)return false
 }
 return true
}
function groundPath(x,z,u,v){
 if(straight(x,z,u,v))return [[u,v]];
 const step=.10,W=164,H=324,ix=a=>Math.round((a+6.5)/step),iz=a=>Math.round((a+8.6)/step),X=i=>(i%W)*step-6.5,Z=i=>Math.floor(i/W)*step-8.6;
 let queue=new Int32Array(W*H),from=new Int32Array(W*H).fill(-1),start=ix(x)+W*iz(z),best=start,dmin=Math.hypot(x-u,z-v);
 queue[0]=start;from[start]=start;
 for(let l=0,r=1;l<r;l++){
  let i=queue[l],d=Math.hypot(X(i)-u,Z(i)-v);
  if(d<dmin){dmin=d;best=i;if(d<.074)break}
  for(let a of [-1,1,W,-W]){
   let j=i+a;if(from[j]===-1&&open(X(j),Z(j))){queue[r++]=j;from[j]=i}
  }
 }
 if(dmin>.84||best===start)return [];
 let p=[];
 for(let i=best;i!==start;i=from[i])p.unshift([X(i),Z(i)]);
 const result=[];
 while(p.length){
  let j=p.length-1;while(j>=0&&!straight(x,z,...p[j]))j--;
  if(j<0)return [];
  [x,z]=p[j];result.push([x,z]);p.splice(0,j+1)
 }
 return result;
}
// 每段都留在可走的屋面内。按边界交点分段判断，哪怕只擦过墙角也会绕行。
function clearOnRoof([x,z],[u,v]){
 const times=[0,1],dx=u-x,dz=v-z
 for(const [l,r,t,b] of deckAreas){
  for(const f of [(l-x)/dx,(r-x)/dx,(t-z)/dz,(b-z)/dz])if(f>0&&f<1)times.push(f)
 }
 times.sort((a,b)=>a-b)
 for(let i=1;i<times.length;i++){
  const f=(times[i]+times[i-1])*.5
  if(!open(x+dx*f,z+dz*f,true))return false
 }
 return true
}
const corners=[turn,exit,[-2.65,13.17],[rim.passageWest+.36,rim.storeNorth+.37],
 [4.19,far-.04],[4.19,flueZ-.58],[3.07,flueZ-.58]]
function roofPath(a,b){
 if(clearOnRoof(a,b))return [b]
 const points=[a,...corners,b],lengths=points.map(()=>Infinity),previous=[],seen=new Set()
 lengths[0]=0
 while(seen.size<points.length){
  let i=-1
  for(let k=0;k<points.length;k++)if(!seen.has(k)&&(i<0||lengths[k]<lengths[i]))i=k
  if(!isFinite(lengths[i]))return []
  if(i===points.length-1){
   const path=[]
   for(;i;i=previous[i])path.unshift(points[i])
   return path
  }
  seen.add(i)
  for(let j=1;j<points.length;j++){
   if(seen.has(j))continue
   const d=lengths[i]+Math.hypot(points[j][0]-points[i][0],points[j][1]-points[i][1])
   if(d<lengths[j]&&clearOnRoof(points[i],points[j])){lengths[j]=d;previous[j]=i}
  }
 }
 return []
}
export function path(x,z,u,v,high=false,toHigh=high){
 if(!high&&!toHigh)return groundPath(x,z,u,v)
 if(toHigh&&!open(u,v,true))return []
 let a=[x,z],b=[u,v],points
 if(high&&toHigh)points=roofPath(a,b)
 else if(!high){
  const line=groundPath(...a,...join)
  if(!line.length&&Math.hypot(x-join[0],z-join[1])>.15)return []
  if(line.length&&Math.hypot(line.at(-1)[0]-join[0],line.at(-1)[1]-join[1])<.088)line.pop()
  const highLine=roofPath(join,b)
  if(!highLine.length)return []
  points=[...line,join,...highLine]
 }else{
  const line=groundPath(...join,...b)
  if(!line.length)return []
  const highLine=roofPath(a,join)
  if(!highLine.length)return []
  points=[...highLine,...line]
 }
 return points.filter(([X,Z],i)=>{
  const [U,V]=i?points[i-1]:a
  return Math.hypot(X-U,Z-V)>.001
 })
}
