import {roofY,gateCentre,gateZ,innerGate} from './layout.js?v=16'

// Only the empty *closed* joints need a proxy. Open doorways must pass the ray
// to the ground on the other side. A nearer wall or floor always wins.
function closedJoint({origin:o,direction:d},nearest,doors) {
 if(Math.abs(d.z)<1e-7)return
 function intersect(z){
  const t=(z-o.z)/d.z
  if(t<=0||t>nearest+.001)return
  return [o.x+t*d.x,o.y+t*d.y]
 }
 if(!doors.gate){
  const gate=intersect(gateZ)
  if(gate){
   const [x,y]=gate,dx=Math.abs(x-gateCentre)
   if(dx<=1.59&&y>=.07&&y<=2.50){
    if(y>=1.996||y<=.154||dx>=innerGate+.013)return 'gate'
    if(!doors.wicket){
     if(x>gateCentre+.215&&x<gateCentre+.437&&y>.973&&y<1.192)
      return doors.hatch?null:'hatch'
     return 'wicket'
    }
   }
  }
 }
 if(!doors.hall){
  const hall=intersect(-.14)
  if(hall&&Math.abs(hall[0]-1.36)<.806&&hall[1]>.505&&hall[1]<2.507)return 'hall'
 }
}

// Use actual animated triangles from either side. A moving inset follows its
// parent, so touching it again closes the leaf the viewer actually sees.
export function pickPoint(ray,hit,doors,overview=false) {
 if(!overview){
  const key=hit?.object.userData.door
  if(key){
   if(doors.gate&&(key==='wicket'||key==='hatch'))return {door:'gate'}
   if(doors.wicket&&key==='hatch')return {door:'wicket'}
   return {door:key}
  }
  const joint=closedJoint(ray,hit?.distance??Infinity,doors)
  if(joint)return {door:joint}
  if(joint===null)return // a glance through the little inspection hatch
 }
 if(!hit)return
 const {x,y,z}=hit.point
 const group=hit.object.userData.part||''
 const stairs=group.includes('水泥楼梯'),top=(group.includes('门口连通平台')||group.includes('连挑水泥檐'))&&y>roofY-.03
 if(!overview){
  // Low walls, benches and furniture used to count as walk targets.
  if(!stairs&&Math.abs(hit.face.normal.y)<.70)return
  if(top&&Math.abs(y-roofY)>.03)return
  if(!stairs&&!top&&(y>.53||!/红砖地与白墙|三开间|三级水泥台阶|东边 · 厨房|方正库房|红砖旱厕|门道水泥地|门垛与过梁|纱门框/.test(group)))return
 }
 return [x,z,top,stairs,y]
}
export function pickScene(raycaster,camera,targets,u,v,doors,overview=false){
 raycaster.setFromCamera({x:u*2-1,y:1-v*2},camera)
 const first=raycaster.intersectObjects(targets.filter(mesh=>mesh.visible),false)[0]
 return pickPoint(raycaster.ray,first,doors,overview)
}
