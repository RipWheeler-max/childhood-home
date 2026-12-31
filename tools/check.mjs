import {roofY,landingY,front,storeDoorZ,gateZ,toiletZ,turnZ,flueZ,first,landingZ,tread} from '../dist/layout.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {initial,advance,ease,leaves} from '../dist/doors.js'
import {spots,memories,more,extra,closeups,details16,windowViews} from '../dist/places.js'
import {place,open,path,deck,groundHeight,setDoors} from '../dist/walk.js'
for(const name of ['index.html','app.js','engine.js','pick.js','cpu.js','style.css','pano.js','v/sky.webp','v/cover.webp','v/roofs.webp','light.jpg', ...[...spots,...Object.values(memories),...Object.values(more),...Object.values(extra),...Object.values(closeups),...Object.values(details16),...Object.values(windowViews)].map(p=>'v/'+p.id+'.webp')]){
 assert(fs.statSync('dist/'+name).size)
}
assert(fs.readFileSync('dist/index.html','utf8').includes('src="app.js?v=19"'))
const bin=fs.readFileSync('dist/home.glb')
assert.equal(bin.toString('utf8',0,4),'glTF')
assert.equal(bin.readUInt32LE(8),bin.length)
const model=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)))
for(let m of model.meshes)for(let p of m.primitives){
 for(let attr of ['POSITION','TEXCOORD_0','TEXCOORD_1','COLOR_0','_LIGHT'])assert(attr in p.attributes,attr)
}
// 固定近景的坐标和房间匹配。床头有独立视点，行走时不能穿过床。
for(const [room,p] of [...Object.entries(memories),...Object.entries(more),...Object.entries(extra),...Object.entries(closeups),...Object.entries(details16),...Object.entries(windowViews)]){
 assert.equal(place(p.x,p.z,room==='terrace'),room)
 assert.equal(open(p.x,p.z,room==='terrace'),!['pillowView','coop'].includes(p.id),p.id)
}
// 从枕头按默认视线投向电视最前面的平面，交点应落在玻璃屏内。
const tv=model.meshes.find(m=>m.name==='东屋 · 显像管电视')
const {min:lo,max:hi}=model.accessors[tv.primitives[0].attributes.POSITION]
const pov=memories.main, yaw=pov.yaw*Math.PI/180
const range=(lo[0]-pov.x)/Math.sin(yaw)
assert(range>0)
assert(Math.abs(pov.z-range*Math.cos(yaw)-(lo[2]+hi[2])/2)<.28,'床头视线偏出屏幕左右边缘')
assert(Math.abs(pov.y+range*Math.tan(pov.pitch*Math.PI/180)-(lo[1]+hi[1])/2)<.20,'床头视线偏出屏幕上下边缘')
const rooms=spots.filter(p=>p.id!=='overview')
assert(model.meshes.length>=80&&leaves.every(leaf=>model.meshes.find(m=>m.name===leaf.name)))
assert(!model.meshes.some(m=>/春联|花盆|盆栽|自行车/.test(m.name)))
for(let [key,x,z] of [['gate',5.3,gateZ],['wicket',6.43,gateZ],['west',-.966,-1.01],['main',3.686,-1],['hall',1.36,-.14],['cook',3.121,3.905],['store',3.54,storeDoorZ],['toilet',-3.865,toiletZ+.152]]){
 let a={...initial,[key]:0},b={...initial,[key]:1}
 setDoors(a)
 assert(!open(x,z),key+' closed')
 for(let i=0;i<170;i++)advance(a,b,1/120)
 setDoors(ease(a));assert(open(x,z),key+' open')
 if(key==='wicket')assert(!open(5.1,z))
}
for(const id in initial)for(let i=0;i<=100;i++){
 setDoors({...initial,[id]:i/100})
 for(const p of rooms)assert(open(p.x,p.z,p.high),id+' 门扇撞到机位 '+p.id+' @'+i)
}
const switching={...initial,wicket:1}
for(let i=0;i<=250;i++){
 advance(switching,{...initial,gate:1},1/120)
 assert(switching.wicket*switching.gate===0)
}
assert(switching.gate===1)
setDoors({...initial,wicket:1})
assert(path(6.15,gateZ+1.87,6.15,gateZ-1.6).length>0)
setDoors({...initial,gate:1})
let n=0,layers=0
for(const p of rooms){
 assert.equal(place(p.x,p.z,p.high),p.id)
 assert(open(p.x,p.z,p.high),p.id)
 for(const q of rooms){
  if(p===q)continue
  const line=path(p.x,p.z,q.x,q.z,p.high,q.high)
  assert(line.length,p.id+' -> '+q.id)
  let x=p.x,z=p.z,h=p.high,H=groundHeight(x,z,h)
  for(const [u,v] of line){
   const steps=Math.ceil(Math.hypot(x-u,z-v)/.01)
   for(let i=1;i<=steps;i++){
    const xx=x+(u-x)*i/steps,zz=z+(v-z)*i/steps,k=deck(xx,zz,h)
    if(k!==h)layers++
    h=k
    assert(open(xx,zz,h),p.id+' -> '+q.id+' collision '+xx+','+zz)
    let newH=groundHeight(xx,zz,h)
    assert(Math.abs(newH-H)<.14,p.id+' -> '+q.id+' abrupt change '+xx+','+zz)
    H=newH
   }
   x=u;z=v
  }
  assert(Math.hypot(x-q.x,z-q.z)<.1&&h===q.high,p.id+' -> '+q.id);n++
 }
}
assert.equal(layers,2*rooms.filter(r=>r.high).length*rooms.filter(r=>!r.high).length)
assert(!open(-4.23,5.2,true))
assert(groundHeight(.06,14.08,true)-groundHeight(.06,14.08,false)>2.8)
assert(!open(-4.20,15.48,true),'低楼面')
assert(!open(-.5,front+.11)&&!open(2.97,front+.11),'库房北墙')
assert(open(3.553,storeDoorZ),'库房东门')
assert(open(3.743,10.244),'西出门道')
assert(open(4.61,4.366,true)&&!open(3.92,flueZ,true),'避开红砖烟囱')
assert(open(2.92,1.17)&&!open(5.616,1.173),'只放挂斗')
assert(open(-3.823,13.788)&&open(-3.826,toiletZ+.082),'旱厕凹口')
assert(!open(-.568,12.493)&&!open(4.016,2.97)&&!open(5.044,7.75),'麦圈、水缸、地锅')
assert(Math.abs(groundHeight(-5.12,landingZ,true)-landingY)<.001)
assert(Math.abs(groundHeight(-1.349,landingZ,true)-roofY)<.001)
for(let i=0;i<=32;i++){
 const x=first.left+.12+i*(first.right-first.left-.24)/32
 for(let z=first.back+.105;z<first.edge-.104;z+=.021){
  assert(open(x,z)&&Math.abs(groundHeight(x,z)-.15)<1e-4,'首级踏面不能站立')
 }
}
assert(Math.abs(groundHeight(1.36,1.29)-.30)<.001&&Math.abs(groundHeight(1.36,.31)-.45)<.001)
const extents=(label,material)=>{
 const m=model.meshes.find(m=>m.name.endsWith(label))
 const a=m.primitives.filter(p=>!material||model.materials[p.material].name===material).map(p=>model.accessors[p.attributes.POSITION])
 return [0,1,2].map(i=>[Math.min(...a.map(t=>t.min[i])),Math.max(...a.map(t=>t.max[i]))])
}
const hallCab=extents('北墙老式电视柜'), mural=extents('镶框风景画'), teaTop=extents('透明玻璃大茶几')
assert(Math.abs(hallCab[1][0]-.45)<.001 && Math.abs(hallCab[1][1]-1.31)<.001,'柜脚和台面标高')
const gaps=[hallCab[0][0]+.847,3.567-hallCab[0][1]]
assert(gaps.every(g=>g>0&&g<.006),'长柜台面应贴近东西隔墙，不能穿墙')
assert(hallCab[2][0]>-7.769&&hallCab[2][0]<-7.75,'柜背靠北墙')
assert(mural[1][0]-hallCab[1][1]>.11&&mural[1][1]<3.36,'画框上下留出白墙')
assert(mural[0][1]-mural[0][0]>4.17&&mural[1][1]-mural[1][0]>1.90,'保留北墙画幅')
assert(teaTop[2][0]-hallCab[2][1]>.79,'柜前留出过道')
for(const label of ['左边三人实木沙发','右边两把单人实木沙发'])
 assert(extents(label)[2][0]-hallCab[2][1]>.25,'沙发和柜门有间隔')
for(let x=-.66;x<=3.40;x+=.025)assert(!open(x,-7.28),'不能走入长柜 '+x)
for(let x=.28;x<=2.43;x+=.025)assert(open(x,-6.82),'柜前横向通道 '+x)
assert(model.meshes.some(m=>m.name.endsWith('北墙老式电视柜')&&m.primitives.some(p=>model.materials[p.material].extras.key==='hallwood')))
console.log('PASS hall cabinet, mural, sofa and walking clearances',hallCab,mural)
const steps=extents('水泥楼梯和转角平台'),store=extents('库房东门与方正库房','白灰墙')
assert(Math.abs(steps[2][0]-front)<.002&&Math.abs(steps[2][0]-store[2][0])<.002,'楼梯起点与库房北墙错位')
assert(Math.atan(roofY/17/tread)>Math.PI/4)
const pipe=extents('小锅烟道'),chimney=extents('红砖烟囱')
for(const i of [0,2])assert(Math.abs(pipe[i][0]+pipe[i][1]-chimney[i][0]-chimney[i][1])<.012,'烟道上口和烟囱错位')
// 一律从同一院地标高量，不能把正房的 45 厘米台基或门房栏板重复算入。
const northEave=extents('三间正房水泥挑檐'),flatEave=extents('门厅库房灶屋连挑水泥檐')
for(const bounds of [northEave,flatEave,extents('正房顶棚与灯')])assert(Math.abs(bounds[1][1]-roofY)<.001)
assert(Math.abs(northEave[1][0]-flatEave[1][0])<.001)
assert(extents('北屋小灰瓦')[1][1]>extents('门口连通平台')[1][1]+1.2)
assert(extents('北屋小灰瓦')[2][1]-northEave[2][1]>.06,'瓦舌须挑过下方檐板')
assert(Math.abs(steps[1][1]-roofY)<.005,'上房末级与门厅屋面应齐平')
assert(extents('旱厕低水泥平顶')[1][1]<roofY,'旱厕连同压顶都要低于门厅屋面')
for(const v of spots.filter(v=>v.high)){
 const eye=v.y-groundHeight(v.x,v.z,true)
 assert(eye>1.39&&eye<1.61,'房顶眼高异常 '+v.id)
}
assert(bin.length<=25*1024*1024)
// 坐凳各自东西宽约一块砖；必须沿南北长，不能把两个凳子的总体宽度误当单凳宽。
const bench=model.meshes.find(m=>m.name.endsWith('连墙瓷砖坐凳'))
const blocks=[[],[]]
for(const primitive of bench.primitives){const a=model.accessors[primitive.attributes.POSITION],bv=model.bufferViews[a.bufferView],offset=28+bin.readUInt32LE(12)+(bv.byteOffset||0)+(a.byteOffset||0)
 for(let i=0;i<a.count;i++){const x=bin.readFloatLE(offset+i*12),z=bin.readFloatLE(offset+i*12+8);blocks[x<6.176?0:1].push([x,z])}}
for(const pts of blocks){let dx=Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0])),dz=Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1]));assert(dx>.37&&dx<.43&&dz>1.22&&dz<1.29&&dz>dx*3,'单砖宽南北向长坐凳')}
const must=['铁门小窗','碗柜左上','碗柜右上','碗柜左下','碗柜右下','鸽棚网门','放手纸的桶','浅灰鸽子','青灰鸽子','东墙木鸽棚','枣糕','苹果与橘子','东墙高窗','斜贴小心灯火','老灶爷与供案','门房边的柿子树','红瓷砖门垛与过梁','连墙瓷砖坐凳','东墙大榆树','铁门小门西扇','铁门小门东扇']
for(const t of must)assert(model.meshes.some(m=>m.name.endsWith(t)),t)
assert(!model.meshes.some(m=>/老皮箱|院外 · 夏荫|西墙外的柿子树/.test(m.name)))
const outer=extents('三开间'), kitchen=extents('东边 · 厨房','白灰墙')
assert(Math.abs(outer[0][1]-outer[0][0]-14.62)<.02)
assert(Math.abs(kitchen[0][1]-kitchen[0][0]-5.51)<.04)
assert(Math.abs(kitchen[2][1]-kitchen[2][0]-6.34)<.04)
for(let z of [.11,.39,.71,1.01,1.29,1.63])for(let x of [.41,1.36,2.33])assert(Math.abs(groundHeight(x,z)-(z<1.12?.45:z<1.46?.30:.15))<.001)
const B=leaves.filter(v=>v.id==='wicket')
assert(B.length===2&&Math.abs(B[0].u+B[1].u)<.0001)
const gate=leaves.filter(v=>v.id==='gate')
assert(Math.abs(gate[0].x+gate[1].x-B[0].x-B[1].x)<.0001)
const {gunzipSync}=await import('node:zlib')
const packed=fs.readFileSync('dist/home.web.glb.gz'),packedGLB=gunzipSync(packed),packedJson=JSON.parse(packedGLB.toString('utf8',20,20+packedGLB.readUInt32LE(12)))
assert(packed.length<bin.length*.65,'压缩模型传输量未显著降低')
assert.deepEqual(packedJson.accessors,model.accessors);assert.deepEqual(packedJson.meshes,model.meshes)
for(let i=0;i<model.accessors.length;i++){const a=model.accessors[i],old=model.bufferViews[a.bufferView],now=packedJson.bufferViews[a.bufferView]
 const aStart=28+bin.readUInt32LE(12)+old.byteOffset,bStart=28+packedGLB.readUInt32LE(12)+now.byteOffset
 assert(bin.subarray(aStart,aStart+old.byteLength).equals(packedGLB.subarray(bStart,bStart+now.byteLength)),'压缩版几何不一致 '+i)
}
console.log('Web model transfer',bin.length,'->',packed.length,'bytes')
console.log('Geometry',steps[2],store[2],pipe)
for(const [a,b,c,d] of [[-5.19,turnZ-.045,4.45,2.93],[4.25,15.12,-1.48,landingZ],[-1.319,landingZ,4.26,2.712],[4.401,2.736,-5.182,turnZ-.095],[5.292,11.22,3.641,7.00],[-2.89,10.93,3,8.67],[3,8.67,4.63,8.42],[3.52,8.75,3,4.2],[8.58,2.26,-3.78,landingZ]]){
 let x=a,z=b
 const route=path(a,b,c,d,true,true)
 assert(route.length)
 for(let [u,v] of route){
  let n=Math.ceil(Math.hypot(x-u,z-v)*100)
  for(let i=1;i<=n;i++)assert(open(x+(u-x)*i/n,z+(v-z)*i/n,true))
  x=u;z=v
 }
}
console.log('OK',model.meshes.length,'groups',model.images.length,'textures',n,'routes',layers,'floor transitions')
import {sample,duration} from '../dist/take.js'
for(const k of ['v/crock.webp','take.js'])assert(fs.statSync('dist/'+k).size>0)
const names=model.meshes.map(v=>v.name)
assert(names.some(n=>n.includes('东北角旧拖拉机')))
assert(names.some(n=>n.includes('东墙挂钟')))
assert(names.some(n=>n.includes('玉米秆和玉米芯')))
for(const tag of ['旧木床','东屋 · 木床']){const b=extents(tag);assert(b[0][1]-b[0][0]>2.2 && b[2][1]-b[2][0]>=2.0,tag+' 床面未实际扩大')}
assert(Math.abs(extents('旧木床')[0][1]+.917)<.10,'西床头不贴隔墙')
assert(Math.abs(extents('东屋 · 木床')[0][0]-3.637)<.10,'东床头不贴隔墙')
assert(extents('北墙旧碗柜')[0][1]-extents('北墙旧碗柜')[0][0]>2.7,'碗柜未扩大')
assert(extents('单火口连膛地锅')[0][1]-extents('单火口连膛地锅')[0][0]>2.7,'灶台未扩大')
assert(leaves.filter(x=>x.id==='wicket').every(d=>-Math.sin(d.b)*d.u<0),'小门须向院内开启')
assert(leaves.find(d=>d.id==='hatch').b<0,'小窗须向院内开启')
let spotsSeen=[],maxSpeed=0,maxTurn=0,maxChange=0,distance=0
for(let i=0,last=null;i<=duration*120;i++){
 const v=sample(i/120);setDoors(v.doors)
 assert(open(v.x,v.z), 'blocked at '+i/120)
 if(v.id!==spotsSeen.at(-1))spotsSeen.push(v.id)
 if(last){
  const d=Math.hypot(v.x-last.x,v.z-last.z)
  maxSpeed=Math.max(maxSpeed,d*120)
  distance+=d
  maxTurn=Math.max(maxTurn,Math.hypot(v.yaw-last.yaw,v.pitch-last.pitch)*120)
  maxChange=Math.max(maxChange,Math.abs(v.gain-last.gain)*120)
 }
 last=v
}
assert(maxSpeed<1.65&&maxTurn<86&&maxChange<1)
assert.equal(spotsSeen[0],'gate');assert.equal(spotsSeen.at(-1),'cook')
assert.deepEqual(sample(17.11),sample(17.11))
console.log('Route',spotsSeen,{duration,distance,maxSpeed,maxTurn,maxChange})

// V14. Measure the exported parts in metres with their full world transforms.
const widthOf=(p,i)=>p[i][1]-p[i][0]
for(const [label,head,side] of [['西屋 · 旧木床',-.987,1],['东屋 · 木床',3.707,0]]){
 const bed=extents(label),cover=extents(label,label.startsWith('西')?'格子布':'菱格床垫')
 assert(widthOf(bed,0)>2.7&&widthOf(bed,2)>2.38&&Math.abs(bed[1][0]-.45)<.006,'卧室床大小及落地')
 assert(widthOf(cover,0)>2.6&&widthOf(cover,2)>2.37,'床面尺寸')
 if(side===0)assert(widthOf(cover,1)>.23&&bed[1][1]>1.62,'东屋应有厚床垫和高床头')
 else assert(widthOf(cover,0)>2.63,'西屋床面保持原尺寸')
 assert(Math.abs(bed[0][side]-head)<.016,'床头须贴带门的隔墙')
}
const bureau=extents('浅绿写字柜'),highCase=extents('妈妈的陪嫁柜')
assert(widthOf(bureau,2)>2.76&&widthOf(highCase,2)>4.69)
assert(bureau[0][0]>-5.72&&bureau[0][0]<-5.68&&bureau[0][1]<-4.7,'写字柜靠西墙')
assert(!open(-5.1,-3.66)&&open(-1.45,-3.66)&&more.west.yaw<0,'柜子和相机同步')
assert(bureau[2][0]>extents('旧木床')[2][1]&&highCase[0][0]>extents('东屋 · 木床')[0][1])
const well=extents('铸铁压水井'),pool=extents('绿色大塑料盆'),machine=extents('东北角旧拖拉机')
assert(well[2][1]<front&&pool[2][1]<front&&pool[0][0]>well[0][0])
assert(!open(-5.19,9.36)&&!open(-4.37,9.36)&&open(-5.16,10.59))
const water=extents('绿色大塑料盆','绿盆里的水')
assert(widthOf(pool,0)>1.30&&Math.abs(water[1][1]-.390)<.01&&widthOf(water,0)>1.18)
assert(water[0][0]<-4.625&&water[0][1]>-4.625&&pool[1][1]<.45,'井嘴朝向水面')
assert(!open(-3.65,9.36)&&open(-3.24,9.36),'避开绿盆')
assert(machine[1][1]>2.12&&widthOf(machine,2)>3.3&&widthOf(machine,0)>1.9)
assert(machine[2][0]>8.54&&machine[2][1]<12.8&&machine[0][1]<8.43&&machine[1][0]>.015)
assert(extents('东北角旧拖拉机','老皮革')[2][0]>11.6,'座椅在南端，机头向北')
assert(!open(6.61,12.44)&&open(5.77,12.44),'车尾和门厅过道')
assert(!names.some(t=>t.includes('东墙边的柴火')))
const fuel=extents('玉米秆和玉米芯')
assert(fuel[0][1]<8.43&&fuel[0][0]>7.19&&widthOf(extents('玉米秆和玉米芯','脱粒玉米芯'),0)>.45)
assert(open(6.63,7.12)&&open(7,7.5)&&!open(7.70,7.49),'留出添火位置')
const highWindow=extents('东墙高窗','绿漆木窗')
assert(Math.abs(widthOf(highWindow,2)-.446)<.002&&Math.abs(widthOf(highWindow,1)-.346)<.002)
assert(highWindow[0][0]>8.45&&highWindow[1][0]>2.04)
assert(!model.meshes.find(m=>m.name.endsWith('东墙高窗')).primitives.some(p=>model.materials[p.material].name.includes('水泥')))
const glass=extents('库房东门与方正库房','窗玻璃')
assert(widthOf(glass,0)>.8&&widthOf(glass,0)<1.05&&glass[1][0]>1.6&&widthOf(glass,1)<.71)
const press=extents('案边手摇压面机'), badge=extents('东方红机罩铭牌','东方红搪瓷牌')
assert(press[0][0]>7.7&&press[1][0]<.8&&press[1][1]>1&&press[1][1]<1.1&&widthOf(press,2)<.42)
assert(badge[1][0]>1.1&&widthOf(badge,0)>.68)
const rims=extents('平顶外沿水泥栏板'),trough=extents('老水泥排水口')
assert(rims[0][1]>9.00&&rims[2][1]>18.09&&trough[0][1]>rims[0][1]+.35&&trough[2][1]>rims[2][1]+.35)
assert(open(1.42,front-.26,true)&&!open(1.42,front-.53,true))
console.log('PASS high windows, noodle press, tractor plates, roof and edge channels')
assert(extents('灶屋烟熏顶','烟熏顶')[1][0]-.052>2.68)
assert(names.includes('屋面 · 正房顶棚与灯')&&names.includes('屋面 · 北屋小灰瓦'))
assert(model.meshes.some(m=>m.name.endsWith('四轮车的挂斗')))
assert(!open(7.53,10.78)&&open(6.15,10.78))
for(const leaf of ['堂屋东扇','堂屋西扇']){
 const [,pull]=extents(leaf,'white')
 assert(pull[1]<1.55&&pull[1]>1.2,leaf+' 把手以上应保留素木框')
}
const stills=[...spots.slice(0,-1),...[memories,more,extra,closeups,details16,windowViews].flatMap(Object.values)]
const scenes=new Set(stills.map(m=>m.id))
assert.equal(scenes.size,stills.length)
for(const p of stills){
 for(const name of [p.id==='yard'?'v/cover':'stills/'+p.id,'stills/'+p.id+'-m']){
  let f=fs.readFileSync('dist/'+name+'.webp')
  assert.equal(f.toString('ascii',8,12),'WEBP')
  assert(f.length>7000,name)
 }
}
assert(fs.statSync('dist/v/yardWater.webp').size>0)
assert(fs.statSync('dist/stills/yard-m.webp').size<210000)
assert(fs.statSync('dist/v/cover.webp').size<350000)
for(const m of [packedJson,model]){
 for(const t of m.textures){
  const img=m.images[t.source??t.extensions?.EXT_texture_webp?.source]
  assert(img?.mimeType?.startsWith('image/'))
 }
 for(const a of m.accessors){
  const span=a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type])*({5121:1,5123:2,5125:4,5126:4}[a.componentType])
  assert(span+(a.byteOffset||0)<=m.bufferViews[a.bufferView].byteLength)
 }
}
console.log('HD checks passed, HD views:',stills.length,'in each orientation')
await import('./check-clicks.mjs')
