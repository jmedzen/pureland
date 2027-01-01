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
// Three local reflection probes next to the actual crystal, brow and eaves.
// Trace through the empty space outside the gemstone. Its 14-sided interior
// is integrated per view in the fragment shader.
float3 windowLight(uint room){
    return normalize(room==2?float3(-.836,.743,.608):float3(-.52,.783,.714));
}
float3 openAir(float3 d,uint room){
    float up=smoothstep(-.61f,.93f,d.y);
    float3 sky=mix(float3(1.41,.681,.268),float3(.306,.724,1.79),up);
    // Large reflected daylight sources and the warm light of the canopy.
    float3 key=windowLight(room);
    float3 edge=normalize(float3(.919,.214,.521));
    sky+=float3(8.1,7.16,5.79)*powr(saturate(dot(d,key)),109.f)
       +float3(3.87,5.971,7.84)*powr(saturate(dot(d,edge)),187.f);
    sky+=float3(1.9,1.25,.819)*powr(1.-abs(d.y+.014)*.95,25.f);
    return sky;
}
float3 panorama(device const packed_float3 *positions, device const float4 *colours,
                constant Job &job, primitive_acceleration_structure accel, uint i, thread uint &seed){
    uint layer=i/(job.x*job.y);
    uint2 xy=uint2(i%job.x,(i/job.x)%job.y);
    float2 jitter=float2(random01(seed),random01(seed));
    float3 centre=layer==0?float3(0,.02+.42*.408,.5+.42*.266):
                  layer==1?float3(0,.02+.42*.773,.5+.42*.244):float3(.417,.277,.475);
    // Moving figures carry their radiance with them. Use positions just
    // outside the flower, brow and lowest petals, all in model space.
    if(job.room==1)centre=layer==0?float3(0,.45,.366):
                         layer==1?float3(0,.809,.208):float3(.351,-.232,.338);
    if(job.room==2)centre=layer==0?float3(0,.472,.292):
                         layer==1?float3(0,.789,.162):float3(.223,.184,.333);
    intersector<triangle_data> test;
    test.assume_geometry_type(geometry_type::triangle);test.force_opacity(forced_opacity::opaque);
    float3 sum=0;
    for(uint j=0;j<job.spp;j++){
        float2 u=fract(float2((float(j)+.5)/job.spp,float(reverse_bits(j))*2.3283064365e-10)+jitter);
        float2 angle=((float2(xy)+u)/float2(job.x,job.y)-.5f)*float2(tau,tau*.5f);
        float3 dir=float3(sin(angle.x)*cos(angle.y),sin(angle.y),cos(angle.x)*cos(angle.y));
        float3 src=centre,weight=1;
        float eps=.000042;
        for(uint b=0;b<5;b++){
            auto hit=test.intersect(ray(src,dir,eps,3.f),accel);
            if(hit.type==intersection_type::none){
                sum+=weight*openAir(dir,job.room);
                break;
            }
            uint f=hit.primitive_id;
            float4 material=colours[f];
            int code=int(material.w+.5);
            src+=dir*hit.distance;
            if(code==22&&layer==0){src+=dir*eps;continue;}
            float3 a=positions[3*f],e1=float3(positions[3*f+1])-a,e2=float3(positions[3*f+2])-a;
            float3 N=cross(e1,e2);
            if(dot(N,N)<1.e-26f)break;
            N=normalize(N);
            if(dot(dir,N)>0)N=-N;
            src+=N*eps;
            float3 colour=clamp(material.rgb,.012f,.978f);
            bool metal=code==0||code==10;
            bool crystal=code==2||code==21||code==22;
            bool pearl=code==6;
            if(code==7){sum+=weight*colour*float3(4.86,4.19,2.74);break;}
            if(b==0)sum+=weight*colour*(crystal?.364f:.081f);
            float2 sample=float2(random01(seed),random01(seed));
            float3 key=windowLight(job.room);
            float3 L=normalize(key+cosine(key,sample)*.526);
            float NoL=saturate(dot(N,L));
            if(NoL>0){
                auto occluder=test.intersect(ray(src,L,eps,3.f),accel);
                if(occluder.type==intersection_type::none){
                    float3 halfV=normalize(L-dir);
                    float h=powr(saturate(dot(N,halfV)),metal?81.f:32.f);
                    sum+=weight*float3(1.49,1.18,.91)*NoL*(colour*(metal?.185f:.828f)+h*(metal?colour*5.07:float3(.188)));
                }
            }
            float3 diffuse=cosine(N,float2(random01(seed),random01(seed)));
            float fresnel=powr(saturate(1.f+dot(dir,N)),5.f);
            if(metal||random01(seed)<(crystal?.493f:pearl?.197f:.047f)+fresnel*.47f){
                dir=normalize(mix(reflect(dir,N),diffuse,metal?.092f:crystal?.032f:.29f));
                weight*=metal?mix(colour,float3(1),fresnel)*.873:float3(.883);
            }else{
                dir=diffuse;weight*=colour*.732;
            }
            if(max(weight.x,max(weight.y,weight.z))<.009)break;
        }
    }
    return sum/float(job.spp);
}
// Trace the whole shrine (including the figure on the opposite porch).
// The path epsilon is smaller than a thread of the ceremonial scarf.
// Two-sided surfaces use the more open hemisphere so that a folded sleeve
// cannot turn black when its winding reverses at the opposite shoulder.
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
  if(job.mode==5){
    dst[i].flux=float4(panorama(positions,colours,job,accel,i,seed),1);
    dst[i].lobe=0;
    return;
  }
  float2 scramble=float2(random01(seed),random01(seed));
  float4 p=sites[i].position,n=sites[i].normal;
  float3 N=length(n.xyz)>.01?normalize(n.xyz):float3(0,1,0);
  float eps=.000112*p.w;
  intersector<triangle_data> test;
  test.assume_geometry_type(geometry_type::triangle);test.force_opacity(forced_opacity::opaque);
  float4 best=float4(0,0,0,-1);
  float keyVis=0;
  for(int side=0;side<2;side++){
    float3 radiance=0;
    float vis=0,direct=0;
    float3 normal=side==0?N:-N,orig=p.xyz+normal*eps;
    float3 key=windowLight(job.room);
    for(uint s=0;s<job.spp;s++){
      float2 u=fract(float2((float(s)+.5)/job.spp,float(reverse_bits(s))*2.3283064365e-10)+scramble);
      float3 rayDir=cosine(normal,u),a=orig,weight=1;
      float ao=0,light=0;
      auto rayLight=normalize(key+cosine(key,u.yx)*.67f);
      if(dot(normal,rayLight)>.0){
        auto shadow=test.intersect(ray(orig,rayLight,eps,3.f),accel);
        light=shadow.type==intersection_type::none?1.f:0.f;
      } else light=.41;
      for(uint bounce=0;bounce<3;bounce++){
        auto hit=test.intersect(ray(a,rayDir,eps,3.f),accel);
        if(hit.type==intersection_type::none){
          if(!bounce)ao=1;
          float3 sky=mix(float3(.97,.54,.28),float3(.379,.695,1.43),smoothstep(-.6f,.91f,rayDir.y));
          radiance+=sky*.687*weight;
          break;
        }
        if(!bounce)ao=.695*smoothstep(0.f,.064f*p.w,hit.distance)+.305*smoothstep(0.f,.303f*p.w,hit.distance);
        uint face=hit.primitive_id;
        float3 v0=positions[face*3],v1=positions[face*3+1],v2=positions[face*3+2];
        float3 plane=normalize(cross(v1-v0,v2-v0));
        if(dot(plane,rayDir)>0)plane=-plane;
        a=rayDir*hit.distance+a+plane*eps;
        float4 mat=colours[face];int kind=int(mat.w+.5);
        float3 reflected=clamp(mat.rgb,.007f,.92f);
        if(kind==7){radiance+=weight*reflected*1.55;break;}
        weight*=reflected*(kind==0?.69:.78);
        radiance+=weight*(kind==22?.68:kind==21?.38:.097);
        float3 l=normalize(key+cosine(key,float2(random01(seed),random01(seed)))*.63);
        if(dot(plane,l)>0.0){
          auto shadow=test.intersect(ray(a,l,eps,3.f),accel);
          if(shadow.type==intersection_type::none)radiance+=weight*float3(.928,.831,.69)*dot(plane,l);
        }
        rayDir=cosine(plane,float2(random01(seed),random01(seed)));
      }
      vis+=job.room==2?ao:.76*ao+.24*light;
      direct+=light;
    }
    float4 cur=float4(radiance,vis)/float(job.spp);
    if(cur.w>best.w){best=cur;keyVis=direct/float(job.spp);}
    if(cur.w>.793)break;
  }
  // In the blue hall a dedicated key-light visibility replaces the
  // middle bounce channel. Green is reconstructed at shading time.
  if(job.room==2)best.yz=float2(best.z,keyVis);
  dst[i].flux=best;dst[i].lobe=0;
}
