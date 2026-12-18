#include <metal_stdlib>
#include <metal_raytracing>
using namespace metal;
using namespace metal::raytracing;

constant float tau=6.28318530718;
constant float3 sun=float3(-0.53219350061,0.41534973526,-0.73773618274);
constant float3 sunRGB=float3(2.42,2.136,1.759);
struct Job { uint mode,x,y,z,spp,offset,room; };
struct Record { float4 flux,lobe; };
struct Site {float4 position,normal;};
uint permute(uint n){
    n=(n^(n>>16))*0x7feb352du;n=(n^(n>>15))*0x846ca68bu;
    return n^(n>>16);
}
float random01(thread uint &seed){
    seed=seed*747796405u+2891336453u;
    uint h=((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u;
    return float((h >> 22u) ^ h) * 2.3283064365e-10;
}
float3 cosine(float3 N,float2 u) {
    const float3 X=normalize(cross(abs(N.y)>.97?float3(1,0,0):float3(0,1,0),N));
    const float3 Z=cross(N,X);
    float a=tau*u.x;
    return (X*cos(a)+Z*sin(a))*sqrt(u.y)+N*sqrt(1-u.y);
}
float3 sky(float3 d){
    float h=clamp(d.y,0.f,1.f),g=max(dot(d,sun),0.f);
    float3 blue=mix(float3(.115,.665,1.83),float3(.017,.167,.864),smoothstep(.082f,.99f,h));
    float3 rim=mix(float3(.452,1.122,1.648),blue,smoothstep(-.06f,.221f,h));
    float ring=exp(-abs(.981f-g)*624.f);
    return rim+float3(1.,.786,.314)*(.099*pow(g,23.f)+.556*pow(g,281.f)+13.4*pow(g,8220.f)+.049*ring);
}
// Three diffuse surface events. At each hit explicitly sample the sun. Other
// illumination enters through the sky, gold, stone, leaves, water and lamps.
// Only the environment capture includes direct sky on a miss; probes store
// visibility separately so that switching bounce off keeps direct lighting.
kernel void traceEnvironment(
  device const packed_float3 *positions [[buffer(0)]],
  device const float4 *colours [[buffer(1)]],
  device const Site *sites [[buffer(2)]],
  device Record *dst [[buffer(3)]],
  constant Job &job [[buffer(4)]],
  primitive_acceleration_structure accel [[buffer(5)]],
  uint tid [[thread_position_in_grid]]){
  uint i=tid+job.offset;
  uint seed=permute(i+1);
  float2 scramble=float2(random01(seed),random01(seed));
  uint3 cell=uint3(i%job.x,(i/job.x)%job.y,i/(job.x*job.y));
  float3 coord=(float3(cell)+.5)/float3(job.x,job.y,job.z);
  float3 origin=(coord-.5)*float3(54,21,54)+float3(0,9.30,0);
  float3 normal=float3(0,1,0);
  int kind=0;
  if(job.mode==1){
    float2 xz=(coord.xy-.5)*54;
    float y=.039;
    if(abs(xz.x)<19.5 && abs(xz.y-20.4)<4.49)y=.573;
    if(abs(xz.x)<19.7 && abs(xz.y+20.4)<5.41)y=.89;
    if(abs(abs(xz.x)-19.3)<4.51 && abs(xz.y)<13.49)y=.58;
    if(max(abs(xz.x),abs(xz.y))<12.366)y=-.261;
    if(abs(xz.y)<1.46 && abs(xz.x)<12.57)y=.161+.66*saturate((12.5-abs(xz.x))/9.45);
    if(length(xz)<3.06)y=.859;
    origin=float3(xz.x,y,xz.y);
  }
  if(job.mode==2)origin=float3(0,3.74,6.7);
  if(job.room>0){
    if(job.mode==0)origin=(coord-.5)*float3(42,22,42)+float3(0,9.76,0);
    if(job.mode==1){
      float2 xz=(coord.xy-.5)*42.f;
      origin=float3(xz.x,.067,xz.y);
    }
    if(job.mode==2)origin=job.room==1?float3(0,3.04,5.87):job.room==2?float3(0,3.13,2.47):float3(0,2.93,3.82);
  }
  if(job.mode==3){
    origin=sites[i].position.xyz;
    normal=sites[i].normal.xyz;
    kind=int(sites[i].position.w+.5);
    normal=dot(normal,normal)<.1?float3(0,1,0):normalize(normal);
  }
  float3 radiance=0,firstMoment=0;
  float open=0,energy=0;
  intersector<triangle_data> test;
  test.assume_geometry_type(geometry_type::triangle);
  test.force_opacity(forced_opacity::opaque);
  if(job.room>0&&job.mode==1){
    // Sample the actual raised landing, each individual tread and the
    // original water plane. Skip column bases, furniture and fine inlays.
    // The fractional material tag is set only on receiver meshes.
    float lo=.00006f;
    bool retried=false;
    for(uint j=0;j<16;j++){
      auto surface=test.intersect(ray(origin,float3(0,-1,0),lo,1.86f),accel);
      if(surface.type==intersection_type::none){
        if(retried)break;
        // A texel on a radial seam can fall between two rounded triangles.
        // Repeat the test slightly off that seam, within the same texel.
        origin.xz+=float2(.0003f,-.0006f);
        retried=true;lo=.00006f;continue;
      }
      float material=colours[surface.primitive_id].w;
      if(fract(material)>.2f){
        origin.y+=((int(material)==20)?.032f:.067f)-surface.distance;
        break;
      }
      lo=surface.distance+.00006f;
    }
  }
  intersector<triangle_data> shadow;
  shadow.assume_geometry_type(geometry_type::triangle);
  shadow.force_opacity(forced_opacity::opaque);
  shadow.accept_any_intersection(false);
  for(uint sample=0;sample<job.spp;sample++){
    // Cranley-Patterson rotation of a Hammersley point set per receiver
    float2 u=fract(float2((float(sample)+.5)/job.spp,float(reverse_bits(sample))*2.3283064365e-10)+scramble);
    float3 d, p=origin;
    if(job.mode==0){
      float a=tau*u.x,b=u.y*2-1,r=sqrt(max(0.f,1-b*b));
      d=float3(cos(a)*r,b,sin(a)*r);
    } else if(job.mode==2){
      float2 uv=coord.xy+(u-.5)/float2(job.x,job.y);
      float a=(uv.x-.5)*tau,b=(uv.y-.5)*.5*tau;
      d=float3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
    } else {
      float3 N=normal;
      if(job.mode==3&&(kind==5||kind==12)&&random01(seed)<.5)N=-N;
      d=cosine(N,u);p+=N*.006;
    }
    float3 firstDirection=d;
    float3 result=0,throughput=1;
    for(int bounce=0;bounce<4;bounce++){
      auto hit=test.intersect(ray(p,d,.0025,180.f),accel);
      if(hit.type==intersection_type::none){
        if(bounce==0){
          open+=job.mode==0?max(0.f,4*d.y):1.f;
          if(job.mode==2)result=sky(d);
        }else result+=throughput*min(float3(2.2),sky(d))*.57;
        break;
      }
      if(bounce==3)break;
      uint face=hit.primitive_id;
      float3 a=positions[3*face], b=positions[3*face+1], c=positions[3*face+2];
      float3 N=normalize(cross(b-a,c-a));
      if(dot(d,N)>0)N=-N;
      p=p+hit.distance*d+N*.0032;
      float4 mat=colours[face];
      int model=int(mat.w+.5);
      bool metalSurface=model==0||model==10||model==11;
      bool thin=model==5||model==12;
      float3 albedo=min(mat.xyz,float3(.84));
      bool jewel=(model>=21&&model<=27);
      bool through=jewel||model==2||model==3;
      bool noble=model==21||model==22;
      // Intrinsic colours of the seven jewels contribute radiance on the
      // sheltered side too. Keep each energy term in linear scene units.
      if(through||model==28)result+=throughput*albedo*(jewel?.31f:.22f);
      if(model==7){
        result+=throughput*albedo*4.55;
        break;
      }
      if(metalSurface)albedo*=.61;
      if(thin)albedo*=1.11;
      float3 L=normalize(sun+float3(random01(seed)-.5,random01(seed)-.5,random01(seed)-.5)*.041);
      float nL=dot(N,L);
      if(nL>0||thin||through){
        float3 visibility=1;
        float3 point=p+(nL<0?-.009f:0.f)*N;
        for(uint j=0;j<5;j++){
          auto blocker=shadow.intersect(ray(point,L,.002,160.f),accel);
          if(blocker.type==intersection_type::none)break;
          float4 filter=colours[blocker.primitive_id];
          int code=int(filter.w+.5);
          if(code==2||code==3||(code>=21&&code<=27)){
            visibility*=mix(float3(.22),sqrt(max(filter.rgb,float3(0))),.64f);
            point+=L*(blocker.distance+.003);
          }else{visibility=0;break;}
        }
        result+=visibility*throughput*albedo*sunRGB*max(nL,-.45f*nL)*(through?.48f:1.f);
      }
      if(through&&random01(seed)<(noble?.22f:.64f)){
        // Parallel exit approximation for thin gem bodies. The interactive
        // close view traces the exit through the actual crown planes.
        p+=d*.0045-N*.0072;
        throughput*=mix(float3(.3),sqrt(albedo),.71f);
        continue;
      }
      if(noble)metalSurface=true;
      if(model==20){
        d=reflect(d,N);
        throughput*=float3(.49,.716,.787);
      }else{
        if(thin&&random01(seed)<.22){N=-N;p+=N*.008;}
        float3 scatter=cosine(N,float2(random01(seed),random01(seed)));
        d=metalSurface&&random01(seed)<.65?normalize(mix(reflect(d,N),scatter,.265f)):scatter;
        throughput*=albedo;
      }
    }
    result=min(max(result,float3(0)),float3(7.5));
    float lum=dot(result,float3(.2126,.7152,.0722));
    radiance+=result;energy+=lum;firstMoment+=lum*firstDirection;
  }
  dst[i].flux=float4(radiance,open)/job.spp;
  dst[i].lobe=float4(firstMoment/max(energy,.0001f),energy/job.spp);
}
