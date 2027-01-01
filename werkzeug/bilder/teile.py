from g2 import *
import g2,bmesh
import k2
_h0=k2.hexc
def hexc(c):  # sattere, tiefere Farben, Weiss bleibt weiss
    r=_h0(c);l=.3*r[0]+.5*r[1]+.2*r[2];mx=max(r[:3])+1e-6;sa=1-min(r[:3])/mx
    f=1+.42*(1-ss(.35,.85,sa));o=[max(.002,l+(x-l)*f)*(1-.16*sa) for x in r[:3]]
    if r[0]>r[1]>r[2] and sa>.6: o[1]*=1+.20*ss(.6,.9,sa)*ss(.12,.3,r[1]/r[0])*(1-ss(.36,.52,r[1]/r[0]));o[2]*=.75
    return tuple(o)+(1,)
k2.hexc=hexc;g2.hexc=hexc;h=hexc
g2.G0.mat=mat
def form(m,art='ell',sc=(1,1,1),def_=.15,ds=1.6,q=6,sub=4,seed=0,col=None,biege=0):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);C=[]
    for w in bm.verts:
        x,y,z=w.co
        if art=='box':k=1/(abs(x)**q+abs(y)**q+abs(z)**q)**(1/q)
        elif art=='cyl':r=sqrt(x*x+y*y);k=1/(r**q+abs(z)**q)**(1/q)
        elif art=='log':r=sqrt(z*z+y*y);k=1/(r**q+abs(x)**q)**(1/q)
        else:k=1
        x,y,z=x*k,y*k,z*k
        if col:C.append(col(x,y,z))
        d=1+def_*(n3(x*ds+seed*7.1,y*ds,z*ds+seed)+.4*n3(x*ds*3+seed,y*ds*3,z*ds*3));x,y,z=x*d*sc[0],y*d*sc[1],z*d*sc[2]
        if biege: z+=0;y+=biege*x*x
        w.co=Vector((x,y,z))
    me=bpy.data.meshes.new('f');bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    me.materials.append(m);o=link(bpy.data.objects.new('f',me));o.location=(0,0,-50)
    if col:vcol(o,C)
    return o
def scheibe(pts_,th,m,col=None,ringe=(.12,.24,.36,.48,.6,.7,.8,.9),woelb=0,seed=0):
    n=len(pts_);v=[(0,0,th/2)];L=[(0,0)]
    for k in ringe:v+=[(x*k,y*k,th/2) for x,y in pts_];L+=[(k,i) for i in range(n)]
    for zz in(.25,-.25):v+=[(x,y,th*zz) for x,y in pts_];L+=[(1,i) for i in range(n)]
    v+=[(x*.9,y*.9,-th/2) for x,y in pts_];L+=[(.9,i) for i in range(n)];v.append((0,0,-th/2));L.append((0,0))
    v=[(x,y,z+woelb*(x*x+y*y)+.012*n3(x*4+seed,y*4)) for x,y,z in v];fa=[(0,1+i,1+(i+1)%n) for i in range(n)];R_=len(ringe)+3
    for r in range(R_-1):
        for i in range(n):a=1+r*n+i;b=1+r*n+(i+1)%n;fa.append((a,a+n,b+n,b))
    e=len(v)-1;fa+=[(e,1+(R_-1)*n+(i+1)%n,1+(R_-1)*n+i) for i in range(n)]
    o=mesh(v,fa,m,name='s');o.location=(0,0,-50)
    if col:vcol(o,[col(p[0],p[1],l[0],p[2]) for p,l in zip(v,L)])
    return o
def rohr(m,L=.3,r=.055,bie=0,schr=0,rill=0,wd=.78,n=24,k=16):
    v=[];fa=[]
    for inn in(0,1):
        q=r*(wd if inn else 1)
        for i in range(k+1):
            t=i/k-.5
            for j in range(n):
                a=j/n*2*pi;rr_=q*(1+(rill*(j%2) if not inn else 0));y,z=cos(a)*rr_,sin(a)*rr_;x=t*L+schr*z
                if bie: th=x/bie;x,z=sin(th)*(bie+z),cos(th)*(bie+z)-bie
                v.append((x,y,z))
    M=(k+1)*n
    for inn in(0,1):
        for i in range(k):
            for j in range(n):
                a=inn*M+i*n+j;b=inn*M+i*n+(j+1)%n;f_=(a,b,b+n,a+n);fa.append(f_ if inn else f_[::-1])
    for i in(0,k):
        for j in range(n):a=i*n+j;b=i*n+(j+1)%n;fa.append((a,b,b+M,a+M))
    o=mesh(v,fa,m,name='r');o.location=(0,0,-50);return o
def streu(K,n,rad,mind,z,gr,kipp=pi,dz=(0,0),cx=0,cy=0,wo=None,ell=1):
    K=K if isinstance(K,list) else [K];c=0
    for x,y in poisson(n,rad,mind):
        x,y=cx+x,cy+y*ell
        if wo and not wo(x,y):continue
        inst(R.choice(K),(x,y,z(x,y)+R.uniform(*dz)),rr(kipp),R.uniform(*gr) if isinstance(gr,tuple) else R.choice(gr));c+=1
    return c
def bett(name,rf,zf,F,cx=0,cy=0,nr=110,na=280,s=1,**k):
    k={**dict(rough=.38,sss=.2,sssr=(.05,.018,.008),bump=.5,bscale=18,coat=.35),**k}
    z3=zf if zf.__code__.co_argcount-len(zf.__defaults__ or ())==3 else (lambda x,y,t:zf(x,y))
    o=disc(rf,z3,vmat(name,**k),nr,na,(cx,cy,0));A=[h(c) for c in F];C=[]
    for w in o.data.vertices:
        x,y=w.co.x+cx,w.co.y+cy;c=mix(A[0],A[1],.5+1.4*fbm(x,y,3,3.2*s,5));c=mix(c,A[2],ss(.08,.5,fbm(x,y,8,6*s,5)))
        if len(A)>3:c=mix(c,A[3],ss(.2,.5,fbm(x,y,14,4.5*s,4))*.8)
        C.append(c)
    vcol(o,C);return o
def wob(r,a1=.09,s=0):return lambda a:r*(1+a1*sin(2*a+1+s)+a1*.8*sin(3*a+s*2)+a1*.5*sin(5*a+.5+s)+a1*.3*sin(11*a+s))
def tief(m=None,x=0,y=0,s=1):
    o=lathe(smoothprof([(0,.04),(.55,.04),(.62,0),(.76,.02),(1.14,.20),(1.35,.45),(1.375,.475),(1.345,.465),(1.12,.25),(.78,.09),(.4,.07),(0,.07)]),m or M_stein(),loc=(x,y,0));o.scale=(s,s,s);return o
def napf(x,y,z,r,m=None):
    o=lathe(smoothprof([(0,0),(.55,0),(.6,.03),(.9,.35),(1,.62),(.97,.63),(.9,.55),(.8,.35),(.5,.14),(0,.12)]),m or mat('napf',['#38454A','#4B5A5F'],rough=.3,scale=2,coat=.3,bump=.1),96,loc=(x,y,z));o.scale=(r,r,r)
def creme(x,y,z,r,ho,F=('#F3EBDA','#FFFBF0'),name='jog',seed=0,wirb=.02,platt=.5):
    f=wob(r,.05,seed);o=disc(f,lambda u,v,t:ho*(1-t**2.4)**platt+wirb*sin(9*sqrt(u*u+v*v)/r-math.atan2(v,u)*1+seed)*(1-t)*(t>.02)+.01*n3(u*6,v*6,seed),vmat(name,rough=.34,sss=.4,sssr=(.05,.04,.028),bump=.12,bscale=16,coat=.25),50,120,(x,y,z))
    vcol(o,[mix(h(F[0]),h(F[1]),.5+fbm(w.co.x,w.co.y,seed,5)) for w in o.data.vertices]);return o
def zwei(P,z):  # Olivenölfaden/Tropfen
    m=mat('ol',['#C09A2A','#D8B94A'],rough=.05,trans=.85,scale=2,ior=1.47,fleck=0,rvar=.02)
    for x,y in P:o=ico(m,3,.35,1.1,(1,.8,.13),R.randrange(99));s=R.choice([.012,.02,.03,.045]);o.location=(x,y,z(x,y));o.scale=(s,s,s)
# ---- Zutaten
def Tpar():
    m=mat('pa',['#EBD49A','#F8E9C0'],rough=.7,sss=.3,sssr=(.02,.015,.008),bump=.6,bscale=6,fleck=.08);return [ico(m,2,.8,1.7,s,50+i) for i,s in enumerate(((2.4,.3,.2),(1.8,.4,.22),(1,.8,.6),(3,.25,.2)))]
def parm(n,rad,z,cx=0,cy=0,gr=(.006,.015)):streu(Tpar(),n,rad,.012,z,gr,.6,(.0,.02),cx,cy)
def Thack():
    F=(['#55260F','#8A4A24','#B07443'],['#6E2C10','#A05126','#C48046'],['#852409','#B04414','#CC6A28'])
    return [ico(mat('h%d'%(i%3),F[i%3],rough=.55,scale=2.2,detail=8,bump=1,bscale=5,coat=.4,rnd=.3,fleck=.35,rvar=.22),3,.95,R.uniform(1.2,2.4),(1,R.uniform(.6,1),R.uniform(.5,.9)),i) for i in range(12)]
def Ttom():
    F=(['#8E1C08','#B5340F','#CB5A20'],['#94260A','#BC4614','#D2702A']);return [ico(mat('to%d'%(i%2),F[i%2],rough=.34,sss=.3,sssr=(.06,.015,.006),scale=1.8,bump=.7,bscale=5,coat=.45,fleck=.22,rvar=.2),3,.85,1.4,(1,.75,.5),20+i) for i in range(6)]
def wuerfel(name,F,sc=(1,1,1),n=4,sss=.35,d=.22,rough=.42,coat=.25):
    return [form(mat(name,F,rough=rough,sss=sss,sssr=(.05,.03,.01),scale=1.6,bump=.35,bscale=7,coat=coat,rnd=.12,fleck=.12),'box',[c*R.uniform(.85,1.15) for c in sc],d,1.2,5,3,i) for i in range(n)]
def Trueb(rund=True):
    def c(x,y,z):r=sqrt(x*x+y*y);return mix(mix(h('#EE8A24'),h('#E0701A'),ss(.3,.5,r)),h('#C9580F'),ss(.8,1,r))
    return [form(vmat('ruc',rough=.38,sss=.4,sssr=(.06,.025,.006),bump=.3,bscale=22,coat=.3),'cyl',(1,R.uniform(.88,1),R.uniform(.22,.32)),.08,1.2,8,4,i,c) for i in range(4)]
def Tchamp():
    P=[(-1,.05),(-.97,.42),(-.7,.78),(-.3,.95),(.1,.98),(.5,.88),(.85,.6),(1,.2),(.96,-.02),(.7,-.08),(.42,-.02),(.3,-.2),(.27,-.55),(.32,-.85),(.15,-.97),(-.15,-.95),(-.3,-.83),(-.26,-.5),(-.3,-.18),(-.45,-.02),(-.75,-.1)]
    P=[tuple(q) for q in smoothprof(P+[P[0]],4)][:-1]
    def c(x,y,k,z):
        g=mix(h('#E9D2A6'),h('#D9B57C'),.5+fbm(x*2,y*2,1,2));g=mix(g,h('#6B4526'),ss(.86,1,k)*(.9 if y>-.05 else .35));g=mix(g,h('#5B3A22'),.75*math.exp(-((y-.12-.18*(1-x*x))/.07)**2)*(abs(x)<.8)*(abs(x)>.2));return mix(g,h('#A8662C'),.6*ss(.1,.5,fbm(x,y,5,1.7)))
    return [scheibe(P,.24,vmat('chm',rough=.42,sss=.3,sssr=(.04,.025,.012),bump=.3,bscale=10,coat=.25),c,woelb=R.uniform(-.12,.12),seed=i) for i in range(5)]
def kreis(n=40,a=0,s=0):return [(cos(i/n*2*pi)*(1+a*n3(i*.4,s)),sin(i/n*2*pi)*(1+a*n3(i*.4,s+4))) for i in range(n)]
def Tzuc(roest=1):
    def mk(i):
        def c(x,y,k,z):
            g=mix(h('#E6E3A6'),h('#D3D98C'),ss(.4,.85,k));g=mix(g,h('#C6C070'),.6*(abs(k-.5)<.12)*(sin(math.atan2(y,x)*8)>.3));g=mix(g,h('#A9661F'),roest*.8*ss(.0,.42,fbm(x+i*3,y,2,1.6)));return mix(g,h('#2F5A1C'),ss(.92,1,k))
        return scheibe(kreis(40,.05,i),.16,vmat('zuc',rough=.4,sss=.35,sssr=(.05,.05,.02),bump=.35,bscale=9,coat=.3),c,(.2,.4,.6,.8,.93),R.uniform(-.1,.1),i)
    return [mk(i) for i in range(5)]
def Tgur():
    def c(x,y,k,z):
        a=math.atan2(y,x);g=mix(h('#E9EFC4'),h('#C5DB94'),ss(.5,.9,k));g=mix(g,h('#F4F1D2'),(abs(k-.4)<.14)*(sin(a*9)>.1)*.9);return mix(g,h('#28501A'),ss(.93,1,k))
    return [scheibe(kreis(48,.03,i),.12,vmat('gur',rough=.24,sss=.45,sssr=(.05,.06,.03),bump=.15,bscale=12,coat=.5),c,(.2,.32,.45,.6,.8,.94),R.uniform(-.08,.08),i) for i in range(4)]
def Tbohne():return [form(mat('kid',['#3E0B08','#6A1810','#8A2A1C'],rough=.28,sss=.2,scale=1.2,coat=.45,rnd=.25,fleck=.15,bump=.08),'ell',(1,.55,.5),.08,1,sub=3,seed=i,biege=.28) for i in range(4)]
def Terbs():return [ico(mat('erb',['#4F7F22','#79A83A','#93BC52'],rough=.34,sss=.4,sssr=(.05,.07,.02),scale=1,coat=.35,rnd=.15,bump=.15,bscale=5),3,.12,1.2,(1,1,.95),i) for i in range(3)]
def Tpepe(c=('#9E1A08','#C4360F'),n='pepw'):return [form(mat(n,list(c),rough=.3,sss=.35,sssr=(.06,.02,.006),scale=1.2,coat=.45,bump=.25,rnd=.15,fleck=.12),'box',(1,.8,.22),.25,1.1,5,3,i,biege=.2) for i in range(5)]
def Tzwie():return [form(mat('zwi',['#D8B98A','#EBD7B0','#F2E6CC'],rough=.35,sss=.5,sssr=(.05,.04,.02),scale=1.5,coat=.35,rnd=.12),'box',(1,.28,.12),.3,1.2,4,3,i,biege=R.uniform(-.4,.4)) for i in range(5)]
def Tkart(F=('#E3C26C','#F0DA92')):return wuerfel('kartw',list(F),(1,.9,.8),5,.4,.2,.5,.12)
def reis(cx,cy,rad,hoch,n=3000,F=('#FAF3E2','#FFFCF2'),name='re',basis=.055,ell=1):
    m=mat(name,list(F),rough=.45,sss=.2,sssr=(.022,.019,.014),scale=2,coat=.12,rnd=.07,fleck=.05,bump=.1,bscale=6);K=[form(m,'ell',(R.uniform(3.2,4.2),.74,.7),.08,1,sub=2,seed=i,biege=.03) for i in range(5)]
    hz=lambda x,y:basis+(hoch*sqrt(max(0,1-(x*x+y*y/ell**2)/rad**2)))*(1+.5*fbm(x,y,3+cx,2.2,3))
    o=disc(lambda a:rad*.87,lambda x,y,t:hz(x,y)-.05,m,40,100,(cx,cy,0))
    if ell!=1:o.scale=(1,ell,1)
    for k in range(n):
        a=R.random()*2*pi;d=rad*sqrt(R.random())*(1+.08*sin(a*3+1)+.05*sin(a*7));x,y=cos(a)*d,sin(a)*d*ell;inst(R.choice(K),(cx+x,cy+y,hz(x,y)+R.uniform(-.025,.02)),(R.uniform(-.25,.25),R.uniform(-.55,.55),R.uniform(-pi,pi)),R.uniform(.0125,.0155))
    return lambda x,y:hz(x-cx,y-cy)
def nest(cx,cy,rad,hoch,n,band=.045,F=('#D49F4C','#E4BA68','#EECD86'),name='tag',basis=.10,ell=1):
    H=lambda r:basis+hoch*max(0,1-(r/(rad*1.03))**2);m=mat(name,list(F),rough=.4,sss=.3,sssr=(.05,.03,.012),scale=2.2,coat=.25,bump=.12,bscale=30,fleck=.07)
    cu=bpy.data.curves.new('n','CURVE');cu.dimensions='3D';cu.extrude=band;cu.bevel_depth=.008;cu.bevel_resolution=1;cu.twist_mode='Z_UP';cu.resolution_u=4
    for i in range(n):
        L=i/n;off=R.uniform(0,.34)*rad;k=R.random()*2*pi;ox,oy=cos(k)*off,sin(k)*off;q=R.uniform(.2*rad,rad-off);a=R.random()*2*pi;sp=R.uniform(2.5,6)*R.choice([1,1,-1]);ph=R.random()*6.28;dr=R.uniform(-.3,.3)*rad;tl=R.uniform(-.2,.2);n_=int(6+abs(sp)*4);s=cu.splines.new('NURBS');s.points.add(n_);s.order_u=4;s.use_endpoint_u=True;t0=R.uniform(-.5,.5)
        for j in range(n_+1):
            t=j/n_;u=a+sp*t;r=min(rad-off*.9,q+dr*(t-.5)+.05*rad*sin(u*3.1+ph));x=ox+cos(u)*r;y=oy+sin(u)*r;z=H(sqrt(x*x+y*y))*(.3+.7*L)+.04*sin(u*2.3+ph)+tl*r*sin(u+ph)*.5
            s.points[j].co=(cx+x,cy+y*ell,max(basis-.02,z)+.01,1);s.points[j].tilt=pi/2+t0+.7*sin(u*1.3+ph)
    cu.materials.append(m);link(bpy.data.objects.new('n',cu));return lambda x,y:H(sqrt((x-cx)**2+((y-cy)/ell)**2))
def salat(cx,cy,rad,n,F=('#3E6B1E','#7FA63C','#B9CC74'),name='sal',z=.08,L=.5,W=.2):
    m=mat(name,list(F),rough=.4,sss=.3,sssr=(.03,.05,.012),scale=2.5,bump=.5,bscale=14,coat=.25,fleck=.15);K=[leafmesh(m,L,W,R.uniform(.8,2),R.uniform(.3,.9),.05,i*1.9) for i in range(6)]
    for i in range(n):a=R.random()*6.28;d=rad*sqrt(R.random());inst(R.choice(K),(cx+cos(a)*d,cy+sin(a)*d,z+R.uniform(.02,.16)*(1.2-d/rad)),(R.uniform(-.6,.6),R.uniform(-.7,.3),R.random()*6.28),R.uniform(.55,1))
def roesti(cx,cy,rad,z0=.08,dick=.10):
    zf=lambda x,y:z0+dick+.03*fbm(x-cx,y-cy,4,3,4)
    bett('roe',lambda a:rad*(1+.04*sin(5*a)+.03*sin(11*a+1)),lambda x,y,t:zf(x+cx,y+cy)-(dick)*t**10,('#B9691C','#D9962F','#7A3A0E','#EBBE5E'),cx,cy,70,220,rough=.5,sss=.15,coat=.25,bump=.9,bscale=22)
    for nm,F in(('ro1',['#8A4310','#B8691E']),('ro2',['#C27C22','#DFA540']),('ro3',['#E0AD48','#F0D084'])):
        P=[]
        for i in range(520):
            a=R.random()*6.28;d=rad*sqrt(R.random())*1.0;x,y=cx+cos(a)*d,cy+sin(a)*d;b=R.random()*6.28;l=R.uniform(.05,.13);k=R.uniform(-.03,.03);z=zf(x,y)-dick*(d/rad)**10*.8+R.uniform(-.004,.022)
            P.append([(x-cos(b)*l,y-sin(b)*l,z-.012,.6),(x-sin(b)*k,y+cos(b)*k,z+R.uniform(0,.015)),(x+cos(b)*l,y+sin(b)*l,z-.012,.6)])
        curve(P,mat(nm,F,rough=.48,sss=.15,sssr=(.03,.015,.005),scale=5,coat=.25,fleck=.2),.0125,2)
    return zf
def zwiebeln(n,rad,z,cx=0,cy=0):
    P=[]
    for x,y in poisson(n,rad,.03):
        x+=cx;y+=cy;a=R.random()*6.28;p=[];zz=z(x,y);k=R.uniform(-2.5,2.5)
        for i in range(6):p.append((x,y,zz+R.uniform(.01,.05),R.uniform(.6,1.2)));x+=cos(a)*.045;y+=sin(a)*.045;a+=k*.3+R.uniform(-.4,.4)
        P.append(p)
    for i,F in enumerate((['#5A280A','#8C4A16'],['#8F4C16','#C07C2E'])):curve(P[i::2],mat('rz%d'%i,F,rough=.36,sss=.2,sssr=(.03,.015,.004),scale=6,coat=.4,fleck=.25),.017,3)
def pennep(name='pen',F=('#DDAE58','#EBC67A','#F3D898')):return [rohr(mat(name,list(F),rough=.4,sss=.3,sssr=(.05,.03,.012),scale=2.5,coat=.25,bump=.1,fleck=.07,rnd=.06),R.uniform(.24,.29),.052,R.choice([0,0,1.2]),.8,.05) for _ in range(5)]
def fenchel(n,rad,z,cx=0,cy=0):
    m=vmat('fen',rough=.38,sss=.45,sssr=(.05,.05,.03),bump=.25,bscale=26,coat=.3)
    P=lambda i:[(x*(1+.1*sin(i)),y) for x,y in smoothprof([(-1,-.12),(-.4,-.22),(.4,-.2),(1,-.05),(1,.08),(.4,.05),(-.4,.02),(-1,.1),(-1,-.12)],5)][:-1]
    K=[scheibe(P(i),.12,m,lambda x,y,k,z:mix(mix(h('#F0EFD0'),h('#D7DFA6'),ss(-.2,.9,x)),h('#B5762B'),.8*ss(.1,.45,fbm(x,y*3,i,1.5))),woelb=R.uniform(-.2,.2),seed=i) for i in range(5)]
    streu(K,n,rad,.09,z,(.12,.2),.6,(.0,.05),cx,cy)
def gschwellti(x,y,z,s,rot=0,halb=False,sd=0):
    ms=mat('schale',['#8E6430','#B98B4A','#CFA764'],rough=.6,scale=2.2,detail=8,bump=.55,bscale=16,fleck=.25,rvar=.12,sss=.1)
    if not halb:o=form(ms,'ell',(1.35,1,.92),.13,.9,sub=4,seed=sd)
    else:
        def c(a,b,d):return mix(h('#EFD27E'),h('#F8E7AC'),.5+fbm(a,b,sd,2)) if d>.25 else h('#A87A3C')
        bm=None;o=form(vmat('kinn',rough=.62,sss=.35,sssr=(.05,.035,.012),bump=.5,bscale=18,coat=.08),'ell',(1.35,1,.92),.10,.9,sub=5,seed=sd)
        for w in o.data.vertices:
            if w.co.z>.12:w.co.z=.12+.05*fbm(w.co.x,w.co.y,sd,2.5)
        vcol(o,[mix(h('#E8C566'),h('#F8E7AC'),.55+fbm(w.co.x,w.co.y,sd,2)) if w.co.z>.05 and (w.co.x/1.33)**2+w.co.y**2<.93 else mix(h('#8E6430'),h('#C0924E'),.5+fbm(w.co.x*2,w.co.y*2,w.co.z,2)) for w in o.data.vertices])
    o.location=(x,y,z);o.scale=(s,)*3;o.rotation_euler=(R.uniform(-.1,.1),R.uniform(-.1,.1),rot);return o
def cornichon(x,y,z,a,s=.17):
    o=form(mat('cor',['#2F4413','#4F6422','#74843A'],rough=.32,sss=.3,sssr=(.04,.05,.01),scale=3,bump=1,bscale=7,coat=.4,fleck=.2),'ell',(1,.32,.30),.18,2.2,sub=4,seed=R.randrange(50),biege=.18);o.location=(x,y,z);o.rotation_euler=(0,0,a);o.scale=(s,)*3
def birne(x,y,z,a,s=.2,kipp=.2):
    P=smoothprof([(-.95,0),(-.8,.35),(-.4,.62),(.1,.55),(.6,.32),(1,.16),(1.05,0),(1,-.16),(.6,-.32),(.1,-.55),(-.4,-.62),(-.8,-.35),(-.95,0)],5)[:-1]
    def c(x_,y_,k,z_):g=mix(h('#F4EBC4'),h('#FBF6DE'),.5+fbm(x_,y_,1,3));g=mix(g,h('#D9C48E'),.7*(((x_+.35)/.22)**2+(y_/.17)**2<1));return mix(g,h('#A7A83C'),ss(.93,1,k))
    o=scheibe(P,.14,vmat('bir',rough=.36,sss=.45,sssr=(.05,.045,.025),bump=.2,bscale=20,coat=.35),c,(.2,.4,.6,.8,.95));o.location=(x,y,z);o.rotation_euler=(kipp,R.uniform(-.1,.1),a);o.scale=(s,)*3
def tomhalb(n,rad,z,cx,cy,gr=(.075,.095),ell=1):
    def c(x,y,d):
        if d<.1:return mix(h('#A81E08'),h('#CE3A12'),.5+fbm(x,y,d,2))
        r=sqrt(x*x+y*y);g=mix(h('#D8482A'),h('#C43012'),ss(.6,1,r));a=math.atan2(y,x);return mix(g,h('#E8A04A'),.8*(.25<r<.72)*(abs(sin(a*1.5))>.45))
    o=form(vmat('toh',rough=.22,sss=.4,sssr=(.06,.02,.006),bump=.2,bscale=20,coat=.5),'ell',(1.1,1,1),.05,1,sub=4)
    for w in o.data.vertices:
        if w.co.z>.1:w.co.z=.1+.03*n3(w.co.x*4,w.co.y*4)
    vcol(o,[c(w.co.x,w.co.y,w.co.z) for w in o.data.vertices]);streu(o,n,rad,.15,z,gr,.8,(.02,.06),cx,cy,ell=ell)
