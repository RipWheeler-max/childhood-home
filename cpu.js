// Perspective-correct CPU rasterizer for browsers without WebGL 2.
import {wallPrint} from './layout.js?v=19'
export function software(canvas,all,sky,lm,{mobile=false}={}){
 const ctx=canvas.getContext('2d',{alpha:false}),textures=new Map(),pi=Math.PI;
 function photo(texture){
  if(textures.has(texture))return textures.get(texture);
  const pic=texture.image,can=document.createElement('canvas'),w=can.width=pic.width,h=can.height=pic.height;
  const c=can.getContext('2d',{willReadFrequently:true});c.drawImage(pic,0,0);
  let obj={w,h,d:c.getImageData(0,0,w,h).data};textures.set(texture,obj);can.width=1;can.height=1;return obj
 }
 const light=photo(lm),sun=photo(sky),lw=light.w;
 let L=light.d;
 let list=[],paint,eye;
 for(let mesh of all){
  let g=mesh.geometry,m=mesh.material,attrib=g.attributes,mat=mesh.userData.key;
  if(mat==='glass')continue;
  const isTable=mat==='crystal';
  let tex=isTable?light:photo(m.uniforms.base.value),n=attrib.position.count;
  if(mat==='clouds')paint=tex;
  let p=attrib.position.array,uv=attrib.uv.array,lightUV=attrib.lmUV.array,col=attrib.tint.array,shade=attrib.irradiance.array;
  let faces=new Float32Array(n*10);
  for(let i=0;i<n;i++){
   let k=i*10;
   faces[k]=p[i*3];faces[k+1]=p[i*3+1];faces[k+2]=p[i*3+2];
   faces[k+3]=uv[i*2];faces[k+4]=uv[i*2+1];
   faces[k+5]=lightUV[i*2]/65535;faces[k+6]=lightUV[i*2+1]/65535;
   if(isTable){faces[k+3]=p[i*3];faces[k+4]=p[i*3+2];faces[k+5]=p[i*3+1]}
   for(let ch=0;ch<3;ch++)faces[k+7+ch]=Math.pow(col[i*4+ch]/255,.454545)*shade[i*4+ch]/127.5;
  }
  if(!g.boundingSphere)g.computeBoundingSphere();
  list.push({sphere:g.boundingSphere,mesh,tex,faces,n,alpha:mat==='leaf'||mat==='twig',screen:isTable?2:mat==='screen'?1:0})
 }
 list.sort((a,b)=>a.screen-b.screen||a.alpha-b.alpha);
 let w,h,img,depth,buf,mult,aerial,scale,X,Y,timer;
 const out=Array.from({length:6},()=>new Float64Array(11)),near=.04;
 const scratch=Array.from({length:5},()=>new Float64Array(11));
 function tri(a,b,c,tex,isLeaf,isScreen){
  if(a[1]>b[1]){let temp=a;a=b;b=temp}
  if(b[1]>c[1]){let temp=b;b=c;c=temp}
  if(a[1]>b[1]){let temp=a;a=b;b=temp}
  const x0=a[0],x1=b[0],x2=c[0],y0=a[1],y1=b[1],y2=c[1];
  let start=Math.max(0,Math.ceil(y0)),end=Math.min(h,Math.ceil(y2));
  if(start>=end||Math.max(x0,x1,x2)<0||Math.min(x0,x1,x2)>=w)return;
  let dx1=x1-x0,dx2=x2-x0,dy1=y1-y0,dy2=y2-y0;
  const det=dx1*dy2-dx2*dy1;if(Math.abs(det)<.005)return;
  const dv=-dy1/det,du=dy2/det;
  const zd=du*(b[2]-a[2])+dv*(c[2]-a[2]),ud=du*(b[3]-a[3])+dv*(c[3]-a[3]),vd=du*(b[4]-a[4])+dv*(c[4]-a[4]);
  const ld=du*(b[5]-a[5])+dv*(c[5]-a[5]),md=du*(b[6]-a[6])+dv*(c[6]-a[6]);
  const lm=a[5]>0,tw=tex.w,th=tex.h,T=tex.d;
  // 透视校正的逐顶点颜色，避免圆形物体上露出三角形明暗分界。
  const dr=du*(b[7]-a[7])+dv*(c[7]-a[7]),dg=du*(b[8]-a[8])+dv*(c[8]-a[8]),db=du*(b[9]-a[9])+dv*(c[9]-a[9]);
  const uSpan=dy1>0?dx1/dy1:0,loSpan=(dx2-dx1)/(dy2-dy1||1),mid=dx2/dy2;
  for(let y=start;y<end;y++){
   let py=y-y0,xx=x0+py*mid,xx2=y<y1?x0+py*uSpan:x1+(y-y1)*loSpan;
   let x=Math.max(0,Math.ceil(Math.min(xx,xx2))),max=Math.min(w,Math.ceil(Math.max(xx,xx2)));
   if(x>=max)continue;
   const u=((x-x0)*dy2-py*dx2)/det,v=(py*dx1-(x-x0)*dy1)/det,t=1-u-v;
   let iz=a[2]*t+b[2]*u+c[2]*v,uu=a[3]*t+b[3]*u+c[3]*v,vv=a[4]*t+b[4]*u+c[4]*v,lu=a[5]*t+b[5]*u+c[5]*v,lv=a[6]*t+b[6]*u+c[6]*v;
   let red=a[7]*t+b[7]*u+c[7]*v,green=a[8]*t+b[8]*u+c[8]*v,blue=a[9]*t+b[9]*u+c[9]*v;
   let offset=y*w+x;
   for(;x<max;x++,offset++,iz+=zd,uu+=ud,vv+=vd,lu+=ld,lv+=md,red+=dr,green+=dg,blue+=db){
    if(iz<=depth[offset])continue;
    const d=1/iz,U=uu*d,V=vv*d;
    const j=(((V-Math.floor(V))*th|0)*tw+((U-Math.floor(U))*tw|0))*4;
    if(isLeaf&&T[j+3]<103)continue;
    const k=offset*4;
    if(isScreen===2){
     if(V < -7.1){
      buf[k]=buf[k]*.78+18;buf[k+1]=buf[k+1]*.78+15;buf[k+2]=buf[k+2]*.78+11;continue
     }
     // 根据视点对水平玻璃面求镜像射线与北墙的交点。
     let H=lu*d,t=(wallPrint.z-V)/(V-eye.z),a=.17,R=91,G=139,B=143
     let x=(U+(U-eye.x)*t-wallPrint.x)/wallPrint.width+.5,y=1-(H+(eye.y-H)*t-wallPrint.y)/wallPrint.height
     if(paint&&t>0&&x>0&&x<1&&y>0&&y<1){
      let o=((y*paint.h|0)*paint.w+(x*paint.w|0))*4
      R=paint.d[o]*.83+16;G=paint.d[o+1]*.83+24;B=paint.d[o+2]*.83+25;a=.282
     }
     buf[k]=buf[k]*(1-a)+R*a;buf[k+1]=buf[k+1]*(1-a)+G*a;buf[k+2]=buf[k+2]*(1-a)+B*a
     continue
    }
    if(isScreen){buf[k]=buf[k]*.64+18;buf[k+1]=buf[k+1]*.64+21;buf[k+2]=buf[k+2]*.64+19;continue}
    depth[offset]=iz;
    let r=red*d,g=green*d,bv=blue*d;
    if(lm){
     // 光照贴图边缘已经留有两格，按四邻插值消除近看墙面时的色块。
     const fx=lu*d*lw-.5,fy=lv*d*lw-.5,ix=fx|0,iy=fy|0,dx=fx-ix,dy=fy-iy;
     const m=(iy*lw+ix)*4,n=m+4*lw;
     const A=(1-dx)*(1-dy)*.00784314,B=dx*(1-dy)*.00784314,C=(1-dx)*dy*.00784314,D=dx*dy*.00784314;
     r*=L[m]*A+L[m+4]*B+L[n]*C+L[n+4]*D;
     g*=L[m+1]*A+L[m+5]*B+L[n+1]*C+L[n+5]*D;
     bv*=L[m+2]*A+L[m+6]*B+L[n+2]*C+L[n+6]*D;
    }
    let fog=aerial?0:Math.max(0,Math.min(.61,(d-9)*.033)),gain=(1-fog)*mult;
    buf[k]=T[j]*(gain*r+aerial)+fog*224;buf[k+1]=T[j+1]*(gain*g+aerial)+fog*222;buf[k+2]=T[j+2]*(gain*bv+aerial)+fog*202;
   }
  }
 }
 function render(camera,v,drag,lighting){
  L=photo(lighting).d;eye=camera.position

  let limit=mobile?(drag?115000:520000):(drag?174000:1150000),ratio=Math.min(devicePixelRatio,Math.sqrt(limit/(innerWidth*innerHeight)));
  const W=Math.round(innerWidth*ratio),H=Math.round(innerHeight*ratio);
  if(W!==w||H!==h){
   canvas.width=w=W;canvas.height=h=H;img=ctx.createImageData(w,h);buf=img.data;depth=new Float32Array(w*h);
  }
  depth.fill(0);
  X=w*.5-.5;Y=h*.5-.5;scale=h*.5/Math.tan(camera.fov*pi/360);aerial=v.id==='overview'?.47:0;mult=v.gain*(1-aerial);
  camera.updateMatrixWorld(true);
  const view=camera.matrixWorldInverse,viewFan=view.clone();
  const M0=view.elements,fx=Math.hypot(scale,X),fy=Math.hypot(scale,Y)
  for(const {sphere,mesh,tex,faces:r,n,alpha,screen} of list){
   if(!mesh.visible)continue;
   const {x:cx,y:cy,z:cz}=sphere.center,rr=sphere.radius
   const dep=-(M0[2]*cx+M0[6]*cy+M0[10]*cz+M0[14])
   if(!mesh.userData.swing&&(dep+rr<near||Math.abs(M0[0]*cx+M0[4]*cy+M0[8]*cz+M0[12])*scale>X*dep+rr*fx+2||
     Math.abs(M0[1]*cx+M0[5]*cy+M0[9]*cz+M0[13])*scale>Y*dep+rr*fy+2))continue
   if(drag&&v.z<-.36&&mesh.userData.part.startsWith('院外')&&M0[10]>.55)continue
   const M=(mesh.userData.fan||mesh.userData.swing?viewFan.multiplyMatrices(view,mesh.matrixWorld):view).elements;
   for(let i=0;i<n*10;i+=40){
    let count=0,clip=0,ac=15;
    for(let k=0;k<4;k++){
     let j=i+k*10,p=scratch[k],x=r[j],y=r[j+1],z=r[j+2];
     p[0]=M[0]*x+M[4]*y+M[8]*z+M[12];
     p[1]=M[1]*x+M[5]*y+M[9]*z+M[13];
     p[2]=-(M[2]*x+M[6]*y+M[10]*z+M[14]);
     if(p[2]<near)clip++;
     let xx=p[0]*scale,yy=p[1]*scale;
     ac&=(xx< -w*.5*p[2]?1:0)|(xx>w*.5*p[2]?2:0)|(yy< -h*.5*p[2]?4:0)|(yy>h*.5*p[2]?8:0);
    }
    if(clip===4||ac)continue;
    for(let k=0;k<4;k++)for(let m=3;m<=9;m++)scratch[k][m]=r[i+k*10+m];
    for(let k=0;k<4;k++){
     let p=scratch[k],q=scratch[(k+3)%4];
     if(clip&&((p[2]>=near)!==(q[2]>=near))){
      let t=(near-q[2])/(p[2]-q[2]),a=out[count++];
      for(let m=0;m<10;m++)a[m]=q[m]+(p[m]-q[m])*t;
     }
     if(p[2]>=near)out[count++].set(p);
    }
    for(let k=0;k<count;k++){
     let p=out[k],s=1/p[2];p[0]=X+scale*s*p[0];p[1]=Y-scale*s*p[1];p[2]=s;
     for(let m=3;m<=9;m++)p[m]*=s;
    }
    for(let j=2;j<count;j++)tri(out[0],out[j-1],out[j],tex,alpha,screen);
   }
  }
  const yaw=v.yaw*pi/180,b=v.pitch*pi/180,cy=Math.cos(b),sy=Math.sin(b),S=sun.d;
  for(let y=0;y<h;y++){
   let Y0=(Y-y)/scale,vert=sy+Y0*cy,forw=cy-Y0*sy;
   for(let x=0;x<w;x++){
    let p=y*w+x,k=p*4;buf[k+3]=255;
    if(depth[p])continue;
    if(aerial){buf[k]=233;buf[k+1]=227;buf[k+2]=214;continue}
    let X0=(x-X)/scale,U=(yaw+Math.atan2(X0,forw))/(pi*2)+.5,V=.5-Math.atan2(vert,Math.hypot(X0,forw))/pi;
    let k0=(((V*sun.h)|0)*sun.w+((U-Math.floor(U))*sun.w|0))*4;
    buf[k]=S[k0];buf[k+1]=S[k0+1];buf[k+2]=S[k0+2]
   }
  }
  ctx.putImageData(img,0,0);

 }
 return render
}
