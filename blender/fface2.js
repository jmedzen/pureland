(()=>{const H=__pureLand.holy;const h=H.find(q=>q.key===(window.__FW||"buddha"))||H[0];const K=window.__FK||0.78,D=window.__FD||0.42,A=window.__FA||0;
const fy=h.y+h.H*K, cx=h.x+Math.sin(A)*h.H*D, cz=h.z+Math.cos(A)*h.H*D;__pureLand.go(cx,cz,A,window.__FP||-0.02,fy-1.6);__pureLand.paused=true;console.warn('HOLY',h.key,h.x,h.y,h.z,h.H);})()
