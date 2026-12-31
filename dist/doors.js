import {gateZ,storeDoorZ,toiletZ,gateCentre,innerGate,grow,eastEdge} from './layout.js'
// 门轴在模型中的 X、Z 坐标。原始模型为大门关闭、屋门打开，中间两扇小门分属两侧大门。
export const initial={gate:0,wicket:0,hatch:0,cupboard:0,coop:0,hall:1,west:1,main:1,cook:1,store:1,toilet:1}
export const labels={gate:'大门',wicket:'中间小门',hatch:'锁旁小窗',cupboard:'碗柜门',coop:'鸽棚网门',hall:'堂屋门',west:'西屋门',main:'东屋门',cook:'厨房门',store:'库房门',toilet:'旱厕门'}
export const leaves=[
 ['铁门西扇','gate',gateCentre-1.587,gateZ,0,1.49,1.579,0],
 ['铁门东扇','gate',gateCentre+1.587,gateZ,0,-1.49,-1.579,0],
 ['铁门小门西扇','wicket',gateCentre-innerGate-.01,gateZ,0,1.498,innerGate,0],
 ['铁门小门东扇','wicket',gateCentre+innerGate+.01,gateZ,0,-1.498,-innerGate,0],
 ['铁门小窗','hatch',gateCentre+innerGate+.01-.313,gateZ,0,-1.37,0,0],
 ['碗柜左上','cupboard',5.972-.765*1.55,2.85+.245*1.40,0,-1.38,0,0],
 ['碗柜右上','cupboard',5.972+.765*1.55,2.85+.245*1.40,0,1.38,0,0],
 ['碗柜左下','cupboard',5.972-.765*1.55,2.85+.245*1.40,0,-1.38,1.186,0],
 ['碗柜右下','cupboard',5.972+.765*1.55,2.85+.245*1.40,0,1.38,-1.186,0],
 ['鸽棚网门','coop',eastEdge-.247-.84,1.08+.967,0,1.42,0,0],
 ['堂屋西扇','hall',.554,-.14,-1.113,0,.796,0],
 ['堂屋东扇','hall',2.166,-.14,1.408,0,-.796,0],
 ['西屋','west',-.966,-.546,-Math.PI/2,0,0,-.801],
 ['东屋','main',3.686,-.546,Math.PI/2,0,0,-.801],
 ['厨房','cook',3.121,3.442,2.948,0,0,.864],
 ['库房','store',3.54,storeDoorZ+.4465,-1.506,0,0,-.883],
 ['旱厕','toilet',-2.308-grow,toiletZ+.152,-1.429,0,-.721,0]
].map(([name,id,x,z,a,b,u,v])=>({name:'活动门 · '+name,id,x,z,a,b,u,v}))
export const byName=Object.fromEntries(leaves.map(d=>[d.name,d]))
export function rotateMesh(mesh,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 mesh.rotation.y=a
 mesh.position.set(x-x*c-z*s,0,z+x*s-z*c)
 mesh.updateMatrixWorld(true)
}
export function updateDoor(mesh,d,state=initial){
 if(d.id==='hatch'&&(state.gate||state.wicket))d=leaves[state.gate?1:3]
 if(d.id==='wicket'&&state.gate)d=leaves[d.name.endsWith("西扇")?0:1]
 rotateMesh(mesh,d.x,d.z,d.a+(d.b-d.a)*state[d.id])
}
export function doorBounds(state=initial,filter=null){
 const out=[]
 for(let {name,id,x,z,a,b,u,v} of leaves){
  if(id==='hatch'||id==='coop'||id==='cupboard'&&(name.endsWith('上')||!state.cupboard))continue
  if(filter&&id!==filter&&!(filter==='gate'&&id==='wicket'))continue
  const ang=(b-a)*state[id],c=Math.cos(ang),s=Math.sin(ang)
  if(id==='wicket'&&state.gate)continue
  const dx=c*u+s*v,dz=-s*u+c*v
  function edge(l,r){
   const n=Math.max(1,Math.ceil(Math.min(Math.abs(dx),Math.abs(dz))/.078))
   for(let k=0;k<n;k++){
    const f=l+(r-l)*k/n,g=l+(r-l)*(k+1)/n
    out.push([x+Math.min(dx*f,dx*g)-.029,x+Math.max(dx*f,dx*g)+.029,z+Math.min(dz*f,dz*g)-.029,z+Math.max(dz*f,dz*g)+.029])
   }
  }
  if(id==='gate'&&!state.gate)edge(0,(1.587-innerGate-.01)/1.579)
  else edge(0,1)
 }
 return out
}
// 大门和小门互锁。需要换门时先合上一扇，再打开另一扇。
export function advance(pose,goal,dt){
 const prev={...pose}
 for(const id in pose){
  if((id==='gate'||id==='wicket')&&goal[id]&&prev.hatch||id==='hatch'&&goal.hatch&&(prev.gate||prev.wicket))continue
  if(id==='gate'&&goal.gate&&prev.wicket||id==='wicket'&&goal.wicket&&prev.gate)continue
  const t=dt/(id==='gate'?1.18:.76)
  pose[id]=pose[id]<goal[id]?Math.min(goal[id],pose[id]+t):Math.max(goal[id],pose[id]-t)
 }
 return Object.keys(pose).some(k=>pose[k]!==goal[k])
}
export function ease(pose){
 return Object.fromEntries(Object.entries(pose).map(([key,t])=>[key,t*t*(3-2*t)]))
}
