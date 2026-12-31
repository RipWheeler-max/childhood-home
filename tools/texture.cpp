#include "base.h"
V brick(float u,float v,string const&name,float n){
 bool yard=name=="yard",tile=name=="pave",ground=yard||tile;
 float x=u*(yard?59:12),y=v*(yard?140:tile?24:40);
 float low=fb(x*.21,y*.17,99),mid=fb(x*.4,y*.34,11,5),small=fb(x*6,y*5,43,4,.72);
 float a=x+.025*mid+.011*small+n*.004,b=y+.03*mid+.019*small+.008*n;
 int row=floor(b);a+=.5*(row&1)+.072*(R(0,row,3)-.5);int col=floor(a);
 float rk=R(col,row,98),ri=R(col,row,13),rj=R(col,row,123),w=frac(a),h=frac(b);
 float bevel=.019+.014*rk+.009*small,dx=.5-abs(w-.5)-bevel,dy=(.5-abs(h-.5))*(ground?.5:.30)-bevel;
 float edge=max(dx,dy)<0?-sqrt(dx*dx+dy*dy):min(dx,dy);
 edge+=bevel-(ground?.013:.017)-(ri-.5)*.011-.007*small-.004*n;
 float p=10*n+small*14+low*9+mid*12;
 V c=V{150,90,65}+V{69,50,39}*(ri-.5)+V{7,30,29}*(rj-.5);
 if(name=="grey")c=V{117,114,108}+V{61,62,63}*(ri-.5)+V{27,12,1}*(rj-.5);
 if(yard)c=V{166,106,80}+V{49,47,45}*(ri-.5)+V{23,6,-12}*(rk-.5);
 if(tile)c=V{167,103,75}+V{30,27,26}*(ri-.5)+V{27,14,4}*(rk-.5);
 float f=fb(x*1.9+ri*12,y*.9+rk*25,17,4,.72);
 c=mix(c,V{76,62,53},ss(.26,.57,f*.51+(ri<.15?.26:0)+.14*small+.17*mid)*.43);
 c=mix(c,V{195,177,150},ss(.12,.47,mid*.4+low*.27+.33*f+.19*small+.12*n+max(0.f,.5f-rj)*.38)*(ground?.47:.64));
 float dir=dx<dy?(w<.5?1:-.75):(h>.5?1:-1),lip=ss(.039,.004,edge)*ss(-.004,.011,edge);
 c=c+V{1,.97,.89}*(p+f*16+lip*dir*(ground?32:25)-ss(.035,-.004,edge)*18+n*14);
 V j=(ground?V{76,66,53}:V{135,126,115})+W*(p+22*n-18*ss(-.018,0,edge)-ss(-.009,.003,edge)*10);
 c=mix(j,c,ss(-.005,.006,edge));
 if(ground){float wear=ss(.07,.49,low*.6+mid*.4+f*.37+small*.19);c=mix(c,V{103,75,58}+W*(p*.65+15*small),wear*.68);c=c*(1-.16*ss(.13,.43,f+mid*.3));}
 if(yard){
 float X=u*14.62-5.95,Z=(1-v)*17.325,d=min(min(7.13f-abs(X-1.36f),Z-.26f),17.235f-Z);
 if(Z>2.12&&Z<8.59)d=min(d,abs(X-3.16f));
 if(Z>11.115&&Z<14.74)d=min(d,abs(X+4.60f));
 if(X<3.68)d=min(d,abs(Z-(X>-3.11?11.15f:14.725f)));
 if(Z>11.15&&Z<14.725)d=min(d,abs(X+3.11f));
 float wet=ss(1.85,-.25,d)*.66+.54*low+.4*mid+.22*f+.26*small+.46*ss(.038,-.012,edge);
 float green=ss(.42,.87,wet+n*.14),felt=ss(.52,1.2,wet+n*.24);
 c=c*(1-.22*ss(.07,.63,wet));c=mix(c,V{75,84,39}+V{35,38,18}*(n*.9+small*.72+f)+V{18,20,11}*felt,green*(.72+.26*felt));
 }
 return c;
}
V surf(const string&m,float x,float y,float n){
 if(m=="yard"||m=="brick"||m=="grey"||m=="pave")return brick(x,y,m,n);
 float f=fb(99*x,99*y,27,4,.75),b=fb(3*x,3*y,67,7,.71),q=fb(x*13,y*13,7,5,.68),l=25*b+14*f+16*n+18*q;
 // 麦圈为压一挑一的斜纹编席，窄篾上保留纵向纤维。
 if(m=="bark"){
  float u=22*x+fb(x*3,y*1.8,33,5)*.755+.18*q;
  float line=fb(u*1.83,y*4.8,76,4),deep=ss(.22,.47,line+.27*f+.16*q);
  return V{110,96,78}+W*(21*q+12*b+29*f+18*n-56*deep+32*fb(u*6,y*13,3,3))+V{0,12,9}*ss(.23,.45,b);
 }
 if(m=="fruit"){
  float dot=fb(x*98,y*90,22,3),bloom=ss(.21,.53,q*.33+.31*b+.6*f);
  return V{240,227,188}+W*(n*15+f*10+dot*7+q*14-ss(.37,.61,dot)*66)+V{12,16,26}*bloom;
 }
 if(m=="jujube"){
  float d=fb(x*105,y*89,3,3);
  return V{196,126,68}+W*(f*28+n*36+q*18+d*33-76*ss(.26,.48,d+.26*q)-63*ss(.18,.37,b*.48+.54*q+.2*f));
 }
 if(m=="mat"){
  float u=32*(x+y)+.048*q+.023*f,v=32*(x-y)+.05*b+.02*f;
  int i=floor(u),j=floor(v);bool up=(i+j)&1;
  float across=up?frac(u):frac(v),along=up?frac(v):frac(u);
  float reed=up?R(i&63,0,17):R(0,j&63,31);
  float rib=noise((up?u:v)*14,.49*(up?v:u),69);
  float shade=34*(reed-.5)+rib*24+q*15+14*b+7*n+17*sin(across*M_PI)+13*sin(along*M_PI)-44*pow(abs(along*2-1),3)-66*ss(.38,.5,abs(across-.5));
  return V{183,142,88}+V{1,.94,.71}*shade;
 }
 if(m=="wheat"){
  // 从不同方向叠放的饱满麦粒，每粒都有腹沟、尖端和亮边。
  const float u=x*86,v=y*86;
  int a=floor(u),d=floor(v);
  V result=V{116,66,27}+W*(n*23+b*15+q*26);
  float highest=-1;
  for(int i=a-2;i<=a+2;i++)for(int j=d-2;j<=d+2;j++){
   int I=(i+86)%86,J=(j+86)%86;
   float order=R(I,J,4);if(order<highest)continue;
   float dx=u-i-.14-.72*R(I,J,71),dy=v-j-.15-.7*R(I,J,42),theta=6.28*R(I,J,65),c=cos(theta),s=sin(theta);
   float L=(c*dx+s*dy)/(.91+.27*R(I,J,21)),T=(c*dy-s*dx)/(.52+.13*R(I,J,29));T*=1+.15*L;
   float ell=L*L+T*T;
   if(ell>1)continue;
   float crease=abs(T-.09*L*L+.06);
   float t=R(I,J,9),slit=ss(.14,.02,crease)*ss(.94,.61,abs(L));
   float value=32*sqrt(1-ell)-47*ell+31*T-44*slit*(t>.32?1:0)+35*(R(I,J,11)-.5)+11*n;
   result=V{211,154,76}+V{1,1,.81}*value+V{10,16,23}*t;
   highest=order;
  }
  return result+W*(b*7+q*7);
 }
 if(m=="smoke"){
  // 从旧白灰过渡到经年积下的烟垢，柴火上方略浅，顶板附近最重。
  float plume=ss(.34,.12,abs(x-.673+.055*b))*.17;
  float soot=ss(.28,.984,y+plume*.33+.14*b+.045*q+.013*f);
  float streak=.36*fb(46*x,2.3*y,8,5);
  V lime=V{245,244,235}+W*(l*.31+min(0.f,b-.05f)*14);
  V warm=mix(lime,V{163,144,121},ss(.018,.71,soot));
  return mix(warm,V{46,41,34},sat(ss(.34,1.08,soot)+ss(.81,1.,y)*streak))+W*(.36*l+4*f);
 }
 if(m=="char")return V{51,44,36}+W*(.62*l+f*11+13*n+6*fb(x*1.7,y*27,95));
 if(m=="glaze"){
  float shine=ss(.925,.996,cos(2*M_PI*(x+.001*q-.04)))*.61+ss(.996,1,cos(2*M_PI*(x+.002*f+.11)))*.53;
  float rings=sin(184*y+.37*q)*4;
  return V{96,57,35}+W*(shine*(46+19*b)+l*.28+5*rings*.32)+V{1,.58,.29}*(fb(x*72,y*3,5)*13+ss(.6,.83,y)*12);
 }
 if(m=="water"){
  float dx=x-.51,dy=y-.5,rad=sqrt(dx*dx+dy*dy);
  float u=x+.006*f+.008*sin(79*rad),v=y+.006*f+.012*sin(84*rad);
  float sky=ss(.04,.19,u)*ss(.64,.61,u)*ss(.8,.77,v)*ss(.32,.36,v);
  float bars=ss(.03,.09,abs(frac(u*4.7)-.5))*ss(.035,.093,abs(frac(v*6.7+.13)-.5));
  return (V{79,97,90}+V{101,110,120}*sky*(.38+.58*bars)+W*(7*sin(rad*84+3*q)+5*q+f*2))*(1-.63*ss(.39,.505,rad));
 }
 if(m=="roseTile"){
  float vein=fb(3*x+f,5*y+b,165,5);
  float cloud=ss(.13,.47,vein+q*.22+f*.24);
  return V{101,21,18}+W*(n*5+q*9+b*7+f*5+cloud*18)+V{20,8,4}*vein;
 }
 if(m=="redGate"){
  float flakes=ss(.08,.46,.46*q+.65*b+.22*f+n*.22+.18*fb(x*25,y*2,117));
  V base=V{147,34,26}+V{1,.83,.66}*(7*b+f*12+q*9+n*9+9*fb(85*x,y*8,38));
  return mix(base,V{91,42,23}+W*(27*n+l*.33)+V{47,19,6}*ss(.12,.47,f+q*.4),flakes);
 }
 // 现浇砂浆没有划分砖块。低频抹痕与散落的细骨料、砂眼分开计算。
 if(m=="roofAge"||m=="cement"){
  bool roof=m=="roofAge";
  float w=fb(x*5.2,y*6.1,81,5,.58),t=fb(x*38+y*4,y*41,93,4,.63);
  float grit=fb(x*236,y*221,38,3,.56),r=R(int(floor(x*1514)),int(floor(y*1514)),70)-.5;
  float wear=ss(-.33,.30,.54*q-.26*w+.38*t+.15*f);
  float sand=grit*.76+.51*n+.21*r+.1*f,stone=ss(.235,.49,sand);
  float hole=ss(.277,.49,-sand+.055*t);
  float sweep=noise(23*x+11*y,76*y+3.8f*w,99);
  float pore=(11+13*wear)*grit+21*n+8*r+(11+24*wear)*stone-(24+37*wear)*hole;
  float weather=10*b+9*w+6*q+7*t+5*f+3*sweep-13*ss(.28,.6,w+.26*b+.11*n);
  return (roof?V{156,155,150}:V{169,167,160})+W*(weather+pore)+V{6,1,-6}*(stone+.48f*wear-.36f);
 }
 if(m=="tiger"){
  float u=abs(frac(x+.015*q)-.5)*2,v=y+.021*fb(3*x,y*4,59)+.066*u*u;
  float a=abs(frac(10*v+1.32*u+.34*b+.06*f)-.5);
  float b2=abs(frac(5*v-2.7*u+.45*b+.062*q)-.5);
  float stripes=ss(.186,.104,a)*ss(.1,.49,u+.12*q)+ss(.062,.012,b2)*ss(.31,.87,u);
  V c=mix(V{209,132,55},V{247,210,145},ss(.82,.18,u+.15*q));
  c=mix(c,V{58,34,20},min(1.f,stripes));
  return c+W*(33*n+9*f+11*b+10*q+4*sin(x*920));
 }

 if(m=="enamel")return mix(V{68,118,127}+W*(.55*l),V{154,93,58}+W*l,ss(.3,.51,.5*q+.23*f+n*.21+.48*b));
 if(m=="lacquer"){float k=fb(76*x+4*b,2*y,88,5,.64);return V{156,45,32}+V{1,.81,.57}*(k*32+l*.28+6*sin(423*x+14*k)+21*b);}
 if(m=="mint"){
   float t=fb(x*68+b*3,y*2,92,6),p=fb(x*6,y*2,18,5,.58);
   return V{161,200,164}+W*(f*6+l*.285+8*t+7*p+n*4)+V{11,-6,-13}*ss(.35,.76,.6*p+q*.5+t*.27);
 }
 if(m=="leather")return V{112,64,42}+W*(b*19+q*9+n*25+10*f+6*fb(x*80,y*75,56));
 if(m=="white")return W*255;
 if(m=="wet"||m=="wall"){
 // 保留白灰底色。下沿溅泥、肩手摩擦、零星返碱和刷灰的重叠分别出现。
 float Y0=4*y,rag=fb(44*x,27*y,316,5,.63),splash=fb(x*100,y*18,872,4,.63);
 float shade=ss(.94,.35,Y0+.29*q+.19*b+.108*rag);
 float rub=ss(.48,.02,abs(Y0-1.09f+.28f*q+.21f*rag))*ss(.09,.42,-b+.31*q+.14*rag);
 float drip=ss(.17,.55,splash+.22*q)*ss(2.50,3.30,Y0+.55f*b+.28f*rag);
 float patch=ss(.15,.51,.46*b+.61*q+.39*rag+.17*n);
 float crust=.31*q+.56*f+.30*rag+.18*b+n*.27+.27*shade+.16*rub;
 float pit=ss(.43,.55,crust)*ss(.045,.32,rag+.3*b+.48*shade+.26*rub);
 float ash=13*patch+shade*(29+19*rag+21*splash)+rub*(19+31*rag)+11*drip;
 V c=V{246,245,239}+W*(l*.30+5*rag+4*splash-ash)+V{3,0,-7}*(rub+.66*shade+patch*.38);
 c=mix(c,V{158,148,130}+W*(14*b+15*f+13*n),pit*.82);
 if(m=="wall")return c;
 float X=x*4,Y=y*4-.18,t=.235+.32*fb(X*1.5,Y*1.4,967,7,.69)+.24*noise(X*5,Y*1.5,23)+.14*noise(X*70,Y*70);
 float k=sat(.52*ss(.9,-.05,Y)+.53*ss(t+.06,t-.03,Y)+.24*ss(.19,0,Y));
 float stain=ss(.46,.60,k*.62+.29*q+.38*b+.38*f+n*.29)*k;
 return mix(c,V{111,109,99}+W*(l*1.4),k*.62)+W*(-34*stain+ss(.33,.43,q+f*.3)*k*41);
 }
 // 同沙发的红漆偏暖提亮，细木纹透漆，局部留下日晒后的浅色。
 if(m=="hallwood"){
  float xx=x+.021f*fb(x*4,y*1.7,3,5,.5)+.004f*fb(x*16,y*6,79,3);
  float bands=fb(xx*23,y*1.2,47,5,.55),grain=fb(xx*155,y*4,62,4,.65);
  float pore=sin(494*xx+bands*9+4*b),fade=ss(.2,.65,.36*b+.62*q+.27*f);
  return V{182,75,50}+V{1,.79,.61}*(bands*37+grain*27+pore*6+l*.30+8*b)+V{18,16,12}*fade;
 }
 if(m=="wood"||m=="oak"||m=="red"||m=="paint"){
 float xx=x+.038*fb(x*4,y*1.8,3,5,.49)+.004*fb(x*20,y*9,79,3);
 float g=fb(xx*64,y*2,47,6,.57),k=fb(xx*297,y*5,62,4,.61);
 V c=m=="wood"?V{139,82,50}:m=="oak"?V{154,107,65}:m=="red"?V{140,64,36}:V{67,118,119};
 c=c+V{1,.858,.71}*(g*38+k*24+sin(310*xx+g*9+q*1.5)*6+l*.48+14*fb(x*12,y*1.8,44));
 return m=="red"?c:mix(c,V{181,161,128}+W*l,ss(.23,.54,.47*b+.29*q+.45*f+.25*g+n*.15)*.31);
 }
 if(m=="iron")return mix(V{64,81,83}+W*l,V{147,77,37}+W*(l-18),ss(.19,.48,.35*q+.54*b+.52*f+n*.35+.19*fb(x*61,y*4,33))*.59);
 if(m=="check"){
 V c={177,191,181};float a=frac(x*10),s=frac(y*10);c=mix(c,V{49,84,103},.43*(a<.43)+.41*(s<.43));if(a<.06||s<.06)c=c*.72;if(abs(a-.66)<.019||abs(s-.66)<.019)c=V{183,123,104};return c+W*(n*36+f*8+q*8);}
 if(m=="cloth")return V{220,213,195}+W*(n*26+b*8+q*4+f*5+7*sin(x*1332)+6*sin(y*1332));
 return (m=="tile"?V{95,96,98}:m=="stone"?V{151,142,123}:V{152,130,95})+W*(l+f*9+n*10);
}
int main(){for(string m:{"hallwood","fruit","jujube","bark","roseTile","roofAge","redGate","tiger","mat","wheat","smoke","char","glaze","water","mint","leather","cement","enamel","lacquer","yard","brick","grey","pave","white","wall","wet","wood","oak","paint","red","iron","check","cloth","tile","stone","land"}){
 int n=m=="wheat"?1536:m=="cement"?1024:m=="roofAge"?1536:m=="mat"?1024:m=="yard"?3072:m=="brick"?1536:m=="white"?8:m=="wood"||m=="iron"?768:m=="pave"||m=="grey"||m=="wall"||m=="wet"?1024:512;
 vector<Pixel>pix(n*n);
 #pragma omp parallel for schedule(dynamic)
 for(int i=0;i<n;i++)for(int j=0;j<n;j++){
  float x=(j+.5f)/n,y=1-(i+.5f)/n,gr=R(j,i,119)-.5;
  // 拼接区交叠采样同一片砂浆。边缘没有突变，磨损也不会出现矩形边线。
  const bool slab=m=="cement"||m=="roofAge";
  float u=slab||m=="wall"||m=="wet"?ss(.79,1,x):0,v=slab?ss(.76,1,y):0;
  auto line=[&](float a){V col=surf(m,x,a,gr);return u>0?mix(col,surf(m,x-1,a,gr),u):col;};
  V col=line(y);
  if(v>0)col=mix(col,line(y-1),v);
  pix[i*n+j]=pack(col);
 }
 save(m+".rgb",pix);
}}
