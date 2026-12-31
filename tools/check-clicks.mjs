// Hit test the shipped geometry with the same camera, transformations, and
// picking function used by both renderers. No browser or external asset needed.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from '../dist/lib/three.module.min.js'
import {byName,initial,updateDoor} from '../dist/doors.js'
import {railLine,roofY,landingY,front,southZ,kitchenZ,gateCentre as cx,gateZ as gz,storeDoorZ,toiletZ} from '../dist/layout.js'
import {pickScene} from '../dist/pick.js'
import {spots,details16,memories} from '../dist/places.js'
import {wallPrint} from '../dist/layout.js'
import {sceneZone} from '../dist/engine.js'
import {lens} from '../dist/optics.js'
import {path,setDoors} from '../dist/walk.js'
const bin=gunzipSync(fs.readFileSync('dist/home.web.glb.gz'))
const end=20+bin.readUInt32LE(12)
const glb=JSON.parse(bin.toString('utf8',20,end))
function attr(n,dim){
 const a=glb.accessors[n],view=glb.bufferViews[a.bufferView]
 const Typed={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
 const values=new Typed(bin.buffer,bin.byteOffset+end+8+view.byteOffset+(a.byteOffset||0),a.count*dim)
 return new T.BufferAttribute(values,dim)
}
const all=[],mat=new T.MeshBasicMaterial({side:T.DoubleSide})
for(const m of glb.meshes)for(const p of m.primitives){
 const key=glb.materials[p.material].extras.key
 if(['leaf','twig'].includes(key))continue
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',attr(p.attributes.POSITION,3))
 geometry.setIndex(attr(p.indices,1))
 geometry.computeBoundingBox()
 const mesh=new T.Mesh(geometry,mat)
 mesh.userData={key,part:m.name,door:byName[m.name]?.id}
 all.push(mesh)
}
const ray=new T.Raycaster(),cam=new T.PerspectiveCamera()
let state,n=0
function pose(changes={}){
 state={...initial,...changes}
 setDoors(state)
 for(const mesh of all){
  const d=byName[mesh.userData.part]
  if(d)updateDoor(mesh,d,state)
 }
}
function face(eye,target){
 cam.position.set(...eye)
 cam.lookAt(...target)
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
}
function click(u=.5,v=.5){n++;return pickScene(ray,cam,all,u,v,state)}
function expectDoor(key,eye,target){
 face(eye,target)
 assert.deepEqual(click(),{door:key},key+' from '+eye+' to '+target)
}
function expectFloor(eye,target){
 face(eye,target)
 const p=click()
 assert(Array.isArray(p),'expected floor, got '+JSON.stringify(p)+' from '+eye+' to '+target)
 assert(Math.hypot(p[0]-target[0],p[1]-target[2])<.10,'wrong floor at '+p)
 return p
}
pose()
const outside=[cx,1.305,21.394],inside=[cx,1.47,14]
for(const eye of [outside,inside]){
 for(const side of [-1,1]){
  expectDoor('gate',eye,[cx+side*1.08,.76,gz])
  expectDoor('wicket',eye,[cx+side*.38,1.42,gz])
 }
 expectDoor('gate',eye,[cx,2.25,gz])
 expectDoor('wicket',eye,[cx,1.49,gz])
 expectDoor('hatch',eye,[cx+.33,1.086,gz])
}
const gate=spots.find(p=>p.id==='gate')
const rad=Math.PI/180
for(const a of [.45,.57,1.46,16/9]){
 cam.position.set(gate.x,gate.y,gate.z)
 cam.aspect=a;cam.fov=lens(gate.id,gate.fov,a)
 cam.rotation.set(gate.pitch*rad,-gate.yaw*rad,0,'YXZ')
 cam.updateMatrixWorld(true);cam.updateProjectionMatrix()
 for(const [x,y,door] of [[1.1,.36,'gate'],[-1.1,1.6,'gate'],[.38,1.43,'wicket'],[.327,1.085,'hatch'],[0,2.255,'gate']]){
  const pt=new T.Vector3(cx+x,y,gz).project(cam)
  assert(Math.abs(pt.x)<1&&Math.abs(pt.y)<1)
  assert.deepEqual(click(.5+.5*pt.x,.5-.5*pt.y),{door})
 }
 assert.equal(click()?.door,'wicket','center click must never start a walk')
}
pose({gate:1})
for(const k of [-1,1]){
 const a=k*1.49
 for(const inset of [.38,1.15]){
  const x=cx+k*(1.587-inset*Math.cos(a)),z=gz-Math.abs(inset*Math.sin(a))
  expectDoor('gate',[cx,1.28,gz-.9],[x,1.34,z])
 }
}
const hallFloor=expectFloor(outside,[cx,.026,15.35])
assert(path(outside[0],outside[2],...hallFloor.slice(0,2)).length>0)
pose({wicket:1})
expectFloor(outside,[cx,.026,15.35])
expectDoor('wicket',[cx,1.1,16.75],[cx+.73,1.49,gz-.39])
pose({hall:0,cook:0,west:0,main:0,store:0,toilet:0})
for(const x of [1.36,1.02,1.78])expectDoor('hall',[1.36,1.59,4.2],[x,1.19,-.14])
expectDoor('cook',[.22,1.57,4.1],[3.121,1.37,3.922])
expectDoor('west',[1.36,1.8,-1.418],[-.966,1.21,-.98])
expectDoor('main',[1.36,1.8,-1.418],[3.686,1.21,-.98])
expectDoor('store',[5.7,1.5,storeDoorZ],[3.54,1.15,storeDoorZ])
expectDoor('toilet',[-3.875,1.42,12.99],[-3.8,1.1,toiletZ+.152])
pose()
expectFloor([-.26,1.536,9.96],[.4,.001,5.25])
expectFloor([1.36,1.54,3.4],[1.36,.45,-2.13])
expectFloor([4.1,roofY+1.495,14.7],[4.1,roofY,12.4])
// 挑出部分应为有厚度、能遮住天空的几何。用实际发布的模型核对每一段，
// 排除从墙面上方看似有檐，但从院地往上看板底缺失的情况。
const roofParts=all.filter(m=>m.userData.part.startsWith('屋面 · '))
const eaves=[
 ...[-5.6,-3.39,1.36,4.35,8.32].map(x=>[x,.63,'三间正房水泥挑檐']),
 [1.36,-8.68,'三间正房水泥挑檐'],[-6.13,-4,'三间正房水泥挑檐'],[8.9,-4,'三间正房水泥挑檐'],
 ...[[2.61,3.9],[2.61,7.9],[3.05,kitchenZ+.35],[3.24,10.11],[1.35,front-.62],
     [-2.9,front-.52],[8.96,6.2],[6.17,southZ+.704],[.48,southZ+.56]]
    .map(([x,z])=>[x,z,'门厅库房灶屋连挑水泥檐']),
 [-4.1,southZ+.21,'旱厕低水泥平顶',landingY],[-6.14,16.3,'旱厕低水泥平顶',landingY]
]
for(const [x,z,label,h=roofY] of eaves){
 ray.set(new T.Vector3(x,2.46,z),new T.Vector3(0,1,0))
 const hit=ray.intersectObjects(roofParts.filter(m=>m.userData.part.endsWith(label)),false)
 assert(hit.length>=2&&Math.abs(hit[0].point.y-(h-.15))<.024&&hit.some(r=>Math.abs(r.point.y-h)<.015),'缺少檐底或檐面 '+label+' '+x+','+z)
}
// 低屋面的压顶在板外沿上方，射线要同时穿过檐板和压顶。
for(const [x,z] of [[-4.1,southZ+.21],[-6.09,16.3]]){
 ray.set(new T.Vector3(x,roofY+1,z),new T.Vector3(0,-1,0))
 const lip=ray.intersectObjects(roofParts,false)[0]
 assert(lip?.object.userData.part.endsWith('旱厕低水泥平顶')&&lip.point.y>landingY+.17&&lip.point.y<roofY)
}
// 在板中央量低屋面。取整个构件的最低点会误量到檐口向下突出的小边。
ray.set(new T.Vector3(-4.1,roofY+1,16),new T.Vector3(0,-1,0))
const lowDeck=ray.intersectObjects(roofParts,false)[0]
assert(lowDeck?.object.userData.part.endsWith('旱厕低水泥平顶')&&Math.abs(lowDeck.point.y-landingY)<.002)
// 穿过九个开口的射线应无阻，抬高至孔眉处则会碰到实体栏板。
const rail=roofParts.filter(m=>m.userData.part.endsWith('平顶外沿水泥栏板'))
const apertures=[
 ...[-1.614,2.247].map(x=>[x,railLine.storeNorth,0,-1]),
 ...[5.394,8.421].map(z=>[railLine.kitchenWest,z,-1,0]),
 ...[3.562,13.946].map(z=>[railLine.east,z,1,0]),
 ...[-1.94,3.591,8.436].map(x=>[x,railLine.south,0,1])
]
for(const [x,z,dx,dz] of apertures){
 for(const h of [.066,.27]){
  ray.set(new T.Vector3(x-dx*.31,roofY+h,z-dz*.31),new T.Vector3(dx,0,dz))
  assert.equal(ray.intersectObjects(rail,false).some(r=>r.distance<.6),h>.166)
 }
}
for(const h of [1.19,1.61,2.105]){
 ray.set(new T.Vector3(2.06,h,5.996),new T.Vector3(1,0,0))
 const r=ray.intersectObjects(all,false)[0]
 assert(r.object.userData.part.endsWith('东边 · 厨房')&&Math.abs(r.point.x-3.16)<.02,'厨房西墙留有开口')
}
console.log('PASS 9 clear outlets and continuous kitchen west wall')
// 护栏以内的挑板能点到，栏板和屋外不可点。
for(const [x,z] of [[-.3,12.6],[6.1,15.7],[5.8,5.58]]){
 const result=expectFloor([x,roofY+1.48,z+.6],[x,roofY,z])
 assert(result[2]&&Math.abs(result[4]-roofY)<.001)
}
expectFloor([1.42,roofY+1.54,front+1.15],[1.42,roofY,front-.26])
face([1.42,roofY+1.54,front+1.15],[1.42,roofY,front-.79])
assert.equal(click(),undefined)
console.log('PASS',eaves.length,'eave sections, three roof decks and parapet exclusion')
face([.5,1.61,8.0],[-5.95,.22,7.21])
assert.equal(click(),undefined,'wall must not act as ground')
face([cx,1.32,20.0],[cx,.5,gz])
assert(click()?.door)
// An unobstructed upward ray inside any of the northern rooms must reach
// its ceiling even with exterior tiles culled for the indoor camera.
const insideRoof=all.filter(m=>sceneZone(m.userData.part)!=='tile')
let ceilingChecks=0
for(const x of [-3.2,1.36,5.3]){
 for(const z of [-.41,-1.95,-3.2,-5.65,-7.44]){
  ray.set(new T.Vector3(x,2.69,z),new T.Vector3(0,1,0))
  const surface=ray.intersectObjects(insideRoof,false)[0]
  assert(surface&&surface.point.y<=3.48&&surface.object.userData.part.startsWith('屋面 · '),'missing ceiling at '+x+','+z)
  ceilingChecks++
 }
}
// 检查压缩模型的东扇，把手上方只保留木框。
pose({hall:0})
const hardware=all.find(m=>m.userData.part==='活动门 · 堂屋东扇'&&m.userData.key==='white')
const bounds=new T.Box3().setFromObject(hardware)
assert(bounds.max.y<1.55&&bounds.max.y>1.2)
expectDoor('hall',[1.417,1.7,1.55],[1.417,1.7,-.11])
pose()
console.log('PASS',ceilingChecks,'ceiling probes, plain hall door and pull')
// 压缩模型须保留通长台面、柜门和完整的上下两排画。
const cabinetName='堂屋 · 北墙老式电视柜'
assert.equal(glb.meshes.filter(m=>m.name===cabinetName).length,1)
const cabinetParts=all.filter(m=>m.userData.part===cabinetName)
assert(cabinetParts.some(m=>m.userData.key==='hallwood'))
assert(cabinetParts.some(m=>m.userData.key==='crystal'))
const muralName='堂屋 · 镶框风景画'
const art=all.filter(m=>m.userData.part===muralName)
const panels=art.filter(m=>['pine','landscape','clouds'].includes(m.userData.key))
assert.equal(panels.reduce((sum,o)=>sum+o.geometry.attributes.position.count,0),6*4)
const print=panels.find(m=>m.userData.key==='clouds').geometry.attributes.position
// 大画四角和茶几反射使用相同的画芯坐标。
for(let i=0;i<4;i++){
 const p=new T.Vector3().fromBufferAttribute(print,i)
 assert(Math.abs(p.z-wallPrint.z)<.001)
 assert(Math.abs(Math.abs(p.x-wallPrint.x)-wallPrint.width/2)<.001)
 assert(Math.abs(p.y-wallPrint.y-(i>=2?wallPrint.height:0))<.001)
}
const screens=[4/9,.45,9/16,.75,1,1.46,1.6,16/9,20/9]
const views=[spots.find(p=>p.id==='hall'),details16.hall,memories.hall]
for(const view of views){
 cam.position.set(view.x,view.y,view.z)
 cam.rotation.set(view.pitch*rad,-view.yaw*rad,0,'YXZ')
 cam.updateMatrixWorld(true)
 for(const aspect of screens){
  cam.aspect=aspect
  cam.fov=lens(view.id,view.fov,aspect)
  cam.updateProjectionMatrix()
  for(const mesh of view.id==='cloudView'?art:[...art,...cabinetParts]){
   const pos=mesh.geometry.attributes.position,pt=new T.Vector3()
   for(let i=0;i<pos.count;i++){
    pt.fromBufferAttribute(pos,i).project(cam)
    assert(Math.abs(pt.x)<1&&Math.abs(pt.y)<1&&Math.abs(pt.z)<1,view.id+' 北墙出画 '+aspect)
   }
  }
 }
 // 从三个实际机位分别检查上下画框与云景，不能被柜顶、灯、沙发等挡住。
 function visible(x,y,z,part){
  const d=new T.Vector3(x,y,z).sub(cam.position).normalize()
  ray.set(cam.position,d)
  const near=ray.intersectObjects(all,false)[0]
  assert.equal(near?.object.userData.part,part,view.id+' '+[x,y,z]+' 被 '+near?.object.userData.part+' 挡住')
 }
 for(const x of [-.66,.36,1.36,2.36,3.38])
  for(const y of [1.46,2.04,3.15,3.31])visible(x,y,-7.687,muralName)
 if(view.id==='hallCabinet'){
  for(const x of [-.74,.12,1.36,2.6,3.46])visible(x,1.308,-7.52,cabinetName)
  for(const x of [.12,1.36,2.6])visible(x,1.16,-7.29,cabinetName)
 }
}
console.log('PASS north cabinet and six pictures,',screens.length,'aspect ratios,',views.length,'hall views, reflections and visible sightlines')
const app=fs.readFileSync('dist/app.js','utf8'),html=fs.readFileSync('dist/index.html','utf8')
assert(!html.includes('id="mode"')&&!app.includes('3D 走动')&&!app.includes("go('passage')"))
assert(app.includes('showStill();loadScene()'))
console.log('PASS',n,'ray picks including screen aspect ratios, jamb gaps, both directions and open-door walking')

