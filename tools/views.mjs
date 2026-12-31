import {spots,memories as first,more,extra,closeups,details16,windowViews} from '../dist/places.js';
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
const memories=[...Object.values(first),...Object.values(more),...Object.values(extra),...Object.values(closeups),...Object.values(details16),...Object.values(windowViews)]
const positions=[...spots,...Object.values(memories),{x:-4.19,y:.439,z:9.36,yaw:0,pitch:0,fov:80,gain:1.102},{x:3.861,y:.881,z:2.981,yaw:0,pitch:0,fov:80,gain:2.11}]
for(let [t,w,h,aa,idx,over,flat] of [['yardWater',1024,512,2,positions.length-2,0],['crock',1024,512,2,positions.length-1,0],['cover',2048,1200,2,2,0,1],['sky',2048,1024,1,2,0],...spots.map((s,i)=>[s.id,i==2||i===spots.length-1?4096:3072,i==2||i===spots.length-1?2048:1536,i==2||i===spots.length-1?2:1,i,i===spots.length-1?1:0]),...Object.values(memories).map((v,i)=>[v.id,3072,1536,2,spots.length+i,0]),['roofs',4096,2048,2,spots.length-1,2]]){
 if(process.argv.length>2&&!process.argv.slice(2).includes(t))continue
 let {x,y,z,yaw,pitch,fov,gain}=positions[idx];
 execFileSync('tmp/baker',over?['over',''+over]:[],{input:[t,w,h,aa,x,y,z,yaw,pitch,flat?fov:0,gain].join(' ')+'\n',stdio:['pipe','inherit','inherit']});
 let p='tmp/'+t+'.raw',img=sharp(fs.readFileSync(p),{raw:{width:w,height:h,channels:3}});
 if(flat)await img.clone().jpeg({quality:94}).toFile('tmp/童年的家-2010年砖院.jpg')
 await img.webp({quality:flat?80:86}).toFile('dist/v/'+t+'.webp')
 fs.rmSync(p)
}
