const fs=require("fs"),sharp=require('sharp'),read=n=>fs.readFileSync(n);
const data=read('tmp/quads'),q=new Float32Array(data.buffer,data.byteOffset,data.length/4),items=JSON.parse(read('tmp/names.json')),mats=read('tmp/materials').toString().trim().split('\n');
const n8=x=>Math.min(255,Math.max(0,Math.round(x*255))),hasLight=process.argv.includes('lit')
function exportModel(path,viewer){
 const shade=viewer?read('tmp/shade'):null,lt=viewer?new Float32Array(shade.buffer,shade.byteOffset,shade.length/4):null
 const json={asset:{version:'2.0',generator:'河南老院 · 口述复原',extras:{units:'m',north:'-Z',revision:'第十九版 · 2010 年前后 · 尺寸为估算'}},scene:0,scenes:[{name:'童年的家',nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[],images:[],textures:[],materials:[],samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]};
 let chunks=[],cursor=0;
 function addbuf(b,target){let i=json.bufferViews.length,len=b.byteLength;
 json.bufferViews.push({buffer:0,byteOffset:cursor,byteLength:len,...(target?{target}:{})});chunks.push(Buffer.from(b.buffer,b.byteOffset,len));cursor+=len;if(len%4){chunks.push(Buffer.alloc(4-len%4));cursor+=4-len%4}return i}
 function accessor(a,componentType,type,dim,extra={}){return json.accessors.push({bufferView:addbuf(a,type==='SCALAR'?34963:34962),componentType,type,count:a.length/dim,...extra})-1}
 const materialNames={hallwood:"堂屋旧柜浅红棕木漆",dongfang:'东方红搪瓷牌',quilt:'菱格床垫',cob:'脱粒玉米芯',basin:'绿盆里的水',stoveTile:'灶面旧瓷砖',feather:'鸽子羽毛',zaojun:'灶王府木版画',warning:'小心灯火',roseTile:'门楼绛红釉砖',fruit:'果皮',jujube:'枣糕切面',bark:'老树皮',redGate:'旧红漆铁皮',awards:'小学奖状',tiger:'虎纹沙发垫',roofAge:'旧水泥',calendar:'七月挂历',mat:'麦圈编席',wheat:'麦粒',glaze:'老釉缸',water:'缸中水',smoke:'灶头烟痕',char:'烟熏顶',mint:'浅绿漆木',leather:'老皮革',clouds:'堂屋云景',crystal:'茶几透明玻璃',tile:'小灰瓦',yard:'砖院与青苔',brick:'红砖',grey:'青砖',pave:'室内铺砖',wood:'旧木',oak:'原木',red:'红棕漆木',paint:'绿漆木窗',iron:'旧铁',stone:'石灰砂浆',wet:'返潮墙面',wall:'白灰墙',rose:'牡丹花布',cement:'水泥砂浆',enamel:'挂车蓝漆',lacquer:'实木亮漆',landscape:'堂屋风景画',pine:'迎客松年画',leaf:'绿叶',twig:'树冠',check:'格子布',cloth:'棉布',glass:'窗玻璃',land:'院外黄土',screen:'窗纱'};
 let groups=new Map(),used=new Map();
 for(let i=0;i<items.length;i++){
 let name=items[i],flag=q[i*29+28],m=flag===2?'glass':flag===6?'crystal':mats[q[i*29+23]];
 if(!viewer&&((name.startsWith('院外')&&!/柿子树|榆树/.test(name))||flag===4))continue;
 if(!groups.has(name))groups.set(name,new Map);
 if(!used.has(m))used.set(m,used.size)
 if(!groups.get(name).has(m))groups.get(name).set(m,[]);
 groups.get(name).get(m).push(i);
 }
 // Every generated quad uses the same two triangles. Share the index prefix and
 // the zero-valued UVs for small vertex-lit parts across all mesh groups.
 const indicesByType=new Map(),zeroLight=new Map(),pureUV=new Map()
 function shared(array,cache,componentType,type,dim,extra={}){
  if(!cache.has(componentType))cache.set(componentType,addbuf(array,type==='SCALAR'?34963:34962))
  return json.accessors.push({bufferView:cache.get(componentType),componentType,type,count:array.length/dim,...extra})-1
 }
 const sizes=[...groups.values()].flatMap(g=>[...g.values()].map(a=>a.length))
 for(let wide of [false,true]){
  const n=Math.max(0,...sizes.filter(n=>(n*4>65534)===wide))
  if(!n)continue
  let a=wide?new Uint32Array(6*n):new Uint16Array(6*n)
  for(let i=0;i<n;i++){let b=i*4;a.set([b,b+1,b+2,b,b+2,b+3],i*6)}
  indicesByType.set(wide?5125:5123,addbuf(a,34963))
 }
 const sizeWhite=Math.max(...[...groups.values()].map(g=>g.get('white')?.length||0))
 if(sizeWhite)pureUV.set(5126,addbuf(new Float32Array(8*sizeWhite),34962))
 if(viewer)zeroLight.set(5123,addbuf(new Uint16Array(8*Math.max(...sizes)),34962))
 for(let key of used.keys()){
 let m={name:materialNames[key]||key,extras:{key},doubleSided:true};
 if(key==='crystal'){m.alphaMode='BLEND';m.pbrMetallicRoughness={baseColorFactor:[.53,.81,.83,.235],metallicFactor:.24,roughnessFactor:.067}}
 else if(key==='glass'){m.alphaMode='BLEND';m.pbrMetallicRoughness={baseColorFactor:[.84,.93,.96,.18],metallicFactor:.07,roughnessFactor:.15}}
 else{
 let png=['leaf','twig','screen'].includes(key);
 let image=read('tmp/'+key+(png?'.png':'.jpg')),index=json.images.length;
 json.images.push({name:key,mimeType:png?'image/png':'image/jpeg',bufferView:addbuf(image)});
 json.textures.push({source:index,sampler:0});
 m.pbrMetallicRoughness={baseColorTexture:{index},metallicFactor:key==='iron'?.38:key==='redGate'?.16:0,roughnessFactor:['cement','roofAge'].includes(key)?.985:['water','basin'].includes(key)?.068:key==='glaze'?.22:key==='redGate'?.87:key==='roseTile'?.23:['roseTile','stoveTile','redGate','red','iron','hallwood','lacquer','enamel','mint','glaze','water'].includes(key)?.39:.91};
 if(key=='screen')m.alphaMode='BLEND';else if(png){m.alphaMode='MASK';m.alphaCutoff=.42}
 }
 json.materials.push(m)
 }
 let num=0;
 for(let [name,sub] of groups){
 let primitives=[];
 for(let [key,indices] of sub){
 let n=indices.length;num+=2*n;
 let p=new Float32Array(12*n),uv=new Float32Array(8*n),c=new Uint8Array(16*n),lm=new Uint16Array(8*n),irr=new Uint8Array(16*n);
 let idx=n*4>65534?new Uint32Array(n*6):new Uint16Array(n*6),min=[1e6,1e6,1e6],max=[-1e6,-1e6,-1e6];
 for(let j=0;j<n;j++){
 const i=indices[j],base=i*29;let [x,y,w,h]=q.subarray(base+24,base+28);
 for(let k=0;k<4;k++){
 let v=4*j+k;
 for(let a=0;a<3;a++){
 let f=p[v*3+a]=q[base+k*3+a];min[a]=Math.min(min[a],f);max[a]=Math.max(max[a],f);
 c[v*4+a]=n8(q[base+20+a]**2.2);
 if(viewer)irr[v*4+a]=n8(lt[i*12+k*3+a]*.5*Math.max(1,q[base+20+a]));
 }
 c[v*4+3]=irr[v*4+3]=255;uv[v*2]=q[base+12+k*2];uv[v*2+1]=1-q[base+13+k*2];
 if(w>0){lm[v*2]=Math.round((x+.5+(k===1||k===2?w-1:0))*65535/3072);lm[v*2+1]=Math.round((y+.5+(k>=2?h-1:0))*65535/3072)}
 }
 let b=j*4;idx.set([b,b+1,b+2,b,b+2,b+3],6*j)
 }
 let at={POSITION:accessor(p,5126,'VEC3',3,{min,max}),TEXCOORD_0:key==='white'?shared(uv,pureUV,5126,'VEC2',2):accessor(uv,5126,'VEC2',2),COLOR_0:accessor(c,5121,'VEC4',4,{normalized:true})};
 if(viewer){at.TEXCOORD_1=lm.some(Boolean)?accessor(lm,5123,'VEC2',2,{normalized:true}):shared(lm,zeroLight,5123,'VEC2',2,{normalized:true});at._LIGHT=accessor(irr,5121,'VEC4',4,{normalized:true})}
 primitives.push({attributes:at,material:used.get(key),indices:shared(idx,indicesByType,n*4>65534?5125:5123,'SCALAR',1)})
 }
 json.scenes[0].nodes.push(json.nodes.push({name,mesh:json.meshes.push({name,primitives})-1,extras:{group:name}})-1)
 }
 json.buffers=[{byteLength:cursor}];let str=Buffer.from(JSON.stringify(json));str=Buffer.concat([str,Buffer.alloc((4-str.length%4)%4,32)]);
 let total=28+str.length+cursor,header=new Uint32Array([0x46546c67,2,total,str.length,0x4e4f534a]),bh=new Uint32Array([cursor,0x004e4942]);
 fs.writeFileSync(path,Buffer.concat([Buffer.from(header.buffer),str,Buffer.from(bh.buffer),...chunks]));
 console.log(path,total,'bytes',groups.size,'groups',num,'triangles')
}
if(hasLight){exportModel('dist/home.glb',true);for(let key of ['light']) sharp(read('tmp/'+key+'.raw'),{raw:{width:3072,height:3072,channels:3}}).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile('dist/'+key+'.jpg')}
else exportModel('tmp/童年的家-2010年河南老院.glb',false)
