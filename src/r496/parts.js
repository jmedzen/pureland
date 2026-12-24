// R496. The page can travel whole, in one file, or in parts. In the parted
// page a payload that the first picture does not need is a function which
// fetches it. Such parts are asked for once the visitor can already look
// about, in the order given by their rank.
const part496=(()=>{
  const far=p=>typeof p==='function',jobs=[];
  let open=false,running=0,settled=false;
  // R510. A browser that runs short restarts a page by itself, and the visitor who has just gone in is back
  // at the title. A mark is kept while the world is being entered and taken away when it has settled, or when
  // the page is left in the ordinary way. If the mark is still there, the last visit was cut off: everything
  // that is not needed at once then comes later and singly.
  const NOTE='pureland.entry.v1',note=v=>{try{v?sessionStorage.setItem(NOTE,v):sessionStorage.removeItem(NOTE);}catch{}};
  let gentle=false;
  if(document.defaultView&&typeof sessionStorage!=='undefined'){
    try{gentle=!!sessionStorage.getItem(NOTE);}catch{}
    note('1');addEventListener('pagehide',()=>note());
  }
  // How long the visitor has been inside, in pictures that came on time.
  let inside=0;
  function pace(entered){if(settled||!entered)return;if(++inside>(gentle?1800:600)){settled=true;note();}}
  const take=async p=>far(p)?await p():p;
  // Runs at once, and can be awaited, when the payload is already here.
  function when(p,rank,job){
    if(!far(p))return job(p);
    jobs.push({p,rank,job});jobs.sort((a,b)=>a.rank-b.rank);
    if(open)run();
  }
  const calm=()=>new Promise(ok=>requestAnimationFrame(()=>setTimeout(ok,gentle?900:settled?60:240)));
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
  return {far,take,when,gentle,pace,start(){if(!open){open=true;run();if(!gentle)run();}},get left(){return jobs.length+running;}};
})();
