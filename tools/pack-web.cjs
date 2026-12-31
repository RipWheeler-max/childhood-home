// Build a transfer-efficient runtime GLB; the uncompressed original remains the downloadable model.
// Keep every accessor, primitive, transform and UV unchanged. Only re-encode large embedded images.
const fs=require('node:fs'),zlib=require('node:zlib'),sharp=require('sharp')
async function main(){
 const b=fs.readFileSync('dist/home.glb'),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n)),bin=b.subarray(28+n)
 const fmt='EXT_texture_webp'
 j.extensionsRequired=[fmt];j.extensionsUsed=[fmt]
 const webp=new Set()
 const map=new Map(j.images.map(i=>[i.bufferView,i]))
 const chunks=[];let offset=0,rawPixels=0,webPixels=0
 for(let i=0;i<j.bufferViews.length;i++){
  const v=j.bufferViews[i],image=map.get(i)
  let bytes=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)
  if(image){
   let m=await sharp(bytes).metadata();rawPixels+=m.width*m.height
   const max=image.name==='yard'?2304:['awards','clouds','pine','landscape','calendar','zaojun'].includes(image.name)?1536:1024
   if(bytes.length>6500){
    // Leave the transparent screen and leaf silhouettes lossless.
    const alpha=image.mimeType==='image/png',doc=['awards','calendar','warning','zaojun','clouds','landscape','pine'].includes(image.name)
    const candidate=await sharp(bytes).resize({width:max,height:max,fit:'inside',withoutEnlargement:true})
     .webp({quality:doc?91:82,lossless:alpha,effort:5}).toBuffer()
    if(candidate.length<bytes.length){bytes=candidate;image.mimeType='image/webp';webp.add(image);m=await sharp(bytes).metadata()}
   }
   webPixels+=m.width*m.height
  }
  v.byteOffset=offset;v.byteLength=bytes.length;chunks.push(bytes);offset+=bytes.length
  if(offset%4){const pad=Buffer.alloc(4-offset%4);chunks.push(pad);offset+=pad.length}
 }
 for(const t of j.textures){
  if(!webp.has(j.images[t.source]))continue
  t.extensions={[fmt]:{source:t.source}}
  delete t.source
 }
 j.buffers[0].byteLength=offset
 let data=Buffer.from(JSON.stringify(j));if(data.length%4)data=Buffer.concat([data,Buffer.alloc(4-data.length%4,32)])
 const header=Buffer.alloc(28);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+data.length+offset,8);header.writeUInt32LE(data.length,12);header.writeUInt32LE(0x4e4f534a,16)
 const bh=Buffer.alloc(8);bh.writeUInt32LE(offset,0);bh.writeUInt32LE(0x004e4942,4)
 const raw=Buffer.concat([header.subarray(0,20),data,bh,...chunks]),compressed=zlib.gzipSync(raw,{level:9})
 fs.writeFileSync('dist/home.web.glb.gz',compressed)
 console.log(JSON.stringify({originalBytes:b.length,packedBytes:compressed.length,decodedBytes:raw.length,originalTexturePixels:rawPixels,packedTexturePixels:webPixels,rawTextureMiB:Math.round(rawPixels*4/1048576),packedTextureMiB:Math.round(webPixels*4/1048576)}))
}
main().catch(e=>{console.error(e);process.exit(1)})
