const sharp=require("sharp"),fs=require("fs")
fs.copyFileSync("tools/pine.jpg","tmp/pine.jpg")
fs.copyFileSync("tools/landscape.jpg","tmp/landscape.jpg")
fs.copyFileSync("tools/clouds.jpg","tmp/clouds.jpg")
function svg(n,w,h,b,bg,alpha=false){
const im=sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${bg}"/>${b}</svg>`));
return alpha?im.png().toFile("tmp/"+n+".png"):im.jpeg({quality:n==='awards'?85:93}).toFile("tmp/"+n+".jpg")
}
let f='';
for(let i=0;i<7;i++)f+=`<g transform="rotate(${i*51})"><path d="M0 0 Q38 -34 14 -93 Q-30 -56 0 0Z" fill="${i%2?'#a2a25c':'#477762'}"/><path d="M0 0 L14 -90" stroke="#d6b769" stroke-width="1.5"/></g>`
for(let j=0;j<4;j++)for(let i=0;i<8;i++)f+=`<g transform="rotate(${i*45+j*21}) scale(${1-j*.24})"><path d="M0 0Q-52 -34 -18 -58Q-9 -66 0 -59Q31 -69 30 -34Q28 -18 0 0" fill="${['#edbaaa','#e15053','#ad253b','#ffd59b'][j]}" stroke="#f4d3ac" stroke-width="2"/></g>`
svg('rose',512,512,[[128,128],[384,384],[128,384],[384,128]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(${x==y?1.28:.75})">${f}</g>`).join(''),'#a32c39');
// 近景用的印刷品。奖项、年月仅为示意，姓名校名留白。
const text=(x,y,t,size,c='#32261c',bold=400,anchor='middle',font='Noto Serif CJK SC')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="'+font+'" fill="'+c+'" font-weight="'+bold+'" text-anchor="'+anchor+'">'+t+'</text>'
const star=(x,y,r,color)=>'<polygon fill="'+color+'" points="'+Array.from({length:10},(_,i)=>[x+Math.sin(i*Math.PI/5)*r*(i%2?.398:1),y-Math.cos(i*Math.PI/5)*r*(i%2?.398:1)].join(',')).join(' ')+'"/>'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const stroke=(x,y,w,h,c,l)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="'+c+'" fill="none" stroke-width="'+l+'"/>'
const medal=(x,y,c)=>'<g transform="translate('+x+' '+y+')">'+loop(16,i=>'<ellipse cy="-19" rx="7" ry="19" fill="'+c+'" transform="rotate('+22.5*i+')"/>')+'<circle r="24" fill="#ffd76d"/>'+star(0,0,21,c)+'</g>'
const titles=['三好学生','学习标兵','优秀班干部','进步之星','优秀少先队员','学习积极分子','文明学生','优秀队员']
let atlas=''
for(let i=0;i<8;i++){
 const c=['#ad2420','#bd2c1b','#a71919','#c64021'][i%4],g=['#eec873','#efc16a','#ffd477','#ebbc53'][i%4]
 const rose=(x,y,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot})">${loop(6,j=>`<ellipse cx="0" cy="-13" rx="9" ry="15" fill="${j%2?c:'#d76558'}" stroke="#b76b30" stroke-width="1" transform="rotate(${j*60})"/>`)}<circle r="8" fill="#e2b54c"/></g>`
 const flourish=(x,y,flip)=>`<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M0 0Q55 63 130 25Q60 47 45 12Q30-16 66-25M0 0Q-19-29 7-43Q28-49 29-22" fill="none" stroke="#f3d78f" stroke-width="7"/><path d="M0 5Q12-26 34-38M25 4Q58-3 72-35" fill="none" stroke="#904d2d" stroke-width="2"/>${rose(10,-1,10)}${rose(42,20,-20)}</g>`
 let year=['二〇〇七','二〇〇八','二〇〇九','二〇一〇'][Math.floor(i/2)]
 let writing=text(266,122,'奖',85,g,900)+text(537,122,'状',85,g,900)+medal(400,88,g)+text(132,223,'________ 同学：',28,'#5a3022',500,'start')+text(400,277,'在本学期的学习中，表现突出，被评为',25,'#45261b')+text(400,340,titles[i],42,'#3e2118',700)+text(247,399,'特发此状，以资鼓励。',26,'#472c1f')+text(603,453,year+'年'+(i%2?'一':'六')+'月',21,'#4c2a20')
 let bg=`<defs><radialGradient id="a${i}" cx="50%" cy="55%" r="65%"><stop offset="0%" stop-color="#f8db81"/><stop offset="55%" stop-color="#edac4b"/><stop offset="96%" stop-color="${c}"/></radialGradient></defs><rect width="800" height="554" fill="url(#a${i})"/>`
 let lines=stroke(12,12,776,530,'#e5ad59',3)+stroke(27,27,746,500,'#eac989',8)+stroke(43,43,714,468,'#f5d794',2)
 let decoration=flourish(87,467,1)+flourish(713,467,-1)+`<g transform="translate(400 505)"><path d="M0 0Q-90 -70 -119 -10Q-103 25 -8 4Q-37 30 -69 35L-37 45L-4 21L0 7L4 21L37 45L69 35Q37 30 8 4Q103 25 119 -10Q90 -70 0 0" fill="${c}" stroke="#edbf61" stroke-width="4"/><ellipse rx="17" ry="13" fill="${c}" stroke="#f8db91" stroke-width="3"/></g>`
 atlas+='<g transform="translate('+(i%2)*800+' '+Math.floor(i/2)*554+')">'+bg+lines+writing+decoration+'</g>'
}
svg('awards',1600,2216,atlas,'#fff2ad')
async function almanac(){
 let header=await sharp('tools/landscape.jpg').resize(924,542,{fit:'cover'}).jpeg().toBuffer()
 let c=rect(0,0,960,1360,'#faf0d4')+rect(0,0,960,38,'#882723')+rect(0,38,960,12,'#d89b4b')+'<image x="18" y="57" width="924" height="542" href="data:image/jpeg;base64,'+header.toString('base64')+'"/>'
 c+=rect(18,601,924,9,'#a22d22')+text(180,717,'2010',85,'#aa2417',900)+text(466,724,'7',125,'#b21c0c',900)+text(560,712,'月',48,'#b21c0c',700)+text(765,664,'庚寅年  虎年',31,'#7b2b1a',700)+text(760,708,'J U L Y',30,'#7a5031',600)
 let lunar='二十 廿一 廿二 廿三 廿四 廿五 小暑 廿七 廿八 廿九 六月 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 大暑 十四 十五 十六 十七 十八 十九 二十 廿一'.split(' ')
 for(let k=0;k<7;k++)c+=rect(18+k*132,751,129,54,k%6?'#4f4b3e':'#ad2318')+text(82+132*k,790,'日一二三四五六'[k],33,'#fff6de',700)
 for(let k=0;k<35;k++){
  let col=k%7,x=19+132*col,y=808+Math.floor(k/7)*101
  c+=stroke(x,y,130,100,'#c9b593',1.3)
  if(k<4)continue
  c+=text(x+65,y+62,k-3,55,col%6?'#241f1d':'#b8210e',700)+text(x+65,y+91,lunar[k-4],22,[10,26].includes(k)?'#c32118':'#685337')
 }
 c+=rect(17,1321,925,16,'#ab2c1d')
 const png=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="960" height="1360">'+c.replace(' href=',' xlink:href=')+'</svg>')).png().toBuffer()
 await sharp(png).composite([{input:header,left:18,top:57}]).jpeg({quality:94}).toFile('tmp/calendar.jpg')
}
almanac()
fs.copyFileSync('tools/zaojun.jpg','tmp/zaojun.jpg')
svg('warning',864,352,'<path stroke="#9c301e" stroke-width="6" fill="none" d="M14 15h836v322H14z"/>'+text(432,244,'小心灯火',184,'#321f18',700),'#de5030')
// 榆树小枝与单片柿叶共用透明贴图，用左右两套 UV 采样。
fs.copyFileSync("tools/canopy.png","tmp/twig.png")
svg("leaf",128,128,'<path d="M64 128Q-24 75 64 0Q150 80 64 128" fill="#dedcba"/><path stroke="#a4b579" stroke-width="2" d="M64 126V8"/>','none',true)
let buf=Buffer.alloc(512*512*4)
for(let i=0;i<512*512;i++){let j=i*4;buf[j]=85;buf[j+1]=99;buf[j+2]=94;buf[j+3]=(i%4===0||Math.floor(i/512)%4===0)?202:3}
sharp(buf,{raw:{width:512,height:512,channels:4}}).png().toFile("tmp/screen.png")

svg("stoveTile",512,512,'<rect x="5" y="5" width="502" height="502" fill="#d7d5c9"/><path d="M8 12H502M12 8V503" stroke="#f2f0e5" stroke-width="3"/><path d="M507 8V507H8" fill="none" stroke="#b3b0a5" stroke-width="5"/>', "#938d7d");

// 小四轮机罩的搪瓷铭牌。型号尚不明确，只复原三个字，四角的铆钉另建。
{
 let scars=''
 for(let j=0;j<260;j++){
  let x=(j*139.5)%643,y=(j*7.17+j*j*.766)%220,r=((2407*j)%114)/65
  scars+='<circle opacity=".38" fill="'+(j%3?'#48231c':'#c28c63')+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 }
 svg('dongfang',648,224,`
  <rect x="6" y="6" width="636" height="212" rx="22" fill="#d8b07b"/>
  <rect x="13" y="13" width="622" height="198" rx="17" fill="#8e2417"/>
  <g transform="translate(19,0) skewX(-8)" font-family="Noto Serif CJK SC" font-weight="900" font-size="175" text-anchor="middle" letter-spacing="6">
    <text x="328" y="180" fill="#431c12">东方红</text>
    <text x="325" y="175" fill="#ffe9af">东方红</text>
  </g>${scars}`, '#805233')
}
