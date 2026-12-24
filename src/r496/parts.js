// R496. The page can travel whole, in one file, or in parts. In the parted
// page a payload that the first picture does not need is a function which
// fetches it. Such parts are asked for once the visitor can already look
// about, in the order given by their rank.
const part496=(()=>{
  const far=p=>typeof p==='function',jobs=[];
  let open=false,running=0;
  const take=async p=>far(p)?await p():p;
  // Runs at once, and can be awaited, when the payload is already here.
  function when(p,rank,job){
    if(!far(p))return job(p);
    jobs.push({p,rank,job});jobs.sort((a,b)=>a.rank-b.rank);
    if(open)run();
  }
  const calm=()=>new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,60)));
  async function run(){
    // Two at a time: one arrives while the other is unpacked.
    if(running>1)return;
    running++;
    while(jobs.length){
      const {p,job}=jobs.shift();
      try{const text=await p();await calm();await job(text);}
      catch(e){console.warn('部分場景資料尚未載入',e);}
    }
    running--;
  }
  return {far,take,when,start(){if(!open){open=true;run();run();}},get left(){return jobs.length+running;}};
})();
