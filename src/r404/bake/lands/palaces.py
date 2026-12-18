"""Jewel orchards, ten directions. All dimensions in projected plate coordinates."""
import sys, random, argparse, time
from pathlib import Path
from math import sin, cos, sqrt, pi, radians
import bpy
import numpy as np
from mathutils import Vector

BASE=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('views',nargs='*',type=int,default=list(range(10)))
p.add_argument('--out',type=Path,default=BASE)
p.add_argument('--samples',type=int,default=72)
p.add_argument('--mesh',type=Path,default=BASE/'idol.bin')
p.add_argument('--save',action='store_true')
p.add_argument('--cpu',action='store_true')
p.add_argument('--scale',type=int,default=1)
args=p.parse_args(sys.argv[sys.argv.index('--')+1:])
args.out.mkdir(exist_ok=True,parents=True)
TAU=2*pi
def lin(c):
    if type(c)!=str:return c
    return tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))

def mix(a,b,x):
    return tuple(u*(1-x)+v*x for u,v in zip(lin(a),lin(b)))

def material(name,c,metal=0,rough=.34,glow=.02,alpha=1.,trans=0.):
    m=bpy.data.materials.new(name)
    if bpy.app.version<(5,0,0):m.use_nodes=True
    n=m.node_tree
    q=n.nodes.get('Principled BSDF')
    rgb=(*lin(c),1)
    q.inputs['Base Color'].default_value=rgb
    q.inputs['Roughness'].default_value=rough
    q.inputs['Metallic'].default_value=metal
    q.inputs['Emission Color'].default_value=rgb
    q.inputs['Emission Strength'].default_value=glow
    q.inputs['Transmission Weight'].default_value=trans
    q.inputs['Alpha'].default_value=alpha
    m.diffuse_color=rgb
    materials.append(m)
    return len(materials)-1

def tints():
    global materials,ivory,cream,gold,rim,ochre,dark,light,lit,shadow,roof,aqua,gem,lacquer,opal,petal,leaf,pink,skin,gown,hair,bronze,pearl,head,goldleaf,flame,obsi,snow,aura
    materials=[]
    darkC,main,accent,compl,cor,tint=palettes[d]
    gold=material('精金','faaa2a',.749,.245,.089)
    rim=material('金絲','ffe88a',.74,.203,.214)
    ochre=material('赤金','cb7028',.57,.278,.122)
    bronze=material('焦金','925128',.531,.318,.114)
    goldleaf=material('金葉','ffb639',.547,.203,.364)
    ivory=material('牙白','fff2db',.141,.275,.053)
    cream=material('溫玉','ffdcaa',.169,.238,.077)
    snow=material('珍珠','fffdeb',.091,.228,.214)
    dark=material('內殿',darkC,.109,.341,.154)
    roof=material('瓦釉',main,.24,.247,.076)
    aqua=material('琉璃',accent,.222,.229,.138,1,.086)
    gem=material('寶石',compl,.217,.162,.191,1,.136)
    lacquer=material('丹漆',cor,.215,.261,.108)
    opal=material('淺玉',tint,.137,.228,.097)
    light=material('皓光','fff1ae',.086,.253,2.24)
    flame=material('摩尼','ffbc41',.133,.249,1.277)
    lit=material('光窗','ffe89c',.019,.431,.51)
    shadow=material('凹處',mix(darkC,main,.148),.136,.449,.121)
    obsi=material('瞳仁','532613',.129,.429,.077)
    skin=material('佛身金光','ffb031',.71,.299,.168)
    head=material('眉目','ffbd4d',.56,.365,.144)
    hair=material('紺青','192043',.309,.333,.118)
    gown=material('袈裟','ffa11d',.76,.303,.119)
    petalHue=['ed3552','fa84a4','ff8a20','278ac7','e34770','f96635','a96cda','51aab9','ec538c','f44858'][d]
    pearl=material('寶蓮',mix(petalHue,'fff1df',.426),.141,.318,.132)
    petal=material('蓮衣',petalHue,.269,.235,.112)
    pink=material('蓮尖',mix(petalHue,'fff8e6',.683),.125,.268,.243)
    leaf=material('寶葉',mix(accent,'46d6aa',.359),.231,.261,.238)
    aura=[material('月輪 %d'%k,mix('ffec82','fffbb2',k/9),.07,.29,.859+.085*k,.049+.064*k) for k in range(10)]

class Batch:
    def __init__(self):
        self.verts=[]
        self.polys=[]
        self.faceIDs=[]
    def add(self,pts,fs,mat):
        off=len(self.verts)
        self.verts.extend(pts)
        self.polys.extend(tuple(off+i for i in poly) for poly in fs)
        self.faceIDs.extend([mat]*len(fs) if type(mat)==int else mat)
    def create(self,name):
        if not self.verts:return
        g=bpy.data.meshes.new(name)
        sizes=np.fromiter((len(f) for f in self.polys),dtype=np.int32,count=len(self.polys))
        ids=np.fromiter((v for f in self.polys for v in f),dtype=np.int32,count=int(sizes.sum()))
        g.vertices.add(len(self.verts))
        g.vertices.foreach_set('co',np.asarray(self.verts,'f4').ravel())
        g.loops.add(len(ids))
        g.loops.foreach_set('vertex_index',ids)
        g.polygons.add(len(sizes))
        g.polygons.foreach_set('loop_start',np.cumsum(sizes,dtype='i4')-sizes)
        g.update(calc_edges=True)
        for m in materials:g.materials.append(m)
        g.polygons.foreach_set('material_index',np.asarray(self.faceIDs,dtype='i4'))
        ob=bpy.data.objects.new(name,g)
        bpy.context.collection.objects.link(ob)
        return ob
def flush(name):
    global mesh
    o=mesh.create(name)
    mesh=Batch()
    return o

def box(x,y,z,w,b,h,mt,angle=0):
    a=cos(angle);s=sin(angle)
    pts=[(x+a*dx-s*dy,y+s*dx+a*dy,z+dz) for dz in (0,h) for dx,dy in ((-w/2,-b/2),(w/2,-b/2),(w/2,b/2),(-w/2,b/2))]
    mesh.add(pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt)

def grid(rows,mt,wrap=False,flip=False):
    n=len(rows[0]);m=len(rows)
    fs=[]
    for i in range(m-1):
        for j in range(n if wrap else n-1):
            a,b=i*n+j,i*n+(j+1)%n
            fs.append((a,b,b+n,a+n) if not flip else (a,a+n,b+n,b))
    mesh.add([p for row in rows for p in row],fs,mt)

def turn(x,y,z,prof,mt,n=18,e=1,phase=0,lobes=0,amp=0):
    q=[TAU*j/n+phase for j in range(n)]
    rows=[[(x+r*cos(a)*(1+amp*cos(a*lobes)),y+r*sin(a)*e*(1+amp*cos(a*lobes)),z+h) for a in q] for r,h in prof]
    grid(rows,mt,True)
    mesh.add(rows[0],[tuple(reversed(range(n)))],mt if type(mt)==int else mt[0])
    mesh.add(rows[-1],[tuple(range(n))],mt if type(mt)==int else mt[-1])

def post(x,y,z,r,h,mt,n=12,e=1):
    turn(x,y,z,[(r,0),(r,h)],mt,n,e,pi/n)

def bead(x,y,z,r,mt,n=8,h=1,e=1):
    turn(x,y,z,[(r*f,r*t*h) for f,t in ((.117,-1),(.741,-.676),(1.,0),(.741,.676),(.117,1))],mt,n,e)

def rope(points,r,mt,n=5,closed=False):
    rows=[]
    for k,p in enumerate(points):
        u=Vector(points[(k+1)%len(points)] if closed or k+1<len(points) else p)
        v=Vector(points[k-1] if closed or k else p)
        axis=(u-v).normalized()
        if k==0:
            ref=Vector((0,1,0)) if abs(axis.y)<.91 else Vector((1,0,0))
        a=axis.cross(ref).normalized()
        ref=a.cross(axis).normalized()
        rad=r if type(r)!=list else r[k]
        rows.append([tuple(Vector(p)+a*(rad*cos(TAU*i/n))+ref*(rad*sin(TAU*i/n))) for i in range(n)])
    if closed:rows.append(rows[0])
    grid(rows,mt,True,True)

def arc(x,y,z,r,w,mt,h=1,a0=0,a1=TAU,n=44):
    return rope([(x+r*cos(a),y,z+h*r*sin(a)) for a in [a0+(a1-a0)*i/n for i in range(n+1)]],w,mt,6)

def ring(x,y,z,r,w,mt,n=42,e=1):
    return turn(x,y,z,[(r+w*cos(TAU*k/6),w*sin(TAU*k/6)) for k in range(7)],mt,n,e)

def spike(x,y,z,sc=1,mt=None):
    s=sc
    mt=gold if mt is None else mt
    turn(x,y,z,[(3.58*s,0),(3.02*s,s),(2.34*s,2.37*s),(2.05*s,4*s),(.89*s,5.1*s),(1.17*s,7.1*s),(.133*s,14*s)],mt,10)
    bead(x,y,z+6.5*s,1.41*s,rim,7,1.31)
    bead(x,y,z+12.6*s,.812*s,light,6,1.57)

def pillar(x,y,z,r,h,mt=None,n=10):
    if mt is None:mt=ivory
    ratios=[(1.52,0),(1.54,.039),(1.22,.085),(1.22,.131),(.904,.167),(.77,.791),(1.03,.831),(1.36,.871),(1.15,.901),(1.73,.962),(1.74,1)]
    ms=[gold,mt,rim,gold,mt,gold,mt,rim,gold,ivory]
    turn(x,y,z,[(r*k,h*v) for k,v in ratios],[a for a in ms for _ in range(n)],n)
    if r>2:
        for a in [-pi/2-1.135,-pi/2,-pi/2+1.135]:
            post(x+.82*r*cos(a),y+.82*r*sin(a),z+h*.149,.101*r,.653*h,gold,5)

def parapet(x,y,z,w,hh=6,mt=None):
    if mt is None:mt=ivory
    count=max(2,round(w/(1.322*hh)))
    box(x,y,z+.57*hh,w,.228*hh,.103*hh,rim)
    box(x,y,z+.235*hh,w,.154*hh,.092*hh,mt)
    for j in range(count+1):
        a=x+w*(j/count-.5)
        box(a,y,z,.182*hh,.182*hh,.736*hh,mt)
        bead(a,y,z+.789*hh,.151*hh,rim,6,1.59)

def ledge(x,y,z,w,b,h,mt=None):
    if mt is None:mt=ivory
    box(x,y,z,w,b,h*.14,gold)
    box(x,y,z+.14*h,w*.98,b*.958,h*.58,mt)
    box(x,y,z+.72*h,w,b,h*.099,rim)
    box(x,y,z+.819*h,w*1.013,b*1.05,h*.181,ivory)
    if w>27 and h>5:
        k=max(3,int(w/h*.573))
        for j in range(k):
            tx=x+w*.974*((j+.5)/k-.5)
            box(tx,y-.482*b,z+.281*h,w*.656/k,1,h*.285,roof)
            bead(tx,y-.482*b-.55,z+.439*h,.13*h,gold,5,1.4,.7)

def stairs(x,y,z,w,h,b,steps,side=True):
    for k in range(steps):
        step=h/steps;a=z+step*k
        box(x,y+b*(k+.53)/steps,a,w*(1-.143*k/steps),1.16*b/steps,step,ivory if k%4 else opal)
        box(x,y+b*k/steps,a+step*.78,w*(1-.143*k/steps),.412*b/steps,.28*step,rim if k%3 else gold)
    if side:
        for l in (-1,1):
            ax=x+l*w*.515;bx=x+l*w*.444
            rope([(ax,y,z+2),(bx,y+b,z+h+2)],1.86,cream,7)
            rope([(ax,y,z+8),(bx,y+b,z+h+8)],.851,rim,6)
            for k in range(0,steps+1,3):
                u=k/steps;a=ax*(1-u)+bx*u
                pillar(a,y+b*u,z+h*u,1.27,8,gold,7)
                bead(a,y+b*u,z+h*u+8.5,1.61,light)

def air(x,y,z,w,b,h,mt=None):
    if mt is None:mt=opal
    turn(x,y,z-h,[(.31*w,0),(.389*w,.31*h),(.421*w,.58*h),(.481*w,.78*h),(.481*w,h)],mt,12,b/w)
    ring(x,y,z-h*.19,w*.49,min(2.63,.127*h),rim,24,b/w)
    ring(x,y,z-h*.7,w*.391,min(1.56,.14*h),gold,24,b/w)
    for i in range(10):
        a=i*TAU/10
        qx=x+cos(a)*w*.31;qy=y+sin(a)*b*.31
        bead(qx,qy,z-h,1.71,flame,6,2.3)

def eaves(x,y,z,w,b,h,colour=None,swoop=1):
    # Four swept roof planes with ridge lines, curled hip rolls and suspended bells.
    if colour is None:colour=roof
    rg=max(.014*w,.411*(w-b))
    def roofpt(u,v,k):
        dy=(u*2.-1)
        dx,by=((dy,-1), (1,dy),(-dy,1),(-1,-dy))[k]
        f=abs(dy)**3.5
        lev=(1-v)**1.724+.246*((.22+.78*v)*f)**1.32*swoop+.055*v**8
        return (x+dx*(.5*w*v+rg*(1-v)), y+by*(.5*b*v+1.2*(1-v)), z+lev*h)
    e1=max(.452,min(1.618,h*.052))
    # Solid soffit and a course of nested bracket sets under each hip.
    box(x,y,z-e1*1.24,w*.777,b*.878,e1*1.223,gold)
    for k in range(4):
        width=b if k%2 else w
        n=max(8,int(width/4));m=8
        r=[[roofpt(i/n,j/m,k) for i in range(n+1)] for j in range(m+1)]
        grid(r,colour)
        edge=r[-1]
        ceiling=[(x+(px-x)*.72,y+(py-y)*.72,z-.862*e1) for px,py,pz in edge]
        grid([ceiling,[(px,py,pz-2.8*e1) for px,py,pz in edge]],bronze)
        for j in range(1,n,2):
            p0=ceiling[j];p1=edge[j]
            rope([p0,(p1[0],p1[1],p1[2]-2.82*e1)],.433*e1,rim,4)

        grid([edge,[(px,py,pz-2.8*e1) for px,py,pz in edge]],ochre)
        rope(edge,e1,rim,5)
        rope([(px,py,pz-2.16*e1) for px,py,pz in edge],.59*e1,goldleaf,5)
        for j in range(1,n,1 if k==0 else 2):
            u=j/n
            rope([roofpt(u,a/m,k) for a in range(2,m+1)],.266*e1,aqua if j%4 else rim,4)
        hip=[roofpt(0,a/m,k) for a in range(m+1)]
        tx,ty,tz=hip[-1];qx=(tx-x)/w;qy=(ty-y)/b
        hip.extend([(tx+qx*e1*3,ty+qy*e1*3,tz+2.39*e1),(tx+qx*e1*5,ty+qy*e1*5,tz+6.88*e1)])
        rope(hip,[e1*1.22]*(m+1)+[e1*.977,e1*.19],rim,6)
        if k<2:
            post(tx,ty,tz-6.97*e1,.221*e1,4.66*e1,gold,5)
            bead(tx,ty,tz-7.6*e1,e1*1.28,lit,7,1.89)
            bead(tx,ty,tz-10.35*e1,e1*.41,light,5,1.58)
            if w>90:
                for f in (.57,.74,.86):
                    qx,qy,qz=roofpt(0,f,k)
                    spike(qx,qy,qz+.68*e1,.337*e1)
    box(x,y,z+h-1,rg*2+1,3,2.85*e1,gold)
    if rg>3:
        for l in (-1,1):
            spike(x+l*rg,y,z+h,.612*e1)

def chamber(x,y,z,w,b,h,n,mt=None,wall=None,front=True,arches=False):
    if mt is None:mt=ivory
    if wall is None:wall=dark
    # Dark inner sanctuary, clerestory fittings and a light colonnade.
    box(x,y,z,w*.989,b*.81,h*.982,wall)
    st=w/n
    for k in range(n):
        a=x-w*.5+(k+.5)*st
        low=.21*h
        box(a,y-b*.409,z+low,.65*st,.083*b,h*.602,lit if k%2 else aqua)
        box(a,y-b*.457,z+low,.47*st,.042*b,h*.587,shadow if k%2 else lit)
        box(a,y-b*.481,z+low,.041*st,.03*b,h*.596,gold)
        for c in [.264,.667]:
            box(a,y-b*.481,z+h*c,st*.66,.03*b,h*.035,rim)
        if arches:
            arc(a,y-b*.542,z+.61*h,.445*st,.044*st,rim,.618*h/st,0,pi,16)
    for k in range(n+1):
        a=x+w*(k/n-.5)
        pillar(a,y-.525*b,z,min(st*.138,h*.099),h,mt)
        if k%2==0 or k==n:
            box(a,y-.525*b,z+h*.78,.42*st,.249*b,.16*h,gold)
        if k in (0,n):
            for q in range(1,3):
                pillar(a,y+b*(q/2-.5),z,min(st*.156,h*.094),h,mt)
    box(x,y,z+.91*h,w*1.148,b*1.267,.091*h,gold)
    box(x,y,z+.86*h,w*1.12,b*1.25,.052*h,rim)
    if front:parapet(x,y-.656*b,z,w*1.06,min(h*.36,6.2))

def hall(x,y,z,w,h,levels=2,span=.589,colour=None,body=None,apex=True):
    # Wide timber bays and receding storeys. w includes both eave tips.
    if colour is None:colour=roof
    if body is None:body=ivory
    weights=[1/(1+.187*i) for i in range(levels)]
    a=z;s=sum(weights)
    for i,t in enumerate(weights):
        v=h*t/s;k=w*(1-.512*i/levels);b=span*k
        if i==0:
            ledge(x,y,a,.911*k,.94*b,.138*v)
        else:
            ledge(x,y,a,.84*k,.92*b,.107*v)
        a+=.113*v
        chamber(x,y,a,.699*k,.69*b,.483*v,max(3,2*round(k/37)+1),body)
        a+=.421*v
        eaves(x,y,a,k,b,.466*v,colour)
        a+=.466*v
    if apex:spike(x,y,a,min(2.23,.0118*w+.19))

def dome(x,y,z,r,h,mt=None,shape=0,ribs=12):
    if mt is None:mt=roof
    if shape==0:
        outline=[(cos(.5*pi*k/13),sin(.5*pi*k/13)) for k in range(14)]
        outline[-1]=(.025,1)
    elif shape==1:
        outline=[(.861,0),(.958,.092),(.998,.231),(.964,.38),(.84,.527),(.624,.689),(.41,.787),(.203,.893),(.058,1)]
    elif shape==2:
        outline=[(1,0),(.957,.056),(.72,.21),(.579,.412),(.441,.673),(.266,.827),(.15,.912),(.026,1)]
    elif shape==3:
        outline=[(.934,.0),(1,.096),(.997,.18),(.9,.388),(.789,.49),(.721,.628),(.58,.759),(.294,.888),(.035,1)]
    elif shape==4:
        outline=[(1,0),(.829,.209),(.833,.34),(.756,.498),(.431,.644),(.428,.731),(.215,.894),(.1,1)]
    elif shape==5:
        outline=[(1,0),(.602,.1),(.423,.281),(.314,.506),(.211,.703),(.082,1.)]
    profile=[(a*r,b*h) for a,b in outline]
    turn(x,y,z,profile,mt,ribs*3,1,0,ribs,.039 if shape in (1,3) else .0)
    ring(x,y,z+.031*h,r*outline[0][0],max(.62,r*.056),rim,2*ribs)
    for j in range(ribs):
        a=TAU*j/ribs
        rope([(x+u*cos(a)*1.034,y+u*sin(a)*1.034,z+v) for u,v in profile],max(.344,.0237*r),goldleaf if j%2==0 else gold,5)
    if shape in (2,4,5):
        for u,v in profile[1:-1]:
            ring(x,y,z+v,u*1.024,.043*r,gold,2*ribs)
    spike(x,y,z+h-.53,max(.37,r*.042),gold)

def rotunda(x,y,z,w,h,style=0,mt=None,col=None,tiers=1):
    if col is None:col=ivory
    if mt is None:mt=roof
    k=.46 if style in (0,4) else .61
    r=w*.453
    post(x,y,z,r*1.063,.064*h,col,22)
    ring(x,y,z+.061*h,r*1.059,.036*r,rim,26)
    for i in range(tiers):
        a=z+.066*h+(.95-k)*h*i/tiers
        rr=r*(1.-i*.14)
        l=(.95-k)*h/tiers
        n=max(10,2*round(rr*.336))
        post(x,y,a,rr*.816,l,dark,n*2)
        for j in range(n):
            phi=TAU*j/n
            px=x+rr*.929*cos(phi);py=y+rr*.929*sin(phi)
            pillar(px,py,a,rr*1.19/n,l,col,8)
            q=phi+pi/n
            lx=x+rr*.802*cos(q);ly=y+rr*.802*sin(q)
            box(lx,ly,a+.143*l,rr*.142,rr*2.99/n,.577*l,lit if j%3 else aqua,q)
            if j%2==0:bead(px,py,a+.754*l,rr*1.437/n,goldleaf,6)
        post(x,y,a+l*.864,rr*1.068,l*.163,gold,2*n)
        ring(x,y,a+l*.93,rr*1.065,rr*.057,rim,2*n)
    i=tiers-1;r*=1.-i*.14
    post(x,y,z+(1.012-k)*h,r*.93,.058*h,cream,22)
    dome(x,y,z+(1.057-k)*h,r*.987,k*.967*h,mt,style,max(10,int(r*.45)))

def minaret(x,y,z,w,h,variant=0,mt=None):
    if mt is None:mt=gold
    r=.33*w
    post(x,y,z,r*1.167,h*.087,cream,9)
    turn(x,y,z,[(r,.062*h),(.793*r,.687*h),(.741*r,.805*h)],ivory,10)
    for j in range(8):
        a=TAU*j/8
        rope([(x+u*r*cos(a),y+u*r*sin(a),z+v*h) for u,v in [(1,.061),(.814,.643),(.742,.782)]],r*.087,mt,4)
    for u in (.174,.528,.726):
        post(x,y,z+u*h,r*1.24,.028*h,mt,10)
        ring(x,y,z+u*h,r*1.19,.093*r,rim,16)
    rotunda(x,y,z+.751*h,w,.31*h,variant,mt)

def gallery(x,y,z,w,h,count=6,domed=False):
    ledge(x,y,z,w,32,.147*h)
    chamber(x,y,z+h*.142,w*.932,27,.71*h,count,ivory,roof,True,domed)
    if domed:
        ledge(x,y,z+.823*h,w,31,.105*h)
        parapet(x,y-14,z+.963*h,w,4.9)
        for s in (-1,1):spike(x+s*.47*w,y-15,z+.928*h,.719)
    else:eaves(x,y,z+.824*h,w*1.032,43,h*.23)

def wheel(x,y,z,r,kind=0):
    # Solid rear disk and three luminous coronas. Real geometry keeps every ray.
    n=100
    for i in range(10):
        radius=r*(1-.1*i)
        rr=r*(1-.1*(i+1))
        pts=[[(x+u*cos(TAU*k/n),y+.01*i,z+u*sin(TAU*k/n)) for k in range(n)] for u in [radius,max(.012,rr)]]
        grid(pts,aura[i],True)
    for q,b,mt in [(.982,.009,rim),(.94,.019,gold),(.91,.007,light),(.713,.005,rim)]:
        arc(x,y-.611,z,q*r,max(.314,b*r),mt,1,0,TAU,96)
    for i in range(36):
        a=i*TAU/36+pi/36
        b=r*(1.14 if i%4==0 else 1.067 if i%2==0 else 1.)
        q= .028 if i%4==0 else .018
        mesh.add([(x+u*cos(v),y-.41,z+u*sin(v)) for u,v in [(.95*r,a-q),(b,a),(.948*r,a+q),(.73*r,a)]],[(0,1,2,3)],flame if i%2 else light)
        if i%2==0:bead(x+.862*r*cos(a),y-.827,z+.86*r*sin(a),r*.021,rim,5)
    if kind:
        for j in range(12):
            a=j*TAU/12
            arc(x+r*.681*cos(a),y-.81,z+r*.681*sin(a),r*.182,.45,light,1,a-1.063,a+1.063,10)

def throne(x,y,z,w,h):
    # Radial courses of convex, grooved lotus petals. Each terminates in a curved tip.
    for k,mt in ((.08,gold),(.2,cream),(.28,ochre),(.459,rim),(.72,aqua),(.881,ivory),(.99,rim)):
        post(x,y,z+k*h-h*.09,w*(.405+.039*cos(k*6.2832)),h*.115,mt,40,.864)
    for tier,n in enumerate([25,18,15]):
        for j in range(n):
            a=(j+.492*(tier%2))*TAU/n
            rows=[];mt=[]
            for p in range(9):
                v=p/8
                unit=[]
                s=.305+.184*sin(v*pi*.636)+tier*.02
                for q in range(7):
                    u=q/3-1
                    theta=a+u*(.592+sin(v*pi)*.497)*(1-.928*v**4)*pi/n
                    radius=w*(s+.041*(1-u*u)*sin(v*pi))
                    z0=z+h*(.093+.476*v+tier*.231+.141*v**5-.073*(1-u*u))
                    unit.append((x+radius*cos(theta),y+.843*radius*sin(theta),z0))
                if p:
                    mt.extend([rim if q==0 and tier<2 and p>2 else (pink if p==8 else petal if tier<2 and p<6 else pearl) for q in range(6)])
                rows.append(unit)
            grid(rows,mt)
    for k in range(34):
        a=TAU*k/34
        bead(x+cos(a)*w*.442,y+sin(a)*w*.383,z+.982*h,1.37,rim if k%3 else light,6)
    ring(x,y,z+h,w*.434,1.69,rim,48,.869)
def icon(x,y,z,h):
    data=args.mesh.read_bytes()
    n,total=np.frombuffer(data,'<u4',2).astype(int)
    a=np.frombuffer(data,'<f4',offset=8,count=7*n)
    xyz=a[:3*n].reshape(-1,3)
    normals=a[3*n:6*n].reshape(-1,3)
    kind=a[6*n:]
    faces=np.frombuffer(data,'<i4',count=total,offset=8+28*n).reshape(-1,3)
    verts=np.empty_like(xyz);norm=np.empty_like(xyz)
    for src,target in [(xyz,verts),(normals,norm)]:
        target[:,0]=src[:,0];target[:,1]=-src[:,2];target[:,2]=src[:,1]
    verts*=h/(xyz[:,1].max()-xyz[:,1].min())
    verts+=np.array([x,y,z],dtype='f4')
    p=kind[faces].mean(axis=1)
    X,Y,Z=xyz[faces].mean(axis=1).T
    X=np.abs(X)
    mt=np.choose(np.where(p<1.5,0,np.where(p<3.,1,np.where(p<5.5,2,np.where(p<6.5,3,4)))),[head,hair,skin,gown,rim])
    mt[(p>=5.5)&(p<5.965)]=skin
    mt[(p>=5.965)&(p<6.146)]=goldleaf
    mt[p>6.5]=ochre
    mt[(p>6.5)&(np.sin(Y*36.81+X*94.58)>.61)]=gown
    # Carved folds follow the knees, the sleeve and the twin robe edges.
    line=X/.94-(.032+.072*np.clip((Y-.36)/.3,.0,1.)**1.2)
    sleeve=Y+.42*X-.12*(Y-.29)**2
    knee=Y/.145+.714*X+.851*Z
    f=np.where(Y<.207,knee*27.,np.where(X>.136,sleeve*78.2,line*94.21+2.48*np.sin(Y*10.14)))
    dress=(p>6.086)&(p<6.5)
    mt[dress&(np.sin(f)<-.714)]=ochre
    mt[dress&(np.sin(f)>.834)]=gold
    mt[dress&(np.abs(line)<.018)&(Y>.323)&(Z>.068)]=rim
    mt[dress&(np.abs(line-.034)<.006)&(Y>.323)&(Z>.068)]=goldleaf
    mt[(p<1.5)&(Z>.045)&(np.abs(Y-(.799-6.3*(X-.039)**2))<.0031)&(X>.014)&(X<.069)]=bronze
    mt[(p<1.5)&(Z>.045)&(np.abs(Y-(.771+.061*(X-.0335)))<.0038)&(X>.012)&(X<.055)]=obsi
    mt[(p<1.5)&(Z>.045)&((Y-.794)**2+X*X<.0067**2)]=light
    mt[(p<1.5)&(Z>.045)&(np.abs(Y-.723-6.7*X*X)<.0038)&(X<.021)]=lacquer
    g=bpy.data.meshes.new('正覺')
    g.vertices.add(int(n))
    g.vertices.foreach_set('co',verts.ravel())
    g.loops.add(int(total))
    g.loops.foreach_set('vertex_index',faces.ravel())
    g.polygons.add(len(faces))
    g.polygons.foreach_set('loop_start',np.arange(0,total,3,dtype='i4'))
    g.update(calc_edges=True)
    for m in materials:g.materials.append(m)
    g.polygons.foreach_set('material_index',np.asarray(mt,dtype='i4'))
    g.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype='?'))
    g.normals_split_custom_set_from_vertices(norm.tolist())
    g.update()
    bpy.context.collection.objects.link(bpy.data.objects.new('正覺',g))
    from mathutils.bvhtree import BVHTree
    onBody=(kind[faces[:,0]]>5.5)&(kind[faces[:,0]]<6.5)
    surface=BVHTree.FromPolygons(verts.tolist(),faces[onBody].tolist(),all_triangles=True)
    def stitch(strokes,wd,tone):
        lines=[]
        for u,v in strokes:
            a,b,c=surface.ray_cast((x+u*h,y-.54*h,z+v*h),(0,1,0))[:3]
            if a is not None:
                lines.append((a.x,a.y-.122,a.z))
        if len(lines)>2:rope(lines,wd,tone,6)
    for q in (-1,1):
        for i,w in enumerate((.91,.44,.52)):
            stitch([(q*(.038+t*.074+i*.022+.011*sin(t*5.21)),.354+.322*t) for t in np.linspace(0,1,22)],w,rim if i!=1 else bronze)
    for i in range(3):
        stitch([(a,.030+.025*i+.519*a*a) for a in np.linspace(-.348,.348,48)],.47 if i else .637,rim if i!=1 else gold)


def tree(x,y,z,h,mt=None,tall=1,orient=0):
    if mt is None:mt=leaf
    s=h/67
    post(x,y,z,s*6.341,s*2.33,ivory,10)
    ring(x,y,z+2*s,5.91*s,.84*s,gold,12)
    turn(x,y,z,[(s*r,s*t) for r,t in [(4.32,2),(3.16,7),(2.119,12),(1.45,32),(.919,47),(.521,59)]],gold,8)
    for j in range(3):
        hh=z+(26+14*j)*s
        for i in range(6-j):
            a=TAU*i/(6-j)+j*.77+orient
            rad=s*(19.89-5.9*j)*tall
            dx=cos(a)*rad;dy=sin(a)*rad
            rope([(x+u*dx,y+u*dy,hh+s*v) for u,v in [(0,-12),(.35,-7),(.63,-4),(1,2)]],[1.483*s,1.15*s,s*.851,s*.599],gold,5)
            tx=x+dx;ty=y+dy
            for k in range(6):
                q=a+k*TAU/6
                r=4.37*s
                px=tx+cos(q)*r;py=ty+sin(q)*r
                centre=(px,py,hh+(k%2)*2.449*s+3.52*s)
                bead(*centre,3.18*s,mt if k%3 else (opal if mt!=petal else pearl),6,.917+.614*(k%2))
                for m in range(3):
                    o=q+(m-1)*1.182
                    bead(px+2.94*s*cos(o),py+2.94*s*sin(o),centre[2]+1.21*s,1.721*s,mt if m else aqua if mt==leaf else pink,5,1.836)
            bead(tx,ty,hh+7.778*s,4.64*s,mt,8,1.418)
            if i%2==0:
                post(tx,ty,hh-4.9*s,.266*s,6*s,gold,4)
                bead(tx,ty,hh-5.273*s,1.272*s,light if j%2 else flame,5,1.618)
            bead(tx+dx*.259,ty+dy*.259,hh+3.779*s,1.76*s,gem if i%2 else goldleaf,6)
    bead(x,y,z+57*s,s*5.16,mt,8,1.68)
    bead(x,y,z+64*s,s*1.49,light,6,1.818)

def candle(x,y,z,h,tone=None):
    if tone is None:tone=flame
    s=h/35
    post(x,y,z,2.34*s,h*.069,ivory,8)
    pillar(x,y,z,.975*s,h*.774,gold,8)
    turn(x,y,z+h*.716,[(3.72*s,0),(4.34*s,s),(5.47*s,2.17*s)],rim,8)
    bead(x,y,z+h*.899,3.011*s,tone,7,1.61)
    ring(x,y,z+h*.913,3.49*s,.453*s,rim,12)

def island(x,y,z,w,b,h,mt=None):
    if mt is None:mt=opal
    r=w*.5
    turn(x,y,z,[(r,0),(r,.26*h),(.957*r,.339*h),(.968*r,.759*h),(r,.806*h),(r,.959*h),(.954*r,h)],mt,14,b/w,pi/14)
    for p in [.228,.756,.96]:
        turn(x,y,z+p*h,[(r*.99,0),(r,1.244),(r,1.853)],rim if p==.96 else gold,14,b/w,pi/14)
    for k in range(18):
        a=(k+.5)*pi/18
        ax=x+.957*r*cos(a)
        ay=y-.957*r*b/w*sin(a)
        bead(ax,ay,z+.534*h,h*.12,goldleaf,6,1.389)
        bead(ax+.076*h*cos(a),ay-.075*h*sin(a),z+.554*h,h*.079,aqua if k%2 else gem,6,1.3)

def lotusCourt(base=42,h=119,mode=0):
    x=0;y=104
    # A common eye level and consistent figure scale across the ten scenes.
    island(0,y,0,183,112,base-7,ivory)
    ledge(0,y,base-9,159,83,9,opal)
    stairs(0,9,0,94,base,56,15)
    box(0,8,0,99,7,1.71,cream)
    box(0,7.28,1.68,99,5,.713,gold)
    for side in (-1,1):
        parapet(side*62,65,base,30,7)
        candle(side*57,62,base,23,rim)
        if mode!=2:candle(side*71,76,base,36)
        candle(side*57,15,.835,18,light)
    throne(0,y-7,base,119,24)
    icon(x,y-5,base+22,h)
    # A ring of light behind the head, and wider mandorla behind the shoulders.
    hi=base+22
    zz=hi+.828*h
    wheel(x,y+13,zz-3,32.65 if d not in (3,8) else 34.02,1)
    def halo(r,h0,yf,fill):
        zc=hi+.451*h
        x0=y+yf
        if fill:
            n=94
            rows=[]
            for v in [.018,.29,.49,.71,.826,.91,.939,1.]:
                rows.append([(v*r*cos(TAU*i/n),x0+4*cos(v*pi/2),zc+v*h0*sin(TAU*i/n)) for i in range(n)])
            tones=[roof,dark,dark,dark,shadow,gold,dark]
            grid(rows,[a for a in tones for _ in range(n)],True)
            for k in range(32):
                a=k*TAU/32
                pts=[(u*r*cos(v),x0-1,zc+u*h0*sin(v)) for u,v in [(.922,a),(.85,a+.043),(.727,a),(.85,a-.043)]]
                mesh.add(pts,[(0,1,2,3)],aqua if k%2 else gold)
                for j in (1,3):
                    rope([pts[0],pts[j],pts[2]],.361,rim,4)
        for k,mt in ((1,rim),(.958,goldleaf),(.922,light)):
            arc(0,x0-2,zc,r*k,.852 if k==1 else .514,mt,h0/r,0,TAU,96)
        for i in range(32):
            a=TAU*i/32
            if sin(a)>-.656:bead(r*.982*cos(a),x0-2.3,zc+h0*.982*sin(a),1.371,light if i%2 else rim,5)
    halo(65.13,82.32,30,mode!=2)
    if mode==1:
        for i in range(2):
            arc(0,y+62,hi+.35*h,91.5+i*3.18,.937,goldleaf if i else gold,1.269,0,pi,78)
        for i in range(35):
            a=i*pi/34
            bead(93*cos(a),y+60.6,hi+.35*h+118*sin(a),1.654,light if i%2 else gem,7,1.06)
    flush('寶蓮與圓光')

def frameplate():
    global scene
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.color_depth='8'
    scene.render.image_settings.compression=37
    scene.render.use_stamp_filename=False
    scene.render.resolution_x=768*args.scale
    scene.render.resolution_y=320*args.scale
    scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('天光')
    if bpy.app.version<(5,0,0):scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value=(*mix('daebff',palettes[d][5],.368),1)
    bg.inputs[1].default_value= .221
    scene.cycles.samples=args.samples
    scene.cycles.device=device
    scene.cycles.max_bounces=6
    scene.cycles.diffuse_bounces=3
    scene.cycles.glossy_bounces=4
    scene.cycles.transmission_bounces=4
    scene.cycles.transparent_max_bounces=12
    scene.cycles.sample_clamp_indirect=7
    scene.cycles.use_denoising=True
    scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.0084
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=.018
    for name,point,radius,power,colour in [
        ('南天柔光',(-393,-288,312),169,1440000,'ffe4bc'),
        ('映光',(302,-253,236),254,292000,'b2e6ff'),
        ('金光',(234,419,289),139,2630000,'ffd28b'),
        ('正覺光',(-88,25,184),38,26080,'ffebaf')]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy=power;l.color=lin(colour)
        l.size=radius;l.shape='DISK'
        o=bpy.data.objects.new(name,l)
        bpy.context.collection.objects.link(o)
        o.location=point
        o.rotation_euler=(Vector((0,113,122))-o.location).to_track_quat('-Z','Y').to_euler()
    a=radians(8.2)
    camera=bpy.data.cameras.new('中景')
    obj=bpy.data.objects.new('中景',camera)
    bpy.context.collection.objects.link(obj)
    dist=948.
    zoom=1.092
    target=Vector((0,0,112.174/(cos(a)*zoom-112.174*sin(a)/dist)))
    obj.location=target+Vector((0,-dist*cos(a),dist*sin(a)))
    obj.rotation_euler=(target-obj.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=obj
    camera.type='PERSP';camera.lens=36.*dist*zoom/768
    camera.clip_start=1;camera.clip_end=2888

def east():
    # Turquoise high roofs ascending a stair of gold pavilions.
    lotusCourt(41,121)
    hall(0,219,17,226,116,2,.591,roof,gold)
    gallery(0,219,0,326,52,15)
    for s in (-1,1):
        gallery(s*202,159,0,178,41,10)
        ledge(s*151,127,0,91,79,22)
        oblique(s*151,130,s*.277,hall,21,109,91,2,.723,aqua,ivory)
        x=s*241
        ledge(x,205,0,104,104,49)
        oblique(x,205,s*.342,hall,47,113,159 if s<0 else 101,4 if s<0 else 3,.939,roof,cream)
        stairs(x,99,0,49,47,54,14)
        tree(s*96,79,10,75,leaf)
        tree(s*193,77,0,61,opal,.79)
        tree(s*293,105,0,69,petal,.818)
        island(s*305,160,0,125,85,21,ivory)
        oblique(s*310,172,s*.266,hall,20,91,76 if s<0 else 57,1,.621,roof)
        if s==1:hall(s*127,296,86,81,88,2,.876,aqua)
        for i in range(3):
            a=91+85*i
            ledge(s*(a+33),52,0,95,44,10)
            parapet(s*(a+32),30,10,91,6)
            candle(s*(a+34),36,10,22)
    ledge(0,215,0,269,137,27)
    for j in (-1,1):
        gallery(j*98,228,4,127,94,6)
    for side in (-1,1):
        garland(side*196,93,71,side*265,74,2,1.11)
    flush('東方 · 碧瓦重樓')

def south():
    # Pearl domes and a rose-coloured sanctuary.
    lotusCourt(46,120,1)
    island(0,218,0,377,154,29,cream)
    rotunda(0,259,23,215,113,0,lacquer,ivory)
    gallery(0,172,0,377,72,15,True)
    for s in (-1,1):
        x=s*185
        island(x,158,0,197,101,21,ivory)
        gallery(s*213,161,16,183,65,8,True)
        rotunda(x,157,78,111,109 if s<0 else 65,1,roof)
        rotunda(s*269,173,74,61,49,0,ivory)
        minaret(s*131,225,46,34,129,1,gem)
        minaret(s*250,247,52,41,85 if s<0 else 132,1,gold)
        gallery(s*304,137,0,108,47,6,True)
        rotunda(s*297,112,28,86,66,0,roof)
        stairs(x,35,0,71,37,57,12)
        island(s*132,66,0,82,79,20)
        rotunda(s*127,71,20,64,54,1,gem)
        tree(s*92,90,3,76,petal,.916)
        tree(s*242,74,0,62,leaf)
        tree(s*346,105,0,54,pearl)
        for i in range(4):
            a=79+66*i
            ledge(s*(a+31),29,0,63,29,12)
            parapet(s*(a+31),15,12,64,6)
            candle(s*(a+26),20,12,25)
    for s in (-1,1):
        tree(s*175,44,9,37,pearl)
        tree(s*293,49,9,46,petal)
    flush('南方 · 珊瑚穹庭')

palettes=[
 ('073b51','007c8e','25c9bb','e94535','c43723','a2e5df'),
 ('611937','db4f59','65dcdf','15b3bb','e75138','ffd0c5'),
 ('6b301e','c06314','35acac','c93412','cf3b22','ffe6aa'),
 ('073662','1766b7','5fbff0','c41b65','7f76e8','c0f3ff'),
 ('033836','047f60','4ad9bb','e1503a','c04424','b1fcda'),
 ('671935','d54536','73e4d8','8144c4','de3824','ffc3ba'),
 ('371858','8044b9','f67faa','30d7e0','cf3b7e','e3cffd'),
 ('0d4569','1978bc','86d3e8','25c2a3','cf4246','c6e9ff'),
 ('21165c','393fb1','ae92eb','37d9d9','cf4779','d1caff'),
 ('033f47','149e8e','7ad894','e34f42','d55d3b','beffe2'),
]
def oblique(x,y,angle,fn,*a,**kw):
    off=len(mesh.verts)
    fn(x,y,*a,**kw)
    c=cos(angle);s=sin(angle)
    for i in range(off,len(mesh.verts)):
        u,v,z=mesh.verts[i]
        mesh.verts[i]=(x+(u-x)*c-(v-y)*s,y+(u-x)*s+(v-y)*c,z)

def clipped(x,y,z,w,b,h,n=8,mt=None,jewel=False):
    # Faceted mineral shelves below the temples. Narrow gilded strata at their ridges.
    if mt is None:mt=opal
    ring=[(cos(a)*random.uniform(.83,1),sin(a)*random.uniform(.83,1)) for a in [TAU*k/n+pi/n for k in range(n)]]
    rows=[]
    for dz,size,dx,dy in [(0,1,0,0),(.13,.97,0,0),(.51,.875,-.07,.04),(.9,.836,.046,.031),(.981,.745,.04,0),(1,.651,.061,0)]:
        row=[]
        for u,v in ring:
            f=random.uniform(.858,1.15) if dz<.8 else 1
            row.append((x+(u*f*size+dx)*w*.5,y+(v*f*size+dy)*b*.5,z+dz*h))
        rows.append(row)
    tones=[shadow,roof,mt,mt,opal if jewel else ivory]
    grid(rows,[q for q in tones for _ in range(n)],True)
    mesh.add(rows[-1],[tuple(range(n))],opal if jewel else ivory)
    rope(rows[-2],max(.63,w*.014),rim,5,True)
    if jewel:
        for k in range(n):
            if k%2==0:rope([row[k] for row in rows],.433,gold,4)

def crystals(x,y,z,w,h,n=6,mt=None):
    if mt is None:mt=aqua
    for i in range(n):
        s=random.uniform(.75,1.) if i==n//2 else random.uniform(.34,.841)
        u=x+(i/(n-1)-.5)*w
        v=y+random.uniform(-.22,.22)*w
        angle=(u-x)/w*.597
        r=random.uniform(1.34,1.833)*w/n
        off=len(mesh.verts)
        turn(u,v,z,[(r,0),(r*.947,h*s*.651),(r*.58,h*s*.812),(.037,h*s)],mt if i%2 else opal,6)
        for p in (1.35*pi,1.67*pi):
            a0=cos(p);b0=sin(p)
            c=r*(.946 if i%2 else .927)
            rope([(u+a0*r,v+b0*r,z),(u+a0*c,v+b0*c,z+h*s*.64),(u+a0*.61*r,v+b0*.61*r,z+h*s*.817),(u,v,z+h*s)],.558,rim,5)
        ring(u,v,z+h*s*.55,r*.947,.681,gold,6)
        for j in range(off,len(mesh.verts)):
            ax,ay,az=mesh.verts[j]
            mesh.verts[j]=(ax+angle*(az-z),ay,az)
        if i%3==0:bead(u+angle*h*s,v,z+h*s,1.589,light,5)

def bridge(x,y,z,w,depth,rise,count=4,k=1):
    # Paired ribs and gilt posts describe a full curved walkway.
    n=72
    hh=rise*.926
    def pt(t,offset=0,v=0):
        return (x+(t-.5)*w,y+offset+k*depth*.386*sin(pi*t),z+hh*(sin(pi*t)**1.065)+v)
    rows=[[pt(j/n,a,b) for a,b in [(-depth*.5,0),(depth*.5,0),(depth*.502,-5.),(-depth*.502,-5.)]] for j in range(n+1)]
    grid(rows,ivory,True)
    for side in (-1,1):
        for height,mt,width in [(0,rim,.881),(5.22,gold,.656),(-5.0,gold,1.151)]:
            rope([pt(j/n,side*depth*.5,height) for j in range(n+1)],width,mt,5)
        for i in range(round(w/9)+1):
            ax,ay,az=pt(i/round(w/9),side*depth*.49)
            post(ax,ay,az,.61,6.217,ivory,6)
            bead(ax,ay,az+6.332,1.12,rim,5,1.42)
    for j in range(count+1):
        xx,yy,zz=pt(j/count,-depth*.36)
        if zz>7:
            pillar(xx,yy,0,2.42,zz-4,gold,9)
            post(xx,yy,0,5.56,2.19,ivory,8)

def arcade(x,y,z,w,h,bays=5,mt=None):
    if mt is None:mt=cream
    r=w/bays*.5
    lo=h*.477
    for i in range(bays):
        a=x-w*.5+(i+.5)*2*r
        angles=[pi*k/16 for k in range(17)]
        curves=[]
        for q in (-1,1):
            arc(a,y+q*8,z+lo,r,1.551,gold,.379*h/r,0,pi,16)
            arc(a,y+q*8,z+lo,r*.78,.793,rim,.384*h/r,0,pi,16)
            arc(a,y+q*8,z+lo,r*.67,.597,mt,.396*h/r,0,pi,16)
            curve=[(a+r*cos(t),y+q*8,z+lo+.379*h*sin(t)) for t in angles]
            upper=[(p,v,z+.881*h) for p,v,_ in curve]
            grid([curve,upper],mt)
            curves.append(curve)
        grid(curves,mt)
        bead(a,y-9,z+h*.786,min(r*.215,3.2),gem,7,1.461)
    for i in range(bays+1):
        xx=x+w*(i/bays-.5)
        for v in (-8,8):
            pillar(xx,y+v,z,2.146,lo+.079*h,mt)
    box(x,y,z+.856*h,w+8,22,h*.059,gold)
    box(x,y,z+.911*h,w+9,23,h*.089,mt)
    parapet(x,y-11,z+h,w,6.7)

def bell(x,y,z,w,h,mt=None,variant=0):
    if mt is None:mt=gold
    r=w*.5
    # Stupa profile from a squared footing to the three parasols.
    post(x,y,z,r*.946,h*.094,ivory,8)
    for k in range(3):
        post(x,y,z+(.08+.058*k)*h,(.916-.079*k)*r,h*.064,cream if k%2 else mt,12)
        ring(x,y,z+(.113+.058*k)*h,(.916-.079*k)*r,r*.038,rim,24)
    prof=[(.74,.243),(.693,.279),(.709,.31),(.684,.354),(.624,.431),(.531,.499),(.399,.529),(.31,.54),(.298,.572),(.31,.597)]
    turn(x,y,z,[(r*a,h*b) for a,b in prof],mt,29)
    for i in range(14):
        q=TAU*i/14
        rope([(x+r*a*cos(q),y+r*a*sin(q),z+h*b) for a,b in prof],r*.022,rim,5)
    for i in range(3):
        k=(.392-i*.048)*r
        post(x,y,z+h*(.568+i*.036),k,h*.046,goldleaf if i%2 else lacquer,10)
        ring(x,y,z+h*(.596+i*.036),k,k*.093,rim,12)
    dome(x,y,z+h*.686,r*.272,h*.232,goldleaf,5,9)
    for k in range(variant):
        a=k*.07
        ring(x,y,z+h*(.748+a),r*(.252-.068*k),.844,light,12)

def shrine(x,y,z,w,h,mt=None):
    if mt is None:mt=ivory
    ledge(x,y,z,w,.88*w,h*.103,cream)
    chamber(x,y,z+.088*h,w*.812,w*.757,h*.255,5,gold,dark,True,True)
    levels=8
    for i in range(levels):
        t=i/levels
        a=w*(.434-.248*t**1.42)
        zz=z+h*(.314+.549*t)
        post(x,y,zz,a,h*.066,mt,12)
        ring(x,y,zz+h*.016,a,.021*w,rim,13)
        ring(x,y,zz+h*.034,a*.999,.013*w,gold,13)
        for j in range(8):
            p=TAU*j/8
            bead(x+a*cos(p),y+a*sin(p),zz+.03*h,.048*w,mt if i%2 else goldleaf,6,1.61)
    dome(x,y,z+.887*h,w*.222,.062*h,gold,0,12)
    spike(x,y,z+.952*h,w*.013)

def cloud(x,y,z,w,b,mt=None):
    if mt is None:mt=opal
    air(x,y,z,w,b,18,mt)
    ledge(x,y,z-2,w*.872,b*.771,5,ivory)
    for i in range(7):
        dx=(i-3)/7
        xx=x+dx*w
        height=(1-abs(dx)*2)*23+random.uniform(1,9)
        a=y-b*.27*sqrt(1-dx*dx)
        post(xx,a,z-16-height,.413,height,gold,5)
        bead(xx,a,z-17-height,1.643,opal,6,2.68)
        bead(xx,a,z-21-height,.833,light,5)

def terrace(side,y=27,a=77,n=4,mt=None,lamps=0):
    if mt is None:mt=ivory
    for i in range(n):
        v=y+(i*.16)**2*64
        x=side*(a+31+i*61.9)
        ledge(x,v,0,62,38,12+2*(i%2),mt)
        parapet(x,v-17,12+2*(i%2),61,6.9)
        if lamps or i%2==0:candle(x,v-15,12+2*(i%2),19 if i%2 else 26)

def west():
    # An open amber valley with gilded stupas and an ascending procession of lanterns.
    lotusCourt(51,121,2)
    for s in (-1,1):
        terrace(s,36,81,3,cream,1)
        bridge(s*149,99,15,174,23,22,3)
        for j in range(2):
            x=s*(121+53*j);y=191+j*43
            clipped(x,y,0,87,103,53+j*12,8,cream)
            bell(x,y,52+j*11,61-j*13,65+j*16,ivory if j else gold,2)
        gallery(s*232,136,0,148,58,8,True)
        island(s*296,105,0,146,97,24,ivory)
        oblique(s*313,121,-s*.253,shrine,21,61,77,cream)
        tree(s*109,61,7,66,leaf,.9)
        tree(s*248,81,18,53,gem,.929)
        tree(s*283,79,8,68,petal,.906)
    clipped(-244,264,0,141,97,92,10,cream)
    bell(-242,254,78,121,128,gold,3)
    oblique(-239,177,-.212,arcade,45,128,45,6,ivory)
    oblique(-234,161,-.212,parapet,87,125,6)
    oblique(-228,138,-.214,stairs,0,57,53,38,13)
    bell(-324,231,27,62,91,lacquer)
    shrine(228,221,49,97,114,cream)
    cloud(116,205,166,62,43)
    bell(116,205,168,51,64,gold,1)
    for s in (-1,1):
        stairs(s*167,33,0,44,36,48,12)
        candle(s*78,90,16,49,light)
    flush('西方 · 金幢寶窣堵波')

def north():
    # Icy crystal terraces, a clear central sky, blue arcades.
    lotusCourt(45,122,2)
    for s in (-1,1):
        oblique(s*194,141,s*.341,arcade,0,201,58,6,ivory)
        island(s*152,156,48,117,64,12,ivory)
        rotunda(s*147,152,58,73,97 if s<0 else 75,2,roof)
        clipped(s*262,172,0,130,118,67,9,opal,True)
        crystals(s*311,229,18,66,111 if s<0 else 162,6,aqua)
        crystals(s*102,219,31,59,77,7,aqua)
        crystals(s*89,88,0,28,62,5,aqua)
        island(s*195,75,0,91,88,29,ivory)
        rotunda(s*195,76,27,76,74,4,ivory)
        bridge(s*147,45,6,167,17,17,4,-1)
        tree(s*119,74,15,56,opal)
        tree(s*307,137,8,46,leaf)
        candle(s*72,35,0,43)
    minaret(-274,195,62,53,133,2,roof)
    minaret(-236,189,56,37,96,2,ivory)
    minaret(222,191,51,38,112,2,aqua)
    rotunda(269,168,62,93,84,4,roof)
    cloud(103,261,140,65,43,opal)
    rotunda(103,261,141,44,46,2,ivory)
    island(-311,98,0,111,81,14)
    hall(-317,99,11,81,67,1,.77,roof,ivory)
    island(291,100,0,130,82,14)
    oblique(305,104,-.21,gallery,13,91,37,5,True)
    tree(333,83,8,47,opal)
    for s in (-1,1):
        tree(s*226,69,10,52,leaf)
        tree(s*289,67,6,32,opal)
    for side in (-1,1):
        parapet(side*194,43,18,67,7.2)
        garland(side*163,82,37,side*231,37,2,1.315)
    flush('北方 · 霽雪水晶宮')

def southeast():
    # A fan of emerald loggias rising to the east.
    lotusCourt(38,123)
    oblique(-225,165,-.171,arcade,0,224,51,7)
    oblique(213,165,.198,arcade,0,216,69,7)
    clipped(205,235,0,216,151,71,12,opal,True)
    rotunda(221,219,63,126,123,0,roof,ivory,2)
    rotunda(292,179,62,62,64,0,gem,gold)
    for side in (-1,1):
        x=side*136
        island(x,204,44,92,76,19)
        rotunda(x,204,61,73,69,3,roof)
        oblique(side*146,99,side*.294,gallery,0,109,37,5,True)
        tree(side*92,67,8,67,leaf)
        island(side*238,64,0,197,67,22,cream)
        stairs(side*237,7,0,61,24,32,8)
        for i in (168,281):
            tree(side*i,62,15,57,leaf if i==168 else petal,1.09)
        terrace(side,33,78,2)
        candle(side*77,97,10,61)
    oblique(-223,176,.186,gallery,52,161,48,8,True)
    rotunda(-245,174,98,99,57,0,aqua)
    minaret(-312,197,43,36,148,0,roof)
    minaret(-171,184,71,38,76,4,gold)
    oblique(18,267,.19,arcade,0,313,116,8,ivory)
    for s in (-1,1):
        tree(s*327,83,2,69,opal)
        rotunda(s*311,89,3,57,69,0,roof)
    for side in (-1,1):
        oblique(side*236,88,side*.189,ledge,21,65,43,19,opal)
        rotunda(side*231,84,35,56,43,1,gold)
    flush('東南 · 翡翠迴廊')

def southwest():
    # Warm mist, a broad amber pavilion seen obliquely and a low bridge.
    lotusCourt(33,122,2)
    for s in (-1,1):
        island(s*211,247,0,212,182,29,cream)
        bridge(s*161,118,8,199,23,22,4)
    a=-.326
    oblique(-219,202,a,ledge,20,212,117,33,cream)
    oblique(-219,202,a,hall,49,228,113,2,.674,lacquer,gold)
    oblique(-173,151,a,stairs,0,86,44,46,14)
    hall(212,208,27,105,163,4,.929,roof,gold)
    hall(317,158,10,86,94,2,.828,lacquer,ivory)
    oblique(232,145,.324,gallery,0,219,37,9)
    for s in (-1,1):
        island(s*304,106,0,117,114,15,cream)
        for k in range(3):
            tree(s*(296+k*18),98-7*k,11,54+11*k,pearl if k%2 else petal,1.093,k*.74)
        island(s*113,88,0,69,76,15)
        tree(s*113,78,14,64,petal,1.271,.371*s)
        candle(s*72,35,0,42)
        tree(s*242,64,9,63,opal,.935)
        ledge(s*222,57,0,68,55,11,ivory)
        oblique(s*190,74,s*.349,hall,10,92,60,1,.891,roof,ivory)
        tree(s*83,69,0,37,pearl,.85)
    for s in (-1,1):
        terrace(s,39,82,3,cream)
        tree(s*152,48,9,37,leaf,.813)
    flush('西南 · 紅雲暖閣')

def garland(x0,y,z0,x1,z1,bows=3,r=1.5):
    # Pearls draped between real suspension points. Each drop is a separate jewel.
    for j in range(bows):
        points=[]
        for k in range(19):
            v=k/18;u=(j+v)/bows
            x=x0+u*(x1-x0)
            z=z0+(z1-z0)*u-(.173+.076*(j%2))*abs(x1-x0)/bows*4*v*(1-v)
            points.append((x,y,z))
            if k%2==0:bead(x,y,z,r*.589,rim if k%4==0 else snow,5)
            if k==9:
                post(x,y,z-r*4,.24*r,4*r,gold,4)
                bead(x,y,z-r*4,1.295*r,gem,6,1.78)
                bead(x,y,z-r*6.69,.619*r,light,5,1.56)
        rope(points,.298*r,rim,4)

def spire(x,y,z,w,h,mt=None):
    # Fluted reliquary spires with gilt ridges and open pendants.
    if not mt:mt=aqua
    r=.5*w
    post(x,y,z,r,h*.124,ivory,12)
    turn(x,y,z,[(r*.953,h*.121),(r*.336,h*.413),(r*.142,h*.803),(.03*r,h)],mt,22,1,pi/22,11,.197)
    for k in range(8):
        a=TAU*k/8
        rope([(x+u*r*cos(a),y+u*r*sin(a),z+v*h) for u,v in [(.971,.146),(.562,.29),(.298,.52),(.155,.78),(.03,.996)]],.624,gold,4)
    for rho,q in [(.938,.138),(.542,.306),(.255,.619),(.126,.842)]:
        ring(x,y,z+q*h,r*rho,.951,rim,16)
    bead(x,y,z+h,1.487,light,7,1.414)

def fanhall(x,y,z,w,h):
    # A large lotus vault over a circular sanctuary.
    rotunda(x,y,z,.857*w,.545*h,0,roof,ivory)
    for k in range(12):
        phase=k*TAU/12
        ribs=[]
        for j in range(13):
            t=j/12;u=sin(t*pi*.51)**1.52
            zt=z+h*(.245+.528*u+.164*t**7)
            r=w*(.491-.378*u+.024*sin(t*TAU))
            row=[]
            for l in range(9):
                v=l/4-1
                q=phase+v*(.318-.295*t**6)
                a=r+.062*w*(1.-v*v)*sin(pi*t)
                row.append((x+cos(q)*a,y+sin(q)*a,zt))
            ribs.append(row)
        grid(ribs,roof if k%2 else aqua)
        rope([v[0] for v in ribs],.913,gold,4)
        rope([v[4] for v in ribs],.563,light,4)
        bead(*ribs[-1][4],1.021,rim,5,1.68)
    dome(x,y,z+.819*h,w*.116,.188*h,gold,3,13)

def northwest():
    # Hanging amethyst palaces on both sides of a high central moon.
    lotusCourt(56,119,2)
    cloud(-218,193,76,184,94,opal)
    fanhall(-225,182,78,131,107)
    hall(-304,253,16,90,119,3,.81,roof,gold)
    cloud(249,184,49,161,93)
    rotunda(246,178,50,123,126,3,roof,ivory,2)
    cloud(124,248,131,79,57)
    rotunda(124,248,132,66,57,1,aqua,gold)
    island(305,105,0,124,106,19,opal)
    tree(316,108,16,64,leaf,1.18)
    for side in (-1,1):
        x=side*153
        bridge(side*133,66,9,144,15,14,3)
        island(x,108,0,98,78,19,opal)
        oblique(x,119,side*.215,hall,19,78,52,1,.74,roof)
        tree(side*99,102,3,62,gem,.889)
        tree(side*192,85,1,56,opal,.886)
        island(side*257,76,0,86,66,13)
        tree(side*241,85,12,51,leaf)
        candle(side*231,61,9,35)
        tree(side*274,89,7,38,pearl)
        parapet(side*135,33,9,118,7,gold)
        ledge(side*135,46,0,119,32,9)
    cloud(328,242,104,67,42)
    rotunda(328,242,105,43,48,0,gold)
    cloud(-114,253,89,66,49)
    minaret(-114,259,90,37,96,3,gem)
    clipped(-302,91,0,125,78,19,9,opal)
    tree(-308,98,15,61,petal)
    for x,y,z,w in [(-217,148,82,134),(246,143,53,117),(123,214,136,67)]:
        garland(x-w*.5,y,z,x+w*.5,z,3,1.754)
    for side in (-1,1):
        garland(side*182,40,34,side*258,39,2,1.52)
    flush('西北 · 紫華天宮')

def northeast():
    # A long colonnaded axis with cool white colonnades seen from the diagonal.
    lotusCourt(42,120,1)
    gallery(0,251,0,317,62,17,True)
    fanhall(0,244,57,207,111)
    oblique(-214,174,-.462,gallery,0,263,53,12,True)
    oblique(197,178,.41,gallery,0,217,57,11,True)
    oblique(-212,152,-.362,arcade,48,167,53,7)
    oblique(191,155,.368,arcade,49,141,43,6)
    rotunda(-276,172,87,78,77,0,roof,ivory)
    bell(-191,203,88,58,65,ivory)
    oblique(244,169,.387,hall,78,139,100,2,.72,roof,ivory)
    for s in (-1,1):
        island(s*308,123,0,117,89,27,opal)
        spire(s*306,129,23,54,131 if s==1 else 83)
        rotunda(s*136,149,58,74,62,0,roof)
        oblique(s*151,14,s*.107,stairs,0,68,42,36,14)
        ledge(s*207,78,0,184,53,35,ivory)
        parapet(s*236,43,34,107,7)
        tree(s*201,67,31,57,leaf,.91)
        tree(s*109,84,18,67,opal,.90)
        for k in range(3):
            candle(s*(201+34*k),41,32,25)
        crystal_x=s*273
        crystals(crystal_x,59,0,49,53,6,aqua)
        tree(s*325,78,10,58,petal,1.01)
    for s in (-1,1):
        tree(s*237,49,12,36,leaf)
        ledge(s*246,41,0,85,50,11,opal)
        parapet(s*236,21,11,76,8)
    flush('東北 · 流璃長廊')

def zenith():
    # A necklace of suspended halls framing the upper sky.
    lotusCourt(51,125,2)
    for s in (-1,1):
        for k in range(3):
            x=s*(113+93*k)
            z=133-29*k if s==1 else 111-21*k
            y=151+34*k
            w=76+14*k if s==1 else 61+24*k
            cloud(x,y,z,w,w*.657,opal if k%2 else ivory)
            if k==2:
                fanhall(x,y,z+2,w*.741,65 if s==1 else 102)
            elif k==0:
                rotunda(x,y,z+2,w*.83,63 if s==1 else 73,0 if s<0 else 1,aqua if s==1 else gold)
            else:
                bell(x,y,z+2,w*.901,81,roof,2)
            if k<2:
                garland(x,y-3,z,s*(206+93*k),z-(29 if s==1 else 21),1,1.71)
            garland(x-w*.385,y-.274*w,z+4,x+w*.385,z+4,3,1.31)
        island(s*142,96,0,137,115,21,opal)
        tree(s*117,87,18,56,leaf)
        tree(s*163,103,12,55,gem)
        candle(s*182,75,21,41)
        bridge(s*198,44,9,225,21,14,5)
        island(s*299,78,0,103,55,11,cream)
        rotunda(s*302,73,10,73,48,0,aqua)
        spire(s*252,113,0,38,63,roof)
        for k in range(4):candle(s*(83+28*k),41,9,16)
        for k in range(4):
            x=s*(117+47*k)
            bead(x,186,49-k*4,4.33-k*.336,flame,12)
    # An incomplete aureole, clear of the temples and open over the sea.
    arc(0,235,97,136,1.326,rim,.979,.17,pi-.17,87)
    arc(0,235,97,126,.687,light,.985,.17,pi-.17,89)
    for i in range(23):
        a=.386+(pi-.772)*i/22
        bead(131*cos(a),234,97+128*sin(a),2.13,gem if i%2 else light,7)
    flush('上方 · 寶珠垂宮')

def nadir():
    # Mountain terraces of jade and white gold, the low sanctuary open at the centre.
    lotusCourt(39,123,2)
    for s in (-1,1):
        oblique(s*227,244,s*.368,arcade,0,193,76,6,opal)
        clipped(s*226,188,0,127,123,93 if s>0 else 68,9,leaf,True)
        clipped(s*142,165,0,121,112,56,9,opal,True)
        island(s*258,106,0,185,125,25,cream)
        island(s*151,108,0,128,93,23,ivory)
        oblique(s*179,104,s*.333,gallery,19,149,36,8,True)
        oblique(s*133,123,s*.195,hall,53,86,58,1,.781,roof,gold)
        crystals(s*305,225,21,61,131 if s>0 else 173,8,leaf)
        crystals(s*86,117,3,37,75,6,aqua)
        spire(s*125,234,36,52,107,gem)
        tree(s*97,79,16,47,leaf,.88)
        tree(s*268,119,18,83,leaf)
        tree(s*307,104,22,64,pearl)
        tree(s*332,101,14,51,leaf,.946)
        ledge(s*146,51,0,132,45,18,ivory)
        stairs(s*136,16,0,77,22,29,8)
        for i in range(3):
            candle(s*(171+i*29),70,18,25)
        island(s*226,61,0,98,71,21,ivory)
        shrine(s*225,67,17,66,71,ivory)
    fanhall(-224,173,58,119,85)
    shrine(231,177,74,103,121,gold)
    oblique(0,223,0,gallery,0,198,53,9,True)
    for side in (-1,1):
        garland(side*177,32,39,side*246,46,2,1.629)
    flush('下方 · 翠峰玉階')

realms=[east,south,west,north,southeast,southwest,northwest,northeast,zenith,nadir]

def choose():
    prefs=bpy.context.preferences.addons['cycles'].preferences
    for backend in (() if args.cpu else ('METAL','OPTIX','CUDA','HIP','ONEAPI')):
        try:
            prefs.compute_device_type=backend
            devices=prefs.get_devices_for_type(backend)
            if any(o.type==backend for o in devices):
                for o in devices:o.use=(o.type==backend)
                print(backend,flush=True)
                return 'GPU'
        except (TypeError,RuntimeError,ValueError):pass
    return 'CPU'

def make(i):
    global d,mesh
    d=i
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(171+i)
    start=time.perf_counter()
    tints()
    frameplate()
    mesh=Batch()
    realms[i]()
    flush('寶境')
    print('Built',d,round(time.perf_counter()-start,1),'sec',sum(len(m.polygons) for m in bpy.data.meshes),'faces',flush=True)
    if args.save:
        for screen in bpy.data.screens:
            for area in screen.areas:
                for space in area.spaces:
                    if space.type=='FILE_BROWSER' and space.params:
                        space.params.directory=b'/'*1023
                        space.params.directory=b'//'
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str((args.out/('%d.blend'%i)).resolve()),compress=True)
    scene.render.filepath=str((args.out/('%d.png'%i)).resolve())
    bpy.ops.render.render(write_still=True)
    print('Done',d,round(time.perf_counter()-start,1),'sec',flush=True)
device=choose()
for i in args.views:make(i)
