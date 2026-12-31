// The only image requested for a resting viewpoint is its perspective render.
// An equirectangular texture is uploaded once, on the first turn, not on page load.
import {lens} from './optics.js?v=19'
import {spots,detailAt} from './places.js?v=19'
const rad=Math.PI/180
function hardware(canvas) {
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 const program=gl.createProgram()
 function attach(type,source){
  const shader=gl.createShader(type); gl.shaderSource(shader,'#version 300 es\n'+source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 attach(gl.VERTEX_SHADER,'out vec2 pt; void main(){pt=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(pt,0.,1.);}')
 attach(gl.FRAGMENT_SHADER,[
  'precision highp float; in vec2 pt; out vec4 col; uniform sampler2D img; uniform vec4 eye; uniform float aspect;',
  'void main(){vec2 p=pt*vec2(aspect,1.)*eye.w; float depth=eye.z-p.y*eye.y;',
  'float lon=atan(p.x,depth);float lat=atan(eye.y+p.y*eye.z,length(vec2(p.x,depth)));',
  'vec2 uv=vec2(.5+(eye.x+lon)/6.283185307,.5-lat/3.141592654);col=texture(img,uv);}'
 ].join('\n'))
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const eye=gl.getUniformLocation(program,'eye'),aspect=gl.getUniformLocation(program,'aspect')
 const tex=gl.createTexture(),target=gl.TEXTURE_2D
 gl.bindTexture(target,tex)
 gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.REPEAT)
 gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 return {
  upload(photo){
   if(gl.isContextLost()||photo.width>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('全景纹理超限')
   gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
   if(gl.getError()!==gl.NO_ERROR)throw Error('全景纹理上传失败')
  },
  draw(v,moving){
   const ratio=Math.min(devicePixelRatio,Math.sqrt((moving?1400000:3100000)/(innerWidth*innerHeight)))
   const W=Math.max(1,Math.round(innerWidth*ratio)),H=Math.max(1,Math.round(innerHeight*ratio))
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
   gl.uniform4f(eye,v.yaw*rad,Math.sin(v.pitch*rad),Math.cos(v.pitch*rad),Math.tan(.5*v.fov*rad))
   gl.uniform1f(aspect,W/H);gl.drawArrays(gl.TRIANGLES,0,3)
  },
  release(){gl.texImage2D(target,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
 }
}
function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),pi=Math.PI
 let loaded,back
 function upload(el){
  const c=document.createElement('canvas'),ratio=Math.min(1,3584/el.naturalWidth)
  const w=c.width=Math.round(el.naturalWidth*ratio),h=c.height=Math.round(el.naturalHeight*ratio)
  const ct=c.getContext('2d',{willReadFrequently:true});ct.drawImage(el,0,0,w,h)
  loaded={w,h,data:new Uint32Array(ct.getImageData(0,0,w,h).data.buffer)}
  c.width=c.height=1
 }
 function draw(v,drag){
  const f=Math.min(devicePixelRatio,Math.sqrt((drag?260000:1650000)/(innerWidth*innerHeight)),drag?1:2)
  const W=Math.max(1,Math.round(innerWidth*f)),H=Math.max(1,Math.round(innerHeight*f))
  if(canvas.width!==W||canvas.height!==H||!back){canvas.width=W;canvas.height=H;back=ctx.createImageData(W,H)}
  const px=new Uint32Array(back.data.buffer),{w,h,data}=loaded
  // Linear interpolation at rest prevents the jagged stair steps left by point sampling.
  const lerp=(a,b,t)=>((((a&0xff00ff)*(256-t)+(b&0xff00ff)*t)>>>8)&0xff00ff)|((((a&0xff00)*(256-t)+(b&0xff00)*t)>>>8)&0xff00)|0xff000000
  const pitch=v.pitch*rad,sy=Math.sin(pitch),cy=Math.cos(pitch),yaw=v.yaw*rad,focal=H*.5/Math.tan(v.fov*rad*.5)
  const un=w/(2*pi),vn=h/pi,sz=drag?12:5
  for(let j=0;j<H;j++){
   const y=(H*.5-j-.5)/focal,vert=sy+y*cy,depth=cy-y*sy,offset=j*W
   let u0,v0
   for(let i=0;i<W+sz;i+=sz){
    const x=(i+.5-W*.5)/focal,u=(yaw+Math.atan2(x,depth)+pi)*un,t=(pi*.5-Math.atan2(vert,Math.sqrt(x*x+depth*depth)))*vn
    if(i){
     let du=u-u0;if(du>w*.5)du-=w;else if(du< -w*.5)du+=w
     du/=sz;const dv=(t-v0)/sz;u0=(u0%w+w)%w
     for(let k=i-sz;k<i&&k<W;k++){
      if(u0<0)u0+=w;else if(u0>=w)u0-=w
      const V=Math.min(h-1,Math.max(0,v0|0))
      if(drag)px[offset+k]=data[V*w+(u0|0)]
      else {
       const m=(u0+.5>=w?u0+.5-w:u0+.5),n=Math.min(h-1,Math.max(0,v0-.5)),col=m|0,row=n|0
       const a=row*w+(col?col-1:w-1),b=row*w+col,next=row<h-1?w:0,t=((m-col)*256)|0
       px[offset+k]=lerp(lerp(data[a],data[b],t),lerp(data[a+next],data[b+next],t),((n-row)*256)|0)
      }
      u0+=du;v0+=dv
     }
    }u0=u;v0=t
   }
  }
  ctx.putImageData(back,0,0)
 }
 return {upload,draw,release(){loaded=back=null}}
}
export function panorama(canvas,notify){
 const poster=document.getElementById('poster')
 let mode=null,pending=null,snapshot=null,camera=null,active='',portrait=false,projected=false,serial=0
 function abort(){
  ++serial
  if(pending){pending.removeAttribute('src');pending=null}
  document.body.classList.remove('turning')
 }
 function resetCanvas(){
  const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh
  mode=software(canvas)
 }
 function release(){
  abort();active='';camera=snapshot=null;projected=false;mode?.release()
  canvas.classList.remove('live');canvas.width=canvas.height=1
 }
 function oriented(v){return v.yaw!==snapshot.yaw||v.pitch!==snapshot.pitch||Math.abs(v.fov-snapshot.fov)>.015}
 async function load(flat){
  abort()
  const version=serial,el=pending=new Image()
  el.decoding='async';el.fetchPriority='high'
  const file=flat?(active==='yard'&&!portrait?'v/cover':'stills/'+active+(portrait?'-m':'')):'v/'+active
  const wait=setTimeout(()=>{if(version===serial&&pending)document.body.classList.add('turning')},170)
  try{
   el.src='./'+file+'.webp?v=19';await el.decode()
   if(version!==serial)return false
   if(flat){
    poster.src=el.src
    canvas.classList.remove('live')
    if(projected){mode?.release();canvas.width=canvas.height=1}
    projected=false
   }else{
    if(!mode){
     try{mode=hardware(canvas)||software(canvas)}
     catch{resetCanvas()}
     canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault()
      if(e.currentTarget!==canvas)return
      resetCanvas()
      if(active&&projected)load(false)
     })
    }
    try{mode.upload(el)}catch{resetCanvas();mode.upload(el)}
    mode.draw(camera,false);canvas.classList.add('live');projected=true
   }
   return true
  }catch(err){
   if(version!==serial)return false
   if(flat)return load(false)
   notify('全景加载未完成，仍可点下方地点切换房间')
   return false
  }finally{
   clearTimeout(wait)
   if(version===serial){pending=null;document.body.classList.remove('turning')}
  }
 }
 function show(id,v,base){
  active=id;camera=v;snapshot={...base};portrait=innerWidth/innerHeight<.9
  // 接近方屏或超宽横屏时，封面按 cover 裁切会吞掉边框，直接投影全景。
  const aspect=innerWidth/innerHeight
  const showWall=['hall','hallCabinet','cloudView'].includes(id)
  const cropped=showWall&&((aspect>=.9&&aspect<1.42)||aspect>1.90)
  return load(id!=='roofs'&&id!=='overview'&&!cropped&&!oriented(v))
 }
 function render(v,moving){
  if(!active)return
  camera=v
  if(pending)return
  if(projected)mode.draw(v,moving)
  else if(oriented(v))load(false)
 }
 // CSS object-fit: cover crops the photograph. Convert a pre-load click
 // to the same viewing ray before the interactive camera receives it.
 function toView(x,y,v){
  if(projected||!poster.naturalWidth||v.id==='overview')return [x,y]
  const aspect=innerWidth/innerHeight,src=poster.naturalWidth/poster.naturalHeight
  const base=v.detail?detailAt(v.id,v.detail):spots.find(p=>p.id===v.id)
  const fov=active==='yard'&&!portrait?57:lens(active,base.fov,src)
  const k=Math.min(1,src/aspect)*Math.tan(.5*fov*rad)/Math.tan(.5*v.fov*rad)
  return [.5+(x-.5)*k,.5+(y-.5)*k]
 }
 return {show,render,release,toView}
}
