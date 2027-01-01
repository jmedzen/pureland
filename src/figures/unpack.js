// R494. The statues travel in a smaller wrapping (glbpack.py) and are put
// together again byte for byte before they are read.
const unpack494=(()=>{
  // Zlib wraps our figures in a two-byte header. The original baked
  // shadows are raw DEFLATE blocks and start at byte zero.
  function inflate(d,at=2){
    let bit=0,hold=0,n=0,out=new Uint8Array(d.length*2);
    const need=k=>{if(n+k>out.length){const b=new Uint8Array(Math.max(out.length*2,n+k));b.set(out);out=b;}};
    const bits=k=>{while(bit<k){hold|=d[at++]<<bit;bit+=8;}const v=hold&(1<<k)-1;hold>>>=k;bit-=k;return v;};
    const tree=len=>{const count=new Uint16Array(16),next=new Uint16Array(16),sym=new Uint16Array(len.length);for(const l of len)count[l]++;count[0]=0;
      for(let i=1;i<16;i++)next[i]=next[i-1]+count[i-1];len.forEach((l,i)=>{if(l)sym[next[l]++]=i;});return {count,sym};};
    const read=t=>{let code=0,first=0,index=0;for(let l=1;l<16;l++){code|=bits(1);const c=t.count[l];if(code-c<first)return t.sym[index+code-first];index+=c;first=first+c<<1;code<<=1;}throw Error('inflate');};
    const LB=[],LX=[],DB=[],DX=[];for(let i=0,b=3;i<28;i++){LX[i]=i<8?0:(i>>2)-1;LB[i]=b;b+=1<<LX[i];}LB[28]=258;LX[28]=0;for(let i=0,b=1;i<30;i++){DX[i]=i<4?0:(i>>1)-1;DB[i]=b;b+=1<<DX[i];}
    const fixed=[tree([...Array(288)].map((_,i)=>i<144?8:i<256?9:i<280?7:8)),tree(Array(30).fill(5))];
    for(let last=0;!last;){
      last=bits(1);const kind=bits(2);
      if(!kind){hold=bit=0;const k=d[at]|d[at+1]<<8;at+=4;need(k);out.set(d.subarray(at,at+k),n);at+=k;n+=k;continue;}
      let [L,D]=fixed;
      if(kind===2){
        const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4,len=Array(19).fill(0);
        for(let i=0;i<c;i++)len[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);
        const T=tree(len),all=[];
        while(all.length<a+b){const s=read(T);if(s<16)all.push(s);else{const v=s===16?all[all.length-1]:0,k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);for(let i=0;i<k;i++)all.push(v);}}
        L=tree(all.slice(0,a));D=tree(all.slice(a));
      }
      for(;;){
        const s=read(L);if(s===256)break;need(258);
        if(s<256){out[n++]=s;continue;}
        const k=LB[s-257]+bits(LX[s-257]),q=read(D),r=DB[q]+bits(DX[q]);for(let i=0;i<k;i++,n++)out[n]=out[n-r];
      }
    }
    return out.subarray(0,n);
  }
  async function open(payload){
    const raw=bytes406(payload);
    const d=typeof DecompressionStream==='undefined'?inflate(raw):
      new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
    const cut=d.indexOf(10),rows=JSON.parse(new TextDecoder().decode(d.subarray(0,cut)));
    const out=new Uint8Array(rows.reduce((a,r)=>a+r[0],0));let at=cut+1,to=0;
    for(const [size,mode,n,w,c] of rows){
      const p=d.subarray(at,at+size);at+=size;
      if(!mode)out.set(p,to);
      else for(let s=0;s<c;s++){
        let last=0;
        for(let i=0,o=to+s*w;i<n;i++,o+=c*w){
          let x=0;for(let k=w-1;k>=0;k--)x=x<<8|p[(k*c+s)*n+i];
          if(mode===2)x=last=last+(x>>>1^-(x&1))|0;
          for(let k=0;k<w;k++)out[o+k]=x>>>8*k;
        }
      }
      to+=size;
    }
    return out;
  }
  return {open,inflate};
})();
