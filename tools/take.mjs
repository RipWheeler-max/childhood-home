import {gateZ} from '../dist/layout.js'
import {sample,duration} from '../dist/take.js'
import {writeFileSync} from 'node:fs'
const fps=30
// 与网页公用同一份时序，导出相机的世界坐标和镜头参数。
const frames=Array.from({length:duration*fps},(_,i)=>sample(i/fps,16/9))
writeFileSync('tmp/take.json',JSON.stringify({fps,frames,gateZ}))

