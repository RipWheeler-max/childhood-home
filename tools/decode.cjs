const sharp=require('sharp'),fs=require('fs');
(async()=>{for(let f of fs.readFileSync('tmp/materials','utf8').trim().split('\n')){
 let {data,info}=await sharp('tmp/'+f+(['leaf','screen','twig'].includes(f)?'.png':'.jpg')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 fs.writeFileSync('tmp/'+f+'.pix',Buffer.concat([new Uint8Array(new Uint32Array([info.width,info.height]).buffer),data]))
}})()
