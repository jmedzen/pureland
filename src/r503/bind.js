// R503. A list of buffers is remembered for every model, but only one list for
// each. The same model goes into the picture, the two mirrors and the shadow
// map with other copies and lighter faces, so the list was written anew at
// almost every draw: two thirds of all calls to the graphics card. Here every
// combination keeps a list of its own. Nothing about the picture changes.
const bind503=(()=>{
  const lists=new WeakMap(),MOST=64,stats={lists:0};
  let id=0;
  function forget(e){e.target.removeEventListener('dispose',forget);lists.delete(e.target);stats.forgotten=(stats.forgotten||0)+1;}
  // A thin copy that reads everything from the model and differs in its number.
  function own(g,o){
    if(g.morphAttributes?.position)return g;
    const a=o.isInstancedMesh?o.instanceMatrix:null,k=g.index;
    let all=lists.get(g);
    if(!all){
      all=new Map([[a,[[k,g]]]]);all.n=1;lists.set(g,all);
      // Its buffers are gone after this. They get new ones if it is used again.
      g.addEventListener('dispose',forget);
      return g;
    }
    let row=all.get(a);
    if(!row){if(all.n>=MOST)return g;all.set(a,row=[]);}
    for(const e of row)if(e[0]===k)return e[1];
    if(all.n>=MOST)return g;
    const thin=Object.create(g,{id:{value:--id}});
    row.push([k,thin]);all.n++;stats.lists++;
    return thin;
  }
  // A stream the model does not have reads one fixed value instead. That value
  // belongs to the whole context, not to the list, so it is set for each draw.
  const gaps=new WeakMap(),gl=renderer.getContext?.();
  function fill(g,m,o){
    const fixed=m.defaultAttributeValues;if(!fixed)return;
    const program=renderer.properties.get(m).currentProgram;if(!program)return;
    let all=gaps.get(g);if(!all)gaps.set(g,all=new Map());
    let list=all.get(program);
    if(!list){
      list=[];const at=program.getAttributes();
      for(const k in fixed){
        if(!at[k]||at[k].location<0||g.attributes[k]||k==='instanceColor'&&o.instanceColor)continue;
        list.push([at[k].location,fixed[k]]);
      }
      all.set(program,list);
    }
    for(const [n,v] of list)
      if(v.length===4)gl.vertexAttrib4fv(n,v);else if(v.length===3)gl.vertexAttrib3fv(n,v);
      else if(v.length===2)gl.vertexAttrib2fv(n,v);else gl.vertexAttrib1fv(n,v);
  }
  const draw=renderer.renderBufferDirect;
  if(draw)renderer.renderBufferDirect=function(c,s,g,m,o,group){
    if(g){g=own(g,o);fill(g,m,o);}
    return draw.call(this,c,s,g,m,o,group);
  };
  return {own,stats};
})();
