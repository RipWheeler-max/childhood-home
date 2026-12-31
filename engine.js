import {pickScene} from './pick.js?v=19'
import {centreZ,halfZ,wallPrint} from './layout.js?v=19'
import {byName,rotateMesh,updateDoor} from './doors.js'
import * as T from './lib/three.module.min.js';
import {GLTFLoader} from './lib/GLTFLoader.js';
const rad=Math.PI/180;
// Only hide contents behind solid walls. Architecture, doors, windows and
// every object visible from overhead remain in the same continuous model.
export function sceneZone(name){
 if(name.startsWith('西屋 ·')||name.startsWith('东屋 ·'))return 'ward'
 if(name.startsWith('堂屋 ·')&&!name.endsWith('门框'))return 'hall'
 if(name.startsWith('厨房 ·')&&!name.endsWith('东墙高窗')||name.startsWith('活动门 · 碗柜'))return 'stove'
 if(name.startsWith('库房 ·'))return 'storage'
 if(name.startsWith('门厅 ·'))return 'tractor'
 if(name.includes('压水井')||name.includes('大塑料盆'))return 'pump'
 if(name.startsWith('鸽棚 ·'))return 'loft'
 if(name.startsWith('旱厕 ·'))return 'toilet'
 // Only the exterior roof slope is culled indoors. Ceiling and lights stay.
 if(name==='屋面 · 北屋小灰瓦')return 'tile'
}
async function modelBuffer(signal,progress){
 const packed=typeof DecompressionStream==='function'
 const response=await fetch(packed?'./home.web.glb.gz?v=19':'./home.glb?v=19',{signal,cache:'default'})
 if(!response.ok)throw Error('模型下载失败 '+response.status)
 const total=Number(response.headers.get('content-length'));let received=0
 let body=response.body
 if(body&&progress&&typeof TransformStream==='function')body=body.pipeThrough(new TransformStream({transform(chunk,controller){received+=chunk.byteLength;progress(total?Math.min(.94,received/total):null);controller.enqueue(chunk)}}))
 const bytes=body?await new Response(body).arrayBuffer():await response.arrayBuffer()
 if(signal?.aborted)throw new DOMException('已取消','AbortError')
 if(!packed||new Uint8Array(bytes,0,2)[0]===0x67)return bytes
 return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export async function start(canvas,gl,onLost,{mobile=false,signal,progress}={}){
 const engine=gl&&new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:!mobile,powerPreference:mobile?'low-power':'high-performance'});
 let failed=false;if(engine)engine.debug.onShaderError=()=>{failed=true};
 const contextLost=e=>{e.preventDefault();onLost()};canvas.addEventListener('webglcontextlost',contextLost);
 const release=()=>{canvas.removeEventListener('webglcontextlost',contextLost);engine?.dispose();engine?.forceContextLoss()}
 try{
 const camera=new T.PerspectiveCamera(68,1,.035,115),scene=new T.Scene(),loader=new T.TextureLoader();
 const [buffer,lm,sky,waterEnv,poolEnv]=await Promise.all([modelBuffer(signal,progress),loader.loadAsync('./light.jpg?v=19'),loader.loadAsync('./v/sky.webp?v=19'),loader.loadAsync('./v/crock.webp?v=19'),loader.loadAsync('./v/yardWater.webp?v=19')]);
 if(signal?.aborted)throw new DOMException('已取消','AbortError');progress?.(1)
 await new Promise(resolve=>requestAnimationFrame(resolve))
 const glb=await new GLTFLoader().parseAsync(buffer,'./')
 if(signal?.aborted)throw new DOMException('已取消','AbortError')
 const configured=new Set()
 const low=mobile&&(navigator.deviceMemory||4)<=3
 const tex=t=>{if(configured.has(t))return t;configured.add(t);t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=engine?Math.min(engine.capabilities.getMaxAnisotropy(),mobile?2:4):1
  // Already sized at build time. Only very small devices need a second resample.
  const pic=t.image,max=1536
  if(low&&t!==lm&&pic&&Math.max(pic.width,pic.height)>max){
   const scale=max/Math.max(pic.width,pic.height),c=document.createElement('canvas')
   c.width=Math.round(pic.width*scale);c.height=Math.round(pic.height*scale)
   c.getContext('2d').drawImage(pic,0,0,c.width,c.height);t.image=c
   pic.close?.()
  }
  t.needsUpdate=true;return t}
 tex(poolEnv);poolEnv.wrapS=T.RepeatWrapping;tex(waterEnv);waterEnv.wrapS=T.RepeatWrapping;tex(lm);lm.generateMipmaps=false;lm.minFilter=T.LinearFilter;tex(sky);sky.wrapS=T.RepeatWrapping;
 const shell=new T.Mesh(new T.SphereGeometry(80,42,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:{sk:{value:sky}},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform sampler2D sk;void main(){vec3 d=normalize(p);vec2 uv=vec2(0.5+atan(d.x,-d.z)/6.2831853,0.5-asin(d.y)/3.1415926);gl_FragColor=texture2D(sk,uv);}`}));
 shell.renderOrder=-2;scene.add(shell);
 const painting={value:null},shadeMap={value:lm};
 const gain={value:1},aerial={value:0};
 const zones={ward:[],hall:[],stove:[],storage:[],pump:[],tractor:[],loft:[],toilet:[],tile:[]}
 const ray=new T.Raycaster(),targets=[],all=[],roof=[],outside=[],blades=[],movingDoors=[],materials=new Map(),geometries=new Set();
 glb.scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  let g=mesh.geometry,old=mesh.material,key=old.userData.key,group=mesh.userData.group||mesh.parent.userData.group||mesh.name;
  if(group.startsWith('屋面'))roof.push(mesh);
  mesh.userData.part=group;
  const where=sceneZone(group)
  if(where)zones[where].push(mesh)
  if(!g.boundingSphere)g.computeBoundingSphere()
  if(!g.boundingBox)g.computeBoundingBox()
  if(byName[group]){
   mesh.userData.door=byName[group].id;mesh.userData.swing=true
   movingDoors.push([mesh,byName[group]])
  }
  if(group.includes('三叶大吊扇')){blades.push(mesh);mesh.userData.fan=true}
  if(group.startsWith('院外')||group.endsWith('电线')||key==='land')outside.push(mesh);
  mesh.userData.key=key;all.push(mesh);
  if(key==='clouds')painting.value=tex(old.map);
  if(key!=='leaf'&&key!=='twig')targets.push(mesh);
  if(!g.attributes._light||!g.attributes.color||!g.attributes.uv1)throw new Error('缺少光照数据');
  geometries.add(g);g.setAttribute('tint',g.attributes.color);g.setAttribute('lmUV',g.attributes.uv1);g.setAttribute('irradiance',g.attributes._light);
  let crystal=key==='crystal',glass=key==='glass',screen=key==='screen',leaf=['leaf','twig'].includes(key);
  if(crystal)mesh.renderOrder=2;
  if(materials.has(key)){mesh.material=materials.get(key);return}
  const uniforms={painting,waterEnv:{value:key==='basin'?poolEnv:waterEnv},base:{value:old.map?tex(old.map):lm},lm:shadeMap,gain,aerial};
  mesh.material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:glass||screen||crystal,depthWrite:!(glass||screen||crystal),
  vertexShader:`attribute vec4 irradiance;attribute vec4 tint;attribute vec2 lmUV;
  varying vec3 baseTint;varying vec2 uv0;varying vec3 irradi;varying vec2 lco;varying vec3 pt;
  void main(){
    baseTint=pow(max(tint.rgb,vec3(0.)),vec3(.454545));
    uv0=uv;lco=lmUV;irradi=irradiance.rgb*2.;
    pt=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`uniform sampler2D painting,base,lm,waterEnv;uniform float gain,aerial;
  varying vec3 baseTint;varying vec2 uv0;varying vec3 irradi;varying vec2 lco;varying vec3 pt;
  void main(){
   ${crystal?`vec3 ray=normalize(pt-cameraPosition);
     // 北墙老柜两扇竖向推玻璃。只在正面带一点来自南边门道的高光。
     if(pt.z < -7.1){
       float f=.19+.35*pow(1.-abs(ray.z),3.);
       float x=pt.x+ray.x*pt.z/min(-.001,ray.z);
       float y=pt.y+ray.y*pt.z/min(-.001,ray.z);
       float lit=(1.-smoothstep(.65,.93,abs(x-1.36)))*smoothstep(.41,.57,y)*(1.-smoothstep(2.62,2.96,y));
       gl_FragColor=vec4(mix(vec3(.32,.265,.20),vec3(.795,.751,.645),lit),f);
       return;
     }
     vec3 reflected=vec3(ray.x,-ray.y,ray.z);
     vec3 tint=vec3(.38,.54,.55);
     float alpha=.16+.31*pow(1.-abs(ray.y),3.);
     if(reflected.z<-.001){
       vec3 wall=pt+reflected*((${wallPrint.z.toFixed(6)}-pt.z)/reflected.z);
       vec2 uv=vec2((wall.x-${wallPrint.x.toFixed(6)})/${wallPrint.width.toFixed(6)}+.5,
                    1.-(wall.y-${wallPrint.y.toFixed(6)})/${wallPrint.height.toFixed(6)});
       if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
         tint=mix(tint,texture2D(painting,uv).rgb,.79);alpha+=.075;
       }
     }
     gl_FragColor=vec4(tint,alpha);`:glass?`vec3 d=normalize(pt-cameraPosition);float light=clamp(.52+d.y*.68,.22,.8);
     gl_FragColor=vec4(mix(vec3(.15,.225,.226),vec3(.66,.78,.8),light),.17);`:`
   vec4 alb=texture2D(base,uv0);
   ${leaf?'if(alb.a<.415)discard;':''}
   vec3 light=irradi;
   if(lco.x>0.0)light*=texture2D(lm,lco).rgb*2.;
   vec3 color=alb.rgb*baseTint;
   color*=mix(light*gain,vec3(1.02),aerial*.47);
    ${key==='water'||key==='basin'?`vec3 d=normalize(pt-cameraPosition);
    float ring=pt.x<0.?0.012*sin(122.*distance(pt.xz,vec2(-4.625,9.369))):0.009*sin(72.*distance(pt.xz,vec2(4.074,3.01)));
    vec3 r=normalize(vec3(d.x+ring,-d.y,d.z+.61*ring));
    vec2 tc=vec2(.5+atan(r.x,-r.z)/6.2831853,.5-asin(clamp(r.y,-1.,1.))/3.14159265);
    float refl=.21+.57*pow(max(0.,1.-abs(d.y)),3.);
    color=mix(color+vec3(.066,.103,.121),texture2D(waterEnv,tc).rgb+vec3(.076,.115,.146),refl);`:''}
   ${key==='glaze'||key==='enamel'||key==='lacquer'||key==='mint'||key==='red'||key==='redGate'||key==='roseTile'||key==='fruit'?`
    vec3 n=normalize(cross(dFdx(pt),dFdy(pt)));
    vec3 eye=normalize(cameraPosition-pt);
    vec3 opening=pt.z>16.99?pt+vec3(-1.2,2.15,4.):pt.z>2.21?vec3(3.194,1.6,3.87):vec3(1.36,1.92,.02);
    vec3 l=normalize(opening-pt);
    float h=clamp(dot(n,normalize(l+eye)),0.,1.);
    color+=vec3(.98,.99,1.)*(.126*pow(h,39.)+.034*pow(h,9.))*(1.-aerial)*clamp(2.6*dot(n,l),0.,1.);`:''}
   color=mix(color,vec3(.88,.87,.79),(1.-aerial)*.58*smoothstep(7.,26.,distance(pt,cameraPosition)));
   vec3 v=max(vec3(0.),color-.84);
   color=min(color,vec3(.84))+.16*(1.-exp(-6.25*v));
   ${screen?'vec3 dx=dFdx(pt),dy=dFdy(pt);float incidence=abs(dot(normalize(cross(dx,dy)),normalize(pt-cameraPosition)));gl_FragColor=vec4(color*.87,clamp(alb.a/max(.47,incidence),0.,.93));':'gl_FragColor=vec4(color,1.);'}`}
  }`});
  materials.set(key,mesh.material)
 });
 scene.add(glb.scene);
 const base=new T.Mesh(new T.PlaneGeometry(160,160),new T.ShaderMaterial({
  vertexShader:`varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pos;void main(){vec2 q=max(abs(pos.xz-vec2(1.36,${centreZ}))-vec2(7.31,${halfZ}),vec2(0.));
   gl_FragColor=vec4(vec3(1.,.975,.925)*(.91-.245*exp(-length(q)*1.42)),1.);}`
 }));
 base.position.y=-.029;base.rotation.x=-Math.PI*.5;scene.add(base);
 let width=0,height=0,pixelRatio=0,prevMask=-1,prevDoors={},prevAngle=NaN;
 const cpu=engine?null:(await import('./cpu.js?v=19')).software(canvas,all,sky,lm,{mobile});
 const dispose=()=>{for(const g of geometries)g.dispose();for(const t of configured){t.dispose();t.image?.close?.()}for(const m of materials.values())m.dispose();shell.geometry.dispose();shell.material.dispose();base.geometry.dispose();base.material.dispose();release()};
 function render(v,moving=false){
  let w=innerWidth,h=innerHeight;
  const cap=mobile?(moving?(low?490000:840000):(low?1450000:2450000)):moving?1880000:3540000
  const ratio=Math.min(devicePixelRatio,mobile?(moving?1.65:2.75):2,Math.sqrt(cap/(w*h)))
  if(w!==width||h!==height||Math.abs(ratio-pixelRatio)>.01){
   width=w;height=h;pixelRatio=ratio;
   if(engine)engine.setDrawingBufferSize(w,h,ratio)
   camera.aspect=w/h
  }
  let air=v.id==='overview';aerial.value=+air;base.visible=air;shell.visible=!air;
  const x=v.x,z=v.z,indoor=z<-.34,behind=z>8.51&&x>3.64,above=!!v.high
  const show=[!above&&!behind&&z<11.4,!above&&z<14,!above&&!behind&&!indoor,!above&&z>8.39&&x> -3.14,!above&&!behind&&z<16.86,!above&&z>8.19&&x> -3.1,!above&&z<7&&!behind,!above&&z>6.51&&x<.5,!indoor]
  const mask=air?(v.roof?-3:-2):show.reduce((m,on,i)=>m|(+on<<i),0)
  if(mask!==prevMask){
   for(const obj of roof)obj.visible=!air||v.roof
   for(const obj of outside)obj.visible=!air
   Object.values(zones).forEach((group,i)=>{
    for(const obj of group)obj.visible=air?(i===8?!!v.roof:!v.roof):show[i]
   })
   prevMask=mask
  }
  const angle=v.angle||0
  if(angle!==prevAngle){for(const part of blades)rotateMesh(part,1.36,-1.30,angle);prevAngle=angle}
  if(Object.keys(v.doors||{}).some(k=>prevDoors[k]!==v.doors[k])||!Object.keys(prevDoors).length){for(const [mesh,d] of movingDoors)updateDoor(mesh,d,v.doors);prevDoors={...v.doors}}
  gain.value=v.gain;camera.fov=v.fov;camera.updateProjectionMatrix();
  let a=v.yaw*rad,b=v.pitch*rad;
  if(air){
   let d=34.1;camera.position.set(1.36-Math.sin(a)*Math.cos(b)*d,1-Math.sin(b)*d,centreZ+Math.cos(a)*Math.cos(b)*d);
  }else camera.position.set(v.x,v.y,v.z);
  shell.position.copy(camera.position);camera.rotation.set(b,-a,(v.roll||0)*rad,'YXZ');
  if(cpu)return cpu(camera,v,moving,shadeMap.value);
  engine.render(scene,camera);if(failed)throw Error('显卡着色器不可用')
 }
 function ground(u,v){
  return pickScene(ray,camera,targets,u,v,prevDoors,!!aerial.value)
 }
 return {render,ground,dispose}
 }catch(e){release();throw e}
}
