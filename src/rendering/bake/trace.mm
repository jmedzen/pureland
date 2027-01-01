// Build with Apple's Command Line Tools. Compiles the Metal library at runtime,
// so regenerating the data does not require a separately installed Metal SDK.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#include <algorithm>
#include <cstdio>
#include <string>
#include <cmath>
#include <stdexcept>

static void check(bool ok, const char *what, NSError *error=nil) {
    if(!ok) throw std::runtime_error(std::string(what)+(error?error.localizedDescription.UTF8String:""));
}
static NSString *str(const std::string &s){ return [NSString stringWithUTF8String:s.c_str()]; }
static id<MTLDevice> device;
static id<MTLCommandQueue> queue;
static id<MTLComputePipelineState> pipeline;
static id<MTLBuffer> load(const std::string &name) {
    NSData *d=[NSData dataWithContentsOfFile:str(name)];check(d.length>0,name.c_str());
    auto b=[device newBufferWithBytes:d.bytes length:d.length options:MTLResourceStorageModeShared];check(b!=nil,"load ");
    return b;
}
static id<MTLBuffer> buffer(size_t size) {
    auto b=[device newBufferWithLength:size options:MTLResourceStorageModeShared];check(b!=nil,"memory ");return b;
}
static void execute(id<MTLCommandBuffer> cmd) {
    [cmd commit];[cmd waitUntilCompleted];check(cmd.status==MTLCommandBufferStatusCompleted,"render ",cmd.error);
}
static id<MTLAccelerationStructure> build(id<MTLBuffer> triangles) {
    auto geom=[MTLAccelerationStructureTriangleGeometryDescriptor descriptor];
    geom.vertexBuffer=triangles;geom.vertexStride=12;geom.triangleCount=triangles.length/36;geom.opaque=YES;
    auto descriptor=[MTLPrimitiveAccelerationStructureDescriptor descriptor];
    descriptor.geometryDescriptors=@[geom];
    auto size=[device accelerationStructureSizesWithDescriptor:descriptor];
    auto scratch=[device newBufferWithLength:size.buildScratchBufferSize options:MTLResourceStorageModePrivate];
    auto accel=[device newAccelerationStructureWithSize:size.accelerationStructureSize];check(accel!=nil,"BVH ");
    auto cmd=[queue commandBuffer];auto b=[cmd accelerationStructureCommandEncoder];
    [b buildAccelerationStructure:accel descriptor:descriptor scratchBuffer:scratch scratchBufferOffset:0];
    [b endEncoding];execute(cmd);return accel;
}
struct Job { unsigned mode,x,y,z,spp,offset,room; };
struct Renderer {
    id<MTLBuffer> triangles,materials,vertices;
    id<MTLAccelerationStructure> accel;
    Renderer(std::string file, bool samples) {
        triangles=load(file+".triangles");materials=load(file+".colours");
        vertices=samples?load(file+".samples"):buffer(32);
        check(triangles.length/36==materials.length/16,"Material count mismatch");
        accel=build(triangles);
    }
    void run(std::string path,Job j) {
        const unsigned n=j.x*j.y*j.z;
        auto result=buffer(n*32ul);
        const unsigned step=std::max(512u, (10000000u/j.spp/256u)*256u);
        double elapsed=0;
        for(j.offset=0;j.offset<n;j.offset+=step) @autoreleasepool {
            auto cmd=[queue commandBuffer];
            auto encoder=[cmd computeCommandEncoder];
            [encoder setComputePipelineState:pipeline];
            [encoder setBuffer:triangles offset:0 atIndex:0];[encoder setBuffer:materials offset:0 atIndex:1];
            [encoder setBuffer:vertices offset:0 atIndex:2];[encoder setBuffer:result offset:0 atIndex:3];
            [encoder setBytes:&j length:sizeof(j) atIndex:4];[encoder setAccelerationStructure:accel atBufferIndex:5];
            [encoder dispatchThreads:MTLSizeMake(std::min(step,n-j.offset),1,1) threadsPerThreadgroup:MTLSizeMake(64,1,1)];
            [encoder endEncoding];execute(cmd);elapsed+=cmd.GPUEndTime-cmd.GPUStartTime;
        }
        auto *p=static_cast<float *>(result.contents);
        double mean[4]={};
        for(int i=0;i<n*8;i++) {
            check(std::isfinite(p[i]),"Invalid radiance");
            if(i%8<4)mean[i%8]+=p[i]/n;
        }
        check([[NSData dataWithBytesNoCopy:p length:result.length freeWhenDone:NO] writeToFile:str(path+".float") atomically:YES],"write ");
        printf("%s %u x %u x %u, %u paths per sample in %.2fs, mean %.3f %.3f %.3f %.3f\n",path.c_str(),j.x,j.y,j.z,j.spp,elapsed,mean[0],mean[1],mean[2],mean[3]);
    }
};
int main(int argc,const char **argv) {
    @autoreleasepool {
      try {
        setbuf(stdout,nullptr);
        check(argc>=3,"trace trace.metal work-directory [samples multiplier (1=full)]");
        device=MTLCreateSystemDefaultDevice();check(device.supportsRaytracing,"Metal ray tracing support required");
        NSError *err=nil;queue=[device newCommandQueue];
        NSString *source=[NSString stringWithContentsOfFile:str(argv[1]) encoding:NSUTF8StringEncoding error:&err];
        check(source!=nil,"Loading ",err);
        auto lib=[device newLibraryWithSource:source options:nil error:&err];check(lib!=nil,"Compiling ",err);
        auto fn=[lib newFunctionWithName:@"traceEnvironment"];
        pipeline=[device newComputePipelineStateWithFunction:fn error:&err];check(pipeline!=nil,"Linking ",err);
        std::string dir=std::string(argv[2])+"/";
        auto scale=[=](int n){return std::max(2u,unsigned((argc>3?atof(argv[3]):1.)*n));};
        printf("Metal / %s\n",device.name.UTF8String);
        const bool pilgrim=argc>4&&std::string(argv[4])=="pilgrim";
        const bool seated=argc>4&&(std::string(argv[4])=="maitreya"||std::string(argv[4])=="guanyin"||std::string(argv[4])=="padma");
        if(seated||pilgrim||(argc>4&&std::string(argv[4])=="votive")) {
          for(unsigned i=0;i<(pilgrim||seated?3u:6u);i++) @autoreleasepool {
            auto path=dir+"mini"+std::to_string(i);
            Renderer r(path,true);
            r.run(path,{4,unsigned(r.vertices.length/32),1,1,scale(128),0,seated?2u:unsigned(pilgrim)});
            if(i==0)r.run(dir+"shine",{5,512,256,3,scale(48),0,seated?2u:unsigned(pilgrim)});
          }
          return 0;
        }
        @autoreleasepool {
          Renderer r(dir+"court",false);
          r.run(dir+"reflection",{2,768,384,1,scale(80)});
          r.run(dir+"volume",{0,72,28,72,scale(768)});
          r.run(dir+"floor",{1,512,512,1,scale(384)});
        }
        for(unsigned i=1;i<=3;i++) @autoreleasepool {
          auto key=dir+"villa"+std::to_string(i);
          Renderer r(key,false);
          r.run(key+"reflection",{2,512,256,1,scale(72),0,i});
          r.run(key+"volume",{0,56,32,56,scale(768),0,i});
          r.run(key+"floor",{1,384,384,1,scale(352),0,i});
        }
        for(auto name:{"tree","sandal"}) @autoreleasepool {
          Renderer r(dir+name,true);
          r.run(dir+name,{3,unsigned(r.vertices.length/32),1,1,scale(144)});
        }
      } catch (const std::exception &e) { fprintf(stderr,"%s\n",e.what());return 1; }
    }
    return 0;
}
