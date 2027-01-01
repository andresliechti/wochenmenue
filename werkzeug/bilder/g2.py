from k2 import *
def pfeffer(P,z):
    K=ico(mat('pf',['#1B130E','#4A3626'],rough=.85),1,.6,1.6,(1,.8,.65),70)
    for x,y in P: inst(K,(x,y,z(x,y)),rr(),R.choice([.004,.006,.008,.012]))
def kraut(P,z,s=1):
    m=mat('kr',['#1E3F12','#34621D','#588534'],rough=.55,sss=.15,sssr=(.02,.03,.008),scale=6,bump=.35,rnd=.3,fleck=.25)
    L=[leafmesh(m,.10,.028,R.uniform(.3,1.6),R.uniform(.2,.8),.008,k*1.7,'p') for k in range(7)]
    for x,y in P:
        a=R.random()*6.28
        for i in range(R.choice([1,1,2,3])):
            b=a+(i-1)*.8+R.uniform(-.3,.3);inst(L[R.randrange(7)],(x+cos(b)*.03,y+sin(b)*.03,z(x,y)+R.uniform(.004,.022)),(R.uniform(-.7,.7),R.uniform(-.5,.4),b),s*R.uniform(.35,1.05))
def basil(x,y,z,rz,s,tilt,k):
    m=mat('bas',['#1C420F','#2F6419','#4E8428'],rough=.48,sss=.22,sssr=(.03,.05,.01),scale=4,bump=.5,bscale=24,fleck=.15,rvar=.1)
    o=leafmesh(m,.38,.12,1.0,.45,.018,k*2.3);o.location=(x,y,z);o.rotation_euler=(R.uniform(-.35,.35),-tilt,rz);o.scale=(s,)*3
def bolognese():
    table('holz');plate();fork((1.95,-.1,0),1.45,.95)
    kw=dict(rough=.42,sss=.3,sssr=(.05,.03,.012),scale=2.2,coat=.18,bump=.12,bscale=30,fleck=.07,rvar=.12)
    Mn=mat('n',['#D49F4C','#E4BA68','#EECD86'],**kw);Mo=mat('no',['#C27A34','#D99E54','#E6BC74'],**kw)
    H=lambda r:.10+.36*max(0,1-(r/1.02)**2)
    A=[];B=[]
    for i in range(260):
        L=i/260;off=R.uniform(0,.34);k=R.random()*2*pi;ox,oy=cos(k)*off,sin(k)*off;q=R.uniform(.2,1.02-off);a=R.random()*2*pi;sp=R.uniform(3,8)*R.choice([1,1,-1]);tl=R.uniform(-.2,.2);ph=R.random()*6.28;dr=R.uniform(-.35,.35);w1=R.uniform(.02,.07);p=[];n=int(6+abs(sp)*5)
        for j in range(n+1):
            t=j/n;u=a+sp*t;r=min(1.0-off*.9,q+dr*(t-.5)+w1*sin(u*3.1+ph));x=ox+cos(u)*r;y=oy+sin(u)*r*.97;d=sqrt(x*x+y*y)
            z=H(d)*(.3+.7*L)+.04*sin(u*2.3+ph)+tl*r*sin(u+ph)*.5
            if j in(0,n): z-=.06
            p.append((x,y,max(.088+.10*ss(1.0,1.3,d),z)))
        (B if L>.55 and R.random()<.45 else A).append(p)
    curve(A,Mn,.0185,4);curve(B,Mo,.0185,4)
    rs=lambda a:.60+.09*sin(a*2+1)+.08*sin(a*5+.5)+.05*sin(a*9+2)+.03*sin(a*17)
    top=lambda x,y,t:.47+.17*(1-t**2)-.13*t**6+.07*fbm(x,y,1,3.5)
    Ms=mat('ragu',['#74220A','#A03C10','#BE5A1A','#CF7A2C'],rough=.42,sss=0,scale=9,detail=9,bump=.8,bscale=18,coat=.45,fleck=.3,rvar=.2)
    disc(rs,top,Ms,90,260)
    Mh=[mat('h%d'%i,c,rough=.55,scale=2.2,detail=8,bump=1,bscale=5,coat=.4,rnd=.3,fleck=.35,rvar=.22) for i,c in enumerate((['#55260F','#8A4A24','#B07443'],['#6E2C10','#A05126','#C48046'],['#852409','#B04414','#CC6A28']))]
    K=[ico(Mh[i%3],3,.95,R.uniform(1.2,2.4),(1,R.uniform(.6,1),R.uniform(.5,.9)),i) for i in range(15)]
    for x,y in poisson(900,.72,.024):
        a=math.atan2(y,x);t=sqrt(x*x+y*y)/rs(a)
        if t<1.0: inst(R.choice(K),(x,y,top(x,y,t)+R.uniform(-.012,.02)),rr(),R.choice([.018,.022,.026,.032,.04,.052]))
    for _ in range(45): # verirrte Krümel auf Pasta und Teller
        a=R.random()*6.28;d=R.uniform(.62,.95);inst(R.choice(K),(cos(a)*d,sin(a)*d,H(d)+.045),rr(),R.uniform(.012,.026))
    Mt=mat('to',['#8E1C08','#B5340F','#CB5A20'],rough=.3,sss=.35,sssr=(.06,.015,.006),scale=2,bump=.6,bscale=5,coat=.45,fleck=.2);T=[ico(Mt,3,.8,1.5,(1,.7,.45),20+i) for i in range(5)]
    for x,y in poisson(26,.55,.13): inst(R.choice(T),(x,y,top(x,y,sqrt(x*x+y*y)/.6)+.012),rr(.6),R.uniform(.035,.065))
    C=ico(mat('ru',['#B8560F','#D97A26'],rough=.42,sss=.3,coat=.3,fleck=.2),2,.35,1.3,(1,.85,.7),40)
    for x,y in poisson(30,.56,.1): inst(C,(x,y,top(x,y,sqrt(x*x+y*y)/.6)+.012),rr(),R.uniform(.018,.03))
    Mp=mat('pa',['#EBD49A','#F8E9C0'],rough=.7,sss=.3,sssr=(.02,.015,.008),bump=.6,bscale=6,fleck=.08)
    Q=[ico(Mp,2,.8,1.7,s,50+i) for i,s in enumerate(((2.4,.3,.2),(1.8,.4,.22),(1,.8,.6),(3,.25,.2)))]
    for x,y in poisson(420,.8,.012):
        d=sqrt(x*x+y*y);inst(R.choice(Q),(x,y,(top(x,y,d/.62) if d<.58 else H(d)+.03)+.035),rr(.6),R.choice([.006,.008,.011,.015]))
    pfeffer(poisson(90,1.15,.03),lambda x,y:(top(x,y,sqrt(x*x+y*y)/.6)+.04 if x*x+y*y<.3 else H(sqrt(x*x+y*y))+.05))
    basil(-.08,.02,.735,2.6,.9,.25,1);basil(.11,.04,.74,.5,.85,.3,2);basil(.03,-.07,.735,-1.0,.62,.3,3);basil(.02,.02,.775,1.7,.4,.6,4)
    Oe=mat('oe',['#A8480F','#C96A1C'],rough=.06,trans=.7,ior=1.47,scale=2,fleck=0,rvar=.02)
    for _ in range(16):
        a=R.uniform(3.3,6.0);d=R.uniform(.98,1.14);o=ico(Oe,3,.25,1.2,(1,1,.14),90+_);s=R.choice([.012,.02,.035]);o.location=(cos(a)*d,sin(a)*d,.095+.05*ss(1,1.2,d));o.scale=(s,s,s*.6)
def ei(x,y,z,s,seed):
    rf=lambda a:.32*(1+.14*sin(2*a+seed)+.10*sin(3*a+seed*2.3)+.07*sin(5*a+seed*1.7)+.05*sin(9*a+seed)+.03*sin(16*a+seed*3))
    h=lambda u,v,t:.034*(1-t**4)+.035*max(0,1-(sqrt(u*u+v*v)/.21)**2)+.022*fbm(u+seed,v,0,6)*(1-t**6)-.034*t**7
    o=disc(rf,h,vmat('eiw',rough=.33,sss=.5,sssr=(.05,.035,.022),bump=.35,bscale=22,coat=.3),60,150,(x,y,z));C=[]
    w=hexc('#F6EFDD');w2=hexc('#FFFCF2');rd=hexc('#C9582A');cr=hexc('#D9A25C')
    for v in o.data.vertices:
        u,k=v.co.x,v.co.y;a=math.atan2(k,u);t=sqrt(u*u+k*k)/rf(a);c=mix(w,w2,.5+fbm(u+seed,k,2,5));c=mix(c,rd,ss(.72,1.02,t+.22*fbm(u,k+seed,1,7))*.85);c=mix(c,rd,ss(.18,.42,fbm(u+3,k+seed,4,5))*.35);C.append(c)
    vcol(o,C);o.scale=(s,)*3
    y0=disc(lambda a:.128*(1+.03*sin(2*a+seed)),lambda u,v,t:.082*sqrt(max(0,1-t*t*.98))+.003*n3(u,v,seed,14),vmat('dot',rough=.3,sss=.45,sssr=(.07,.03,.004),bump=.12,bscale=30,coat=.35),34,80,(x+.03*sin(seed),y+.03*cos(seed),z+.036*s));C=[]
    for v in y0.data.vertices:
        t=sqrt(v.co.x**2+v.co.y**2)/.128;c=mix(hexc('#EE8A06'),hexc('#F7A71C'),.5+fbm(v.co.x+seed,v.co.y,1,9));C.append(mix(c,hexc('#F6D9A0'),.65*ss(.62,1.0,t+.35*fbm(v.co.x,v.co.y+seed,2,10))))
    vcol(y0,C);y0.scale=(s,)*3
def shakshuka():
    table('holz');
    Mg=mat('gu',['#0E0D0C','#1B1917','#2A2622'],rough=.5,scale=9,bump=.7,bscale=70,fleck=.2,rvar=.16)
    lathe(smoothprof([(0,.07),(1.2,.07),(1.34,.12),(1.42,.40),(1.47,.425),(1.51,.40),(1.46,.16),(1.38,0),(.9,0)]),Mg)
    curve([[(1.4,.12,.30,1.6),(1.75,.16,.32,1.1),(2.3,.22,.34,1.15),(2.9,.29,.36,1.5),(3.1,.31,.36,1.1)]],Mg,.12,5)
    E=[(-.58,.42),(.36,.66),(.76,-.12),(.08,-.62),(-.72,-.38)]
    def zs(x,y,t=0):
        z=.235+.085*fbm(x,y,2,2.4,5)+.03*abs(n3(x,y,5,9))
        for a,b in E: z-=.03*math.exp(-(sqrt((x-a)**2+(y-b)**2)/.24)**4)
        r=sqrt(x*x+y*y);return z+.05*ss(1.25,1.39,r)*(.5+n3(x,y,9,4))
    o=disc(lambda a:1.392,zs,vmat('sau',rough=.36,sss=.2,sssr=(.05,.014,.006),bump=.75,bscale=17,coat=.4),170,420);C=[]
    A=[hexc(c) for c in('#6A1806','#9C2E0C','#BC4A16','#CE7A2C')]
    for v in o.data.vertices:
        x,y=v.co.x,v.co.y;q=fbm(x,y,3,3.2,6);c=mix(A[1],A[2],.5+1.3*q);c=mix(c,A[0],ss(.05,.5,fbm(x,y,8,6,5)));c=mix(c,A[3],ss(.22,.5,fbm(x,y,14,4,4))*.8);c=mix(c,hexc('#3A0E05'),ss(1.27,1.39,sqrt(x*x+y*y)+.08*n3(x,y,1,6))*.8);C.append(c)
    vcol(o,C)
    frei=lambda x,y,d:all((x-a)**2+(y-b)**2>d*d for a,b in E)
    Mt=[mat('st%d'%i,c,rough=.36,sss=.3,sssr=(.06,.018,.006),scale=1.8,detail=8,coat=.45,rnd=.22,bump=.8,bscale=4,fleck=.25,rvar=.2) for i,c in enumerate((['#7C1606','#A82C0C','#C24A18'],['#94260A','#BC4614','#D2702A']))]
    T=[ico(Mt[i%2],3,.95,1.3,(1,R.uniform(.6,.95),R.uniform(.35,.6)),i) for i in range(12)]
    for x,y in poisson(260,1.31,.07):
        if frei(x,y,.25): inst(R.choice(T),(x,y,zs(x,y)+R.uniform(-.015,.012)),rr(.5),R.choice([.03,.045,.06,.08,.10,.12]))
    # Peperonistreifen: flache Bänder, weich, teils geröstet; Zwiebeln glasig
    def streif(n,m,w,d,br):
        for x,y in poisson(n,1.24,.19):
            if not frei(x,y,.25): continue
            a=R.random()*6.28;l=R.uniform(.14,.27);k=R.uniform(-1.6,1.6);tw=R.uniform(-.7,.7);v=[];f_=[];nu=20;nv=6;col=[];sd=R.random()*50
            for i in range(nu+1):
                t=i/nu-.5;b=a+k*t;px=x+cos(a+k*t*.5)*t*l*2;py=y+sin(a+k*t*.5)*t*l*2;ww=w*(1-(2*abs(t))**6*.7)*(1+.2*n3(t*4,sd))
                for j in range(nv+1):
                    s=(j/nv-.5)*2;zz=zs(px,py)+.022+.018*sin(t*7+sd)+s*ww*tw*.6+.012*(1-s*s)
                    v.append((px-sin(b)*s*ww,py+cos(b)*s*ww,zz));col.append(mix(br[0],br[1],.5+n3(t*3+sd,s))if n3(t*5+sd,s*1.5)<.2 else mix(br[1],br[2],ss(.2,.5,n3(t*5+sd,s*1.5))))
            for i in range(nu):
                for j in range(nv): q=i*(nv+1)+j;f_.append((q,q+1,q+nv+2,q+nv+1))
            o=mesh(v,f_,m);vcol(o,col);M=o.modifiers.new('d','SOLIDIFY');M.thickness=d;u=o.modifiers.new('s','SUBSURF');u.levels=u.render_levels=1
    vm=vmat('pepv',rough=.36,sss=.3,sssr=(.05,.02,.008),bump=.35,bscale=30,coat=.35);h=hexc
    streif(26,vm,.034,.018,(h('#8E1606'),h('#B4300E'),h('#3B1208')));streif(20,vm,.034,.018,(h('#C9780F'),h('#DE9A2A'),h('#6E3A10')));streif(26,vm,.018,.010,(h('#C98F55'),h('#DDB27C'),h('#8A4A20')))
    for i,(x,y) in enumerate(E): ei(x,y,.238,R.uniform(1.0,1.15),i*1.9+.4)
    Mf=mat('fe',['#EFE6D2','#FBF7EC'],rough=.85,sss=.3,sssr=(.025,.02,.015),bump=1,bscale=4,scale=2,fleck=.08)
    F=[ico(Mf,3,1.1,1.5,(1,R.uniform(.6,.9),R.uniform(.5,.8)),60+i) for i in range(8)]
    for cx,cy in poisson(16,1.1,.36):
        for _ in range(R.choice([3,5,8])):
            x=cx+R.gauss(0,.07);y=cy+R.gauss(0,.07);inst(R.choice(F),(x,y,zs(x,y)+(.035 if frei(x,y,.3) else .075)),rr(),R.choice([.012,.018,.025,.035,.05]))
    hz=lambda x,y:zs(x,y)+(.04 if frei(x,y,.33) else .062 if frei(x,y,.16) else .13)
    kraut(poisson(130,1.26,.07),hz,.95);pfeffer(poisson(260,1.25,.02),lambda x,y:hz(x,y)-.01)
def broc(x,y,z,s,rot,seed,w=0,nk=210):
    Ms=mat('stk',['#7D9A4A','#A3BB72','#BBCB90'],rough=.5,sss=.35,sssr=(.05,.06,.02),coat=.1,scale=4,bump=.3,fleck=.1)
    Mb=mat('rs',['#1E3E12','#33601F','#547F33'],rough=.6,sss=.12,sssr=(.02,.03,.008),scale=1.5,rnd=.4,fleck=.2)
    if w:
        Ms=mat('stkw',['#DCD8B0','#EDE9CB'],rough=.5,sss=.4,sssr=(.04,.035,.02),scale=4,bump=.2,fleck=.06)
        Mb=mat('rsw',['#E6CB8E','#F4E0AE','#FCF0CE'],rough=.62,sss=.35,sssr=(.03,.025,.015),scale=1.2,rnd=.12,fleck=.12)
        if w==2: Mb=mat('rsg',['#C08440','#E8C480','#F8EACB'],rough=.6,sss=.25,sssr=(.03,.02,.01),scale=1.2,rnd=.2,fleck=.2)
    e=link(bpy.data.objects.new('e',None));e.location=(x,y,z);e.rotation_euler=rot;e.scale=(s,)*3;br=[];H=[]
    for i in range(12):
        if i==0:p=(0,0,.36)
        elif i<5:a=i*1.6+seed+R.uniform(-.2,.2);p=(cos(a)*.13,sin(a)*.13,.33+R.uniform(-.03,.02))
        else:a=i*.9+seed+R.uniform(-.2,.2);p=(cos(a)*.25,sin(a)*.25,.22+R.uniform(-.04,.03))
        H.append(p);br.append([(0,0,0,1.5),(p[0]*.25,p[1]*.25,.12,1.2),(p[0]*.75,p[1]*.75,p[2]*.65,.8),(*p,.7)])
    curve([[(0,0,-.16,1.9),(0,0,0,1.8),(0,0,.1,1.6)]]+br,Ms,.045,4).parent=e
    K=[ico(Mb,2,.35,2.2,(1,1,1.1),80+i) for i in range(3)]
    for p in H:
        r0=R.uniform(.085,.125)
        for k in range(nk):
            ph=pi*(3-sqrt(5))*k;zz=1-k/nk*1.2;q=sqrt(max(0,1-zz*zz));j=r0*(1+.55*n3(cos(ph)*q*2.2+p[0]*9,sin(ph)*q*2.2+p[1]*9,zz*2+seed))
            inst(R.choice(K),(p[0]+cos(ph)*q*j,p[1]+sin(ph)*q*j,p[2]+zz*j*.85),rr(),R.uniform(.007,.0155)*sqrt(210/nk)*(1.55 if w else 1)).parent=e
import gerichte as G0
def lachs():
    table('holz');plate();fork((1.95,-.1,0),1.45,.95)
    Mr=mat('re',['#FAF3E2','#FFFCF2'],rough=.45,sss=.2,sssr=(.022,.019,.014),scale=2,coat=.12,rnd=.07,fleck=.03,bump=.1,bscale=6)
    K=[ico(Mr,2,.10,1,(R.uniform(3.2,4.2),.72,.68),i) for i in range(5)];cx,cy=-.50,.26
    for o in K:
        for v in o.data.vertices: v.co.z+=.035*v.co.x**2*(.5 if o is K[0] else 1);
    hz=lambda x,y:.055+(.34*sqrt(max(0,1-(sqrt(x*x+y*y)/.60)**2.0)))*(1+.5*fbm(x,y,3,2.2,3))
    core=disc(lambda a:.52,lambda x,y,t:hz(x,y)-.05,Mr,40,100,(cx,cy,0))
    for k in range(3600):
        a=R.random()*2*pi;d=.60*sqrt(R.random())*(1+.10*sin(a*3+1)+.06*sin(a*7));x,y=cos(a)*d,sin(a)*d
        inst(R.choice(K),(cx+x,cy+y,hz(x,y)+R.uniform(-.025,.022)),(R.uniform(-.25,.25),R.uniform(-.55,.55),R.uniform(-pi,pi)),R.uniform(.0125,.0155))
    for _ in range(26): a=R.random()*6.28;d=R.uniform(.62,.78);inst(R.choice(K),(cx+cos(a)*d,cy+sin(a)*d*.9,.085),(0,0,R.random()*6),.014)
    # Lachs mit echten Lamellen und Kruste
    nu,nv=230,130;v=[];fa=[];C=[];se=lambda c,p:math.copysign(abs(c)**p,c);h=hexc
    pk,pk2,fat,cr1,cr2,cr3=h('#E58A5E'),h('#F0A27A'),h('#F6D3B4'),h('#CC7F36'),h('#9C5019'),h('#52260C')
    for i in range(nu+1):
        u=i/nu*2-1
        for j in range(nv):
            a=j/nv*2*pi;tp=(1-abs(u)**6*.55)*(1-.16*u)*(1+.07*n3(u*2.5,1));yy=se(cos(a),.62)*.33*tp;zz=se(sin(a),.62);x=u*.70*(1+.05*n3(yy*5,3))+.02*n3(yy*9,u*2)
            hh=.145*(1-abs(u)**7*.45)*(1+.30*yy/.33)*(1+.10*n3(u*2,yy*4,2))
            f1=x*8.2+2.3*abs(yy+.05)/.33*1.1+.7*fbm(x,yy,4,2.5,3);g=abs((f1%1)-.5)*2;ln=1-ss(0,.17,g)
            top=ss(.15,.75,zz);z=zz*hh
            sp=ln*(.006+.05*max(0,fbm(x,yy,6,3)))*top;z+=-sp+.010*(1-g)*0+.013*fbm(x,yy,zz,9,5)*(1 if zz>-.5 else 0)+.007*g*top
            c=mix(pk,pk2,.5+1.2*fbm(x,yy,zz,5,4));c=mix(c,fat,ln*.75)
            k=top*ss(-.42,.16,fbm(x,yy,9,3.2,5)+.12*(g-.5));cc=mix(cr1,cr2,ss(-.1,.45,fbm(x,yy,2,5,5)));cc=mix(cc,cr3,ss(.10,.42,fbm(x,yy,12,7,5))*.9+.6*ss(.78,1,abs(u)));c=mix(c,cc,k*.95);c=mix(c,h('#F3C9A8'),ln*top*.22)
            if zz<.15: c=mix(c,fat,.25*ss(.0,.5,fbm(x*2,z*8,1,5)))
            v.append((x,yy,z));C.append(c)
    for i in range(nu):
        for j in range(nv):p=i*nv+j;q=i*nv+(j+1)%nv;fa.append((p,q,q+nv,p+nv))
    fa.append(tuple(range(nv)));fa.append(tuple(range(nu*nv,nu*nv+nv))[::-1])
    o=mesh(v,fa,vmat('la',rough=.42,sss=.3,sssr=(.06,.025,.012),bump=.55,bscale=38,coat=.28));vcol(o,C);o.location=(.17,-.42,.215);o.rotation_euler=(0,0,.32)
    for x,y,s,r,k in((.42,.50,1.0,(.3,.15,.4),1),(.88,.24,.92,(-.1,.5,1.2),2),(.62,.86,.85,(-.5,.1,2),3),(.10,.74,.8,(-.35,-.3,.1),4)): broc(x,y,.21,s,r,k)
    G0.zitrone.__globals__['mat']=mat;G0.zitrone(.34,-.40,.395,(.10,.06,.4),.165);G0.zitrone(.93,-.40,.25,(.85,-.4,.9),.19)
    top=lambda x,y:.375
    P=[(.17+u*cos(.32)-w*sin(.32),-.42+u*sin(.32)+w*cos(.32)) for u,w in((R.uniform(-.58,.55),R.uniform(-.2,.2)) for _ in range(150))]
    kraut(P[:34],top,.6);pfeffer(P[34:],lambda x,y:.372)
    kraut([(cos(a)*d,sin(a)*d) for a,d in((R.uniform(3.2,6),R.uniform(.7,1.0)) for _ in range(14))],lambda x,y:.075,.5)
    Mo=mat('ol',['#C09A2A','#D8B94A'],rough=.05,trans=.85,scale=2,ior=1.47,fleck=0,rvar=.02)
    for i in range(26): a=R.uniform(3.3,5.9);d=R.uniform(.72,1.02);o=ico(Mo,3,.35,1.1,(1,.8,.13),90+i);o.location=(cos(a)*d,sin(a)*d,.062+.03*ss(.85,1.05,d));s=R.choice([.012,.02,.03,.055]);o.scale=(s,s,s)
def filet(X,Y,Z,A,S=1):
    nu,nv=230,130;v=[];fa=[];C=[];se=lambda c,p:math.copysign(abs(c)**p,c);h=hexc
    pk,pk2,fat,cr1,cr2,cr3=h('#E58A5E'),h('#F0A27A'),h('#F6D3B4'),h('#CC7F36'),h('#9C5019'),h('#52260C')
    for i in range(nu+1):
        u=i/nu*2-1
        for j in range(nv):
            a=j/nv*2*pi;tp=(1-abs(u)**6*.55)*(1-.16*u)*(1+.07*n3(u*2.5,1));yy=se(cos(a),.62)*.33*tp;zz=se(sin(a),.62);x=u*.70*(1+.05*n3(yy*5,3))+.02*n3(yy*9,u*2)
            hh=.145*(1-abs(u)**7*.45)*(1+.30*yy/.33)*(1+.10*n3(u*2,yy*4,2))
            f1=x*8.2+2.3*abs(yy+.05)/.33*1.1+.7*fbm(x,yy,4,2.5,3);g=abs((f1%1)-.5)*2;ln=1-ss(0,.17,g)
            top=ss(.15,.75,zz);z=zz*hh
            sp=ln*(.006+.05*max(0,fbm(x,yy,6,3)))*top;z+=-sp+.010*(1-g)*0+.013*fbm(x,yy,zz,9,5)*(1 if zz>-.5 else 0)+.007*g*top
            c=mix(pk,pk2,.5+1.2*fbm(x,yy,zz,5,4));c=mix(c,fat,ln*.75)
            k=top*ss(-.42,.16,fbm(x,yy,9,3.2,5)+.12*(g-.5));cc=mix(cr1,cr2,ss(-.1,.45,fbm(x,yy,2,5,5)));cc=mix(cc,cr3,ss(.10,.42,fbm(x,yy,12,7,5))*.9+.6*ss(.78,1,abs(u)));c=mix(c,cc,k*.95);c=mix(c,h('#F3C9A8'),ln*top*.22)
            if zz<.15: c=mix(c,fat,.25*ss(.0,.5,fbm(x*2,z*8,1,5)))
            v.append((x,yy,z));C.append(c)
    for i in range(nu):
        for j in range(nv):p=i*nv+j;q=i*nv+(j+1)%nv;fa.append((p,q,q+nv,p+nv))
    fa.append(tuple(range(nv)));fa.append(tuple(range(nu*nv,nu*nv+nv))[::-1])
    o=mesh(v,fa,vmat('la',rough=.42,sss=.3,sssr=(.06,.025,.012),bump=.55,bscale=38,coat=.28));vcol(o,C);o.location=(X,Y,Z);o.rotation_euler=(0,0,A);o.scale=(S,)*3
if __name__=='__main__':
    import time;q=sys.argv[2]
    for k in sys.argv[1].split(','):
        t=time.time();reset();R.seed(5);globals()[k]();scene('n_'+k+'.png',*((720,480,36) if q=='v' else (1080,720,80)),hrot=float(sys.argv[3]) if len(sys.argv)>3 else 0);print('ZEIT',k,round(time.time()-t))
