import {spots,memories,more,extra,closeups,details16,windowViews} from '../dist/places.js'
import {lens} from '../dist/optics.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
const views=[...spots.slice(0,-1),...[memories,more,extra,closeups,details16,windowViews].flatMap(Object.values)]
fs.mkdirSync('dist/stills',{recursive:true})
for(const p of views){
 if(process.argv.length>2&&!process.argv.slice(2).includes(p.id))continue
 for(const portrait of [true,false]){
  if(!portrait&&p.id==='yard')continue
  // 三个朝北机位为 20:9 手机留足横向视野，封面裁切时保留左右两端。
  const tall=['hall','hallCabinet','cloudView'].includes(p.id)
  const [w,h]=portrait?[960,tall?2160:1680]:[1792,1120]
  const target=p.id+(portrait?'-m':'')
  const yaw=portrait&&p.id==='yard'?12.7:p.yaw
  const fov=lens(p.id,p.fov,w/h)
  execFileSync('tmp/baker',[],{input:['sharpview',w,h,2,p.x,p.y,p.z,yaw,p.pitch,fov,p.gain].join(' ')+'\n'})
  const raw='tmp/sharpview.raw'
  await sharp(fs.readFileSync(raw),{raw:{width:w,height:h,channels:3}})
   .webp({quality:p.id==='yard'?80:86,effort:4}).toFile('dist/stills/'+target+'.webp')
  fs.rmSync(raw)
 }
 console.log(p.id)
}
