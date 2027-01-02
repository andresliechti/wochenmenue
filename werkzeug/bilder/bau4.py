# Durchgang nach der Jury: Licht, Tisch, Schmelz, Reis, Rösti, Ei, Suppen, Röstung, Anschnitte
import bau3
from bau3 import *
import json
MOD=[k2,g2,teile,zwanzig,bau,bau2,bau3,gerichte]
def ueberall(n,f):
    for m in MOD:
        if hasattr(m,n):setattr(m,n,f)
    globals()[n]=f
_hx=teile.hexc
def hexc4(c):
    a=_hx(c);r_,g_,b_=a[:3]
    if r_>.12 and g_<.30*r_ and b_<.25*r_:t=1-ss(.16,.30,g_/r_);l=.35*r_+.5*g_;return (r_*(1-.34*t),g_*(1-.15*t)+.02*t*l,b_*(1-.1*t)+.03*t*l,1)
    return a
for m in MOD:
    for n in('hexc','h'):
        if getattr(m,n,None) is teile.hexc:setattr(m,n,hexc4)
h=hexc=hexc4
# ---------- Material: trocken matt, nass glänzend
TROCKEN=("brc","brb","teig4",'brt','tei','wae','tta','que','fla','tac','bwu','bwg','cru','bro2','fal','spt','pas','pnc','snt','brb','rolburrito','rolstrudel','rolbagel','kue','puf')
PANADE=('schn','crd','nug','fst','rsn','rsc')
NASS=('so_','ps','sf','us','kub','ein','pfs','ragu','rso','gpf','pnb')
_mat=k2.mat
def mat4(name,cols,**k):
    if name.startswith(TROCKEN):k.update(rough=max(.72,k.get('rough',.7)),coat=0,sss=min(.12,k.get('sss',0)),spec=.3)
    elif name.startswith(PANADE):k.update(rough=.55,coat=.12,spec=.4)
    elif name.startswith(NASS):k.update(rough=.30 if 'to' in name else .17,rvar=.10,coat=.35 if 'to' in name else .6)
    if name=='bap':cols=['#DDD3C0','#EBE4D6']
    if name in('toh','ruc','zuc','gur','wus','wie'):k.update(rough=.46,coat=.06,bump=.45)
    return _mat(name,cols,**k)
k2.mat=mat4;ueberall('mat',mat4)
def vmat4(name,rough=.5,sss=.2,sssr=(.05,.02,.01),bump=.3,bscale=25,coat=0,**kk):
    m=mat4(name,['#888888','#888888'],rough=rough,sss=sss,sssr=sssr,bump=bump,bscale=bscale,coat=coat,scale=5,fleck=.0)
    nt=m.node_tree;b=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0];at=nt.nodes.new('ShaderNodeAttribute');at.attribute_name='Col';nt.links.new(at.outputs[0],b.inputs['Base Color']);return m
ueberall('vmat',vmat4)
# Röstung an Kanten und Höhen statt als Wolken
def FV4(name,F,sp=.5,**k):
    def mk(i):
        def c(x,y,z):
            l=sqrt(x*x+y*y+z*z);g=mix(h(F[0]),h(F[1]),.5+.9*fbm(x+i,y,z,2.2));e=.55*ss(1.08,1.5,l)+.55*ss(.12,.5,fbm(x,y+i,z,5.5,4)+.25*max(0,z))
            g=mix(g,h(F[2]),min(1,sp*2*e));return mix(g,tuple(q*.45 for q in h(F[2])),sp*ss(.42,.7,fbm(x+9,y,z+i,9,3)+.35*ss(1.2,1.6,l)))
        return c
    return mk,vmat4(name,**{**dict(rough=.45,sss=.25,sssr=(.05,.025,.012),bump=.45,bscale=9,coat=.25),**k})
ueberall('FV',FV4)
# ---------- Schmelz: eine zusammenhängende Schicht, die am Rand ausläuft und einsinkt
_fn=[0]
def film(z,P,F,nm,ho=.035,braun=.0,res=.016,wolk=.25,feiner=0,**k):
    "P: Liste (x,y,r). Höhe aus Summe weicher Flecken; unter Schwelle taucht die Fläche ab"
    if not P:return
    _fn[0]+=1;sd=_fn[0]*3.7;x0=min(p[0]-p[2]*1.5 for p in P);x1=max(p[0]+p[2]*1.5 for p in P);y0=min(p[1]-p[2]*1.5 for p in P);y1=max(p[1]+p[2]*1.5 for p in P)
    nx=int((x1-x0)/res)+2;ny=int((y1-y0)/res)+2;f=np.zeros((ny,nx));X=x0+np.arange(nx)*res;Y=y0+np.arange(ny)*res;XX,YY=np.meshgrid(X,Y)
    wx=np.array([[n3(x*3,y*3,sd) for x in X[::4]] for y in Y[::4]]);wy=np.array([[n3(x*3,y*3,sd+9) for x in X[::4]] for y in Y[::4]]);wx=np.kron(wx,np.ones((4,4)))[:ny,:nx];wy=np.kron(wy,np.ones((4,4)))[:ny,:nx]
    from PIL import Image,ImageFilter
    gl=lambda a:np.asarray(Image.fromarray(a.astype('float32')).resize((max(2,nx//4+1),max(2,ny//4+1)),3).resize((nx,ny),3));wx,wy=gl(wx),gl(wy)
    zg=np.array([[z(x,y) for x in X[::2]] for y in Y[::2]],float);zg=np.asarray(Image.fromarray(zg.astype('float32')).resize((nx,ny),2));zk=np.asarray(Image.fromarray(zg.copy()).resize((max(2,nx//6),max(2,ny//6)),4).resize((nx,ny),3))
    for _ in range(14):
        q_=zk-1.5*res;u_=np.pad(q_,1,mode='edge');zk=np.maximum(zk,np.maximum(np.maximum(u_[:-2,1:-1],u_[2:,1:-1]),np.maximum(u_[1:-1,:-2],u_[1:-1,2:])))
    zr=np.pad(zg,6,mode='edge');ke_=np.exp(-np.linspace(-1.6,1.6,13)**2);ke_/=ke_.sum();zg=np.apply_along_axis(lambda m:np.convolve(m,ke_,'valid'),1,np.apply_along_axis(lambda m:np.convolve(m,ke_,'valid'),0,zr))
    for a,b,r in P:
        d2=((XX+wx*r*.9-a)**2+(YY+wy*r*.9-b)**2)/(r*r);f=f+np.exp(-1.7*d2)
    gy_,gx_=np.gradient(f,res);ak=f>=.10;pd=np.pad(ak,1);rand_=ak&~(pd[:-2,1:-1]&pd[2:,1:-1]&pd[1:-1,:-2]&pd[1:-1,2:]&pd[:-2,:-2]&pd[2:,2:]&pd[:-2,2:]&pd[2:,:-2])
    v=[];idx=-np.ones((ny,nx),int);C=[];A_=[h(c) for c in F];ma=vmat4(nm,**{**dict(rough=.3,sss=.3,sssr=(.05,.035,.02),bump=.12,bscale=14,coat=.35),**k})
    for j in range(ny):
        for i in range(nx):
            t=f[j,i]
            if t<.10:continue
            x,y=X[i],Y[j];g=ss(.16,.75,t);n_=fbm(x,y,sd,7,3);hh=-.05+.05*ss(.10,.24,t)+ho*(g+.35*n_*g)
            idx[j,i]=len(v);q_=ss(.18,.45,t);ex=ey=0
            if rand_[j,i]:
                gg=gx_[j,i]**2+gy_[j,i]**2+1e-6;d_=(t-.10)/gg;ex=max(-res,min(res,-d_*gx_[j,i]));ey=max(-res,min(res,-d_*gy_[j,i]))
            v.append((x+ex,y+ey,float(zg[j,i])*q_+float(zk[j,i])*(1-q_)+hh-.02*ss(.24,.12,t)));c=mix(A_[0],A_[1],.5+1.2*fbm(x,y,sd+2,4,4));c=mix(A_[2] if len(A_)>2 else A_[0],c,.35+.65*ss(.16,.5,t))
            if braun:
                bq=fbm(x,y,sd+5,7.5,3)+.35*n_;bl=ss(-.05,.60,bq)*ss(.30,.8,t);c=mix(c,h('#D08E3A'),braun*.9*bl);c=mix(c,h('#8E4E1A'),braun*.75*ss(.38,.85,bq))
            C.append(c)
    fa=[(idx[j,i],idx[j,i+1],idx[j+1,i+1],idx[j+1,i]) for j in range(ny-1) for i in range(nx-1) if min(idx[j,i],idx[j,i+1],idx[j+1,i+1],idx[j+1,i])>=0];fa=[tuple(int(q) for q in t) for t in fa]
    a0,b0=P[0][:2];o=mesh([(a-a0,b-b0,c) for a,b,c in v],fa,ma,name='film');o.location=(a0,b0,0);vcol(o,C);return o
import numpy as np
def lappen(n,cx,cy,rad,ell,mind,gr):  # Flecken aus je 2–4 verschmolzenen Tropfen
    P=[]
    for x,y in poisson(n,rad,mind):
        r=R.uniform(*gr);P.append((cx+x,cy+y*ell,r))
        for _ in range(R.choice([1,2,2,3])):a=R.random()*6.28;P.append((cx+x+cos(a)*r*.9,cy+(y+sin(a)*r*.9)*ell,r*R.uniform(.45,.8)))
    return P
def scheibenfleck4(z,cx,cy,rad,n,F,nm,ell,gr=(.10,.2),**k):
    if nm.startswith('us'):a=Q.choice([0,pi,.4,2.7]);cx+=cos(a)*rad*.45;cy+=sin(a)*rad*.2;rad*=.8
    return film(z,lappen(max(3,int(n*.8)),cx,cy,rad*.9,ell,.17,gr),F,'sf'+nm,.03,**k)
ueberall('scheibenfleck',scheibenfleck4)
# ---------- Reis: kürzer, runder, leicht durchscheinend, verklebt
def reis4(cx,cy,rad,hoch,n=3000,F=('#FAF3E2','#FFFCF2'),name='re',basis=.055,ell=1):
    hell=F[0] in('#FAF3E2','#F4EAD0');F=('#F8EDD4','#FFF9E8') if hell else {'rxreisb':('#D2A868','#E9CC98'),'rxreisr':('#D0783A','#E8A468'),'rxreisg':('#E2AE34','#F2CC66')}.get(name,F)
    m=mat4(name,list(F),rough=.36,sss=.10,sssr=(.012,.010,.007),scale=2,coat=.22,rnd=.09,fleck=.04,bump=.06,bscale=6);K=[form(m,'ell',(R.uniform(2.3,2.9),.92,.86),.07,1,sub=2,seed=i,biege=.03) for i in range(5)]
    hz=lambda x,y:basis+(hoch*max(0,1-((x*x+y*y/ell**2)/rad**2)**1.3)**.55)*(1+.35*fbm(x,y,3+cx,2.6,3))+.022*n3(x*9,y*9,cx)
    o=disc(lambda a:rad*.93,lambda x,y,t:hz(x,y)-.03,mat4(name+'u',[F[0],F[1]],rough=.5,sss=.4,sssr=(.035,.03,.022),scale=30,fleck=.2,bump=.8,bscale=40),40,100,(cx,cy,0))
    if ell!=1:o.scale=(1,ell,1)
    for k in range(int(n*1.15)):
        a=R.random()*2*pi;d=rad*sqrt(R.random())*(1+.07*sin(a*3+cx*5)+.05*sin(a*7));x,y=cos(a)*d,sin(a)*d*ell;inst(R.choice(K),(cx+x,cy+y,hz(x,y)+R.uniform(-.022,.014)),(R.uniform(-.2,.2),R.uniform(-.32,.32),R.uniform(-pi,pi)),R.uniform(.0135,.0165))
    return lambda x,y:hz(x-cx,y-cy)
ueberall('reis',reis4)
# ---------- Rösti: geschlossener Fladen mit eingebetteten Streifen
def roesti4(cx,cy,rad,z0=.07,dick=.13):
    w=wob(rad,.035,cx*3);prof=lambda t:1-ss(.84,1.0,t)**2;base=lambda x,y:z0+dick+.016*fbm(x-cx,y-cy,4,4,4)
    zz=lambda x,y:base(x,y)-dick*.95*(1-prof(min(1,B(x-cx,y-cy)/rad)));o=disc(w,lambda x,y,t:z0+dick*prof(t)+.016*fbm(x,y,4,4,4)*prof(t),vmat4('roe',rough=.5,sss=.2,bump=.5,bscale=26,coat=.18),70,240,(cx,cy,0))
    def far(x,y,t,dz=0):
        g=mix(h('#E2AE50'),h('#CF8C30'),.5+1.2*fbm(x,y,3,5,4));return mix(g,h('#8A4512'),.85*ss(.02,.42,fbm(x,y,9,4,4)+.45*ss(.7,1,t)+dz))
    vcol(o,[far(v.co.x,v.co.y,B(v.co.x,v.co.y)/rad) for v in o.data.vertices]);S=[]
    for i,(nm,F) in enumerate((('ro1',['#A85C18','#C47A26']),('ro2',['#CF8E34','#E0AC50']),('ro3',['#E6BC68','#F2D592']))):
        P=[]
        for _ in range(int(620*rad*rad/.25**0*(1.3 if i==1 else 1))+120):
            a=R.random()*6.28;d=rad*sqrt(R.random())*.99;x,y=cx+cos(a)*d,cy+sin(a)*d;b=R.random()*6.28;l=R.uniform(.05,.10);kr=R.uniform(-.02,.02);q=zz(x,y)+R.uniform(-.006,.006)
            P.append([(x-cos(b)*l,y-sin(b)*l,zz(x-cos(b)*l,y-sin(b)*l)-.008,.7),(x-sin(b)*kr,y+cos(b)*kr,q+.004,1.1),(x+cos(b)*l,y+sin(b)*l,zz(x+cos(b)*l,y+sin(b)*l)-.008,.7)])
        curve(P,mat4(nm,F,rough=.45,sss=.2,sssr=(.03,.015,.005),scale=5,coat=.2,fleck=.2),.0125,2)
    return lambda x,y:zz(x,y)
ueberall('roesti',roesti4)
bau.BIG['roesti']=lambda x,y,r:roesti4(x,y,r)
# ---------- Spiegelei
def ei4(x,y,z,s,seed):
    rf=lambda a:.31*(1+.10*sin(2*a+seed)+.07*sin(3*a+seed*2.3)+.035*sin(5*a+seed*1.7)+.012*sin(11*a+seed))
    hf=lambda u,v,t:.032*(1-t**5)+.030*max(0,1-(sqrt(u*u+v*v)/.22)**2)+.014*fbm(u+seed,v,0,7)*(1-t**8)+.010*ss(.86,.95,t)*abs(n3(u*26,v*26,seed))*2-.036*t**9
    o=disc(rf,hf,vmat4('eiw',rough=.27,sss=.55,sssr=(.05,.042,.03),bump=.18,bscale=20,coat=.4),90,200,(x,y,z));C=[]
    for v in o.data.vertices:
        u,k=v.co.x,v.co.y;t=B(u,k)/rf(math.atan2(k,u));c=mix(h('#F8F3E6'),h('#FFFEF8'),.5+fbm(u+seed,k,2,5));q=t+.035*fbm(u,k+seed,1,14);c=mix(c,h('#D9A24E'),.8*ss(.90,.965,q));c=mix(c,h('#8A4E16'),.85*ss(.955,1.0,q));C.append(c)
    vcol(o,C);o.scale=(s,)*3
    y0=disc(lambda a:.122*(1+.02*sin(2*a+seed)),lambda u,v,t:.092*max(0,1-t**2.3)**.55,vmat4('dot',rough=.12,sss=.5,sssr=(.06,.03,.004),bump=.02,bscale=30,coat=.7),40,90,(x+.03*sin(seed),y+.03*cos(seed),z+.040*s))
    vcol(y0,[mix(h('#F08A06'),h('#F9AC20'),.5+.6*fbm(v.co.x+seed,v.co.y,1,7)) for v in y0.data.vertices]);y0.scale=(s,)*3
ueberall('ei',ei4)
# ---------- Kräuter: wenige, erkennbare, helle Blättchen
def kraut4(P,z,s=1):
    P=list(P);L=[]
    for i in range(3):
        pts=[]
        for j in range(60):
            a=j/60*2*pi;r=.55+.30*abs(cos(a*1.5))**.6+.10*cos(a*9);pts.append((r*cos(a),r*sin(a)*.9))
        L.append(scheibe(pts,.05,vmat4('pet',rough=.5,sss=.45,sssr=(.02,.035,.008),bump=.3,bscale=12,coat=.1),(lambda i:lambda x,y,k,q:mix(mix(h('#3F7A22'),h('#6FA63C'),.5+fbm(x+i,y,1,2)),h('#8CBC58'),.5*(abs(y)<.05)))(i),(.3,.6,.85),R.uniform(.1,.45),i))
    if len(P)>10:P=[p for i,p in enumerate(P) if i%2==0]
    for p in P:
        x,y=p[:2]
        for _ in range(R.choice([1,1,2])):u,v=x+R.uniform(-.03,.03),y+R.uniform(-.03,.03);inst(R.choice(L),(u,v,z(u,v)+R.uniform(-.005,.02)),(R.uniform(-.5,.5),R.uniform(-.5,.5),R.random()*6.28),R.uniform(.026,.046)*s)
ueberall('kraut',kraut4)
# ---------- Tisch, Keramik, Licht
TON.update(weiss=('#EAE7E0','#F6F4EF'),creme=('#E4DCCB','#F0EADD'),sand=('#CFC3AC','#DDD3BF'),grau=('#B2B1AC','#C6C5C0'),rauch=('#9FAAAE','#B6C0C3'),salbei=('#A6B09E','#BCC5B3'),rose=('#DCD5C8','#EAE4D9'),anth=('#3C403F','#525654'))
bau3.TON=TON
HOLZ={'holz':('#54402F','#8A6C50','#6E543E'),'hell':('#8E7B64','#C2AF95','#AB9980')}
def table4(kind='holz'):
    def f():
        k=AKT['tisch']
        if k in HOLZ:
            bau3._table('holz');m=[m for m in bpy.data.materials if m.name.startswith('holz')][-1]
            for n in m.node_tree.nodes:
                if n.type=='VALTORGB':
                    for e,c in zip(n.color_ramp.elements,(HOLZ[k][0],HOLZ[k][2],HOLZ[k][1])):e.color=teile._h0(c)
                if n.type=='MAPPING':n.inputs['Scale'].default_value=(.35,9,1)
                if n.type=='TEX_NOISE':n.inputs['Distortion'].default_value=.25
        else:
            c={'stein':['#B4B1AA','#C6C3BC','#D2CFC9'],'leinen':['#C6BFB2','#D2CCC0','#DCD7CD'],'dunkel':['#2C2F30','#383C3D','#474B4C']}[k]
            mesh([(-12,-12,0),(12,-12,0),(12,12,0),(-12,12,0)],[(0,1,2,3)],_mat('tisch',c,rough=.6,scale=1.6,detail=10,bump=.15,bscale=14),False)
    bau3._mark(f)
ueberall('table',table4)
def scene4(out,w=900,h=600,spp=64,cam=(.25,-4.5,3.5),tgt=(0,-.05,.17),lens=78,fst=.40,focus=None,expo=.36):
    S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.samples=spp;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=6;C.diffuse_bounces=3;C.transparent_max_bounces=6;C.caustics_reflective=False;C.caustics_refractive=False;C.adaptive_threshold=.04;C.device='CPU'
    S.render.resolution_x=w;S.render.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=expo
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wn=wd.node_tree;bg=[x for x in wn.nodes if x.type=='BACKGROUND'][0]
    en=wn.nodes.new('ShaderNodeTexEnvironment');en.image=bpy.data.images.load(os.path.abspath('apartment.exr'));wm=wn.nodes.new('ShaderNodeMix');wm.data_type='RGBA';wm.blend_type='MULTIPLY';wm.inputs[0].default_value=1;wm.inputs[7].default_value=(1.0,1.0,1.02,1);wn.links.new(en.outputs[0],wm.inputs[6]);wn.links.new(wm.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=.56
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=1.0;l.size_y=1.5;l.energy=560;l.color=(1,.955,.90);o=link(bpy.data.objects.new('a',l));o.location=(-3.3,3.7,2.9);o.rotation_euler=(Vector((0,0,.2))-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c');c.lens=lens;o=link(bpy.data.objects.new('c',c));o.location=cam;o.rotation_euler=(Vector(tgt)-Vector(cam)).to_track_quat('-Z','Y').to_euler()
    c.dof.use_dof=True;c.dof.focus_distance=(Vector(focus or (0,-.25,.35))-Vector(cam)).length;c.dof.aperture_fstop=fst*1.25;S.camera=o
    S.render.image_settings.file_format='PNG';S.render.filepath=out;bpy.ops.render.render(write_still=True)
# ---------- Käse, Mozzarella, Rahm
def legauf4(name,z,cx=0,cy=0,rad=1,f=1.,ell=1,dz=(0,.04)):
    W=lambda n:max(1,int(n*rad*rad*f))
    if name=='kaesz':return film(lambda x,y:z(x,y)+.02,lappen(max(2,W(13)),cx,cy,rad*.95,ell,.24,(.10,.18)),('#EBBE62','#F6DC9A','#E2A848'),'kaz',.032,.75,rough=.26,coat=.45)
    if name=='mozz':return film(lambda x,y:z(x,y)+.015,lappen(max(2,W(8)),cx,cy,rad*.95,ell,.32,(.11,.18)),('#F3E6C8','#FFF9EA','#E6C48C'),'mzz',.05,.45,rough=.24,sss=.5,sssr=(.05,.042,.03),coat=.45)
    if name=='raclk':return film(z,[(cx-.1*rad,cy+.1,.34*rad),(cx+.25*rad,cy-.1,.30*rad),(cx-.3*rad,cy-.25*rad,.24*rad),(cx+.1,cy+.35*rad,.22*rad)],('#EDBE58','#F8DC94','#E0A23E'),'kazr',.05,.55,rough=.16,coat=.6)
    if name=='krbut':  # schmelzende Kräuterbutter
        film(z,[(cx,cy,.13),(cx+.12,cy-.10,.08),(cx-.10,cy-.08,.07)],('#E8C050','#F4D880','#D8A838'),'sfbu',.012,0,rough=.08,coat=.8);o=form(vmat4('krb',rough=.35,sss=.5,coat=.3),'cyl',(1,1,.45),.06,1.2,4,5);vcol(o,[mix(mix(h('#F2DE94'),h('#FAEEBE'),.5+fbm(*w.co,2)),h('#3E6E22'),.9*(fbm(w.co.x*1,w.co.y,w.co.z,7,2)>.30)) for w in o.data.vertices]);inst(o,(cx,cy,z(cx,cy)+.05),(.12,.1,0),.10);return
    if name=='oelsee':return film(z,[(cx,cy,.16*rad/.5),(cx+.2*rad,cy-.1*rad,.12*rad/.5)],('#B8901E','#D8B442'),'sfoe',.006,0,rough=.04,coat=.9)
    if name=='zwsauce':
        zz=film(z,lappen(W(16),cx,cy,rad*.8,ell,.2,(.13,.2)),('#5E3212','#8A5024','#44220C'),'sfzw',.03);return bau2._leg('zwi',lambda x,y:z(x,y)+.04,cx,cy,rad*.85,f*1.1,ell,dz)
    if name=='apfelr':return streu(rund('apr',['#E0B878','#EED2A0'],'#A8602A',.16,.06,4,fleck('#B87838',.1,.4,2),rough=.55,coat=.1),W(12),rad*.8,.26,lambda x,y:z(x,y)+.05,(.11,.14),.5,dz,cx,cy)
    if name=='muschel':return muscheln(z,cx,cy,W(17),rad)
    if name=='gratbrot':
        L_=((-.34,.24),(.40,.16),(-.02,-.40))
        for i,(x,y) in enumerate(L_):brot(cx+x,cy+y,1,'bag',z(x,y)+.05,.48,.3+.5*i)
        P=[(cx+x+u,cy+y+v,g) for x,y in L_ for u,v,g in((0,0,.20),(.15,.08,.14),(-.16,-.05,.14),(.03,-.15,.12))]+[(.03,.22,.15),(-.2,-.1,.14),(.2,-.1,.14),(.62,-.05,.08),(-.58,.05,.09)]
        film(lambda u,v:z(u,v)+.005+.13*max([0]+[ss(.48,.30,B(u-cx-x,(v-cy-y)/.8)) for x,y in L_]),P,('#EBBA58','#F6DA98','#DA9A38'),'kaz',.035,1.0,rough=.24,coat=.5);return
    if name=='zwik':
        K=einf('zwk','box',(1,.14,.08),['#B87830','#DCAE66'],bi=.55,d=.15,rough=.2,coat=.5);return streu(K,int(110*f),rad,.05,z,(.10,.17),.35,dz,cx,cy)
    if name=='rahm':return
    if name=='haferfl':f*=2.2
    if name=='cannel':
        m=vmat4('can',rough=.42,sss=.35,coat=.25,bump=.2);o=form(m,'log',(1,.30,.24),.05,1.4,7,6);C=[]
        for w in o.data.vertices:e=sqrt((w.co.y/.30)**2+(w.co.z/.24)**2);C.append(mix(mix(h('#E6C27C'),h('#F2DAA4'),.5+fbm(*w.co,2)),mix(h('#F4EEDC'),h('#4E7030'),ss(-.05,.15,fbm(w.co.x*3,w.co.y*3,w.co.z*3,3))),ss(.93,.97,abs(w.co.x))*(e<.82)))
        vcol(o,C)
        for i in range(7):x=-1.02+.34*i;inst(o,(x,0,z(x,0)+.06),(0,0,pi/2+R.uniform(-.04,.04)),.60)
        film(lambda x,y:z(x,y)+.16,[(-1.05+.175*i,R.uniform(-.12,.12)+.20*(-1)**i,R.uniform(.15,.21)) for i in range(13)],SAUCEN['tomate'],'sfto',.04,rough=.3);return
    if name=='lasag':
        o=film(lambda x,y:z(x,y)+.040,lappen(40,0,0,1.25,.66,.20,(.18,.26)),('#F0CE86','#F8E4B0','#DDA04A'),'be',.030,.85,rough=.30)
        P=[(sx*x+R.uniform(-.1,.1),sy*y,R.uniform(.05,.085)) for x,y in((1.18,.55),(.62,.74),(.1,.76),(1.20,.05)) for sx,sy in((1,1),(-1,-1),(1,-1))];film(lambda x,y:z(x,y)+.052,P,('#A23A1E','#B8522E','#7E2A14'),'sfto',.016,0,rough=.42,bump=.8,bscale=30,coat=.15)
        for x,y,g in P:streu(Thack()[:5],3,g*.9,.03,lambda u,v:z(u,v)+.07,[.018,.026],pi,(0,.01),x,y)
        return
    return bau2legauf(name,z,cx,cy,rad,f,ell,dz)
bau2legauf=bau2.legauf
ueberall('legauf',legauf4)
def muscheln(z,cx,cy,n,rad):
    def schale(seite):
        v=[];fa=[];C=[];na,nr=40,16
        for j in range(nr+1):
            t=j/nr
            for i in range(na):
                a=i/na*2*pi;L=1+.0*a;x=cos(a);y=sin(a)*(.50+.10*x)*(1-.25*max(0,-x));x=x*1.0;v.append((x*t,y*t,-.34*(1-t**2.2)**.8));C.append(v[-1])
        for j in range(nr):
            for i in range(na):a=j*na+i;b=j*na+(i+1)%na;fa.append((a,a+na,b+na,b))
        au=vmat4('musa',rough=.22,coat=.7,bump=.15,sss=0);inn=vmat4('musi',rough=.16,coat=.7,sss=0);o=mesh(v,fa,au,name='sch');vcol(o,[mix(mix(h('#0E1420'),h('#26324E'),.5+.5*sin(B(x+1,y)*26)),h('#5A4A3E'),.5*ss(.3,.05,B(x+1,y))) for x,y,zz in v]);o.location=(0,0,-50)
        o2=mesh([(x*.985,y*.985,zz*.90+.004) for x,y,zz in v],fa,inn,name='sci');vcol(o2,[mix(mix(h('#B8C0CC'),h('#E8EAEC'),.5+fbm(x,y,1,3)),h('#2E3A58'),ss(.72,.98,sqrt(x*x+(y/.5)**2))) for x,y,zz in v]);o2.location=(0,0,-50);return o,o2
    a,b=schale(1);fl=form(vmat4('mfl',rough=.2,sss=.5,coat=.6,bump=.25,bscale=9),'ell',(1,.55,.4),.25,1.6,sub=5);vcol(fl,[mix(mix(h('#E8862A'),h('#F4B060'),.5+fbm(*w.co,2)),h('#7A4A22'),.7*ss(.35,.5,abs(w.co.y)+.1*fbm(*w.co,4))) for w in fl.data.vertices])
    for x,y in poisson(n,rad,.34):
        x+=cx;y+=cy;q=z(x,y)+R.uniform(.10,.17);M_=Matrix.Translation((x,y,q))@Euler((R.uniform(-.25,.35),R.uniform(-.2,.2),R.random()*6.28)).to_matrix().to_4x4()@Matrix.Scale(R.uniform(.22,.27),4)
        for o,T_ in((a,Matrix.Identity(4)),(b,Matrix.Identity(4)),(a,1),(b,1),(fl,2)):
            if T_==1:T_=Matrix.Translation((-.9,0,.05))@Matrix.Rotation(-R_auf,4,'Y')@Matrix.Translation((.9,0,0))@Matrix.Diagonal((1,1,-1,1))
            elif T_==2:T_=Matrix.Translation((.08,0,-.12))@Matrix.Diagonal((.62,.62,.5,1))
            p=bpy.data.objects.new('i',o.data);link(p);p.matrix_world=M_@T_
R_auf=.75
# ---------- angeschnittene Stücke
def schnitt(nm,art,sc,aus,inn,cut=(-9,.4),q=4,d_=.08,ds=1.4,seed=0,sub=6,**mk):
    d=mk.pop('d',d_)
    o=form(vmat4(nm,**{**dict(rough=.4,sss=.3,bump=.5,bscale=14,coat=.3),**mk}),art,sc,d,ds,q,sub,seed);C=[]
    for w in o.data.vertices:
        x,y,z=w.co;X=x/sc[0];e=sqrt((y/sc[1])**2+(z/sc[2])**2)
        if X>cut[1] or X<cut[0]:
            k=cut[1] if X>cut[1] else cut[0];ex=abs(X-k)/max(.01,1.02-abs(k));w.co.x=(k+.012*n3(y*9,z*9,seed))*sc[0];
            C.append(mix(inn(y/sc[1],z/sc[2],e),aus(k,y/sc[1],z/sc[2]),ss(.90,.99,e)))
        else:C.append(aus(X,y/sc[1],z/sc[2]))
    vcol(o,C);return o
def setz(o,x,y,z,a,s,kipp=(0,0)):inst(o,(x,y,z),(kipp[0],kipp[1],a),s)
def kruste(F,i=0,sp=.5):
    mk,_=FV4('krdummy',F,sp);return mk(i)
SCH=-1.15   # Schnittfläche schaut zur Kamera
def steak4(cx,cy,r):
    k=kruste(('#5E2E16','#82481F','#2A1006'),1,.55);aus=lambda x,y,z:mix(k(x,y*1.1,z*1.1),h('#E8C48A'),.8*ss(.86,.95,y)*ss(-.7,-.2,x))
    def inn(y,z,e):return mix(mix(h('#B45448'),h('#C46A58'),.5+.6*fbm(y*2.5,z*9,2,2)),h('#96684C'),ss(.35,.88,max(abs(z),abs(y)*.95)+.05*fbm(y*3,z*3,4,2)))
    F=dict(rough=.50,coat=.18,bump=.9,bscale=16,sss=.12);a=schnitt('stk2','box',(1,.66,.24),aus,inn,(-9,.15),3,.12,seed=1,**F);b=schnitt('stk2','box',(1,.66,.24),aus,inn,(-.10,.10),3,.12,seed=2,**F);w=SCH+.35
    setz(a,cx-.10*r,cy+.12*r,.25,w,.85*r);u=cos(w),sin(w)
    for i in range(2):setz(b,cx-.10*r+u[0]*r*(.36+.24*i),cy+.12*r+u[1]*r*(.36+.24*i),.25-.03*i,w,.85*r,(0,-.35-.25*i))
    zf=lambda x,y:.25+.24*.85*r if B((x-cx+.10*r),(y-cy-.12*r))<r*.6 else .12
    return zf
def cordon4(cx,cy,r,F=('#C98430','#E2AC54','#8A4A14')):
    k=kruste(F,2,.4);M4=dict(rough=.6,coat=.1,bump=1,bscale=30)
    def inn(y,z,e):
        g=mix(h('#E6C8A6'),h('#F2DEC4'),.5+fbm(y*3,z*3,1,3));q=z+.14*sin(y*4+.6)+.10*fbm(y*2.2,z,5,2);s=abs(q);g=mix(g,h('#CC7C6E'),ss(.30,.25,s+.05*fbm(y*4,z*4,8,2))*ss(.84,.78,abs(y)));return mix(g,h('#F2C656'),ss(.21,.15,s+.06*fbm(y*3,z*3,2,2))*ss(.80,.74,abs(y)))
    o=schnitt('crd','ell',(1,.64,.25),k,inn,(-9,.28),4,.10,seed=1,**M4);b=schnitt('crd','ell',(1,.64,.25),k,inn,(-.2,.16),4,.10,seed=2,**M4);g=gold('crd2',(1,.60,.22),.14,1)[0]
    w=SCH;u=cos(w),sin(w);X,Y=cx-.05*r,cy+.18*r;setz(o,X,Y,.22,w+.1,.92*r);setz(b,X+u[0]*.62*r,Y+u[1]*.62*r,.20,w-.25,.92*r,(0,-.75))
    film(lambda x,y:.075+.07*ss(.30,.10,B(x-X-u[0]*.30*r,y-Y-u[1]*.30*r)),[(X+u[0]*.40*r,Y+u[1]*.36*r,.15*r),(X+u[0]*.92*r,Y+u[1]*.90*r,.15*r),(X+u[0]*1.02*r+.15*r,Y+u[1]*.96*r,.11*r),(X+u[0]*.9*r-.18*r,Y+u[1]*.86*r,.10*r)],('#F0C050','#F8DA88','#E8B040'),'kazc',.035,0,rough=.14,coat=.7)
    return lambda x,y:.22+.2*r if B(x-X,y-Y)<r*.5 else .1
def fisch4(cx,cy,r,n=2):
    K=[]
    for i in range(2):
        o=form(vmat4('fif',rough=.30,sss=.5,sssr=(.05,.044,.034),bump=.25,bscale=16,coat=.35),'box',(1,.44,.17),.07,1.5,3.0,6,i);C=[]
        for w in o.data.vertices:
            x,y,z=w.co;ph=(x*3.4+1.5*abs(y+.05)+.55*fbm(x*1.6,y*1.6,i,3));g=abs((ph%1)-.5)*2;w.co.z-=.022*(1-ss(0,.28,g))*(z>0)*(.4+fbm(x*2,y*3,i+2,2));w.co.y*=1-.25*ss(.3,1,x)
            c=mix(h('#F4EBDA'),h('#FFFBF2'),.5+fbm(x,y,i,4));c=mix(c,h('#DCCDB0'),.6*(1-ss(0,.3,g)));br=ss(-.15,.25,fbm(x*1.2,y*1.6,i+4,3.4,4)+.30*ss(.6,1,max(abs(x),abs(y)/.44)));c=mix(c,h('#D2A868'),(.55+.42*br)*ss(-.10,.06,z));c=mix(c,h('#A8642A'),.65*ss(.25,.9,fbm(x*1.2,y*1.6,i+4,3.4,4)+.35*ss(.75,1,max(abs(x),abs(y)/.44)))*(z>-.05));C.append(c)
        vcol(o,C);K.append(o)
    film(lambda x,y:.06,[(cx+.1*r,cy-.45*r,.22*r),(cx-.3*r,cy-.3*r,.2*r),(cx+.35*r,cy-.1*r,.18*r)],('#DDAE3C','#EBC868'),'sfbf',.008,0,rough=.05)
    return fest(K,cx,cy,r,[(-.08,.22,.22,.25,.80),(.10,-.26,.27,.42,.82)][:n] if n>1 else [(0,0,.24,.3,1.0)])
def schenkel4(cx,cy,r,n=3,F=None):return fest(keule(),cx,cy,r,[(-.22,.26,.26,2.6,.70),(.20,-.02,.29,2.95,.74),(-.14,-.42,.26,2.45,.70)][:n])
def keule():
    K=[]
    for i in range(3):
        o=form(vmat4('skl',rough=.30,rvar=.0,sss=.22,sssr=(.05,.02,.01),bump=.55,bscale=34,coat=.45) if 0 else vmat4('skl',rough=.30,sss=.22,sssr=(.05,.02,.01),bump=.55,bscale=34,coat=.45),'log',(1,.46,.44),.10,1.3,4,6,i);C=[]
        for w in o.data.vertices:
            x,y,z=w.co;t=(x+1)/2;k=.20+.14*ss(.10,0,t)+.84*ss(.14,.70,t)*(1-.30*ss(.84,1,t));w.co.y=y*k+.10*(t-.3)**2;w.co.z=z*k
            fa=.030*abs(n3(x*2.2+i,y*6,z*6))*ss(.2,.5,t)+.014*fbm(x*6,y*6,z*6,2);nn=Vector((0,w.co.y,w.co.z)).normalized();w.co-=nn*fa*1.5
            q=fbm(x+i,y*1.3,z,2.6,4)+.30*max(0,z/.44)*t+.15;c=mix(h('#DDA25A'),h('#C47A30'),ss(-.1,.3,q));c=mix(c,h('#8E4516'),.9*ss(.28,.58,q));c=mix(c,h('#421B08'),.85*ss(.55,.85,q+.25*fbm(x,y,z+5,11,2)));c=mix(c,h('#EAD9BC'),1-ss(.035,.08,t));c=mix(c,h('#7A3A16'),.7*ss(.14,.09,t)*ss(.05,.08,t));C.append(c)
        vcol(o,C);K.append(o)
    return K
def rollen4(cx,cy,L,nm,sc,aus,inn,gr,cut=(-9,.45),fuell=(),**mk):
    "angeschnittene Rollen mit sichtbarer Füllung; L: (x,y,z,winkel)"
    K=[schnitt(nm,'log',sc,lambda x,y,z,i=i:aus(x,y,z,i),lambda y,z,e,i=i:inn(y,z,e,i),cut,5,.07,1.6,i,**mk) for i in range(2)]
    for i,(x,y,z,a) in enumerate(L):
        setz(K[i%2],cx+x,cy+y,z,a,gr)
        for nme,nz in fuell:
            T=I[nme][0]()
            for _ in range(nz):
                p=R.uniform(-.68,.68)*sc[1]*gr;q=R.uniform(-.55,.6)*sc[2]*gr;X=(cut[1]*sc[0]*gr+R.uniform(-.01,.03));g=I[nme][3];inst(R.choice(T),(cx+x+cos(a)*X-sin(a)*p,cy+y+sin(a)*X+cos(a)*p,z+q),rr(),(R.uniform(*g) if len(g)==2 else R.choice(g))*.72)
    return lambda u,v:max([.1]+[z+sc[2]*gr for x,y,z,a in L if abs((u-cx-x)*cos(a)+(v-cy-y)*sin(a))<gr*.8 and abs(-(u-cx-x)*sin(a)+(v-cy-y)*cos(a))<sc[1]*gr*.8])
bunt=lambda F,s=5:(lambda y,z,e,i:mix(mix(h(F[0]),h(F[1]),ss(-.2,.2,fbm(y*1.3+i,z,1,s,2))),h(F[2]),ss(.12,.3,fbm(y*1.3,z+i,7,s,2))))
def teigr(F):return lambda x,y,z,i:mix(mix(h(F[0]),h(F[1]),.5+fbm(x*2+i,y,z,2)),h(F[2]),.55*ss(.10,.75,fbm(x*3+i,y*2,z,3.4,4)+.15*max(0,z))+.5*ss(.50,.75,fbm(x*3+i,y*2.4,z+7,6,2)))
FL=('#E0BC84','#F0D8AC','#A0642A');EI=('#E6BC62','#F4D88E','#A8641E')
ROL={
'burrito':lambda cx:rollen4(cx,0,[(-.30,.34,.26,-.75),(.14,.10,.26,-1.0),(-.18,-.34,.27,-.45)],'rolburrito',(1,.40,.36),teigr(FL),bunt(('#5A2C16','#241012','#C8401C')),.60,(-9,.30),(('hack',16),('bohs',7),('mais',5),('tomw',4)),bump=.4),
'enchi':lambda cx:rollen4(cx,0,[(-.05,.50,.22,.12),(0,.17,.22,.08),(.02,-.17,.22,.12),(0,-.50,.22,.05)],'rolburrito',(1,.24,.22),teigr(('#DDA860','#EBC48A','#C08040')),bunt(('#E8CFA0','#D0A468','#B83A18')),.72,(-9,.96),(('poul',0),)),
'sommer':lambda cx:rollen4(cx,0,[(-.32,.42,.20,-.55),(.20,.30,.20,-.85),(-.36,-.06,.20,-.6),(.16,-.18,.20,-.9),(-.14,-.50,.20,-.5)],'rolsommer',(1,.34,.31),lambda x,y,z,i:mix(mix(h('#F4EFE2'),h('#FFFDF6'),.5+fbm(x*2,y,z,3)),[h('#F08838'),h('#6FA83C'),h('#F0A088'),h('#4E8A2C')][int((y*2.2+i*.7+.15*sin(x*6))%4)],.62*ss(-.25,.25,fbm(x*1.2+i,y*3,z,1.6,2)+.12)),bunt(('#F4EFE2','#F08838','#5E9A34'),4),.40,(-9,.42),(('ruest',5),('gurkw',5),('salat',0)),rough=.14,sss=.5,coat=.6,bump=.08),
'crespelle':lambda cx:rollen4(cx,0,[(-.18,.50,.20,-.35),(-.02,.16,.20,-.42),(-.20,-.20,.20,-.30),(0,-.52,.20,-.38)],'rolcresp',(1,.27,.23),teigr(EI),bunt(('#F4EEDC','#FFFBEE','#3E6424')),.62,(-9,.55),(),rough=.5,coat=.1),
'omelett':lambda cx:rollen4(cx,0,[(-.18,.36,.22,-.35),(0,-.04,.22,-.45),(-.16,-.42,.22,-.30)],'rolomel',(1,.34,.27),teigr(EI),bunt(('#F0C870','#FAE6B0','#D88478')),.66,(-9,.50),(('schink',7),('spin',3)),rough=.45,coat=.15),
'strudel':lambda cx:strudel4(cx),
'capuns':lambda cx:rollen4(cx,0,[(-.40,.42,.17,.3),(.12,.46,.17,.1),(-.46,.04,.17,.45),(.06,.06,.18,.2),(-.30,-.36,.17,.25),(.26,-.34,.17,.4)],'rolcap',(1,.50,.36),lambda x,y,z,i:mix(mix(h('#274E18'),h('#47762A'),.5+1.2*fbm(x*2+i,y*2,z,2.4,4)),h('#A8C470'),.75*ss(.10,.02,abs(((abs(y)*2.2-x*1.6+i*.3)%1)-.5)-.0)*ss(.9,.2,abs(y))+.6*ss(.07,.02,abs(y))*(z>0)),bunt(('#E8CC8C','#F2DEB0','#8A3424')),.30,(-9,9),(),d=.16,rough=.42,coat=.25,bump=.9,bscale=9),
'wirz':lambda cx:rollen4(cx,0,[(-.12,.44,.24,.3),(.05,-.02,.24,.2),(-.10,-.46,.24,.3)],'rolwirz',(1,.52,.44),lambda x,y,z,i:mix(mix(h('#6E9A38'),h('#A8C668'),.5+1.3*fbm(x*2+i,y*2,z,3,4)),h('#DDE6B0'),.8*ss(.12,.02,abs(((abs(y)*2.0-x*1.7+i*.3)%1)-.5))*ss(1,.3,abs(y))),bunt(('#5A3A1E','#8A6034','#C86A20')),.42,(-9,.55),(('linsk',26),('ruew',6)),d=.14,rough=.4,coat=.3,bump=.9,bscale=10),
'chicoree':lambda cx:rollen4(cx,0,[(-.05,.44,.24,.25),(.02,.0,.24,.18),(-.03,-.44,.24,.25)],'rolchi',(1,.34,.30),lambda x,y,z,i:mix(mix(mix(h('#E0988A'),h('#EEBDAE'),.5+fbm(x*2+i,y*2,z,2)),h('#F6E4D8'),.7*ss(.1,.03,abs(((x*2.6+y*.8+i)%1)-.5))),mix(h('#F2F0CC'),h('#C8D070'),ss(.86,1,abs(x))),ss(.58,.64,abs(x)+.05*n3(y*3,z*3,i))),bunt(('#F2F0CC','#FBFAE6','#D8DC9A')),.66,(-9,9),(),rough=.34,coat=.4),
}
def strudel4(cx):
    aus=lambda x,y,z,i=0:mix(mix(h('#D89E4A'),h('#EBC27A'),.5+fbm(x*3,y*2,z,3)),h('#8E4A14'),.62*ss(.0,.75,fbm(x*2,y*2,z,3,4)+.35*max(0,z)+.10*sin(x*30)))
    o=schnitt('rolstrudel','log',(1,.42,.34),aus,lambda y,z,e:mix(bunt(('#F6EEDA','#F0E0B8','#5E8A34'),4)(y,z,e,1),h('#E07A24'),ss(.25,.35,fbm(y*1.4,z*1.4,11,5,2))),(-9,.52),4,.06,seed=1,bump=.8,bscale=12)
    for w in o.data.vertices:
        if w.co.z>0 and w.co.x<.515:w.co.z+=.022*ss(.3,1,sin(w.co.x*30+w.co.y*5))+.012*abs(sin(atan_(w.co.z,w.co.y)*16))
    b=schnitt('rolstrudel','log',(1,.42,.34),aus,lambda y,z,e:mix(bunt(('#F6EEDA','#F0E0B8','#5E8A34'),4)(y,z,e,2),h('#E07A24'),ss(.25,.35,fbm(y*1.4,z*1.4,5,5,2))),(-.11,.11),4,.06,seed=1,bump=.8,bscale=12);a=-.75;setz(o,cx-.16,.20,.30,a,.78)
    setz(b,cx+.36,-.40,.24,a+.12,.78,(0,-1.0));return lambda x,y:.5 if B(x-cx+.16,(y-.2))<.5 else .1
def sommer4(cx):
    m=vmat4('rolsommer',rough=.10,sss=0,coat=.9,bump=.10);K=[]
    for i in range(2):
        o=form(m,'log',(1,.33,.30),.05,1.6,6,6,i);C=[]
        for w in o.data.vertices:
            if w.co.x>.97:w.co.x=.97
            C.append(mix(h('#F6F2E8'),h('#FFFFFF'),.5+fbm(*w.co,3)))
        vcol(o,C);K.append(o)
    b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];b.inputs['Alpha'].default_value=.30
    Cr=Tcrev4();Ru=I['ruest'][0]();Sa=[blatt4('bl5',('#3E7A1E','#6AA434','#9CCB5A'),.62,.27,i*1.7,.02) for i in range(3)];Gl=einf('glf','box',(1,.05,.05),['#F4F0E2','#FFFDF6'],bi=.2,d=.1);g=.42
    for i,(x,y,z,a) in enumerate([(-.32,.42,.19,-.55),(.20,.30,.19,-.85),(-.36,-.06,.19,-.6),(.16,-.18,.19,-.9),(-.14,-.50,.19,-.5)]):
        setz(K[i%2],cx+x,cy_+y,z,a,g);p=lambda l,q,dz:(cx+x+cos(a)*l-sin(a)*q,cy_+y+sin(a)*l+cos(a)*q,z+dz)
        for l in(-.24,.0,.24):inst(R.choice(Cr),p(l,.005,.060),(R.uniform(-.1,.1),0,a+R.uniform(-.3,.3)+pi/2),.50)
        for _ in range(9):inst(R.choice(Ru),p(R.uniform(-.14,.30),R.uniform(-.085,.085),R.uniform(-.06,.03)),(0,0,a+R.uniform(-.12,.12)),.13)
        for _ in range(12):inst(R.choice(Gl),p(R.uniform(-.14,.27),R.uniform(-.08,.08),R.uniform(-.06,.04)),(0,0,a+R.uniform(-.15,.15)),.15)
        for l in(-.15,.20):inst(R.choice(Sa),p(l,R.uniform(-.03,.03),-.01),(R.uniform(-.3,.3),0,a),.55)
    return lambda u,v:.3
cy_=0
ROL['sommer']=sommer4
atan_=math.atan2
def Ro4(s):
    q=[p.strip() for p in s.split(';')]+['',''];art=q[0];table();plate();bb=q[2];sx=-.16 if bb else 0;sc=None;rest=q[1]
    if rest.startswith('so:'):sc=rest.split()[0][3:];rest=' '.join(rest.split()[1:])
    if sc:sauce(sc,sx,0,.92,.015,.065)
    z=ROL[art](sx)
    if sc:
        F=SAUCEN[sc];band=[(sx+R.uniform(-.10,.10)+(u_ if art!='capuns' else .2*(-1)**i),.55-i*.155,R.uniform(.15,.20)) for i in range(8) for u_ in((-.14,.16) if art in('enchi','crespelle') else (.05,))]
        if art=='capuns':band=band[::2]
        film(lambda x,y:max(.10,z(x,y)+.012),band,F,'rso'+sc,.03)
    auflegen(rest,lambda x,y:z(x,y)+.03,sx,0,.62)
    if bb:
        for i,p in enumerate(bb.split('|')):teil(p,*[(.66,.34,.40),(.62,-.46,.32)][i])
bau.BAUARTEN['L']=Ro4
def camem4(cx,cy,r):
    s=r*.68;X,Y=cx-.08*r,cy+.14*r;H_=.36*2*s*.9;a0=-1.45;a1=-.25;na,nr=150,26;v=[];fa=[];C=[];pr=[(t/nr*.94,1) for t in range(nr+1)]+[(.975,.985),(.995,.93),(1,.85),(1,.5),(1,.15),(.985,.03),(.95,0)];m_=len(pr)
    for i in range(na+1):
        a=a1+(2*pi-(a1-a0))*i/na
        for t,zz in pr:
            x,y=cos(a)*t,sin(a)*t;q=zz*H_-(.02*max(0,1-((t-.6)/.07)**2)*s if zz==1 else 0)+.010*fbm(x*2,y*2,zz,3)*s;v.append((X+x*s,Y+y*s,.06+q));C.append(mix(mix(h('#F0E6D0'),h('#FFFCF4'),.5+fbm(x,y,zz,4)),h('#CC9040'),.8*ss(.05,.42,fbm(x,y,3+zz,2.6))*(.25+.75*(zz==1))))
    for i in range(na):
        for j in range(m_-1):p=i*m_+j;fa.append((p,p+1,p+m_+1,p+m_)[::-1])
    o=mesh(v,fa,vmat4('cam',rough=.7,sss=.35,bump=.5,bscale=22,coat=0));vcol(o,C)
    for a in(a0,a1):   # Schnittflächen, weich gewölbt
        V=[];Fa=[];Cc=[]
        for i in range(25):
            for j in range(11):t,zz=i/24*.992,j/10;w_=.05*sin(pi*zz)*(1 if a==a0 else -1);V.append((X+(cos(a)*t-sin(a)*w_)*s,Y+(sin(a)*t+cos(a)*w_)*s,.06+zz*H_*.995));Cc.append(mix(mix(h('#F4D484'),h('#FAE8B4'),.5+fbm(t,zz,a,4)),h('#F6EEDC'),ss(.88,.97,max(t,abs(zz-.5)*2))))
        for i in range(24):
            for j in range(10):p=i*11+j;Fa.append((p,p+1,p+12,p+11))
        vcol(mesh(V,Fa,vmat4('kei',rough=.14,sss=.5,coat=.7,bump=.05)),Cc)
    film(lambda x,y:.065+H_*.55*ss(.75*s,.1*s,B(x-X,y-Y)),[(X+.25*s,Y-.25*s,.2*s),(X+.5*s,Y-.48*s,.24*s),(X+.85*s,Y-.80*s,.28*s),(X+.55*s,Y-1.0*s,.2*s),(X+1.1*s,Y-.55*s,.2*s)],('#F2CC74','#FAE2A6','#EABE5C'),'kazd',.045,0,rough=.10,coat=.8)
    return lambda x,y:.06+H_+.01 if B(x-X,y-Y)<s*.9 and not(x>X-.05 and y<Y+.05) else .12
def hummus4(cx,cy,r):
    f=wob(r,.03,1);rille=lambda u,v:.5+.5*sin(15*B(u,v)/r-2*math.atan2(v,u)*.5+1);hh=lambda u,v,t:.05+.13*(1-t**6)**.5*(.72+.28*rille(u,v))-.05*max(0,1-t*2)+.006*fbm(u,v,2,14)
    o=disc(f,hh,vmat4('hum',rough=.6,sss=.3,bump=.35,bscale=40,coat=.05),110,220,(cx,cy,.02));vcol(o,[mix(mix(h('#D8BC88'),h('#EBD6AC'),.5+fbm(w.co.x,w.co.y,1,5)),h('#B86020'),.5*ss(.25,.5,fbm(w.co.x,w.co.y,7,9,2))*(B(w.co.x,w.co.y)<r*.8)) for w in o.data.vertices])
    P=[(cx+cos(a)*r*.36,cy+sin(a)*r*.36,.075*r/.4) for a in [i*.62 for i in range(8)]];film(lambda x,y:.02+.05+.10,P,('#C09A1E','#DCB844'),'sfoe',.008,0,rough=.03,coat=.9);return lambda x,y:.20
def stock4(cx,cy,r,F=('#EFD698','#F8E8BE'),nm='sto'):
    f=wob(r,.05,cx*3);ho=.24*r+.05;hh=lambda u,v,t:ho*(1-t**3.2)**.55*(1+.0*t)+.028*(1-t)*sin(10*B(u,v)/r-math.atan2(v,u)+1)*(t>.03)-.07*max(0,1-(B(u-.05*r,v)/(.42*r))**2)+.010*fbm(u,v,3,9)
    o=disc(f,hh,vmat4(nm,rough=.55,sss=.35,sssr=(.05,.035,.018),bump=.35,bscale=34,coat=.06),90,180,(cx,cy,.05));vcol(o,[mix(h(F[0]),h(F[1]),.5+.8*fbm(w.co.x,w.co.y,2,5)) for w in o.data.vertices]);return lambda x,y:.05+hh(x-cx,y-cy,min(1,B(x-cx,y-cy)/r))
ueberall('stock',stock4)
def butterstock(cx,cy,r):
    z=stock4(cx,cy,r);film(lambda x,y:z(x,y)+.004,[(cx+.05*r,cy,.15*r),(cx+.25*r,cy-.16*r,.10*r)],('#E8B838','#F4D468'),'sfbu',.010,0,rough=.05,coat=.9);return z
bau.BIG.update({'steak':steak4,'cordon':cordon4,'fisch':fisch4,'fisch1':lambda x,y,r:fisch4(x,y,r,1),'schenkel':schenkel4,'schenkel2':lambda x,y,r:schenkel4(x,y,r,2),'camem':camem4,'hummus':hummus4,'stock':butterstock,
 'polenta':lambda x,y,r:stock4(x,y,r,('#DDA832','#EEC662'),'pob'),'erbsp':lambda x,y,r:stock4(x,y,r,('#6E8C38','#98B256'),'ebp'),
 'plaetz':lambda x,y,r:fest(FO('plz','ell',(1,.66,.10),('#C08A54','#D8AC78','#7E4618'),.5,3,.22,1.5,sub=5,rough=.35,coat=.45,bump=.6),x,y,r,LS),'bratwg':lambda x,y,r:fest(FO('brw','log',(1,.19,.19),('#B87038','#CE9058','#5E2A0E'),.5,3,.05,sub=6,bi=.16,coat=.5,rough=.28,bump=.25),x,y,r,[(0,.22,.20,.25,1.0),(.05,-.20,.20,.36,1.0)])})
# ---------- Suppen
SUP={'klar':('#DDBE80','#E8D09C'),'linse':('#D8992E','#E4AE4A'),'orange':('#DB7E1E','#E6942F'),'ruebs':('#DE6C1A','#E8832C'),'gelb':('#DDB04A','#EAC670'),'gruen':('#7C8E3E','#93A654'),'rot':('#A43E1C','#B8542A'),'creme':('#E8D4A8','#F2E4C2'),'braun':('#6A3A18','#845024'),'borsch':('#7E0E2E','#9A2042'),'schwarz':('#33201E','#4A2E2A'),'miso':('#C89A56','#DAB272'),'weiss':('#EFE2C4','#F8F0DA'),'birch':('#EFE4D0','#F9F3E6')}
def S4(s):
    q=[p.strip() for p in s.split(';')]+['','',''];f=q[0];F=SUP[f];table();tief();z0=.37;klar=f in('klar','miso','braun') and q[1];hat=[n for n,_ in parse(q[2])];rahm='rahm' in hat or 'kokosk' in hat;sx,sy=R.choice([(-.25,.12),(.22,.10),(-.15,-.15)])
    m=vmat4('sup',rough=.10 if klar else .24,sss=.05 if klar else .3,bump=.02 if klar else .12,bscale=30,coat=.7 if klar else .4)
    zf=lambda x,y,t:z0+(.004 if klar else .012)*fbm(x,y,2,2.4)+(0 if klar else .010*sin(7*B(x-sx,y-sy)-math.atan2(y-sy,x-sx))*(1-t))+.03*ss(.90,.985,t)
    o=disc(lambda a:1.30,zf,m,150,420);C=[]
    for w in o.data.vertices:
        x,y=w.co.x,w.co.y;c=mix(h(F[0]),h(F[1]),.5+.55*fbm(x,y,3,2.2,3))
        if rahm:
            u,v=x-sx+.11*n3(x*2.6,y*2.6,1)+.03*n3(x*8,y*8,2),(y-sy)*1.15+.11*n3(x*2.6,y*2.6,8)+.03*n3(x*8,y*8,4);r=B(u,v);a=math.atan2(v,u);w_=abs(((r*5.2-a/(2*pi))%1)-.5);d=ss(.16+.10*fbm(x,y,4,7,3),.05,w_)*ss(.66,.50,r)*ss(.05,.12,r);d=max(d,ss(.10,.06,r));c=mix(c,h('#FBF3E0'),.93*d)
        C.append(c)
    vcol(o,C)
    if klar:
        b=[x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];b.inputs['Alpha'].default_value={'klar':.50,'miso':.72,'braun':.82}[f]
    A_=lambda x,y:z0-.035+.03*fbm(x,y,7,1.3,2)
    for n,mm in parse(q[1]):
        if n in('nmie','nreis'):
            nudel('mie' if n=='nmie' else 'reisn',-.12,.0,.78,.14)
            for o in bpy.context.scene.collection.objects:
                if o.type=='CURVE' and len(o.data.splines)>100:o.location.z=.19
            A_=lambda x,y,a=A_:max(a(x,y),.41 if B(x+.12,y)<.55 else 0)
        elif n=='nhoer':streu([rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,scale=2.5,coat=.35,bump=.1,rnd=.06),.19,.048,.11)],int(62*mm),1.1,.15,A_,(.95,1.15),1.0,(-.02,.02))
        elif n=='gerste':bau.legk('gerste',A_,mm)
        else:legauf(n,A_,0,0,1.10,mm*(1.5 if klar else 1),1,(-.02,.02))
    if f in('klar','braun','miso','rot','borsch'):
        mo=mat4('fett',list(F),rough=.03,coat=1,sss=.0)
        for x,y in poisson(90,1.15,.05):o=ico(mo,3,0,1,(1,1,.10),1);o.location=(x,y,z0+.002);o.scale=(R.choice([.010,.014,.020,.032]),)*2+(.03,)
    G=lambda x,y:max(z0,A_(x,y)+.02)
    for n,mm in parse(q[2]):
        if n in('rahm','kokosk'):continue
        legauf(n,G,-.12*(sx>0)+.1*(sx<0),0,.62 if n not in('peterli','pfeffer','oel','schnitt','fruehl') else .9,mm)
    if q[3]=='toastk':
        x,y=.74,-.56;brot(x+.12,y,1,'toast',.60,.50,.45);film(lambda u,v:.70-.20*ss(.34,.50,B(u-x,v-y)*.9),[(x-.13,y+.11,.16),(x+.13,y+.12,.16),(x-.11,y-.13,.16),(x+.13,y-.12,.17)],('#EBBC58','#F6DA96','#DDA040'),'kaz',.03,.8,rough=.22,coat=.5)
    elif q[3]=='pommesn':bau.napf(1.44,-.92,.02,.52);vor=0;streu(FO('pom','box',(1,.13,.13),('#E2AC48','#F2CC74','#B8701E'),.25,q=9,d=.03,rough=.5,coat=.12),70,.42,.05,lambda x,y:.34+.1*max(0,1-B(x-1.44,y+.92)/.4),(.17,.24),.6,(-.06,.07),1.44,-.92)
    elif q[3]:brot(1.0,-.92,3,'bag' if q[3]=='brotb' else 'brot',.06,.40,.3,(.14,.09))
bau.BAUARTEN['S']=S4
_bett=teile.bett
def bett4(name,rf,zf,F,*a,**k):
    if name in('ein','kub','rib'):rf=lambda a:1.30;a=(0,0) if len(a)<2 else a
    return _bett(name,rf,zf,F,*a,**k)
ueberall('bett',bett4)
# ---------- Pasta: Sauce haftet an der Pasta
PASTA=('hoe','nun','tag','pen','ore','trt','gno','spz','pzk','cnc');_TINT=[None]
def hm(a,b,t):A_,B_=[tuple(int(c.lstrip('#')[i:i+2],16) for i in(0,2,4)) for c in(a,b)];return '#%02X%02X%02X'%tuple(int(A_[i]*(1-t)+B_[i]*t) for i in range(3))
_m4=mat4
def mat5(name,cols,**k):
    if _TINT[0] and name.startswith(PASTA):f,t=_TINT[0];cols=[hm(c,f,t) for c in cols];k.update(rough=.28,coat=.45)
    return _m4(name,cols,**k)
k2.mat=mat5;ueberall('mat',mat5)
def N4(s):
    q=[p.strip() for p in s.split(';')]+['',''];art,sc=(q[0].split()+[''])[:2];table();kurz=art not in('spag','tagl','mie','glas','reisn');s0=sc.strip('!');voll=sc.endswith('!')
    _TINT[0]={'tomate':('#C85020',.42),'ragu':('#C8642A',.16),'ragul':('#B8642A',.16),'hell':('#F4E2B8',.35),'gruen':('#6E8E30',.45),'erdnuss':('#A8682A',.4),'braunb':('#C88A3A',.25)}.get(s0)
    if art in('reisn','mie') and s0 in('','soja'):_TINT[0]=('#A8682E',.30)
    try:
        if kurz:tief();bett('pnb',lambda a:1.0,lambda x,y,t:.24+.02*fbm(x,y,1,3),SAUCEN.get(s0,('#D9B470','#E9CC92','#B98A44')));z0=nudel(art,0,0,1.02,.24);z=lambda x,y:z0(x,y)+.15
        else:plate();z=nudel(art,0,0,.90,.40)
    finally:_TINT[0]=None
    if kurz:
        for o in bpy.context.scene.collection.objects:
            if o.name.startswith('i') and o.location.z>-1:o.location.z+=.15
    if s0=='soja':sc=''
    if sc:
        a=Q.choice([.3,2.8,-.6]);ox,oy=(.14*cos(a),.10*sin(a))
        if s0 in('ragu','ragul'):
            zz=lambda x,y,z=z:z(x,y)+.10*max(0,1-(B(x-ox,y-oy)/.62)**2);bett('ragu',wob(.60,.12,1),lambda x,y,t:zz(x+ox,y+oy)-.12*t**6,('#74220A','#A03C10','#5A1806','#CF7A2C'),ox,oy,rough=.42,bump=.8)
            if s0=='ragu':streu(Thack(),620,.62,.03,zz,[.02,.026,.032,.042,.052],pi,(-.01,.02),ox,oy)
            else:streu(I['linsk'][0](),420,.62,.035,zz,(.028,.036),pi,(-.01,.02),ox,oy);legauf('ruew',zz,ox,oy,.58,1.6)
            streu(Ttom(),24,.55,.12,zz,(.035,.06),.6,(0,.02),ox,oy);z=zz
        else:
            r=.86 if voll else .60;film(lambda x,y:z(x,y)+(.0 if kurz else .015),lappen(26 if voll else 13,0 if voll else ox,0 if voll else oy,r,1,.20,(.09,.17)),SAUCEN[s0],'ps'+s0,.03,bump=.6,bscale=24);(streu(Ttom(),26 if voll else 14,r*.9,.14,lambda x,y:z(x,y)+.03,(.04,.065),.6,(0,.02)) if s0=='tomate' else None)
    auflegen(q[1],lambda x,y:z(x,y)+(.02 if kurz else .05),0,0,.78 if not kurz else .84)
    if q[2]:teil(q[2],.92,.36,.32)
bau.BAUARTEN['N']=N4
# ---------- Teller: Teile berühren sich
def A4(s,*_):
    table();plate();q=[p.strip() for p in s.split('|')]
    if len(q)==1:return teil(q[0],0,0,.92)
    Pz={2:[(.12,-.30,.66),(-.20,.34,.60)],3:[(-.02,-.36,.64),(-.42,.32,.52),(.44,.32,.46)],4:[(-.10,-.36,.60),(-.44,.34,.50),(.28,.48,.40),(.70,-.06,.28)]}[len(q)]
    T=[(p,x,y,r) for p,(x,y,r) in zip(q,Pz)]
    for p,x,y,r in T[1:]+T[:1]:teil(p,x,y,r)   # Hauptstück zuletzt, liegt an
def frei(haupt,neben):
    "Beilagen, die im Hauptstück stecken würden, entfernen"
    g=.03;M_=set()
    for o in haupt:
        if o.type!='MESH' or o.location.z<-20 or o.name.startswith('film') or len(o.data.vertices)<600:continue
        mb=o.matrix_basis;n=len(o.data.vertices);co=np.empty(n*3);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3)[::max(1,n//6000)];A_=np.array(mb);w=co@A_[:3,:3].T+A_[:3,3];w=w[w[:,2]>.13]
        M_|={(int(a),int(b)) for a,b in np.round(w[:,:2]/g)}
    if not M_:return
    for o in neben:
        if o.type!='MESH' or not o.name.startswith('i') or o.location.z<-20:continue
        d=max(o.dimensions[:2]) if 0 else max(max(abs(c) for c in v) for v in o.data.vertices and [o.bound_box[0],o.bound_box[6]])*max(o.scale);q=int(min(.16,d*.75)/g)
        if d<.05:continue
        x,y=o.location.x/g,o.location.y/g
        if any((int(round(x+a)),int(round(y+b))) in M_ for a in range(-q,q+1,max(1,q//2)) for b in range(-q,q+1,max(1,q//2)) if a*a+b*b<=q*q+.1):bpy.data.objects.remove(o)
FLEISCH='steak|cordon|fisch|schenkel|plaetz|bratw|schnitzel|lachs|forelle|braten|tagliata|ente|sied|hackbr|filets|saltim|kotelett|taetsch|kuechlein|nuggets|staebli|camem|chori|pita|arepa|omel|falafel|puffer|imteig|wienerli|spiesse'
def A5(s,*_):
    table();plate();q=[p.strip() for p in s.split('|')]
    if len(q)==1:return teil(q[0],0,0,.92)
    Pz={2:[(.12,-.30,.66),(-.20,.34,.60)],3:[(-.02,-.36,.64),(-.44,.34,.52),(.46,.34,.46)],4:[(-.10,-.36,.60),(-.46,.36,.50),(.28,.50,.40),(.70,-.06,.28)]}[len(q)];v0=set(bpy.data.objects);T=[(p,x,y,r) for p,(x,y,r) in zip(q,Pz)]
    for p,x,y,r in T[1:]:teil(p,x,y,r)
    v1=set(bpy.data.objects);teil(*T[0])
    if re.search(FLEISCH,q[0]):frei([o for o in bpy.data.objects if o not in v1],[o for o in v1 if o not in v0])
bau.BAUARTEN['A']=A5
_teilX=bau2.teil
def teilX(s,x,y,r):
    b=s.partition('+')[0].strip()
    if '+so:' in s and re.match('schenkel|ente|lachs|kotelett|fisch',b):   # Sauce nur darunter
        a,_,c=s.partition('+so:');nm=c.split()[0];F=SAUCEN[nm];film(lambda u,v:.055,[(x+u*r,y+v*r,g*r) for u,v,g in((-.45,-.25,.34),(.05,-.42,.36),(.48,-.20,.32),(.1,.05,.4),(-.3,.25,.3),(.62,-.48,.16))],F,'so_'+nm,.025);z=bau2._teil(a,x,y,r);rest=' '.join(c.split()[1:])
        if rest:bau.auflegen(rest,lambda u,v:z(u,v)+.03,x,y,r*.7)
        return z
    return _teilX(s,x,y,r)
ueberall('teil',teilX)
# ---------- neue Zutaten und Hauptstücke nach dem Rezeptabgleich
SAUCEN.update({'braun':('#96592C','#AE7238','#74441F','#B98146'),'rotw':('#6C3E28','#865438','#4E2A1A','#956442'),'tomate':('#A2381C','#BC5228','#822A12','#C67238'),'oeli':('#B8862A','#D2A440','#8E5E1A'),'orangs':('#B85E14','#D2802A','#8A3E0C'),'wein':('#D8BC7E','#E8D4A0','#BC9650')})
I.update({'apfelg':(lambda:einf('apg','box',(1,.2,.16),['#E8D8A8','#F8F0D0'],bi=.3,d=.1),90,.09,(.08,.12),.6),
'vheu':(lambda:[scheibe([(x*(1+.06*n3(x*3,y*3,i)),y) for x,y in smoothprof([(-.8,-.6),(-.9,0),(-.8,.5),(0,.66),(.8,.5),(.9,0),(.8,-.6),(0,-.6),(-.8,-.6)],4)[:-1]],.16,vmat4('brv',rough=.6,bump=1,bscale=14),(lambda i:lambda x,y,k,q:mix(mix(h('#E8BE74'),h('#F2D69C'),.5+fbm(x,y,i,4)),h('#9A5A1E'),max(.9*ss(.80,.95,k),.7*ss(.10,.4,fbm(x+i,y,2,3)))))(i),woelb=R.uniform(-.1,.1),seed=i) for i in range(4)],22,.28,(.17,.22),.7)})
def ausleger(z,cx,cy,rad,name,f=1):
    if name=='fischg':
        for u,v,a in((-.55,.22,.35),(.50,.28,-.2),(.0,-.30,.15)):
            o=fischst();inst(o,(u,v,z(u,v)+.10),(0,0,a),.46)
        return True
    if name=='fischo':
        for u,v,a in((-.12,.14,.3),(.12,-.24,.45)):inst(fischst(1),(cx+u*rad,cy+v*rad,z(cx+u*rad,cy+v*rad)+.09+(.03 if v<0 else 0)),(0,0,a),.66*rad/.6*.72)
        return True
    if name=='aubs':
        P=[(x,y*.42) for x,y in kreis(50,.06,3)];K=[scheibe(P,.07,vmat4('aus',rough=.3,sss=.3,coat=.4,bump=.4,bscale=9),(lambda i:lambda x,y,k,q:mix(mix(mix(h('#C89A54'),h('#DDBB7C'),.5+fbm(x,y,i,3)),h('#7E4A1E'),.8*ss(.0,.4,fbm(x+i,y,4,3))),h('#34142C'),ss(.90,.98,k)))(i),(.2,.4,.6,.75,.85,.93),R.uniform(-.08,.08),i) for i in range(4)]
        for j in range(3):
            for i in range(7):x=-1.02+.34*i+(.1 if j==1 else 0);y=-.56+.56*j;inst(K[(i+j)%4],(x,y,z(x,y)+.055+.015*(i%2)),(-.12,.12,pi/2+R.uniform(-.12,.12)),.36)
        return True
    if name=='muschelp':
        K=bau2.nudel_conch();m=vmat4('cfu',rough=.55,sss=.4,coat=.1,bump=.8,bscale=16);Fu=[]
        for i in range(3):
            o=form(m,'ell',(1,.46,.40),.16,1.8,sub=5,seed=i);vcol(o,[mix(mix(h('#F4ECD8'),h('#FFFBF0'),.5+fbm(*w.co,3)),h('#4E7A2E'),.9*ss(.10,.24,fbm(w.co.x*1.6+i,w.co.y*1.6,w.co.z,3,2))) for w in o.data.vertices]);Fu.append(o)
        for j in range(4):
            for i in range(7):
                x=-1.0+.335*i+(.10 if j%2 else -.05);y=-.60+.40*j;a=R.uniform(-.35,.35);q=z(x,y)+.06;inst(K[(i+j)%3],(x,y,q),(0,0,a),.205);inst(Fu[(i*2+j)%3],(x,y,q+.050),(R.uniform(-.1,.1),0,a),.165)
        return True
    if name=='schenkelk':
        K=keule()
        for i,(u,v,a) in enumerate(((-.62,.42,2.6),(.35,.55,3.4),(.05,-.05,2.9),(-.55,-.50,2.2),(.66,-.34,3.0))):inst(K[i%3],(cx+u,cy+v,z(cx+u,cy+v)+.13),(R.uniform(-.2,.2),0,a),.40)
        return True
    if name=='chimis':film(lambda x,y:z(x,y)+.01,[(cx-.2*rad+.15*i*rad,cy+.05*sin(i*2)*rad,.08*rad/.6) for i in range(5)],('#6E7A24','#98993A','#4E5A18'),'sfch',.012);kraut4([(cx+R.uniform(-.28,.42)*rad,cy+R.uniform(-.10,.10)*rad) for _ in range(46)],lambda x,y:z(x,y)+.03,.8);return True
    if name=='kochs':
        m=vmat4('kos',rough=.3,sss=.45,sssr=(.05,.025,.02),coat=.4,bump=.15,bscale=20)
        for i,(u,v) in enumerate(((-.25,.3),(.25,.1),(-.05,-.35),(.3,-.45))):
            nu,nv=60,30;V=[];Fa=[];C=[]
            for a in range(nu+1):
                for b in range(nv+1):p,q=a/nu-.5,b/nv-.5;V.append((p*1.0+.06*sin(q*6+i),q*.62*(1+.15*n3(p*3,i)),.10*abs(sin(p*7+i+q*1.5))+.03*n3(p*5,q*5,i)+.02));C.append(mix(mix(h('#D08478'),h('#DE9E90'),.5+1.2*fbm(p*2,q*2,i,2)),h('#FBEDE6'),ss(.40,.46,q+.03*n3(p*6,i))))
            for a in range(nu):
                for b in range(nv):p=a*(nv+1)+b;Fa.append((p,p+1,p+nv+2,p+nv+1))
            o=mesh(V,Fa,m);vcol(o,C);o.modifiers.new('d','SOLIDIFY').thickness=.014;o.location=(cx+u*rad,cy+v*rad,z(cx+u*rad,cy+v*rad)+.05+.02*i);o.rotation_euler=(0,0,R.uniform(-.6,.6));o.scale=(rad*1.15,)*3
        return True
    return False
def fischst(haut=0):
    fisch_K=[]
    o=form(vmat4('fih' if haut else 'fif',rough=.28 if haut else .32,sss=.4,sssr=(.05,.044,.034),bump=.35,bscale=16,coat=.4),'box',(1,.44,.16),.08,1.5,3.0,6,R.randrange(9));C=[];i=R.randrange(9)
    for w in o.data.vertices:
        x,y,z=w.co;g=abs(((x*3.4+1.5*abs(y+.05)+.55*fbm(x*1.6,y*1.6,i,3))%1)-.5)*2
        if not haut or z<.03:w.co.z-=.018*(1-ss(0,.28,g))*(z>0);c=mix(mix(h('#F2E6D0'),h('#FEF8EC'),.5+fbm(x,y,i,4)),h('#D2A868'),(.55+.40*ss(-.2,.5,fbm(x*1.2,y*1.6,i+4,3.4,4)+.3*ss(.6,1,max(abs(x),abs(y)/.44))))*ss(-.1,.06,z))
        else:c=mix(mix(h('#B8843C'),h('#DDB060'),.5+1.2*fbm(x*2,y*3,i,3)),h('#5E3214'),.8*ss(.05,.45,fbm(x*1.5,y*2,i+3,4,4))+.6*ss(.10,.03,abs(((x*2.2+y*1.1)%1)-.5)))
        C.append(c)
    vcol(o,C);return o
_l4=legauf4
SICHTBAR=1
def legauf5(name,z,cx=0,cy=0,rad=1,f=1.,ell=1,dz=(0,.04)):
    if ausleger(z,cx,cy,rad,name,f):return
    return _l4(name,z,cx,cy,rad,f,ell,dz)
ueberall('legauf',legauf5)
def kaschiert(cx,cy,r,zus):  # Brottasche/Baguette offen mit Füllung
    pass
def chori4(cx,cy,r):
    m=vmat4('brc',rough=.75,bump=.7,bscale=16,sss=.1);a=.35
    for s_,yy,zz,kp in((1,.24,.20,.75),(-1,-.17,.13,-.30)):
        o=form(m,'log',(1.05,.27,.20),.05,1.4,4,6,int(s_)+2);C=[]
        for w in o.data.vertices:
            x,y,z=w.co;inn=z>.03 if 0 else (y*s_<-.06)
            if inn:w.co.y=-.06*s_+.015*n3(x*7,z*9,s_)
            c=mix(mix(h('#D0903E'),h('#E4B266'),.5+fbm(x,y,z,3)),h('#8A4A16'),.7*ss(.05,.4,fbm(x*2,y*2,z+3,3)+.2*max(0,z)));C.append(mix(h('#F0DCB0'),h('#F8EACA'),.5+fbm(x*2,z*3,1,4)) if inn else c)
        vcol(o,C);inst(o,(cx-sin(a)*yy*r*1.2,cy+cos(a)*yy*r*1.2,zz+.02),(kp*.9,0,a),r*.98)
    w=FO('chw','log',(1,.17,.17),('#A84420','#C86434','#6A1E0A'),.5,1,.07,sub=6,coat=.5,rough=.28,bump=.5)[0];inst(w,(cx,cy+.02,.36),(0,0,a),r*1.10);legauf('salat',lambda x,y:.24,cx,cy,r*.34,1.6);return lambda x,y:.36+.19*r if abs(-(x-cx)*sin(a)+(y-cy)*cos(a))<.3*r else .2
def pita4(cx,cy,r):
    for i,(u,v,a) in enumerate(((-.34,.20,.35),(.36,-.22,.25))):
        X,Y=cx+u*r,cy+v*r;s=r*.66
        for k,(kp,zz,dy) in enumerate(((1.05,.30,.18),(.42,.16,-.10))):
            P=[(cos(t),sin(t)) for t in [pi+pi*j/30 for j in range(31)]];P+=[(1-2*j/16,.0) for j in range(1,16)];o=scheibe([(x,y*.95+.42) for x,y in P],.07,vmat4('flp%d'%k,rough=.7,bump=.5,bscale=16,sss=.12),lambda x,y,kk,q,i=i:mix(mix(h('#E2BC80'),h('#F2DCAE'),.5+fbm(x+i,y,1,3)),h('#9A5E24'),.85*ss(.12,.4,fbm(x+i,y,6,4))),woelb=.12,seed=i);inst(o,(X-sin(a)*dy*s*1.2,Y+cos(a)*dy*s*1.2,zz*s/.4+.04),(kp,0,a),s)
        zq=lambda x,y,X=X,Y=Y:.30*s/.4+.10;legauf('salat',lambda x,y:zq(x,y)-.05,X,Y+.05,s*.55,1.8);K=FO('fal','ell',(1,1,.9),('#8A5420','#A8723A','#4E2A0C'),.45,d=.18,sub=5,rough=.7,bump=1,bscale=12)
        for j in range(3):inst(K[j],(X+(j-1)*.50*s*cos(a),Y+.10*s+(j-1)*.50*s*sin(a),zq(0,0)+.03),rr(),.27*s)
        legauf('tomh',lambda x,y:zq(x,y)+.02,X,Y-.02,s*.5,1.2);film(lambda x,y:zq(x,y)+.06,[(X-.2*s,Y,.10*s),(X+.25*s,Y-.02,.12*s)],('#F6F0E2','#FFFDF6'),'sfjo',.02)
    return lambda x,y:.3
def empan4(cx):
    K=[]
    for i in range(3):
        o=form(vmat4('tta',rough=.6,bump=.5,bscale=18,sss=.15),'ell',(1,.9,.36),.04,1.2,sub=6,seed=i);C=[]
        for w in o.data.vertices:
            x,y,z=w.co;auf=i==2 and x>.15
            if auf:w.co.x=.15+.015*n3(y*8,z*8,1)
            if y<0:w.co.y*=.28
            r_=x*x+(max(y,0)/.9)**2
            if r_>.72 and not auf:w.co.z=z*.5+.06*sin(math.atan2(y,x)*24)*ss(.72,.9,r_)
            e=sqrt((y/.88)**2+(z/.35)**2);c=teig_c(x,y,i,'#DDA04A','#EDC27C','#9A5418');C.append(c if not auf else mix(mix(mix(h('#6A3418'),h('#98582E'),.5+1.6*fbm(y*3,z*5,1,2)),h('#F8E08A'),ss(.25,.32,fbm(y*2,z*3,6,2.6,2))),h('#F0D29A'),ss(.74,.80,e)))
        vcol(o,C);K.append(o)
    inst(K[0],(cx-.42,.36,.20),(0,0,.45),.50);inst(K[1],(cx+.42,.30,.20),(0,0,.1),.50);inst(K[2],(cx-.30,-.30,.20),(0,0,-.9),.52);inst(K[2],(cx+.44,-.34,.22),(.1,0,-1.5),.52)
    return lambda x,y:.3
ROL['empan']=empan4
def mini_waehe(x,y,r,was):
    f=dict(a=('#E8C26C','#F4DA96','#A8641E'),s=('#D8BC70','#EAD698','#8A6A2E'))[was];o=disc(lambda a:1.3*(1+.014*sin(24*a)),lambda u,v,t:.06+.22*ss(.87,.93,t)*(1-ss(.985,1,t)*.7)+.07+.02*fbm(u,v,2,3)*(t<.86),vmat4('waem',rough=.7,bump=.5,bscale=18),80,220,(x,y,.06));C=[]
    for w in o.data.vertices:
        u,v=w.co.x,w.co.y;t=B(u,v)/1.3;C.append(mix(mix(mix(h(f[0]),h(f[1]),.5+fbm(u,v,2,4)),h(f[2]),.8*ss(.06,.45,fbm(u,v,7,3.5))),teig_c(u,v),ss(.865,.895,t)))
    vcol(o,C);s=r/1.3;o.scale=(s,s,s)
    if was=='a':
        vor=set(bpy.data.objects);K=apfelsch()
        for rr_,n in((.97,20),(.66,14),(.34,8)):
            for i in range(n):a=i/n*2*pi;inst(K[i%3],(x+cos(a)*rr_*s,y+sin(a)*rr_*s,.06+.19*s),(.5,0,a+pi/2+.25),.25*s)
    else:legauf('spin',lambda u,v:.06+.14*s,x,y,r*.80,3.2);legauf('kaesz',lambda u,v:.06+.16*s,x,y,r*.78,1.2)
    return lambda a,b:.2
def apfelsch():
    P=smoothprof([(-1,-.05),(-.6,.42),(0,.58),(.6,.42),(1,-.05),(.5,-.10),(0,-.12),(-.5,-.10),(-1,-.05)],5)[:-1];return [scheibe(P,.20,vmat4('wap',rough=.28,sss=.5,bump=.2,coat=.45),(lambda i:lambda x,y,k,q_:mix(mix(h('#EBC76E'),h('#F6DE9C'),.5+fbm(x,y,i,2)),h('#9A4E18'),max(.9*ss(.86,1,k)*(y>.2),.75*ss(.62,1.0,abs(x)+.18*fbm(x,y,i+3,3)),.30*ss(.1,.8,fbm(x,y,i+3,1.6)))))(i),seed=i) for i in range(3)]
def aprikh():
    K=[]
    for i in range(4):
        o=form(vmat4('wak',rough=.24,sss=.45,sssr=(.06,.03,.008),coat=.5,bump=.2),'ell',(1,.86,.60),.05,1.2,sub=5,seed=i);C=[]
        for w in o.data.vertices:
            x,y,z=w.co;e=B(x,y/.86)
            if z>.05:w.co.z=.05+.05*(1-e)-.34*max(0,1-(e/.52)**2)+.10*ss(.72,.9,e)*(1-ss(.9,1,e))
            c=mix(mix(h('#F09A26'),h('#F8B850'),.5+fbm(x,y,i,2)),h('#D0661A'),.7*ss(.45,.1,e));c=mix(c,h('#7A3208'),.9*ss(.80,.98,e+.14*fbm(x,y,i+2,3))*(z>-.05));C.append(c)
        vcol(o,C);K.append(o)
    return K
def sied4(cx,cy,r):return tranchen(cx,cy,r*1.1,('#A88468','#C4A488'),'#7A5840',5,.17,.70,mu=lambda a,b,i:mix(mix(h('#A07C62'),h('#C8AA90'),.5+1.2*fbm(a*1.2,b*7,i,2)),h('#F0E2CC'),.8*ss(.28,.4,fbm(a*1.5,b*3,i+4,2))),nm='sie')
def ente4(cx,cy,r):
    z=tranchen(cx,cy,r*1.1,('#C05A4E','#D27C6C'),'#8A4A18',7,.19,.56,mu=lambda a,b,i:mix(mix(mix(h('#BC5248'),h('#D47A6A'),.5+1.2*fbm(a,b*3,i,2)),h('#F2DCB4'),ss(.30,.36,b)),h('#A85A1C'),ss(.45,.50,b)),nm='ent');return z
def arepa4(cx,cy,r):
    m=lambda n,i:FO(n,'cyl',(1,1,.17),('#E6BE64','#F4DA96','#8E4E16'),.55,1,.07,q=4,sub=5,rough=.65,coat=0,bump=.9,bscale=18)[0];L=[(-.36,.26,0),(.34,-.16,.3)]
    for i,(u,v,a) in enumerate(L):
        X,Y=cx+u*r,cy+v*r;s=r*.44;inst(m('brba',i),(X,Y,.14),(0,0,a),s);legauf('avo',lambda x,y:.19,X+.02,Y-.10*r,s*.9,2.0);film(lambda x,y:.24-.16*ss(.85*s,1.15*s,B(x-X,y-Y)),[(X+cos(t)*s*.72,Y+sin(t)*s*.72,.36*s) for t in [j*.9-2.6 for j in range(6)]],('#F0C860','#F8E098','#E0AC48'),'kaza',.035,.2,rough=.18);inst(m('brbb',i),(X-.02,Y+.06*r,.345),(.14,-.05,a+1),s)
    return lambda x,y:.4
def raclk4(cx,cy,r):
    z=bau.knollen(cx,cy,r*.95);legauf4('raclk',lambda x,y:z(x,y)-.02,cx,cy,r*1.05);return lambda x,y:z(x,y)+.05
def forelle4(cx,cy,r):
    o=form(vmat4('for',rough=.22,coat=.6,sss=.15,bump=.25,bscale=60),'log',(1,.25,.15),.02,1,2.4,6,1);C=[]
    for w in o.data.vertices:
        x,y,z=w.co;t=(x+1)/2;k=ss(-.02,.24,t)**.6*(1-.72*ss(.42,.90,t));w.co.y=y*k;w.co.z=z*(.25+.75*k)
        if t>.86:f=ss(.86,1,t);w.co.y=y*(.28+1.5*f);w.co.z=z*.14;w.co.x+=.16*f*(1-.55*(1-min(1,abs(y)/.2)))
        q=y/.25;c=mix(h('#8E8A62'),h('#D8CDA4'),ss(.5,-.5,q));c=mix(c,h('#D89080'),.55*ss(.22,.05,abs(q+.02)));c=mix(c,h('#3E3626'),.8*(n3(x*17,y*17,3)>.34)*(q>-.1));c=mix(c,h('#A8642A'),.75*ss(.05,.4,fbm(x*2,y*3,4,3)));c=mix(c,h('#5A4A36'),.5*ss(.25,.22,t)*ss(.20,.23,t));C.append(c)
        if B(t-.085,(y-.02)*.55)<.016 and z>0:C[-1]=h('#F4F0E4') if B(t-.085,(y-.02)*.55)>.008 else h('#14120E')
    vcol(o,C);inst(o,(cx,cy,.21),(0,0,.25),r*1.12);film(lambda x,y:.06,[(cx+.2*r,cy-.4*r,.2*r),(cx-.35*r,cy-.42*r,.22*r),(cx+.6*r,cy-.1*r,.16*r)],('#C8922E','#E0B450'),'sfbf',.008,0,rough=.05);return lambda x,y:.30 if B((x-cx)/1.0,(y-cy-.25*(x-cx))/.3)<r*.9 else .09
bau.BIG.update({'chori':chori4,'pita':pita4,'sied':sied4,'ente':ente4,'arepa':arepa4,'raclk4':raclk4,'forelle':forelle4,'waeha':lambda x,y,r:mini_waehe(-.78,.12,.84,'a'),'waehs':lambda x,y,r:mini_waehe(.86,-.06,.84,'s'),'spargw':None,'pommesn':lambda x,y,r:bau.pom(x,y,r)})
bau.BIG.pop('spargw')
_teil5=bau2._teil
def teil5(s,x,y,r):
    return teil_alt(s,x,y,r)
def mitbeilage(f,pos=(.66,-.50,.32)):
    def g(s):
        q=s.split('|');f(q[0].strip().rstrip(';'))
        for p in q[1:]:
            p=p.strip()
            if p=='brot':brot(1.05,-.92,3,'brot',.06,.40,.3,(.14,.09))
            else:
                vor=set(bpy.data.objects);teil(p,0,0,pos[2]);bpy.context.view_layer.update();T=Matrix.Translation((pos[0],pos[1],.26))
                for o in bpy.data.objects:
                    if o not in vor and o.location.z>-20 and not o.parent:o.matrix_world=T@o.matrix_world
    return g
bau.BAUARTEN['M']=mitbeilage(bau.M)
def Pf4(s):
    q=[p.strip() for p in s.split(';')]+['','','',''];bau.Pf(';'.join(q[:3]))
    if q[0]=='oeli':
        b=[x for x in bpy.data.materials['pfs'].node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0];b.inputs['Alpha'].default_value=.38
        for o in bpy.data.objects:
            if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name=='pfs':
                for v in o.data.vertices:v.co.z=.245+.006*fbm(v.co.x,v.co.y,1,2,2)+.03*ss(1.28,1.385,B(v.co.x,v.co.y))
                for d in o.data.color_attributes['Col'].data:d.color=(*h('#E0A436')[:3],1)
    if q[3]=='brotb':brot(1.25,-1.05,3,'bag',.06,.42,.3,(.15,.09))
bau.BAUARTEN['I']=Pf4
def Wa4(s):
    q=[p.strip() for p in s.split(';')]+['','','',''];bau.Wa(';'.join([q[0],'-' if q[1] in('apfel','aprik') else q[1],q[2]]))
    if q[1]=='apfel':
        K=apfelsch()
        for r,n,zz in((.96,26,.20),(.68,19,.215),(.40,11,.23),(.14,5,.245)):
            for i in range(n):a=i/n*2*pi;inst(K[i%3],(cos(a)*r,sin(a)*r,zz),(.55,0,a+pi/2+.25),.235)
    elif q[1]=='aprik':
        P=smoothprof([(-1,-.02),(-.62,.44),(0,.62),(.62,.44),(1,-.02),(.55,-.10),(0,-.06),(-.55,-.10),(-1,-.02)],5)[:-1];K=[scheibe(P,.34,vmat4('wak',rough=.22,sss=.45,sssr=(.06,.03,.008),coat=.5,bump=.2),(lambda i:lambda x,y,k,q_:mix(mix(mix(h('#F09A28'),h('#F8B654'),.5+fbm(x,y,i,2)),h('#D2601A'),.6*ss(.2,.55,y)),h('#6A2C0A'),max(.9*ss(.70,1,abs(x)+.25*fbm(x,y,i,3)),.5*ss(.9,1,k)*(y>.2))))(i),seed=i) for i in range(4)]
        for r,n,zz in((.97,25,.22),(.70,18,.23),(.42,11,.24),(.15,5,.25)):
            for i in range(n):a=i/n*2*pi+R.uniform(-.03,.03);inst(K[i%4],(cos(a)*r,sin(a)*r,zz),(.75,0,a+pi/2+.45),R.uniform(.19,.215))
    if q[3]:
        vor=set(bpy.data.objects);o=lathe(smoothprof([(0,.02),(.40,.02),(.62,.12),(.74,.34),(.76,.36),(.73,.36),(.60,.16),(.38,.06),(0,.06)],5),vmat4('sak',rough=.35,coat=.4),120,loc=(1.35,-.95,0));vcol(o,[h('#EDE9E0')]*len(o.data.vertices));legauf('salat',lambda x,y:.24,1.35,-.95,.56,2.2)
bau.BAUARTEN['W']=Wa4
_gr2=bau.BAUARTEN['G']
def Gr4(s):
    if s.strip() in('ziegen','spana'):return _gr2(s)
    if s.strip()!='cholera':return bau.Gr(s)
    table();formr('weiss');zf=lambda x,y:.42+.05*(1-(abs(x)/1.35)**4)*(1-(abs(y)/.93)**4)+.012*fbm(x,y,2,3,4)
    gi=lambda x,y:max(ss(.05,.025,abs(((x*1.7+y*1.2)%1)-.5)-.0),ss(.05,.025,abs(((x*1.7-y*1.2)%1)-.5)))
    offen=lambda x,y:ss(.02,.06,x-.42+.03*n3(y*6,1))*ss(.02,.06,-y-.05+.03*n3(x*6,3))
    def col(x,y):
        t=mix(mix(h('#D8963E'),h('#EBBE74'),.5+fbm(x,y,2,4)),h('#8A4814'),.9*ss(.0,.4,fbm(x,y,7,3.2)+.25*gi(x,y)+.3*ss(.8,1,max(abs(x)/1.35,abs(y)/.93))));return mix(t,h('#E8C878'),offen(x,y))
    rf(2.68,1.84,lambda x,y:zf(x,y)-.02*gi(x,y)*(1-offen(x,y))-.13*offen(x,y),col,vmat4('teig4',rough=.55,bump=.5,bscale=18),240,170)
    for n,mm in(('lauch',1.3),('kart',1.4),('apfel',1.0),('kaesz',1.6)):legauf(n,lambda x,y:.30,.90,-.50,.36,mm*3)
bau.BAUARTEN['G']=Gr4
def Tcrev4():
    K=[];m=vmat4('crv',rough=.22,sss=.5,sssr=(.05,.03,.02),coat=.55,bump=.12,bscale=20)
    for q in range(3):
        n,k=54,18;v=[];fa=[];C=[];Rb=.15
        for i in range(n+1):
            t=i/n;a=-.3+4.1*t;rb=Rb*(1-.28*t);seg_=abs(((t*7.0)%1)-.5)*2;r=(.072*ss(-.02,.10,t)*(1-.62*ss(.25,.86,t))+.006*seg_)*(1 if t<.9 else 1)
            fl=ss(.88,1,t)
            for j in range(k):
                b=j/k*2*pi;y,z=cos(b)*r*(1-.5*fl),sin(b)*r*(1+1.9*fl)*.92;d=rb+y;v.append((cos(a)*d,sin(a)*d,z));g=mix(h('#F6D2B4'),h('#EE9468'),ss(.25,.75,seg_*.8+.35*fbm(t*6,b,q,1,2)+.25*max(0,cos(b))));g=mix(g,h('#D24A1E'),ss(.84,.94,t));C.append(g)
        for i in range(n):
            for j in range(k):a=i*k+j;b=i*k+(j+1)%k;fa.append((a,b,b+k,a+k))
        fa+=[tuple(range(k))[::-1],tuple(range(n*k,n*k+k))];o=mesh(v,fa,m);vcol(o,C);o.location=(0,0,-50);K.append(o)
    return K
I['champ']=(Tchamp,26,.23,(.115,.155),.7)
def risobett4(F,cx=0,cy=0,rad=1.18,basis=.33):
    z=lambda x,y:basis+.13*max(0,1-B(x-cx,y-cy)**2/1.0)**1.0+.030*fbm(x,y,2,2.6,3)+.016*n3(x*9,y*9,2)-(.035*max(0,1-abs(B(x+.9,y+1.1)-1.05)/.13))
    bett('rib',None,lambda x,y,t:z(x,y)+.004,(F[0],F[1],F[0]),sss=.35,rough=.22,coat=.5,bump=.15);K=[form(mat('rik',[F[0],F[1],F[1]],rough=.26,sss=.12,sssr=(.015,.012,.008),scale=1.2,coat=.4,rnd=.07,fleck=.05),'ell',(1.6,.95,.9),.08,1,sub=2,seed=i) for i in range(4)]
    for _ in range(3600):a=R.random()*6.28;d=rad*sqrt(R.random());x,y=cos(a)*d,sin(a)*d;inst(R.choice(K),(x,y,z(x,y)+R.uniform(-.020,.006)),(R.uniform(-.3,.3),R.uniform(-.35,.35),R.random()*6.28),R.uniform(.021,.026))
    return z
ueberall('risobett',risobett4)
_sal=bau.BIG['saltim']
def saltim4(x,y,r):film(lambda a,b:.06,lappen(5,x,y,r*.75,.8,.3,(.16,.24)),SAUCEN['wein'],'sfwe',.02);return _sal(x,y,r)
def saltim4(x,y,r):
    film(lambda a,b:.055,lappen(6,x,y-.05*r,r*.72,.8,.28,(.15,.22)),('#C8A05A','#DDBE80','#A87C3A'),'sfwe',.010,0,rough=.12);K=FO('sal','ell',(1,.68,.075),('#C08A56','#D8AE7C','#7E4618'),.5,3,.20,1.6,sub=5,rough=.34,coat=.4,bump=.6);L=[(-.34,.30,.13,.4,.50),(.34,.10,.14,.1,.50),(-.05,-.38,.15,.25,.52)];fest(K,x,y,r,L);B4=leafmesh(mat('sab',['#4A6438','#6F8A56','#8FA574'],rough=.6,sss=.15,scale=5,bump=.6,bscale=40,fleck=.15),.30,.075,.5,.2,.012)
    for i,(u,v,zz,a,s_) in enumerate(L):
        vor=set(bpy.data.objects);bau.rschinken(x+u*r,y+v*r,zz+.045*r/.6,a,.46*r/.6,i*9+2);o=[o for o in bpy.data.objects if o not in vor][0];o.scale=(o.scale[0],o.scale[1]*.9,o.scale[2]*.38);inst(B4,(x+u*r,y+v*r,zz+.10*r/.6),(0,-.05,a+.5),.85*r/.6)
    return lambda a,b:.25
bau.BIG['saltim']=saltim4
def risob4(x,y,r):
    w=wob(r,.05,x*3);zf=lambda u,v:.055+.15*max(0,1-(B(u-x,v-y)/r)**2.2)**.75+.014*fbm(u,v,2,4,3);o=disc(w,lambda u,v,t:zf(u+x,v+y)-.02*t**8,vmat4('rib',rough=.22,sss=.35,coat=.5,bump=.15),60,160,(x,y,0));vcol(o,[mix(h('#EBD6A6'),h('#F6E8C4'),.5+fbm(v.co.x,v.co.y,2,5)) for v in o.data.vertices]);K=[form(mat('rik',['#F0E0B8','#FBF2D8'],rough=.26,sss=.12,sssr=(.015,.012,.008),scale=1.2,coat=.4,rnd=.07,fleck=.05),'ell',(1.6,.95,.9),.08,1,sub=2,seed=i) for i in range(4)]
    for _ in range(int(3300*r*r)):a=R.random()*6.28;d=r*.96*sqrt(R.random());u,v=x+cos(a)*d,y+sin(a)*d;inst(R.choice(K),(u,v,zf(u,v)+R.uniform(-.016,.006)),(R.uniform(-.3,.3),R.uniform(-.3,.3),R.random()*6.28),R.uniform(.019,.023))
    return zf
bau.BIG['risob']=risob4
_creme=teile.creme
def creme4(x,y,z,r,ho,F=('#F3EBDA','#FFFBF0'),name='jog',*a,**k):
    o=_creme(x,y,z,r,ho,F,name,*a,**k)
    if name=='nfchimi':
        vcol(o,[mix(mix(h('#56661E'),h('#8A9238'),.5+1.6*fbm(w.co.x,w.co.y,1,16)),h('#A87A24'),.6*ss(.2,.4,fbm(w.co.x,w.co.y,5,9))) for w in o.data.vertices]);kraut4([(x+u,y+v) for u,v in poisson(90,r*.85,.03)],lambda a,b:z+ho,.7);streu(I['chili'][0](),12,r*.8,.08,lambda a,b:z+ho,(.5,.7),1,(0,.01),x,y)
    return o
ueberall('creme',creme4)
I['crev']=(Tcrev4,24,.25,(.95,1.2),.45)
# ---------- Blattsalat, Broccoli, Kräutersauce
def blatt4(nm,F,L=1,Wd=.5,sd=0,wel=.13,rippe='#E6EEC4'):
    nu,nv=44,26;V=[];Fa=[];C=[]
    for a in range(nu+1):
        u=a/nu;b_=Wd*(.18+.95*sin(pi*min(1,u*.92+.04))**.7*(.45+.55*u))*(1 if u<.97 else .8)
        for b in range(nv+1):
            w=(b/nv-.5)*2;e=abs(w)**2.4;ran=1+.10*n3(u*9,w*3,sd);x=u*L+.10*e*sin(w*9+sd)*(u>.75);y=w*b_*ran;z=.20*sin(u*2.4+sd*.3)*L*.6+.16*w*w*b_+wel*e*sin(u*26+sd*3+2*n3(u*4,w,sd))+.03*fbm(u*3,w*2,sd,2);V.append((x-.5*L,y,z))
            c=mix(h(F[0]),h(F[1]),.5+1.1*fbm(u*2,w*2,sd,3));c=mix(c,h(F[2]),.55*ss(.45,.0,u)+.25*ss(.5,0,abs(w)));c=mix(c,h(rippe),.85*ss(.10,.03,abs(w)/(1.15-u*.8))+.35*ss(.10,.03,abs(((abs(w)*1.3-u*3.2)%1)-.5)*.9)*(abs(w)<.8));C.append(c)
    for a in range(nu):
        for b in range(nv):p=a*(nv+1)+b;Fa.append((p,p+1,p+nv+2,p+nv+1))
    o=mesh(V,Fa,vmat4(nm,rough=.30,sss=.35,sssr=(.02,.035,.008),bump=.25,bscale=16,coat=.35));vcol(o,C);o.location=(0,0,-50);return o
def Tsalat4():return [blatt4('bl4',[('#4E8A22','#78B03A','#CFE08E'),('#3E7A1E','#6AA434','#BCD67A')][i%2],.62,.27,i*1.7,.045) for i in range(6)]
I['salat']=(Tsalat4,15,.24,(.62,.95),.75);bau.Tblattk=bau2.Tblattk=Tsalat4
I['nuessli']=(lambda:[blatt4('ns4',('#2E6A1C','#4E8E30','#8CB45A'),.24,.085,i*1.3,.004,'#A8C878') for i in range(4)],110,.07,(.7,1.1),.9)
def salat4(cx,cy,r,n=60,z=.2,L=.5,W=.2,**k):streu(Tsalat4(),int(34*r*r),r*.98,.20,lambda x,y:z+.10*max(0,1-B(x-cx,y-cy)**2/r**2),(.65,.95),.6,(-.04,.06),cx,cy)
ueberall('salat',salat4)
def broc4(x,y,z,s,rot,seed,w=0,nk=210):
    F={0:('#4A8430','#74A848','#A6C870'),1:('#F4DFAE','#FBEDCA','#EACB8A'),2:('#F2DCA8','#FBEBC6','#B87E38')}[w];nm='br4%d'%w
    if nm not in AKT_K or AKT_K[nm][0].name not in bpy.data.objects:
        kn=form(vmat4(nm,rough=.6,sss=.2 if w==0 else .03,sssr=(.02,.03,.01),bump=.9 if w==0 else .06,bscale=60,coat=.05),'ell',(1,1,.86),.10,2.4,sub=4);KN=[]
        vcol(kn,[mix(mix(h(F[0]),h(F[1]),ss(-.5,.9,v.co.z)),h(F[2]),.6*ss(.15,.5,fbm(*v.co,3))*(v.co.z>0)) for v in kn.data.vertices]);st=form(vmat4(nm+'s',rough=.4,sss=.4,coat=.3,bump=.2),'log',(1,.30,.30),.06,1.4,5,4);vcol(st,[mix(h('#A8C86E') if w==0 else h('#EFE6C8'),h('#D2E2A4') if w==0 else h('#FAF6E4'),.5+fbm(*v.co,2)) for v in st.data.vertices]);ko=ico(vmat4(nm+'k',rough=.65,sss=.15,bump=0),1,0,1);vcol(ko,[mix(h(F[0]),h(F[1]),.35+.6*ss(-1,1,v.co.z)) for v in ko.data.vertices]);ko.location=(0,0,-50);AKT_K[nm]=(kn,st,ko)
    kn,st,ko=AKT_K[nm];rr_=random.Random(seed*13+int(x*999));M_=Matrix.Translation((x,y,z+.10*s))@Euler(rot if hasattr(rot,'__len__') else (0,0,rot)).to_matrix().to_4x4()@Matrix.Scale(s*.82,4)
    def put(o,T):p=bpy.data.objects.new('i',o.data);link(p);p.matrix_world=M_@T
    put(st,Matrix.Translation((0,0,-.05))@Matrix.Rotation(pi/2,4,'Y')@Matrix.Scale(.30,4))
    for i in range(15):
        t=(i+.5)/15;th=math.acos(1-t*.92);a=i*2.399+rr_.random()*.4;d=Vector((sin(th)*cos(a),sin(th)*sin(a),cos(th)*.72));c=Vector((0,0,.22))+d*.30;k=rr_.uniform(.125,.165);put(kn,Matrix.Translation(c)@d.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Scale(k,4))
        if i%2==0:put(st,Matrix.Translation(c*.55+Vector((0,0,.03)))@d.to_track_quat('X','Z').to_matrix().to_4x4()@Matrix.Diagonal((.17,.13,.13,1)))
        for j in range(26 if w==0 else 0):
            e=Vector((rr_.gauss(0,1),rr_.gauss(0,1),abs(rr_.gauss(.4,1)))).normalized();e=(d.to_track_quat('Z','Y')@e);put(ko,Matrix.Translation(c+e*k*.97)@Matrix.Scale(rr_.uniform(.016,.026),4))
AKT_K={};ueberall('broc',broc4)
def napf_chimi():pass
def Ttomw():
    P=smoothprof([(-1,.02),(-.72,.48),(0,.74),(.72,.48),(1,.02),(.5,-.06),(0,-.02),(-.5,-.06),(-1,.02)],5)[:-1];K=[]
    for i in range(4):
        def c(x,y,k,q,i=i):
            g=mix(h('#CC4424'),h('#DE6A44'),.5+fbm(x*2,y*2,i,2));g=mix(g,h('#E8A048'),.8*ss(.02,.25,fbm(x*3+i,y*3,i,3,3))*(abs(y-.22)<.22)*(abs(x)<.66));return mix(g,h('#A81C0C'),ss(.84,.93,k)*(y>.05))
        K.append(scheibe(P,.50,vmat4('tmw',rough=.16,sss=.4,sssr=(.05,.02,.008),coat=.6,bump=.12),c,seed=i))
    return K
I['tomw']=(Ttomw,26,.22,(.115,.15),.9)
I['fetaw']=(lambda:FO('few','box',(1,.92,.80),('#F2ECDC','#FDFAF0','#E8DCC0'),.15,n=5,q=14,d=.05,rough=.75,coat=0,bump=1,bscale=14),20,.27,(.075,.095),pi)
I['erbsli']=(lambda:[ico(mat('erb',['#4E7A26','#6E9A38','#86AC4C'],rough=.28,sss=.25,sssr=(.03,.05,.015),scale=1,coat=.45,rnd=.15,bump=.15,bscale=5),3,.12,1.2,(1,1,.95),i) for i in range(3)],110,.08,(.036,.044),pi)
_th=bau.tomhalb
def Tjak():
    K=[]
    for i in range(3):
        o=form(vmat4('jak',rough=.28,sss=.45,sssr=(.05,.042,.03),coat=.45,bump=.4,bscale=14),'cyl',(1,1,.62),.05,1.3,8,5,i);C=[]
        for w in o.data.vertices:
            x,y,z=w.co;r_=B(x,y);t=ss(.35,.56,z)*(.85+.4*fbm(x+i,y,1,2));c=mix(mix(h('#F2E4CA'),h('#FCF4E4'),.5+fbm(x,y,z,2)),h('#D9923C'),t);C.append(mix(c,h('#8E4A16'),.8*t*ss(.0,.35,fbm(x+i,y,4,4)+.35*ss(.6,1,r_))))
        vcol(o,C);K.append(o)
    return K
def Ttomsch():
    K=[];P=kreis(70,.03,2)
    for i in range(4):
        def c(x,y,k,q,i=i):
            a=math.atan2(y,x);d=B(x,y);w=abs(((a/(2*pi)*5+i*.3)%1)-.5)*2;g=mix(h('#D8492A'),h('#E8704A'),.5+fbm(x*2,y*2,i,2));kam=ss(.62,.50,w*(.55+.5*d))*ss(.24,.34,d)*ss(.82,.72,d);g=mix(g,h('#E89A3C'),.85*kam);g=mix(g,h('#F6DC98'),kam*(n3(x*11,y*11,i)>.28));return mix(g,h('#B01E0E'),ss(.90,.97,k))
        K.append(scheibe(P,.10,vmat4('toh',rough=.30,sss=.4,sssr=(.05,.02,.008),coat=.4,bump=.2),c,(.15,.3,.45,.6,.75,.88,.95),seed=i))
    return K
I['tomsch']=(Ttomsch,)+tuple(I['tomsch'][1:])
ROL['rahmsp']=lambda cx:rollen4(cx,0,[(-.14,.24,.26,-.40),(.02,-.28,.26,-.48)],'rolomel',(1,.42,.32),teigr(EI),bunt(('#4E7A30','#86A458','#F0E8CC')),.74,(-9,.50),(('spin',9),),rough=.45,coat=.15)
I['jakob']=(Tjak,9,.42,(.14,.17),.12)
def puffer4(cx,cy,r):
    for u,v,zz in((-.34,.26,.06),(.34,.20,.06),(-.28,-.34,.07),(.16,-.12,.17)):roesti4(cx+u*r,cy+v*r,r*.43,zz,.085)
    return lambda x,y:.25
def bratwz(cx,cy,r):
    film(lambda x,y:.055,lappen(7,cx,cy-.05*r,r*.85,.75,.3,(.17,.25)),('#5E3212','#84501F','#4A260E'),'sfzw',.035);K=FO('brw','log',(1,.19,.19),('#B87038','#CE9058','#5E2A0E'),.5,3,.05,sub=6,bi=.16,coat=.5,rough=.28,bump=.25);z=fest(K,cx,cy,r,[(0,.24,.21,.25,1.0),(.05,-.20,.21,.36,1.0)])
    m=[form(mat4('rzz',['#A8642A','#D09A54','#E8C88C'],rough=.2,sss=.3,scale=1.2,coat=.5,rnd=.2),'box',(1,.16,.07),.25,1.2,4,3,i,biege=R.uniform(-.6,.6)) for i in range(6)]
    zz=lambda x,y:.10 if abs(-(x-cx)*.3+(y-cy-.02))>.38*r else .20+.17*r;streu(m,70,r*.72,.06,zz,(.09,.15),.35,(0,.03),cx,cy,ell=.8);return z
bau.BIG.update({'puffer':puffer4,'bratwz':bratwz})
# ---------- Kamera, Teller, Rezeptabgleich
_ker=bau3.keramik
def keramik4(prof,ton,art,seg=220,nm=''):
    o=_ker(prof,ton,art,seg,nm)
    if nm=='f':o.scale=(.86,.86,.95)
    return o
bau3.keramik=keramik4
for k,(a,b,c) in list(SICHT.items()):
    f={'M':.86,'K':.82,'B':.82,'T':.64,'H':.80,'F':.95,'Z':.94,'O':.90,'W':.92,'G':.90,'I':.93,'S':.86,'L':.84}.get(k,.75);SICHT[k]=(a,b,(c[0]*f,c[1]*f))
_ges=bau3.geschirr
def geschirr4(name,art,sp):
    G=_ges(name,art,sp)
    if art=='S':G['form']=1
    n=(name+' '+sp).lower()
    if G['ton']=='rose':G['ton']='creme'
    if re.search('dorsch|zander|jakob|risotto|kohlrabi|spargel|ricotta|gorgonzola',n) and art in'ARNM':G['ton']=Q.choice(['rauch','salbei','anth','grau']);G['tisch']=Q.choice(['hell','holz'])
    elif G['ton']=='sand' :G['ton']=Q.choice(['grau','weiss','creme'])
    if re.search('tomate|curry|kürbis|rüebli|chili|ragu',n) and Q.random()<.35:G['ton']='rauch'
    return G
bau3.geschirr=geschirr4;_anr=bau3.anrichten
from fertig import name as slug
WO=json.load(open('/home/claude/wochenmenue-daten/woche.json'))['rezepte'];ZUT={}
for r in WO.values():ZUT.setdefault(slug(r['titel']),json.dumps(r,ensure_ascii=False).lower())
PRUEF={'peterli':'peterli|petersil|kräuter|koriander','schnitt':'schnittlauch|kräuter','zitrone':'zitron','limette':'limett|zitron','limettes':'limett|zitron','fruehl':'frühlingszw|lauchzw|bundzw','sesam':'sesam','pinien':'pinien','parm':'parmesan|sbrinz|grana|pecorino','kapern':'kaper','oliv':'olive','chili':'chili|peperoncin','mandel':'mandel','kerne':'kern','radi':'radies','salbei':'salbei','nuss':'nuss|nüss','spross':'spross','corn':'gurk|cornich','rosin':'rosin|sultan|weinbeer','feta':'feta','erdn':'erdn','speck':'speck|lardon','knobl':'knobl','basil':'basilikum(?! getr)','basilk':'basilikum(?! getr)','mais':'mais','champ':'champi|pilz','rotk':'rotk|blaukab','kabis':'kabis|kohl','avo':'avocado','tomh':'tomate','gurk':'gurke','salat':'salat','erbsli':'erbs','rueb':'rüebli|karott|möhr','ruest':'rüebli|karott','brocc':'brocco','crout':'crouton|croûton|brot','apfel':'apfel|äpfel','beeren':'beere','ei':r'\bei\b|eier','spiegelei':'ei','banan':'banan','orange':'orange'}
def pruefe(name,sp,art="A"):
    "nur Zutaten zeigen, die im Rezept stehen"
    z=ZUT.get(slug(name))
    if not z:return sp,[]
    weg=[]
    def t(m):
        k=m.group(1)
        if art in 'NSEKRMBGIWZ' and m.start()<(sp+';').index(';'):return m.group(0)
        if k in PRUEF and not re.search(PRUEF[k],z):weg.append(k);return m.group(0)[0] if m.group(0)[0] in '+' else ''
        return m.group(0)
    s=re.sub(r'(?<![:\w])([a-z]+\d?)(\*[\d.]+)?(?=[\s+|;]|$)',t,sp) if sp else sp;return s,weg
bau.FORM.update(weiss=['#E6E3DC','#F4F1EB'],blau=['#9AA6AA','#B0BABD'],gruen=['#A4AE9C','#BAC3B2'],rot=['#DAD4C8','#E8E4DA'])
def alle4():
    L={}
    for k,v in lade().items():
        sp,_=pruefe(k,v[2:],v[0]);sp=re.sub(r'\+(?=\s*(\||$))','',sp);sp='|'.join(p for p in sp.split('|') if p.strip()) if v[0]=='A' else sp
        L[k]=(v[0],(lambda a,b:lambda:bau.BAUARTEN[a](b))(v[0],sp))
    for t,f in FEST.items():
        if t not in lade():L[t]=(FA.get(f,'-'),getattr(zwanzig,f,None) or getattr(g2,f))
    return L
if __name__=='__main__':
    L=alle4();q=sys.argv[1];W=sys.argv[2:]
    if q=='p':
        for k,v in lade().items():
            w=pruefe(k,v[2:],v[0])[1]
            if w:print(slug(k),w)
        sys.exit()
    os.makedirs('neu4',exist_ok=True);t=list(L)
    if W:t=[x for x in t if any(w.lower()==slug(x) for w in W)]
    for k in t:
        f='neu4/'+{'v':'v_','f':'f_','t':'t_'}[q]+slug(k)+'.png'
        if q in 'ft' and os.path.exists(f):continue
        t0=time.time();_fn[0]=0;_TINT[0]=None;AKT_K.clear()
        try:K=bau3.anrichten(k,*L[k]);scene4(f,*{'v':(480,320,12),'t':(300,200,6),'f':(810,540,24)}[q],**K);print('ZEIT',slug(k),round(time.time()-t0),flush=True)
        except Exception:print('FEHLER',k,traceback.format_exc()[-900:],flush=True)
