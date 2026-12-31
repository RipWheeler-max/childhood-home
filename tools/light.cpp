#include "base.h"
#include <omp.h>
struct alignas(16) Ray{V o;float tnear;V d;float time,tfar;unsigned mask,id,flags;V n;float u,v;unsigned pid,geom,inst,pad[9];};
extern "C" {
void* rtcNewDevice(const char*);void* rtcNewScene(void*);void* rtcNewGeometry(void*,unsigned);
void* rtcSetNewGeometryBuffer(void*,unsigned,unsigned,unsigned,size_t,size_t);
unsigned rtcAttachGeometry(void*,void*);void rtcCommitGeometry(void*);void rtcCommitScene(void*);
void rtcIntersect1(void*,Ray*,void*);void rtcOccluded1(void*,Ray*,void*);
}
void* scene;int over=0,samples=44;
struct UV{float u,v;UV operator+(UV b)const{return{u+b.u,v+b.v};}UV operator*(float a)const{return{a*u,a*v};}};
struct Face{
 V p[4];UV uv[4];V col;float mat,x,y,w,h,flag;
 V normal()const{return norm(cross(p[1]-p[0],p[3]-p[0]));}
 V pos(float u,float v)const{return mix(mix(p[0],p[1],u),mix(p[3],p[2],u),v);}
 UV sample(const Ray&r)const{int i=r.pid%2?2:0;return uv[i]*(1-r.u-r.v)+uv[i+1]*r.u+uv[(i+2)%4]*r.v;}
};
struct Shade{V col[4];};
struct Color{uint8_t r,g,b,a;operator V()const{return V{float(r),float(g),float(b)}/255;}};
struct Tex{
 int w,h;vector<Color>v;
 Tex(string m){ifstream f("tmp/"+m+".pix",ios::binary);assert(f);f.read((char*)&w,4);f.read((char*)&h,4);v.resize(w*h);f.read((char*)v.data(),v.size()*4);}
 int alpha(UV p){return v[clamp(int((1-frac(p.v))*h),0,h-1)*w+clamp(int(frac(p.u)*w),0,w-1)].a;}
 V sample(UV p){
 float x=frac(p.u)*w-.5,y=(1-frac(p.v))*h-.5;int i=floor(x),j=floor(y);x-=i;y-=j;
 int a=(i+w)%w,b=(i+1)%w,c=((j+h)%h)*w,d=((j+1)%h)*w;
 return mix(mix<V>(v[c+a],v[c+b],x),mix<V>(v[d+a],v[d+b],x),y);
 }
};
constexpr int N=3072;
vector<Face>F;vector<Shade>L;vector<Tex>T;vector<V>A(N*N);
V sun=norm({-.58f,.961f,.72f}),sX=norm(cross(sun,{0,1,0})),sY=cross(sun,sX);
bool baking=false;

void init(){
 load("quads",F);L.resize(F.size());ifstream f("tmp/materials");string n;while(f>>n)T.emplace_back(n);
 vector<uint8_t>m;load("masks",m);
 void* dev=rtcNewDevice("threads=8");scene=rtcNewScene(dev);void*g=rtcNewGeometry(dev,0);
 V*vs=(V*)rtcSetNewGeometryBuffer(g,1,0,0x9003,12,F.size()*4);
 unsigned*idx=(unsigned*)rtcSetNewGeometryBuffer(g,0,0,0x5003,12,F.size()*2);
 for(int i=0;i<F.size();i++){
  for(int j=0;j<4;j++)vs[4*i+j]=F[i].p[j];
  bool skip=F[i].flag==2||(baking&&(F[i].flag==6||F[i].flag==8))||(over&&((m[i]&3)>=over||F[i].flag==4));
  for(int j:{0,1,2,2,3,0})*idx++=skip?0:4*i+j;
 }
 rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcCommitScene(scene);
}
Ray trace(V o,V d,float dist=90,bool alpha=true){
 Ray r{o,.0006f,d,0,dist,~0u,0,0,{},0,0,~0u,~0u,~0u};
 for(int k=0;k<64;k++){
  rtcIntersect1(scene,&r,nullptr);
  if(!alpha||r.geom==~0u)break;
  auto&f=F[r.pid/2];if(f.flag!=3||T[int(f.mat)].alpha(f.sample(r))>122)break;
  r.tnear=r.tfar+.001;r.tfar=dist;r.geom=r.pid=~0u;
 }return r;
}
bool shadow(V o,V d,float dist){
 // 通过叶片透明部分的阳光继续投射，在地面留下树叶的斑驳光影。
 return trace(o,d,dist,true).geom!=~0u;
}
V illum(V p,V n,int count,float phase,int mode=0){
 if(mode==2)return{.71,.77,.88};
 if(mode==5)return{.72,.739,.71};
 if(mode==4)return{1.08,1.04,.97};
 if(mode==3){
 float a=abs(dot(n,sun)),v=shadow(p+sun*.06,sun,4.5)?0:1;
 return W*(.54+.22*phase)+V{.65,.57,.45}*(.48*a+v*.79);
 }
 V t=norm(cross(n,abs(n.y)>.95?V{1,0,0}:V{0,1,0})),b=cross(n,t),org=p+n*(mode==1?.011:.0018);
 float co=dot(n,sun),lit=0,sky=0,close=0,open=0,bounce=0,phi=2*M_PI*phase;
 if(co>0){
  int nr=count>=16?8:3;
  for(int i=0;i<nr;i++){
   float a=phi+i*2.39996f,r=sqrtf((i+.3f)/nr)*.017f;
   if(trace(org,sun+sX*(cosf(a)*r)+sY*(sinf(a)*r),50).geom==~0u)lit+=1.f/nr;
  }
 }
 for(int i=0;i<count;i++){
  float u=(i+.22f+phase*.56f)/count,rad=sqrtf(u),a=phi+i*2.39996323f;
  V dir=t*(cosf(a)*rad)+b*(sinf(a)*rad)+n*sqrtf(1-u);
  Ray r=trace(org,dir,16,false);float d=r.tfar;
  if(r.geom==~0u)sky+=.69+.45*max(0.f,dir.y);
  else{
   V hit=org+dir*d;float light=dot(norm(r.n),sun);
   if(light>.025&&!shadow(hit+sun*.004,sun,24))bounce+=light*(F[r.pid/2].flag==3?.25:1);
  }
  close+=d/(d+.19f);open+=d/(d+1.66f);
 }
 sky/=count;close/=count;open/=count;bounce/=count;
 float ambient=.035+.148*open;
 V gi=V{1.013,1,.992}*ambient+V{.454,.524,.638}*sky+V{.225,.175,.135}*(1.71*bounce+.078);
 V out=gi*(close*close)+V{1.807,1.514,1.146}*(lit*max(0.f,co));
 return {sqrtf(out.x),sqrtf(out.y),sqrtf(out.z)};
}
void bake(){
 double start=omp_get_wtime();
 #pragma omp parallel for schedule(dynamic,6)
 for(int i=0;i<F.size();i++){
 auto&f=F[i];V n=f.normal();int w=f.w,h=f.h,X=f.x,Y=f.y;
 if(!w){
  V center=f.pos(.5,.5),c=illum(center,n,min(22,samples),R(i,22),f.flag);
  for(int j=0;j<4;j++){V d=center-f.p[j];L[i].col[j]=f.flag||dot(d,d)<.003?c:mix(c,illum(mix(f.p[j],center,.17),n,min(11,samples),R(j,i)),.71);}
  continue;
 }
 vector<V>pix(w*h);
 for(int j=0;j<h;j++)for(int k=0;k<w;k++){
  V p=f.pos(clamp(k/(w-1.f),.0005f,.9995f),clamp(j/(h-1.f),.0005f,.9995f));
  pix[j*w+k]=illum(p,n,samples,R(i,j,k));
 }
 for(int j=0;j<h;j++)for(int k=0;k<w;k++){
  V c=pix[j*w+k],sum={};float weight=0;
  for(int y=max(0,j-2);y<=min(h-1,j+2);y++)for(int x=max(0,k-2);x<=min(w-1,k+2);x++){
   V s=pix[y*w+x];float diff=dot(s-c,s-c);
   float a=1.f/((1.f+diff*22.f)*(1.f+(.4f*(x-k)*(x-k)+.4f*(y-j)*(y-j))));
   sum=sum+s*a;weight+=a;
  }
  A[(Y+j)*N+X+k]=sum/weight;
 }
 for(int j=-2;j<h+2;j++)for(int k=-2;k<w+2;k++)if(j<0||k<0||j>=h||k>=w)
 A[(Y+j)*N+X+k]=A[(Y+clamp(j,0,h-1))*N+X+clamp(k,0,w-1)];
 for(auto&c:L[i].col)c=W;
 }
 // 柿子和鸽子表面按共点平均漫反射，保留果萼和翅膀投下的阴影。
 using K=array<int,3>;
 map<K,pair<V,int>> smooth;
 auto key=[](V v){return K{int(round(v.x*10000)),int(round(v.y*10000)),int(round(v.z*10000))};};
 for(int i=0;i<F.size();i++)if(F[i].flag==9||F[i].flag==10)for(int j=0;j<4;j++){
  auto&v=smooth[key(F[i].p[j])];v.first=v.first+L[i].col[j];v.second++;
 }
 for(int i=0;i<F.size();i++)if(F[i].flag==9||F[i].flag==10)for(int j=0;j<4;j++){
  auto&v=smooth[key(F[i].p[j])];V val=v.first/v.second;
  L[i].col[j]=F[i].flag==9?val*1.109+V{.142,.106,.045}:val*1.15+V{.062,.065,.074};
 }
 vector<Pixel>rgb(N*N);for(int i=0;i<rgb.size();i++)rgb[i]=pack(A[i]*127.5);
 save("light.raw",rgb);save("shade",L);cerr<<"baked "<<F.size()<<" faces in "<<omp_get_wtime()-start<<" s\n";
}
V sky(V d){
 float s=sat(d.y);V c=mix(V{.99,.973,.873},V{.315,.611,.848},ss(-.08,.74,s));
 float t=1/(s+.085f),x=d.x*t,z=d.z*t,a=0,f=1,m=.53;
 for(int i=0;i<6;i++){a+=m*(noise(x*f,z*f,21+i)+.5);m*=.52;f*=2.13;}
 return mix(c,V{1.04,1.022,.98},ss(.47,.73,a)*(.85-.45*s))+V{.35,.29,.23}*powf(sat(dot(sun,d)),15);
}
V render(V o,V d,float gain,int dep=0){
 Ray r=trace(o,d);
 if(r.geom==~0u){
 if(over){
 V p=o+d*(-o.y/min(-.0001f,d.y));float x=max(0.f,abs(p.x-1.36f)-7.31f),z=max(0.f,abs(p.z-4.6585f)-12.6665f);
 return V{1,.975,.925}*(.91-.245*expf(-sqrtf(x*x+z*z)*1.42f));
 }
 return sky(d);
 }
 int id=r.pid/2,i=r.pid%2?2:0,j=i+1,k=(i+2)%4;auto&f=F[id];auto li=L[id].col;UV uv=f.sample(r);
 if(f.flag==6&&dep<3){
  V p=o+d*r.tfar,bounce={d.x,-d.y,d.z};
  if(abs(r.n.z)>abs(r.n.y)){
   bounce={d.x,d.y,-d.z};
   V inside=render(p+d*.003f,d,gain,dep+1),ref=render(p+bounce*.003f,bounce,gain,dep+1);
   return mix(inside*V{.84f,.79f,.71f}+V{.06f,.054f,.049f},ref*V{.88f,.86f,.79f},.245f+.46f*powf(1-abs(d.z),3));
  }
  V base=render(p+d*.004,d,gain,dep+1),mirror=render(p+bounce*.004,bounce,gain,dep+1);
  float fresnel=.13f+.61f*powf(1-abs(d.y),3);
  return mix(mix(base,V{.34,.57,.61},.093),mirror+V{.097,.143,.152},fresnel);
 }
 if(f.flag==5&&dep<3){
 V other=render(o+d*(r.tfar+.002f),d,gain,dep+1);float angle=abs(dot(d,norm(r.n)));
 return mix(other,V{.195,.224,.202}*gain,min(.82f,.33f/max(angle,.42f)));
 }
 V col=T[int(f.mat)].sample(uv)*f.col,light=li[i]*(1-r.u-r.v)+li[j]*r.u+li[k]*r.v;
 if(f.w){
 float x=f.x+(i?1-r.u-r.v:r.u+r.v)*(f.w-1),y=f.y+(i?1-r.v:r.v)*(f.h-1);
 int X=x,Y=y,p=Y*N+X;light=mix(mix(A[p],A[p+1],x-X),mix(A[p+N],A[p+N+1],x-X),y-Y);
 }
 V out=col*light*gain;
 if(f.flag==7&&dep<2&&!over){
  V p=o+d*r.tfar;
  float dr=p.x<0?.012f*sinf(122.f*sqrtf((p.x+4.625)*(p.x+4.625)+(p.z-9.369)*(p.z-9.369))):.009f*sinf(72.f*sqrtf((p.x-4.074)*(p.x-4.074)+(p.z-3.01)*(p.z-3.01)));
  V reflected=norm(V{d.x+dr,-d.y,d.z+dr*.61f});
  V mirror=render(p+reflected*.003,reflected,gain,dep+1);
  float f=.21f+.57f*powf(1-abs(d.y),3);
  out=mix(out+V{.066,.103,.121},mirror+V{.076,.115,.146},f);
 }
 if(over)out=mix(out,col*1.02,.47);
 else out=mix(out,V{.88,.87,.79},ss(7,26,r.tfar)*.58);
 auto curve=[](float x){return x>.84?.84f+.16f*(1-expf(-6.25f*(x-.84f))):x;};
 return {curve(out.x),curve(out.y),curve(out.z)};
}
int main(int argc,char**argv){
 baking=argc>1&&string(argv[1])=="bake";
 if(argc>2&&string(argv[1])=="over")over=atoi(argv[2]);init();
 if(argc>1&&string(argv[1])=="bake"){if(argc>2)samples=atoi(argv[2]);bake();return 0;}
 load("shade",L);vector<Pixel>p;load("light.raw",p);
 for(int i=0;i<p.size();i++)A[i]=V{float(p[i].r),float(p[i].g),float(p[i].b)}/127.5;
 int w,h,aa;float yaw,pitch,gain,fov;string tag;V pos;
 while(cin>>tag>>w>>h>>aa>>pos.x>>pos.y>>pos.z>>yaw>>pitch>>fov>>gain){
 vector<Pixel>canvas(w*h);float rad=M_PI/180;yaw*=rad;pitch*=rad;fov*=rad;
 V fwd={sinf(yaw)*cosf(pitch),sinf(pitch),-cosf(yaw)*cosf(pitch)},right={cosf(yaw),0,sinf(yaw)},up=cross(right,fwd);
 bool atm=tag=="sky";
 #pragma omp parallel for schedule(dynamic,3)
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
 V c={};for(int a=0;a<aa;a++)for(int b=0;b<aa;b++){
 float X=(i+(a+.5f)/aa)/w-.5f,Y=.5f-(j+(b+.5f)/aa)/h;V d;
 if(fov<.00001){float x=X*2*M_PI,y=Y*M_PI;d={sinf(x)*cosf(y),sinf(y),-cosf(x)*cosf(y)};}
 else d=norm(fwd+(right*(X*w/h)+up*Y)*(2*tanf(fov*.5)));
 c=c+(atm?sky(d):render(pos,d,gain));
 }
 canvas[j*w+i]=pack(c*(255.f/(aa*aa)));
 }
 save(tag+".raw",canvas);cerr<<tag<<" ";
 }
}
