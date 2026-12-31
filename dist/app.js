import {lens} from './optics.js?v=19'
import {southZ,turnZ,front} from './layout.js?v=19'
import {sample,duration} from './take.js?v=19'
import {initial,advance,ease,labels} from './doors.js'
import {spots,memories,more,extra,closeups,details16,windowViews,detailAt} from './places.js?v=19'
import {open,place,path,sight,deck,groundHeight,setDoors} from './walk.js?v=19'
import {panorama} from './pano.js?v=19'
const $=id=>document.getElementById(id),rad=Math.PI/180,limit=(v,a,b)=>Math.max(a,Math.min(b,v))
const data=Object.fromEntries(spots.map(p=>[p.id,p])),still=panorama($('pano'),note),keys=new Set(),touch=new Map()
const air=()=>s.id==='overview',coords=[[6.176,18.18],[6.101,9.62],[.13,5.91],[1.36,-2.844],[-3.391,-4.67],[6.111,-4.67],[-5.01,11.627],[-4.77,14.02],[-.182,18.18],[6.08,1.074],[5.82,5.21],[6.228,13.941],[.802,14.16],[-4.503,16.19]]
let child=false,returnView=null
let s,renderer,route=[],last,raf=0,previous=0,captionTimer,noteTimer,transition,loading=true,joyX=0,joyZ=0,stickID=null,stillReady=false
const narrow=()=>innerWidth/innerHeight<.9
const mobile=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<700
let loadController=null,loadRun=0,loadTimer=0,queuedTap=null,loadPercent=-1
function fov(id,detail=false){
 const p=detail?detailAt(id,detail):data[id]
 return lens(p.id,p.fov,innerWidth/innerHeight)
}
function preset(id,detail=false){
 const p=data[id]
 if(detail){
  const m=detailAt(id,detail)
  return {...p,...m,id,detail:m.id,roof:false,fov:fov(id,m.id)}
 }
 return {...p,roof:false,fov:fov(id),yaw:id==='yard'&&narrow()?12.7:p.yaw}
}
// 高度仅改变眼睛离地距离。看画、看缝纫机和躺在床上的机位都有各自的眼高。
function cameraView(){
 if(!child||s.detail||air())return s
 return {...s,y:s.y-.39}
}
function quickNavigation(){
 for(const [id,room] of [['pump','yard'],['vehicle','passage']])
  $(id).hidden=!!s.detail||!!guide||s.id!==room
}
function visitDetail(room,id){
 returnView={...s}
 go(room,id)
}
$('pump').onclick=()=>visitDetail('stairs','well')
$('vehicle').onclick=()=>visitDetail('print','tractor')
function backLabel(){
 if(returnView&&returnView.id!==s.id)return '回到'+data[returnView.id].title
 return detailAt(s.id,s.detail)?.back||'返回'
}
function syncExtras(){
 const m=detailAt(s.id,s.detail)
 quickNavigation();doorUI()
 for(const [id,group] of [['more',more],['extra',extra],['closeup',closeups],['detailButton',details16],['windowButton',windowViews]]){
  $(id).hidden=!!s.detail||!group[s.id]||!!guide
  $(id).textContent=group[s.id]?.label||''
 }
 $('take').hidden=!renderer||!!guide||!!s.detail||!['yard','gate','passage','print'].includes(s.id)
 $('memory').hidden=!m||!!guide
 $('memory').textContent=m?(s.detail?backLabel():m.label):''
 $('closeup').toggleAttribute('data-special',s.id==='hall')
 $('height').hidden=!renderer||air()||!!s.detail||!!guide
 $('height').setAttribute('aria-pressed',String(child))
 $('height').querySelector('span').textContent=child?'大人视角':'孩子视角'
}
$('height').onclick=()=>{
 child=!child;syncExtras();request()
 note(child?'孩子视角 · 视线降低了约 39 厘米':'已恢复大人视角')
}
$('memory').onclick=()=>{
 if(s.detail){go('returnView');return}
 if(!memories[s.id])return
 visitDetail(s.id,memories[s.id].id)
}
function hint(msg){
 clearTimeout(captionTimer)
 $('hint').querySelector('span').textContent=msg
 $('hint').classList.remove('gone')
 captionTimer=setTimeout(()=>$('hint').classList.add('gone'),loading?18000:5600)
}
function note(t){
 clearTimeout(noteTimer);$('notice').textContent=t;$('notice').hidden=false
 noteTimer=setTimeout(()=>$('notice').hidden=true,1750)
}
function sync(){
 actionUI()
 const bird=air()
 $('roof').hidden=!bird
 $('roof').textContent=s.roof?'掀开屋顶':'盖上屋顶'
 $('air').classList.toggle('active',bird)
 $('air').querySelector('span').textContent=bird?'返回':'俯瞰'
 $('air').title=bird?'返回院内':'俯瞰院子'
 $('air').setAttribute('aria-label',$('air').title)
 $('stick').hidden=!renderer||bird||!!s.detail
 for(const b of $('places').children){
  const active=b.dataset.id===s.id
  b.setAttribute('aria-current',String(active))
  if(active)$('places').scrollLeft=b.offsetLeft-($('places').clientWidth-b.offsetWidth)/2
 }
 for(const b of $('plan').querySelectorAll('button'))b.classList.toggle('sel',b.dataset.id===s.id)
}
function orient(){
 $('dial').style.transform='rotate('+-s.yaw+'deg)'
 $('pin').setAttribute('transform','translate('+s.x+' '+Math.min(s.z,18.51)+') rotate('+s.yaw+')')
 $('pin').style.display=air()?'none':''
}
function instructions(){
 if(loading){hint('正在打开院子，稍后可直接走动');return}
 if(!renderer){hint('场景加载中断，可点「重新加载」');return}
 if(s.detail){$('hint').classList.add('gone');return}
 hint(air()?'拖动旋转 · 点房间进入':s.id==='gate'?'点门扇开关 · 点地面行走':'点地面行走 · 点门开关 · 拖动环顾')
}
function request(){if(!raf)raf=requestAnimationFrame(frame)}
async function showStill(){
 stillReady=false
 const id=air()&&s.roof?'roofs':s.detail||s.id
 try{
  if(!await still.show(id,s,preset(s.id,s.detail))||renderer)return
  stillReady=true;still.render(s);$('three').classList.remove('live')
 }catch(e){if(!renderer)note('此处全景载入失败，点地点重试')}
}
function resetStick(){
 joyX=joyZ=0;stickID=null;$('grip').style.transform=''
}
function stop(){queuedTap=null;cancelGuide();keys.clear();route=[];touch.clear();resetStick()}
function go(id,detail=false){
 clearTimeout(transition);stop()
 if(renderer)$('fade').classList.add('on')
 transition=setTimeout(()=>{
  if(id==='overview'&&!air())last={...s}
  s=id==='returnView'?returnView:id==='back'?last:preset(id,detail)
  if(!renderer)showStill()
  sync();orient();request();$('fade').classList.remove('on')
  if(air()||s.id==='gate')instructions();else $('hint').classList.add('gone')
 },!renderer||matchMedia('(prefers-reduced-motion:reduce)').matches?0:75)
}
for(const [index,p] of spots.slice(0,-1).entries()){
 const make=()=>{
  let b=document.createElement('button')
  b.textContent=p.title;b.dataset.id=p.id;b.onclick=()=>{$('planDialog').close();go(p.id)}
  return b
 }
 $('places').append(make())
 const [x,z]=coords[index],b=make()
 b.style.left=(x+6.63)/15.98*100+'%';b.style.top=(z+9.02)/28.225*100+'%';$('plan').append(b)
}
let guide='',endView=null,fanOn=false,fanTime=0,fanTimer
const actionIcons={
 up:'M2 20h5v-5h5v-5h5V5h5M4 11l7-7m-6 0h6v6',
 down:'M2 5h5v5h5v5h5v5h5M4 13l7 7m-6 0h6v-6',
 fan:'M12 9a3 3 0 1 1-.01 0ZM10 9C7 7 6 4 9 2c3-1 6 .3 4.5 3L12 9m3 2c5-1 8 2 6 5-1 2-4 3-5 .4L14 14m-4 0c-.4 5-4 7-6 4-2-2-1-5 1.6-5L9 12',
 stop:'M6 6h12v12H6z'
}
const pose={...initial},goal={...initial}
let doors=ease(pose),swinging=false
function nearby(){
 if(['passage','gate','print'].includes(s.id))return 'gate'
 if(s.id==='yard')return 'hall'
 return s.id in initial?s.id:null
}
function doorUI(){
 const key=nearby()
 const hide=!renderer||!!s.detail||!!guide||air()
 for(const [ctrl,id] of [['swing',key],['wicket','wicket'],['hatch',key==='gate'?'hatch':null],['furniture',s.id==='cook'?'cupboard':s.id==='cart'?'coop':null]]){
  const b=$(ctrl)
  b.hidden=hide||!id||ctrl==='wicket'&&key!=='gate'
  if(!b.hidden){
   b.textContent=(goal[id]?'关':'开')+labels[id]
   b.setAttribute('aria-pressed',String(!!goal[id]))
  }
 }
}
function toggleDoor(key){
 if(!key||film||!renderer||air())return
 cancelGuide();route=[];queuedTap=null
 if(key==='wicket'&&goal.gate)key='gate'
 if(key==='hatch'&&(goal.gate||goal.wicket)){note('先合上铁门和小门，再开锁旁的小窗');return}
 goal[key]=1-goal[key]
 if(key==='gate'&&goal.gate)goal.wicket=0
 if(['gate','wicket'].includes(key)&&goal[key])goal.hatch=0
 if(key==='wicket'&&goal.wicket)goal.gate=0
 $('hint').classList.add('gone')
 swinging=true;doorUI();request()
}
function tickDoors(dt){
 if(!swinging)return false
 const parts=Math.ceil(dt/.017)
 for(let i=0;i<parts&&swinging;i++){
  const prev={...pose}
  swinging=advance(pose,goal,dt/parts)
  setDoors(ease(pose))
  const stand=s.detail?returnView:air()?last:s
  if(stand&&!stand.high&&!stand.detail&&!open(stand.x,stand.z)){
   Object.assign(pose,prev)
   for(const id in pose)goal[id]=Math.round(pose[id])
   if(goal.gate)goal.wicket=0
   swinging=false;setDoors(ease(pose))
   note('门扇前有人，挪开一点再试');doorUI()
  }
 }
 doors=ease(pose)
 return swinging
}
$('swing').onclick=()=>toggleDoor(nearby())
$('hatch').onclick=()=>toggleDoor('hatch')
$('furniture').onclick=()=>toggleDoor(s.id==='cook'?'cupboard':'coop')
$('wicket').onclick=()=>{
 if(goal.gate)goal.gate=0
 toggleDoor('wicket')
}
for(const [id,group] of [['more',more],['extra',extra],['closeup',closeups],['detailButton',details16],['windowButton',windowViews]]){
 $(id).onclick=()=>{
  const m=group[s.id]
  if(!m||s.detail)return
  visitDetail(s.id,m.id)
 }
}

function actionUI(){
 syncExtras()
 const b=$('action')
 let name='',icon='up'
 if(guide){name='停在这里';icon='stop'}
 else if(s.id==='hall'){name=fanOn?'关掉吊扇':'打开吊扇';icon='fan'}
 else if(s.id==='terrace'||s.high){name='走下楼梯';icon='down'}
 else if(s.id==='yard'||s.id==='stairs')name='走上房顶'
 b.hidden=!renderer||!name||!!s.detail
 $('actionIcon').setAttribute('d',actionIcons[icon])
 b.querySelector('span').textContent=name
}
function cancelGuide(){
 if(guide){guide='';route=[];endView=null;actionUI();request()}
}
async function beginGuide(){
 queuedTap=null
 if(guide){cancelGuide();request();return}
 if(s.id==='hall'){
  fanOn=!fanOn;actionUI();request();return
 }
 const up=!s.high
 guide=up?'terrace':'stairs'
 const target=data[guide]
 route=path(s.x,s.z,target.x,target.z,s.high,target.high)
 if(!route.length){guide='';note('请靠近楼梯再试');actionUI();return}
 $('hint').classList.add('gone');actionUI();previous=performance.now();request()
}
function approach(angle,tilt,dt,speed=5){
 const delta=(angle-s.yaw+3600+180)%360-180
 const step=Math.min(1,dt*speed)
 s.yaw+=Math.sign(delta)*Math.min(Math.abs(delta)*step,160*dt)
 s.pitch+=(tilt-s.pitch)*step
 return Math.abs(delta)
}
$('action').onclick=beginGuide
function move(dt){
 let x=joyX+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 let z=joyZ+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
 const a=s.yaw*rad,co=Math.cos(a),si=Math.sin(a),len=Math.hypot(x,z)
 let speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?3.4:1.9
 let dist=speed*dt
 if(len>.04){
  cancelGuide();route=[]
  const n=Math.max(1,Math.ceil(dist/.033)),d=dist/(Math.max(1,len)*n),dx=(co*x-si*z)*d,dz=(si*x+co*z)*d
  for(let i=0;i<n;i++){
   if(open(s.x+dx,s.z,s.high))s.x+=dx
   if(open(s.x,s.z+dz,s.high))s.z+=dz
   s.high=deck(s.x,s.z,s.high)
  }
 }else if(route.length){
  if(guide){
   let [u,v]=route[0],dx=u-s.x,dz=v-s.z
   const angle=Math.atan2(dx,-dz)/rad
   const rise=groundHeight(u,v,v>turnZ-.156&&u< -1.14||guide==='terrace'&&v>front+.419)-groundHeight(s.x,s.z,s.high)
   const slope=rise>.56?-5:rise<-.56?-37:-15
   const turn=approach(angle,slope,dt)
   dist=dt*(Math.abs(rise)>.05?1.51:1.78)*limit((92-turn)/70,0,1)
  }
  while(dist>0&&route.length){
   let [u,v]=route[0],d=Math.hypot(s.x-u,s.z-v)
   if(d<=dist){dist-=d;s.x=u;s.z=v;route.shift();if(guide)dist=0}
   else{s.x+=(u-s.x)*dist/d;s.z+=(v-s.z)*dist/d;dist=0}
   s.high=deck(s.x,s.z,s.high)
  }
  if(guide&&!route.length)endView=data[guide]
 }else if(endView){
  const remaining=approach(endView.yaw,endView.pitch,dt,4.5)
  if(remaining<.3&&Math.abs(s.pitch-endView.pitch)<.15){
   s.yaw=endView.yaw;s.pitch=endView.pitch;s.fov=fov(endView.id);guide='';endView=null;actionUI()
  }
 }else return false
 const [y,g]=sight(s.x,s.z,s.high)
 s.y+=(y-s.y)*Math.min(1,16*dt);s.gain+=(g-s.gain)*Math.min(1,9*dt)
 const id=place(s.x,s.z,s.high)
 if(s.id!==id){s.id=id;sync()}
 return true
}
// 独立时钟让暂停、倒拖和重播回到同一个镜头；试镜结束仍回到原先站的位置。
let film=null,hideTimer
const player=$('player'), scrub=$('scrub')
function showControls(){
 clearTimeout(hideTimer);player.classList.remove('quiet')
 if(film&&!film.paused)hideTimer=setTimeout(()=>player.classList.add('quiet'),2500)
}
function timing(){
 scrub.value=film.t
 const seconds=Math.floor(film.t)
 $('stamp').textContent='0:'+String(seconds).padStart(2,'0')+' / 0:'+duration
}
function paused(value){
 film.paused=value;film.at=performance.now()
 $('pauseGlyph').setAttribute('d',value?'M7 5l11 7-11 7Z':'M7 5v14M17 5v14')
 $('pauseTake').setAttribute('aria-label',value?(film.t>=duration?'重新播放':'继续试镜'):'暂停试镜')
 showControls();request()
}
function toggleTake(){
 if(!film)return
 if(film.t>=duration){film.t=0;paused(false)}else paused(!film.paused)
}
function endTake(){
 if(!film)return
 film=null;clearTimeout(hideTimer);player.hidden=true
 document.body.classList.remove('filming')
 cinema(false);previous=performance.now();sync();orient();request()
}
$('take').onclick=()=>{
 if(!renderer||film)return
 clearTimeout(transition);$('fade').classList.remove('on');stop()
 film={t:0,at:performance.now(),paused:false}
 $('hint').classList.add('gone')
 document.body.classList.add('filming')
 cinema(true);$('restore').hidden=true;player.hidden=false;timing();paused(false)
}
$('pauseTake').onclick=toggleTake
$('endTake').onclick=endTake
scrub.max=duration
let resume=false
scrub.onpointerdown=()=>{resume=!film.paused;paused(true)}
scrub.oninput=()=>{
 if(!film)return
 film.t=Number(scrub.value);timing();paused(true)
}
scrub.onchange=scrub.onpointercancel=()=>{
 if(resume&&film&&film.t<duration)paused(false)
 resume=false
}
player.addEventListener('pointermove',showControls)
function takeFrame(now){
 if(!film.paused&&!document.hidden){
  film.t=Math.min(duration,film.t+Math.max(0,Math.min(.4,(now-film.at)/1000)))
  if(film.t>=duration)paused(true)
 }
 film.at=now
 const p=sample(film.t,innerWidth/innerHeight,matchMedia('(prefers-reduced-motion:reduce)').matches)
 timing()
 try{renderer.render(p,!film.paused)}
 catch(err){endTake();fallback(err);return}
 if(!film.paused&&!document.hidden)request()
}
document.addEventListener('visibilitychange',()=>{
 if(film){film.at=performance.now();if(document.hidden)paused(true);else request()}
})

function frame(now){
 raf=0;clearTimeout(fanTimer)
 if(film&&renderer){takeFrame(now);return}
 const elapsed=Math.max(.001,Math.min(guide?.455:.132,(now-previous)/1000||.016));previous=now
 const changing=tickDoors(elapsed)
 // A second tap on visible floor can arrive before the door finishes opening.
 // Route from the final collision geometry, never from a guessed room.
 if(!changing&&queuedTap?.floor){
  const pending=queuedTap;queuedTap=null
  if(pending.view===s)walkTo(pending.floor)
 }
 let moving=false
 // Keep the point under the finger still while deciding between a tap and drag.
 const pressing=touch.size===1&&touch.values().next().value
 if(renderer&&!air()&&!s.detail&&!(route.length&&pressing&&pressing.moved<=pressing.limit)){
  const parts=Math.ceil(elapsed/.03)
  for(let i=0;i<parts;i++)moving=move(elapsed/parts)
 }
 const rotating=fanOn&&s.id==='hall'&&renderer
 if(rotating){s.angle=((s.angle||0)+Math.min(.118,(now-fanTime)/1000)*1.795)%(Math.PI*2);fanTime=now}
 orient()
 if(renderer){
  try{renderer.render({...cameraView(),doors},changing||moving||touch.size>0)}
  catch(err){fallback(err)}
 }else if(stillReady){
  still.render(s,!!touch.size)
 }
 if(moving||changing)request();else if(rotating)fanTimer=setTimeout(request,32)
}
function zoom(ratio){
 if(film)return
 queuedTap=null
 s.fov=limit(s.fov*ratio,air()?21:29,air()?92:110);request()
}
const stage=$('stage')
function gap(){
 const [a,b]=touch.values();return Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))
}
stage.onpointerdown=e=>{
 if(film){if(e.isPrimary)toggleTake();return}
 if(e.button!==0||touch.size>1)return
 queuedTap=null;cancelGuide()
 stage.setPointerCapture(e.pointerId)
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,moved:0,limit:e.pointerType==='touch'?9:4,view:s})
 if(touch.size>1)for(let t of touch.values())t.moved=100
}
stage.onpointermove=e=>{
 let p=touch.get(e.pointerId)
 if(!p)return
 const before=touch.size===2&&gap(),dx=e.clientX-p.x,dy=e.clientY-p.y
 p.moved=Math.max(p.moved,Math.hypot(e.clientX-p.ox,e.clientY-p.oy));p.x=e.clientX;p.y=e.clientY
 if(before)zoom(before/gap())
 else if(p.moved>p.limit){
  const scale=s.fov/innerHeight
  s.yaw=(s.yaw-dx*scale)%360
  if(!air()||renderer)s.pitch=limit(s.pitch+dy*scale,air()?-89:-84,air()?-32:84)
  $('hint').classList.add('gone');request()
 }
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
 const p=touch.get(e.pointerId)
 if(!p)return
 touch.delete(e.pointerId);request()
 if(e.type!=='pointerup'||p.moved>p.limit||p.view!==s||$('fade').classList.contains('on'))return
 const x=p.ox/innerWidth,y=p.oy/innerHeight
 if(!renderer){
  if(!loading){note('请点「重新加载」恢复走动');return}
  // Resolve the latest tap once against the very same scene and camera.
  // A later gesture, navigation or resize invalidates the tap.
  if(stillReady){
   const [u,v]=still.toView(x,y,s)
   queuedTap={view:s,u,v}
   hint('正在载入，准备好会响应这次点击')
  }
  return
 }
 tapScene(x,y)
}
function tapScene(x,y){
 const hit=renderer.ground(x,y)
 if(hit?.door&&!air()){toggleDoor(hit.door);return}
 if(s.detail){
  if(!hit||!open(s.x,s.z,s.high)){note('点「'+backLabel()+'」恢复行走');return}
  // Floor clicks at a walkable close-up continue from that exact spot.
  s={...s,detail:false};sync()
 }
 if(air()){
  if(hit&&hit[0]>=-6.07&&hit[0]<=8.79&&hit[1]<southZ+.16&&hit[1]>=-8.17){
   if(hit[2])go('terrace')
   else if(hit[3])go(hit[1]>turnZ+.095?'landing':'stairs')
   else if(hit[0]>2.865&&hit[1]>.02&&hit[1]<2.164)go('cart')
   else go(place(hit[0],hit[1],false))
  }
  else if(s.roof)note('掀开屋顶后，点房间进入')
  return
 }
 if(!hit){note('点地面行走 · 拖动环顾');return}
 if(swinging){queuedTap={view:s,floor:hit};return}
 walkTo(hit)
}
function walkTo([u,v,top,steps]){
 route=path(s.x,s.z,u,v,s.high,top||steps&&v>turnZ-.155)
 if(steps&&!route.length&&s.id!=='hall'){beginGuide();return}
 if(route.length){$('hint').classList.add('gone');request()}
 else note('请点附近的空地')
}
stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(limit(e.deltaY,-120,120)*.00115))},{passive:false})
stage.oncontextmenu=e=>e.preventDefault()
const stick=$('stick')
function steer(e){
 if(e.pointerId!==stickID)return
 const r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2
 const radius=stick.firstElementChild.offsetWidth*.36,d=Math.max(radius,Math.hypot(x,z))
 joyX=x/d;joyZ=z/d
 $('grip').style.transform='translate('+joyX*radius+'px,'+joyZ*radius+'px)';request()
}
stick.onpointerdown=e=>{
 if(stickID!==null)return
 queuedTap=null;cancelGuide();stick.setPointerCapture(e.pointerId);stickID=e.pointerId
 route=[];$('hint').classList.add('gone');steer(e)
}
stick.onpointermove=steer
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(stickID===e.pointerId){resetStick();request()}}
window.addEventListener('keydown',e=>{
 if(film){
  if(e.code==='Escape')endTake()
  else if(e.code==='Space'&&!e.repeat){e.preventDefault();toggleTake()}
  else if((e.code==='ArrowLeft'||e.code==='ArrowRight')&&e.target!==scrub){
   e.preventDefault();film.t=limit(film.t+(e.code==='ArrowLeft'?-1:1),0,duration);paused(true)
  }
  return
 }
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Escape'){queuedTap=null;cancelGuide();cinema(false);if(s.detail)go('returnView')}
 if(air()||s.detail||!['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code))return
 if(!renderer&&!loading)return
 queuedTap=null
 e.preventDefault();keys.add(e.code);request();$('hint').classList.add('gone')
})
window.addEventListener('keyup',e=>{keys.delete(e.code);request()})
window.addEventListener('blur',stop)
let sizeTimer,wasNarrow=narrow()
window.addEventListener('resize',()=>{
 queuedTap=null;const flip=wasNarrow!==narrow();wasNarrow=narrow()
 s.fov=fov(s.id,s.detail)
 if(last)last.fov=fov(last.id,last.detail)
 if(returnView)returnView.fov=fov(returnView.id,returnView.detail)
 if(!renderer&&flip){
  if(s.id==='yard'&&!s.detail&&(s.yaw===9||s.yaw===12.7))s.yaw=narrow()?12.7:9
  clearTimeout(sizeTimer);sizeTimer=setTimeout(()=>{if(!renderer)showStill()},60)
 }
 sync();request()
})
$('compass').onclick=()=>{queuedTap=null;s.yaw=0;s.pitch=air()?-73:0;request()}
$('air').onclick=()=>go(air()?'back':'overview')
$('roof').onclick=()=>{queuedTap=null;s.roof=!s.roof;if(!renderer)showStill();sync();request()}
$('layout').onclick=()=>{stop();orient();$('planDialog').showModal()}
$('info').onclick=()=>{
 stop();const p=data[s.id]
 const details={
  press:['案边的压面机','小机器夹在木桌边上。摇把带着一对光辊压面片，再用下头的齿辊切面条。','先按红漆铸铁架、木柄摇把试做。'],
  highWindow:['灶屋的东窗','木案上方开着一扇小窗，窗边的老灶爷底下摆着枣糕和水果。','西墙只留门。东边窗框上下直接接白灰墙，离地约两米。'],
  hallCabinet:['北墙下的老电视柜','柜子沿着堂屋北墙，从东头一直铺到西头。风景画挂在柜子上方，画框和柜面之间露出一条白墙。','按屋宽试做了约 4.41 米的长柜，高约 86 厘米。红棕漆比沙发浅些。抽屉、玻璃推门、铜拉手和留白尺寸暂拟。'],
  storeWindow:['麦圈上方的小窗','库房北墙上，木框小窗对着砖院。','窗台暂按离地约一米五六。'],
  spout:['从院里看水口','下雨天，房顶积的水从水泥栏板底下穿过，顺着探出檐外的短槽流到院里。','几个水口的边沿都磕掉了一些，长短也略有差别。'],
  drain:['水泥房顶上的水口','水泥栏板挪到檐边，底下留着排水的豁口。走近了看，脚下能看到磨出来的小砂粒。','排水口的位置、数量和形状都是暂估。'],
  plate:['东方红','机罩上写着三个字，东方红。这辆小四轮停在门厅东北角，车头向北。','铭牌样式暂定，具体车型还没确定。'],
  eaves:['西屋窗前看房檐','从西屋这头看过去，三间正房的房檐连成一线，檐下那盏灯就在堂屋门前。','前后房檐同高。出檐宽度、滴水槽和灰瓦搭接按画面试做。'],
  canopy:['从楼梯边看门厅','顺着厨房门前往南，挑出来的水泥檐拐过门道，一直接到库房窗前。','门厅、厨房和库房的平屋顶仍然连通。'],
  roofline:['站在房顶看北屋','脚下是能上去的水泥房顶。对面的三间正房有两坡灰瓦，瓦脊高出一截。','比较的是檐板和水泥屋面的高度，没把水泥护栏算进去。'],
  well:['压水井旁的绿盆','楼梯北边有一口压水井。小时候，我喜欢在旁边摆一只绿色的大塑料盆，里面装满水。','井嘴伸到盆口上方。盆的大小和井台的样子还可以再调。'],
  tractor:['门厅里的小四轮','门厅东北角停着一辆红色的东方红小四轮。机头朝北，车尾朝南。前轮小，后轮大，驾驶座露天。','具体型号待核对。厨房北边车棚里还放着挂斗。']
 }
 const page=details[s.detail]
 $('here').textContent=page?.[0]||p.title
 $('story').textContent=page?.[1]||p.story;$('draft').textContent=page?.[2]||p.draft
 $('instructions').textContent='点地面走到那里。点大门外侧或上横条开关大门，点中间的菱形小门单独开关小门。锁右边的小窗也能开。屋门、碗柜门和鸽棚网门都可以直接点。拖动环顾，双指或滚轮缩放，摇杆、方向键和 W A S D 也能走动。下方地点栏可以直接换位置。'
 $('memo').showModal();$('memo').scrollTop=0
}
for(let d of document.querySelectorAll('dialog')){
 d.querySelector('.x').onclick=()=>d.close()
 d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect()
  if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
 })
}
function cinema(on){document.body.classList.toggle('cinema',on);$('restore').hidden=!on}
$('clean').onclick=()=>cinema(true);$('restore').onclick=()=>cinema(false)
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{note('当前浏览器不支持全屏')}}
document.addEventListener('fullscreenchange',()=>{
 const on=!!document.fullscreenElement
 $('full').querySelector('use').setAttribute('href',on?'#shrink':'#expand')
 $('full').title=on?'退出全屏':'全屏';$('full').setAttribute('aria-label',$('full').title)
})

function progress(p){
 const n=p==null?0:Math.round(100*p)
 if(n===loadPercent)return
 loadPercent=n
 $('loadLine').style.transform='scaleX('+Math.max(.045,n/100)+')'
}
function replaceCanvas(){
 const c=$('three'),fresh=c.cloneNode(false);fresh.classList.remove('live');c.replaceWith(fresh);return fresh
}
function fallback(err,software=false){
 ++loadRun;clearTimeout(loadTimer);loadController?.abort();loadController=null
 const prev=renderer;endTake();loading=false;renderer=null;stop()
 if(prev)try{prev.dispose()}catch{}
 replaceCanvas();console.warn('场景暂时不可用',err)
 if(air())s={...preset('overview'),roof:s.roof};else s=preset(s.id,s.detail)
 if(returnView)returnView=preset(returnView.id)
 if(last)last=preset(last.id,last.detail)
 $('loadLine').hidden=true;$('retry').hidden=software
 sync();showStill()
 if(software)loadScene(true)
 else instructions()
}
async function loadScene(software=false){
 if(renderer||loadController)return
 const run=++loadRun,ctl=new AbortController()
 loadController=ctl;loading=true;loadPercent=-1
 $('retry').hidden=true;$('loadLine').hidden=false;progress(0);instructions()
 const c=$('three')
 let engine,gl
 loadTimer=setTimeout(()=>{if(run===loadRun)fallback(Error('场景加载超时'))},60000)
 try{
  const {start}=await import('./engine.js?v=19')
  if(run!==loadRun)return
  if(!software){
   try{gl=c.getContext('webgl2',{antialias:!mobile,alpha:false,powerPreference:mobile?'low-power':'high-performance',failIfMajorPerformanceCaveat:true})}catch{}
  }
  engine=await start(c,gl,()=>{if(run===loadRun)fallback(Error('显卡上下文丢失'),true)},
   {mobile,signal:ctl.signal,progress:p=>{if(run===loadRun)progress(p)}})
  await new Promise(resolve=>requestAnimationFrame(resolve))
  if(run!==loadRun){engine.dispose();return}
  engine.render({...cameraView(),doors},false)
  still.release();renderer=engine;loading=false;clearTimeout(loadTimer);loadController=null
  $('loadLine').hidden=true
  sync();orient();c.classList.add('live');$('pano').classList.remove('live');instructions()
  previous=performance.now()
  const saved=queuedTap;queuedTap=null
  if(saved?.view===s&&!touch.size)tapScene(saved.u,saved.v)
  if(keys.size)request()
 }catch(err){
  if(engine)try{engine.dispose()}catch{}
  if(run===loadRun)fallback(err,!!gl&&!!engine)
 }
}
$('retry').onclick=()=>loadScene()
function openInitial(){
 const q=new URLSearchParams(location.search)
 const target=location.hash.slice(1)||q.get('view')
 if(target&&Object.hasOwn(data,target)){
  s=preset(target)
  if(air())last=preset('yard')
 }else{
  s=preset('yard')
  for(const group of [memories,more,extra,closeups,details16,windowViews]){
   const item=Object.entries(group).find(([,m])=>m.id===target)
   if(item){returnView=preset(item[0]);s=preset(item[0],target);break}
  }
 }
}
function boot(){
 openInitial();sync();orient()
 // The small first image and walkable scene start together, on every device.
 showStill();loadScene()
}
window.addEventListener('hashchange',()=>{
 stop();clearTimeout(transition);openInitial()
 if(!renderer)showStill()
 sync();orient();request()
})
boot()
