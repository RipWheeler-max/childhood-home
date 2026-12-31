const sharp=require('sharp'),fs=require('fs');
(async()=>{
// 灰鸽的细覆羽，按纬线错缝，羽缘留一条浅边。
const n=384,tau=Math.PI*2,bird=Buffer.alloc(n*n*3)
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 const x=i/n,y=j/n,r=10*y,a=22*x+Math.floor(r)*.5+Math.sin(x*tau*5)*.07
 const t=a-Math.floor(a)-.5,b=Math.max(0,1-4*t*t),l=r%1-.48*Math.sqrt(b)
 const stroke=Math.cos(3*tau*(l-Math.abs(t)*.8)),tip=Math.exp(-65*(l-.37)**2)
 const k=232+8*stroke+10*Math.cos(a*tau*3)+16*tip-18*Math.exp(-50*(l-.475)**2)+6*Math.sin(a*240+j*362)
 bird.fill(Math.max(0,Math.min(255,k)),(j*n+i)*3,(j*n+i+1)*3)
}
await sharp(bird,{raw:{width:n,height:n,channels:3}}).jpeg({quality:89}).toFile('tmp/feather.jpg')
for(let f of fs.readdirSync("tmp").filter(f=>f.endsWith('.rgb'))){let b=fs.readFileSync('tmp/'+f),n=Math.sqrt(b.length/3);await sharp(b,{raw:{width:n,height:n,channels:3}}).jpeg({quality:f==='roofAge.rgb'?78:f==='cement.rgb'?80:n>2000?76:n>=1536?84:86,mozjpeg:n>=1024}).toFile('tmp/'+f.replace('.rgb','.jpg'))}})()

// 绿盆里是露天的水，窗格只在灶屋水缸里出现。
const surface=Buffer.alloc(384*384*3)
for(let y=0;y<384;y++)for(let x=0;x<384;x++){
 const u=x/384-.5,v=y/384-.5,d=Math.hypot(u,v),r=Math.hypot(u+.363,v-.007)
 const caustic=4*Math.sin(121*r+Math.sin(12*v))+2*Math.cos(167*r+Math.sin(22*u))
 const edge=1-.57*Math.pow(Math.min(1,d*2),6)
 for(let i=0;i<3;i++)surface[(y*384+x)*3+i]=([35,128,103][i]+caustic+v*8)*edge
}
sharp(surface,{raw:{width:384,height:384,channels:3}}).jpeg({quality:90}).toFile('tmp/basin.jpg')

// 菱格绗缝和脱粒后的玉米芯。用可重复的纹样表现针脚、细棉纱和穗轴孔。
function swatch(name,w,h,colorAt) {
 const out=Buffer.alloc(w*h*3)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=colorAt(i/w,j/h,i,j)
  for(let k=0;k<3;k++)out[(j*w+i)*3+k]=Math.min(255,Math.max(0,a[k]))
 }
 return sharp(out,{raw:{width:w,height:h,channels:3}}).jpeg({quality:91,chromaSubsampling:'4:4:4'}).toFile('tmp/'+name+'.jpg')
}
const frac=x=>x-Math.floor(x), grain=(i,j)=>frac(Math.sin(i*12.93+j*35.61)*8952.26)-.5
swatch('quilt',512,512,(u,v,x,y)=>{
 const a=Math.abs(frac(5*(u+v))-.5),b=Math.abs(frac(5*(u-v))-.5),d=Math.min(a,b)
 const pull=36*Math.exp(-d*d*820)+18*Math.exp(-(a*a+b*b)*110)
 const hem=d<.015&&frac((a+b)*15)<.51?8:0
 const cotton=grain(x,y)*8+2*Math.sin(x*1.54)*Math.cos(y*3.1)
 const l=cotton-pull-hem+9*Math.sin(Math.PI*a)*Math.sin(Math.PI*b)
 return [239+l,230+l,210+l]
})
swatch('cob',224,320,(u,v,x,y)=>{
 const row=Math.floor(v*26),col=Math.floor(u*14+row*.5)
 const a=2*frac(14*u+row*.5)-1,b=2*frac(v*26)-1
 const k=a*a+b*b*.85+grain(x,y)*.2,light=grain(col,row)*35+grain(x,y)*22
 const pit=k<.22?-69:k<.47?-34:k<.79?25:-8
 return [185+pit+light,108+pit+light,66+pit*.73+light*.75]
})
