#include<bits/stdc++.h>
using namespace std;
struct V{
float x=0,y=0,z=0;
V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
V operator*(float b)const{return{x*b,y*b,z*b};}
V operator/(float b)const{return *this*(1/b);}
};
V W{1,1,1};
V cross(V a,V b){return {a.y*b.z-b.y*a.z,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V norm(V a){return a/max(.000001f,sqrtf(dot(a,a)));}
float sat(float x){return clamp(x,0.f,1.f);}
template<typename T>T mix(T a,T b,float t){return a+(b-a)*t;}
float ss(float a,float b,float x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
unsigned hash32(unsigned x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
float R(int a,int b,int j=0){return hash32(263201593u*a+1140221623u*b+308901901u*j)/4294967296.f;}
float noise(float x,float y,int s=0){
int a=floor(x),b=floor(y);x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y);
return mix(mix(R(a,b,s),R(a+1,b,s),x),mix(R(a,b+1,s),R(a+1,b+1,s),x),y)-.5f;
}
float fb(float x,float y,int s=0,int oct=5,float f=.62){
float r=0,m=1;for(int i=0;i<oct;i++){r+=noise(x,y,i+s)*m;float a=x*1.72+y*1.11;y=1.72*y-1.11*x;x=a;m*=f;}return r;
}
float frac(float a){return a-floorf(a);}
struct Pixel{uint8_t r,g,b;};
Pixel pack(V a){auto q=[](float v){return (uint8_t)clamp(v+.5f,0.f,255.f);};return {q(a.x),q(a.y),q(a.z)};}
template<class T>void save(string n,vector<T>&v){ofstream f("tmp/"+n,ios::binary);f.write((char*)v.data(),v.size()*sizeof(T));}
template<class T>void load(string n,vector<T>&v){ifstream f("tmp/"+n,ios::binary|ios::ate);assert(f);v.resize(f.tellg()/sizeof(T));f.seekg(0);f.read((char*)v.data(),v.size()*sizeof(T));}
