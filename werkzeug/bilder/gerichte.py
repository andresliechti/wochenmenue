from koch import *
def basil(x,y,z,rz,s=1,tilt=.25,k=0):
    o=[leafmesh(M_basil(),.42,.15,.7,.35,.012,k)][0];o.location=(x,y,z);o.rotation_euler=(R.uniform(-.25,.25),-tilt,rz);o.scale=(s,s,s)
def petersilie(pts,zf,n=3):
    L=[leafmesh(M_pars(),.10,.032,.8,.5,.006,k,'p') for k in range(4)]
    for x,y in pts:
        a=R.random()*6.28
        for i in range(n):
            b=a+(i-1)*.85;o=inst(L[R.randrange(4)],(x+cos(b)*.035,y+sin(b)*.035,zf(x,y)+R.uniform(.012,.035)),(R.uniform(-.4,.4),R.uniform(-.5,.1),b),R.uniform(.7,1.15))
def bolognese():
    table('holz');cloth(('#8A3B2C','#A24C39'),(-2.0,-.6),.35);plate();fork((1.95,-.1,0),1.45,.95)
    Mn=mat('nudel',['#E59F2E','#F3BC4C','#F9D070'],rough=.34,sss=.25,sssr=(.06,.035,.012),scale=3,coat=.35,bump=.05)
    H=lambda r: .10+.44*max(0,1-(r/1.0)**2.1)
    P=[]
    for i in range(330):
        L=i/330;off=R.uniform(0,.30);k=R.random()*2*pi;ox,oy=cos(k)*off,sin(k)*off;q=R.uniform(.12,.97-off);a=R.random()*2*pi;sp=R.uniform(1.6,4.2)*R.choice([1,-1]);tl=R.uniform(-.16,.16);ph=R.random()*6.28;dr=R.uniform(-.22,.22);p=[];n=int(6+abs(sp)*5)
        for j in range(n+1):
            t=j/n;u=a+sp*t;r=q+dr*(t-.5);x=ox+cos(u)*r;y=oy+sin(u)*r;rr_=sqrt(x*x+y*y)
            z=H(rr_)*(.35+.65*L)+.035*sin(u*2.3+ph)+tl*r*sin(u+ph)*.6
            p.append((x,y,max(.085+.0*rr_,z)))
        P.append(p)
    for i in range(9): # lose Enden
        a=R.random()*6.28;p=[];r0=R.uniform(.75,.9)
        for j in range(9): t=j/8;u=a+t*1.5;r=r0+.22*sin(t*pi);p.append((cos(u)*r,sin(u)*r,.115+.03*sin(t*9)))
        P.append(p)
    curve(P,Mn,.0235,4)
    Ms=mat('sauce',['#8A1606','#B92A0C','#D9480F'],rough=.2,sss=.2,sssr=(.05,.012,.006),scale=7,bump=.5,bscale=16,coat=.5)
    rs=lambda a:.66+.10*sin(a*3+1)+.07*sin(a*5)+.05*sin(a*9+2)
    top=lambda x,y,t:.545+.16*(1-t**2.4)-.30*t**5+.05*n3(x,y,1,5)+.022*n3(x,y,4,13)
    disc(rs,top,Ms,70,200)
    Mh=[mat('hack%d'%i,c,rough=.45,scale=5,bump=.7,bscale=12,coat=.55,rnd=.3) for i,c in enumerate((['#5E1F0E','#8A3518','#A84E28'],['#7E1C0A','#A92F12','#C64A20']))]
    B=[ico(Mh[i%2],3,.8,1.5,(1,R.uniform(.7,1),R.uniform(.6,.9)),i) for i in range(9)]
    for x,y in poisson(330,.68,.045):
        a=math.atan2(y,x);t=min(1,sqrt(x*x+y*y)/rs(a));
        if t<.97: inst(R.choice(B),(x,y,top(x,y,t)+.006),rr(),R.choice([.03,.038,.045,.055,.065]))
    Mt=mat('tom',['#A81B08','#D0330F','#E4551E'],rough=.18,sss=.4,sssr=(.06,.015,.006),scale=5,coat=.6)
    T=[ico(Mt,3,.5,1.3,(1,.7,.55),20+i) for i in range(4)]
    for x,y in poisson(16,.55,.2): inst(R.choice(T),(x,y,top(x,y,sqrt(x*x+y*y)/.6)+.02),rr(.5),R.uniform(.05,.085))
    Mr=mat('rueb',['#D9650F','#EE8526'],rough=.3,sss=.3,coat=.4)
    C=ico(Mr,2,.2,1,(1,.9,.8),40)
    for x,y in poisson(14,.55,.18): inst(C,(x,y,top(x,y,sqrt(x*x+y*y)/.6)+.02),rr(),R.uniform(.024,.036))
    Mp=mat('parm',['#F7E3A8','#FFF4D2'],rough=.6,sss=.15,sssr=(.02,.015,.008),bump=.3)
    K=ico(Mp,2,.6,1.4,(1.7,.35,.25),50);K2=ico(Mp,2,.6,1.4,(1,.8,.6),51)
    for x,y in poisson(230,.7,.025):
        d=sqrt(x*x+y*y);inst(R.choice([K,K2]),(x,y,(top(x,y,d/.6) if d<.6 else H(d)+.03)+.035),rr(.5),R.uniform(.012,.028))
    basil(-.13,.02,.84,2.5,1.3,.3,1);basil(.14,.05,.85,.55,1.25,.3,2);basil(.02,-.15,.82,-1.25,1.05,.25,3);basil(.01,.03,.90,1.6,.5,.5,4)
def ei(x,y,z,s=1,seed=0):
    Mw=mat('eiweiss',['#F4EEDF','#FFFCF4','#FFFFFF'],rough=.24,sss=.6,sssr=(.05,.04,.03),scale=4,coat=.4,bump=.12,bscale=9)
    My=mat('dotter',['#F08A00','#FA9F0A','#FFB01E'],rough=.12,sss=.5,sssr=(.08,.035,.004),scale=2,coat=1)
    rf=lambda a:.31*(1+.16*sin(2*a+seed)+.10*sin(3*a+seed*2.3)+.06*sin(5*a+seed*1.7)+.03*sin(9*a+seed))
    zf=lambda u,v,t:.052*(1-t**5)+.028*max(0,1-(sqrt(u*u+v*v)/.22)**2)+.02*n3(u+seed,v,0,8)-.02*t**8
    o=disc(rf,zf,Mw,40,110,(x,y,z));o.scale=(s,s,s)
    yk=disc(lambda a:.135,lambda u,v,t:.098*sqrt(max(0,1-t*t*.98)),My,24,60,(x+.02*sin(seed),y+.02*cos(seed),z+.045*s));yk.scale=(s,s,s)
def shakshuka():
    table('dunkel');cloth(('#C9BCA3','#DCD1BB'),(-2.05,-.7),.3)
    Mg=mat('guss',['#121212','#1D1C1B'],rough=.42,scale=20,bump=.35,bscale=60,spec=.5)
    lathe(smoothprof([(0,.07),(1.2,.07),(1.34,.12),(1.42,.36),(1.47,.385),(1.51,.36),(1.46,.16),(1.38,0),(.9,0)]),Mg)
    curve([[(1.4,.12,.27,1.6),(1.75,.16,.29,1.1),(2.3,.22,.31,1.15),(2.9,.29,.33,1.5),(3.1,.31,.33,1.1)]],Mg,.12,5).scale=(1,1,1)
    Ms=mat('ssauce',['#6E0F04','#A5200A','#CC3A10','#DA5A1C'],rough=.2,sss=.25,sssr=(.06,.015,.006),scale=4.5,detail=8,bump=.55,bscale=13,coat=.55)
    E=[(-.55,.40),(.42,.62),(.74,-.18),(.02,-.60),(-.78,-.36),(.02,.02)]
    def zs(x,y,t=0):
        z=.24+.055*n3(x,y,2,3.2)+.035*n3(x,y,5,8)+.012*n3(x,y,1,20)+.03*max(0,t-.9)*3
        for a,b in E: d=sqrt((x-a)**2+(y-b)**2);z-=.035*math.exp(-(d/.22)**4)
        return z
    disc(lambda a:1.385,zs,Ms,110,260)
    Mt=mat('stueck',['#A81B08','#D2350F','#E85A20'],rough=.2,sss=.4,sssr=(.07,.018,.006),scale=4,coat=.6,rnd=.2)
    T=[ico(Mt,3,.55,1.3,(1,.8,.55),i) for i in range(6)]
    frei=lambda x,y,d:all((x-a)**2+(y-b)**2>d*d for a,b in E)
    for x,y in poisson(95,1.28,.13):
        if frei(x,y,.27): inst(R.choice(T),(x,y,zs(x,y)+.005),rr(.6),R.uniform(.06,.115))
    for nm,c in(('gelb',['#E58E08','#F6B22A']),('rot',['#A81408','#D42A12']),('zw',['#D8A070','#EBC79A'])):
        m=mat('pep'+nm,c,rough=.2,sss=.35,sssr=(.06,.03,.008),coat=.6,scale=3);P=[]
        for x,y in poisson(17,1.22,.24):
            if not frei(x,y,.27): continue
            a=R.random()*6.28;l=R.uniform(.12,.22);k=R.uniform(-.12,.12);z=zs(x,y)+.03
            P.append([(x+cos(a)*l*(t-.5)*2-sin(a)*k*(1-(2*t-1)**2),y+sin(a)*l*(t-.5)*2+cos(a)*k*(1-(2*t-1)**2),z+.03*sin(t*pi)+R.uniform(-.008,.008),.8 if t in(0,1) else 1) for t in(0,.25,.5,.75,1)])
        curve(P,m,.03 if nm!='zw' else .02,4)
    for i,(x,y) in enumerate(E): ei(x,y,.235,R.uniform(.95,1.1),i*1.9+.4)
    Mf=mat('feta',['#FBF6EA','#FFFFFB'],rough=.75,sss=.12,sssr=(.03,.028,.022),bump=.8,bscale=14)
    F=[ico(Mf,1,.9,1.6,(1,.85,.75),60+i) for i in range(5)]
    for x,y in poisson(34,1.2,.17):
        if frei(x,y,.17): inst(R.choice(F),(x,y,zs(x,y)+.06),rr(),R.uniform(.03,.065))
    petersilie(poisson(62,1.24,.13),lambda x,y:zs(x,y)+(.045 if frei(x,y,.26) else .09))
    Mk=mat('pfeffer',['#17100C','#3A2A20'],rough=.8);K=ico(Mk,1,.5,1.5,(1,.8,.7),70)
    for x,y in poisson(170,1.25,.03): inst(K,(x,y,zs(x,y)+(.03 if frei(x,y,.3) else .095 if frei(x,y,.14) else .155)),rr(),R.uniform(.006,.012))
def brokkoli(x,y,z,s=1,rot=(0,0,0),seed=0):
    Ms=mat('strunk',['#8FB35A','#B5CF86'],rough=.42,sss=.4,sssr=(.05,.06,.02),coat=.15,scale=4)
    Mb=mat('roeschen',['#17430F','#2C6A1B','#4B8B2C'],rough=.5,sss=.15,sssr=(.02,.03,.008),scale=3,rnd=.35,coat=.1)
    e=bpy.data.objects.new('e',None);link(e);e.location=(x,y,z);e.rotation_euler=rot;e.scale=(s,)*3
    br=[];H=[];n=9
    for i in range(n):
        if i==0: p=(0,0,.36)
        elif i<4: a=i*2.1+seed;p=(cos(a)*.12,sin(a)*.12,.33)
        else: a=i*1.257+seed;p=(cos(a)*.24,sin(a)*.24,.235)
        H.append(p);br.append([(0,0,.0,1.5),(p[0]*.25,p[1]*.25,.12,1.2),(p[0]*.75,p[1]*.75,p[2]*.65,.8),(*p,.7)])
    c=curve([[(0,0,-.16,1.9),(0,0,0,1.8),(0,0,.1,1.6)]]+br,Ms,.045,4);c.parent=e
    K=ico(Mb,2,.25,2.5,(1,1,1),80)
    for p in H:
        r0=.125
        for k in range(150):
            ph=pi*(3-sqrt(5))*k;zz=1-k/150*1.25;q=sqrt(max(0,1-zz*zz));j=r0*(1+.14*n3(cos(ph)*q*3+p[0]*9,sin(ph)*q*3,zz*3+seed)*2)
            o=inst(K,(p[0]+cos(ph)*q*j,p[1]+sin(ph)*q*j,p[2]+zz*j*.85),rr(),R.uniform(.013,.021));o.parent=e
def zitrone(x,y,z,rot,r=.2):
    Mz=mat('zfl',['#F7C400','#FFDE3C'],rough=.22,sss=.3,sssr=(.08,.06,.01),scale=9,stretch=(1,1,1),coat=.6,bump=.4,bscale=20);Mw=mat('zw2',['#F6E7A6','#FBF1C4'],rough=.5,sss=.4);Ms=mat('zsch',['#F0B400','#F9C813'],rough=.35,bump=.5,bscale=45,coat=.3)
    e=bpy.data.objects.new('e',None);link(e);e.location=(x,y,z);e.rotation_euler=rot
    lathe([(r*.93,-.022),(r,-.018),(r,.018),(r*.93,.022)],Ms,64).parent=e
    lathe([(0,-.022),(r*.94,-.022),(r*.94,.0215),(0,.0215)],Mw,64).parent=e
    for i in range(9):
        a=i/9*2*pi;w=pi/9*.88;v=[(cos(a)*.022,sin(a)*.022,.03)]
        for k in range(9): b=a-w+2*w*k/8;q=r*.85*(1-.10*abs(k/4-1)**5);v.append((cos(b)*q,sin(b)*q,.027))
        v.append((cos(a)*r*.5,sin(a)*r*.5,.037));n=len(v)-1
        L=[0]+list(range(1,10));o=mesh(v,[(L[j],L[(j+1)%10],n) for j in range(10)],Mz);o.parent=e
def lachs():
    table('stein');cloth(('#6F8F86','#8BA89F'),(-2.0,-.6),.35);plate();fork((1.95,-.1,0),1.45,.95)
    # Reis
    Mr=mat('reis',['#FBF6EA','#FFFFFA'],rough=.42,sss=.12,sssr=(.03,.028,.022),scale=5,coat=.15,rnd=.06)
    K=ico(Mr,2,.08,1,(2.5,.82,.78),1);cx,cy=-.50,.28
    hz=lambda d:.06+.40*sqrt(max(0,1-(d/.56)**2.3))
    disc(lambda a:.53,lambda x,y,t:hz(t*.53)-.03,Mr,30,80,(cx,cy,0))
    for k in range(3000):
        a=R.random()*2*pi;d=.56*sqrt(R.random());x,y=cos(a)*d,sin(a)*d
        nrm=min(1.35,d*1.9);o=inst(K,(cx+x,cy+y,hz(d)+R.uniform(-.02,.022)),(0,0,0),R.uniform(.018,.0225));o.rotation_euler=Euler((R.uniform(-.45,.45),R.uniform(-.45,.45)+0,R.uniform(-pi,pi)))
    # Lachs
    m=bpy.data.materials.new('lachs');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=[x for x in N if x.type=='BSDF_PRINCIPLED'][0]
    tc=N.new('ShaderNodeTexCoord');wv=N.new('ShaderNodeTexWave');wv.wave_type='BANDS';wv.bands_direction='X';wv.inputs['Scale'].default_value=2.0;wv.inputs['Distortion'].default_value=5;wv.inputs['Detail'].default_value=2;wv.inputs['Detail Scale'].default_value=1.2;mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,.5);L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],wv.inputs['Vector'])
    cr=N.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=0;e[0].color=hexc('#FAC29C');e[1].position=.2;e[1].color=hexc('#F4915F');q=e.new(.07);q.color=hexc('#F6A67C');q=e.new(1);q.color=hexc('#EE7C48');L.new(wv.outputs[0],cr.inputs[0])
    no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.6;no.inputs['Detail'].default_value=10;L.new(tc.outputs['Object'],no.inputs['Vector']);r2=N.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=.42;r2.color_ramp.elements[1].position=.62;L.new(no.outputs[0],r2.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(r2.outputs[0],mx.inputs[0]);L.new(cr.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=hexc('#C2661F');L.new(mx.outputs[2],b.inputs['Base Color'])
    bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.4;bu.inputs['Distance'].default_value=.02;L.new(wv.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=.3;b.inputs['Subsurface Weight'].default_value=.4;b.inputs['Subsurface Radius'].default_value=(1,.4,.2);b.inputs['Subsurface Scale'].default_value=.07;b.inputs['Coat Weight'].default_value=.3;b.inputs['Coat Roughness'].default_value=.2
    v=[];fa=[];nu,nv=80,44
    for i in range(nu+1):
        u=i/nu*2-1
        for j in range(nv):
            a=j/nv*2*pi;se=lambda c,p:math.copysign(abs(c)**p,c)
            taper=(1-abs(u)**7*.75)*(1-.12*u);y=se(cos(a),.5)*.34*taper;z=se(sin(a),.6)*.12*(1-abs(u)**8*.6)*(1+.28*y/.31)
            x=u*.72+.05*sin(y*6);z+=(.022*n3(x*2.2+y*.9,y*.7,z,5)+.028*n3(x,y,0,2.2)) if z>0 else 0;v.append((x*(1+.05*n3(y,z,3,3)),y*(1+.10*n3(x,1,1,2.4)),z))
    for i in range(nu):
        for j in range(nv): a_=i*nv+j;b_=i*nv+(j+1)%nv;fa.append((a_,b_,b_+nv,a_+nv))
    fa.append(tuple(range(nv)));fa.append(tuple(range(nu*nv,nu*nv+nv))[::-1])
    o=mesh(v,fa,m);o.location=(.16,-.42,.215);o.rotation_euler=(0,0,.32)
    for x,y,s,r,k in((.42,.50,1.0,(.3,.15,.4),1),(.86,.26,.92,(-.1,.5,1.2),2),(.60,.84,.85,(-.5,.1,2),3),(.12,.72,.8,(-.35,-.3,.1),4)): brokkoli(x,y,.21,s,r,k)
    zitrone(.36,-.42,.385,(.12,.08,.4),.17);zitrone(.80,-.36,.27,(.75,-.35,.9),.19)
    Md=mat('dill',['#2C6A1B','#4F9430'],rough=.5,sss=.2);P=[]
    for x0,y0,a0 in((-.12,-.50,.5),(.02,-.36,-.4),(-.28,-.62,1.3)):
        for i in range(12):
            t=i/12;x=x0+cos(a0)*t*.3;y=y0+sin(a0)*t*.3
            for sg in(-1,1): b_=a0+sg*(.9-.3*t);l=.09*(1-t*.6);P.append([(x,y,.375),(x+cos(b_)*l*.5,y+sin(b_)*l*.5,.395),(x+cos(b_+.2*sg)*l,y+sin(b_+.2*sg)*l,.375,.4)])
        P.append([(x0,y0,.372),(x0+cos(a0)*.15,y0+sin(a0)*.15,.385),(x0+cos(a0)*.3,y0+sin(a0)*.3,.375)])
    curve(P,Md,.0055,2)
    Mk=mat('pfeffer',['#17100C','#3A2A20'],rough=.8);K=ico(Mk,1,.5,1.5,(1,.8,.7),70)
    for _ in range(70):
        u,w=R.uniform(-.6,.6),R.uniform(-.24,.24);inst(K,(.16+u*cos(.32)-w*sin(.32),-.42+u*sin(.32)+w*cos(.32),.36+.03*w/.3),rr(),R.uniform(.005,.011))
    Mo=mat('oel',['#C9A21A','#E3C23C'],rough=.04,trans=.75,scale=2,ior=1.47)
    for x,y in((-.55,-.62),(-.40,-.80),(.72,-.72),(-.66,-.45),(.55,-.86),(-.2,-.93)): o=ico(Mo,3,.1,1,(1,1,.22),90);o.location=(x,y,.062);s=R.uniform(.025,.06);o.scale=(s,s,s)
if __name__=='__main__':
    q=sys.argv[2] if len(sys.argv)>2 else 'v';import time
    for k in sys.argv[1].split(','):
        t=time.time();reset();R.seed(5);globals()[k]()
        if q=='v': scene(k+'.png',600,400,28)
        else: scene(k+'.png',1200,800,110)
        print('ZEIT',k,round(time.time()-t))
