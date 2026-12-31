// 同一个镜头用于预渲染图、全景和自由漫步。竖屏里字、车和家具仍要完整入画。
export function lens(id,base,aspect){
 const deg=360/Math.PI
 if(id==='overview')return Math.max(51,Math.min(87,Math.atan(.319/aspect)*deg+7))
 const focalWidth={hallCabinet:.64,cloudView:.653,hall:.472,press:.504,plate:.434,spout:.426,highWindow:.539,storeWindow:.463,drain:.474,tractor:.666,well:.448,bedEast:.682,bedWest:.748,desk:.562,fire:.808,west:.804,main:.855,cabinet:.788,gate:.625}
 if(id in focalWidth&&(!['west','main','fire'].includes(id)||aspect<.90))return Math.min(114,Math.max(base,deg*Math.atan(focalWidth[id]/aspect)))
 return Math.min(104,Math.max(43,base+Math.max(0,1.44-aspect)*({yard:26,print:31,west:28,main:29}[id]||22)-Math.max(0,aspect-1.84)*14))
}
