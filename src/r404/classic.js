// The same survey drives the old three-, five- and seven-storey towers,
// their steps and the collision map. Only
// register an instance after the replacement lots have been excluded.
const classic404=(()=>{
  const {abs,sin,cos,PI,max,hypot}=Math;
  const sites=[],ground=[],walls=[],batches=[],oct=PI/4,fac=cos(oct/2);
  function place(name,kind,x,y,z,s,a,steps,rise,tread,lip,width){
    const c=cos(a),n=sin(a);
    const site={name,kind,x,y,z,s,a,steps,rise,tread,lip,width,c,n,
      height:y+steps*rise*s,extent:lip+(steps-1)*tread};
    sites.push(site);
    if(!y)ground.push(site);
    return site;
  }
  function edge(site,u,v,r,h,dx=0,dz=0,base=0){
    const {x,z,c,n,s}=site;
    walls.push([x+(u*c+v*n)*s,z+(v*c-u*n)*s,r*s,h*s,(dx*c+dz*n)*s,(dz*c-dx*n)*s,base*s]);
  }
  function tower(o,a,index,w){
    const name=(o.y?'光明臺 · ':'')+['三層寶樓','五層寶樓','七層寶樓'][index];
    const site=place(name,'tower',o.x,o.y,o.z,o.s,a,3,.4/3,.376,1.3*w*fac+.338,w);
    if(o.y)return;
    // The doors on the old octagonal cores are glazed screens. Leave a
    // walking strip on the upper step all the way around the balustrade.
    for(let i=0;i<8;i++){
      const c=cos(i*oct),n=sin(i*oct),r=w*fac,arm=w*sin(oct/2);
      edge(site,n*r,c*r,.035,2.56,c*arm,-n*arm,.35);
      if(i)edge(site,n*r*1.22,c*r*1.22,.036,.4+.38*w,c*arm*1.22,-n*arm,.37);
    }
  }
  function floor(x,z){
    for(const d of ground){
      const dx=x-d.x,dz=z-d.z,limit=d.extent*d.s/fac;
      if(abs(dx)>limit||abs(dz)>limit)continue;
      const u=abs(dx*d.c-dz*d.n)/d.s,v=(dx*d.n+dz*d.c)/d.s;
      const r=max(u,abs(v),(u+abs(v))*Math.SQRT1_2);
      if(r<=d.extent)return d.s*d.rise*(r<=d.lip?3:r<=d.lip+d.tread?2:1);
    }
  }
  // Replace only the route round the central pond. Each bend is tangent
  // to its straight runs. Cache true arc lengths for each lane so a turn
  // does not change the stride, or detach a footfall from its rosette.
  const routes=new Map();
  function route(lane){
    // The inner lane must pass outside the corner lanterns and the eight
    // pairs of sandalwood branches which overhang the outer bank.
    const R=5.5,H=P+5.3+lane,A=H-R;
    const table=[],add=(x,z,dx,dz)=>{
      const prev=table.at(-1),len=prev?prev.len+hypot(x-prev.x,z-prev.z):0;
      table.push({x,z,dx,dz,len});
    };
    for(let side=0;side<4;side++){
      const a=side*PI/2,c=cos(a),s=sin(a);
      for(let i=0;i<=256;i++){
        const x=A*(1-i/128);
        add(x*c-H*s,x*s+H*c,-c,-s);
      }
      for(let i=1;i<64;i++){
        const b=i*PI/128,x=-A-sin(b)*R,z=A+cos(b)*R;
        add(x*c-z*s,x*s+z*c,-cos(b+a),-sin(b+a));
      }
    }
    add(A,H,-1,0);
    routes.set(lane,table);return table;
  }
  function procession(lane,s,out){
    const t=routes.get(lane)||route(lane),per=t.at(-1).len;
    const d=((s%per)+per)%per;
    let l=0,r=t.length-1;
    while(l+1<r){const m=(l+r)>>1;if(t[m].len<=d)l=m;else r=m;}
    const a=t[l],b=t[r],k=(d-a.len)/(b.len-a.len);
    const dx=a.dx+k*(b.dx-a.dx),dz=a.dz+k*(b.dz-a.dz),n=1/hypot(dx,dz);
    out.x=a.x+k*(b.x-a.x);out.z=a.z+k*(b.z-a.z);
    out.tx=dx*n;out.tz=dz*n;out.per=per;return out;
  }
  return {sites,ground,walls,batches,tower,floor,procession};
})();
