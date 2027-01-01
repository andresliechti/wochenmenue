from teile import *
B=lambda x,y:(x*x+y*y)**.5
def rahm(name,cx,cy,r,ho,F=('#D9B98A','#E9D2A8','#C79A62','#F2E4C6'),basis=.09,ell=1):
    z=lambda x,y:basis+ho*max(0,1-((x-cx)**2+(y-cy)**2)/(r*r))**.6+.03*fbm(x,y,2,3)
    bett(name,wob(r,.07,cx*3),lambda x,y,t:z(x+cx,y+cy)*(1-.5*t**9),F,cx,cy,rough=.3,sss=.35,sssr=(.05,.035,.02),bump=.25,coat=.4);return z
def kw44_mi(): # Chügeli
    table();plate();z=nest(-.38,.30,.72,.28,80);s=rahm('ra1',.16,-.32,.86,.22,('#C79A62','#DDBB88','#A9763C','#EBD5AC'))
    def c(x,y,d):return mix(mix(h('#B98050'),h('#CFA070'),.5+fbm(x,y,d,1.5)),h('#6E3312'),ss(-.15,.35,fbm(x,y,d+4,1.3)))
    K=[form(vmat('chu',rough=.48,sss=.2,sssr=(.05,.025,.012),bump=.7,bscale=8,coat=.3),'ell',(1,R.uniform(.82,.95),R.uniform(.8,.92)),.30,1.4,sub=4,seed=i,col=c) for i in range(7)]
    streu(K,24,.66,.20,lambda x,y:max(s(x,y),.7*z(x,y))+.02,(.10,.125),pi,(0,.02),.14,-.28);streu(Tchamp(),34,.74,.15,lambda x,y:max(s(x,y),.8*z(x,y))+.035,(.09,.125),.7,(0,.04),.14,-.28)
    streu(Trueb(),26,.30,.08,lambda x,y:.13,(.075,.10),.7,(0,.12),.84,.44);H=lambda x,y:max(s(x,y),z(x,y))+.05;kraut(poisson(70,.8,.07,.1,-.2),H,.8);pfeffer(poisson(90,1,.03),H)
def kw44_do(): # Chili
    table();tief();zr=reis(-.48,.22,.60,.24,2600,basis=.30)
    z=lambda x,y:.34+.10*max(0,1-B(x-.3,y+.15)**2/.7)+.05*fbm(x,y,2,3,4)
    bett('chi',lambda a:1.215,z,('#7A2208','#A33A10','#4E1406','#C4641E'),rough=.36,bump=.7);w=lambda x,y:B(x+.48,y-.22)>.56 and B(x,y)<1.17
    streu(Thack(),600,1.17,.035,z,[.025,.035,.045,.06],pi,(-.01,.02),wo=w);streu(Tbohne(),95,1.16,.105,z,(.07,.09),.9,(.0,.035),wo=w);streu(Tpepe(),45,1.05,.13,z,(.05,.08),.8,(.0,.04),wo=w);streu(Tpepe(('#C9780F','#E09A2A'),'pepg'),20,1.05,.2,z,(.05,.07),.8,(.01,.04),wo=w);streu(Ttom(),50,1.05,.11,z,(.05,.09),.6,(0,.02),wo=w)
    creme(.36,-.18,.44,.24,.13);kraut(poisson(45,.8,.09,.25,-.2),lambda x,y:z(x,y)+(.16 if B(x-.36,y+.18)<.2 else .05),1);pfeffer(poisson(60,.9,.04),lambda x,y:z(x,y)+.06)
def rf(w,hh,zf,colf,m,nx=200,ny=130):
    v=[];fa=[]
    for j in range(ny+1):
        for i in range(nx+1):x=(i/nx-.5)*w;y=(j/ny-.5)*hh;v.append((x,y,zf(x,y)))
    for j in range(ny):
        for i in range(nx):a=j*(nx+1)+i;fa.append((a,a+1,a+nx+2,a+nx+1))
    o=mesh(v,fa,m);vcol(o,[colf(*p[:2]) for p in v]);return o
def kw44_fr(): # Pizza vom Blech
    table();W,Hh=3.1,2.5;mb=mat('ble',['#1D1C1B','#33302C','#4A443C'],rough=.38,metal=.7,scale=3,bump=.2,fleck=.25);form(mb,'box',(W/2+.13,Hh/2+.13,.03),0,1,14,5).location=(0,0,.03)
    e=lambda x,y:min(W/2-abs(x),Hh/2-abs(y))-.05*fbm(x,y,1,1.7,3)
    zf=lambda x,y:.06+.13*ss(0,.10,e(x,y))-.07*ss(.17,.32,e(x,y))+.03*fbm(x,y,3,3,4)
    def c(x,y):
        d=e(x,y)+.05*fbm(x,y,6,6);g=mix(h('#C98438'),h('#DFA75A'),.5+fbm(x,y,3,4));g=mix(g,h('#8A4A16'),ss(.05,.5,fbm(x,y,9,3.5)));t=mix(h('#A82C0C'),h('#C44A18'),.5+1.3*fbm(x,y,5,4));t=mix(t,h('#7A1C08'),ss(.1,.5,fbm(x,y,2,7)));return mix(g,t,ss(.17,.25,d))
    rf(W,Hh,zf,c,vmat('tei',rough=.48,sss=.2,sssr=(.05,.02,.008),bump=.7,bscale=18,coat=.2))
    P=poisson(26,1.5,.42);P=[(x,y*.72) for x,y in P if abs(x)<1.25]
    for i,(x,y) in enumerate(P):
        r=R.uniform(.17,.27);o=disc(wob(r,.12,i),lambda u,v,t:.035*(1-t**3)+.012*fbm(u+i,v,1,7),vmat('moz',rough=.36,sss=.4,sssr=(.05,.038,.022),bump=.3,bscale=16,coat=.3),30,80,(x,y,zf(x,y)+.012));vcol(o,[mix(mix(h('#F1E0B4'),h('#FCF3DA'),.5+fbm(q.co.x+i,q.co.y,2,6)),h('#B8691F'),ss(.0,.40,fbm(q.co.x+i,q.co.y,5,7))) for q in o.data.vertices])
    in_=lambda x,y:abs(x)<1.28 and abs(y)<.98;Z=lambda x,y:zf(x,y)+.055
    streu(Tzuc(),30,1.6,.32,Z,(.125,.155),.22,(0,.03),wo=in_);streu(Tchamp(),36,1.6,.27,Z,(.11,.14),.5,(0,.04),wo=in_)
    for x,y in poisson(18,1.5,.42):
        if in_(x,y):creme(x,y,zf(x,y)+.03,R.uniform(.07,.11),.06,seed=x*9)
    kraut(poisson(80,1.5,.12),lambda x,y:Z(x,y)+.03,.9);pfeffer(poisson(150,1.5,.04),lambda x,y:Z(x,y)+.01)
def kw44_so(): # Raclette
    table();plate();K=[(-.62,.20,.27,.3),(-.14,.48,.26,1.2),(-.40,-.26,.27,2.4),(.20,.08,.27,.2),(-.16,.10,.26,1.0)]
    for i,(x,y,s,a) in enumerate(K):gschwellti(x,y,.16,s,a,True,i)
    ko=lambda x,y:max([.0]+[.21*sqrt(max(0,1-(B(x-a,y-b)/(s*1.33))**4)) for a,b,s,_ in K])
    cx,cy=-.18,.08;f=wob(.84,.13,2);zf=lambda x,y,t:max(ko(x+cx,y+cy),.055+.03*(1-t))+.045*(1-t**5)+.012*fbm(x,y,3,4)
    o=disc(f,zf,vmat('rac',rough=.27,sss=.45,sssr=(.07,.04,.012),bump=.18,bscale=14,coat=.5),110,260,(cx,cy,0));m=o.modifiers.new('g','SMOOTH');m.iterations=9;m.factor=.6
    vcol(o,[mix(mix(h('#E2A232'),h('#EFC25C'),.5+fbm(q.co.x,q.co.y,2,3)),h('#A85A18'),.9*ss(.12,.42,fbm(q.co.x,q.co.y,7,4.5,5))) for q in o.data.vertices])
    Z=lambda x,y:ko(x,y)+.07;pfeffer(poisson(150,.5,.02,cx,cy),Z);m=mat('pap',['#8E2A08','#B84A14'],rough=.8);k=ico(m,1,.3,1,(1,1,1));streu(k,260,.5,.01,Z,(.003,.006),cx=cx,cy=cy)
    for x,y,a in((.78,.52,.9),(.92,.36,1.2),(.70,.72,.4),(1.02,.18,1.4),(.90,.62,.7)):cornichon(x,y,.13,a,.20)
    ms=mat('sil',['#EDE3CC','#FBF6E8'],rough=.22,sss=.5,sssr=(.05,.045,.03),scale=1.2,coat=.6,fleck=.05,bump=.1,stretch=(6,6,.6))
    for x,y in((.78,.24),(.90,.06),(.60,.60),(1.06,.0)):o=form(ms,'ell',(1,1,.9),.05);o.location=(x,y,.13);o.scale=(.075,)*3
    streu(Tzuc(),15,.32,.13,lambda x,y:.11,(.12,.14),.5,(0,.12),.68,-.50);streu(Tchamp(),15,.32,.12,lambda x,y:.13,(.11,.13),.7,(0,.12),.62,-.44)
    for i in range(4):birne(-.62+i*.16,-.66-.05*i,.13+.02*i,1.2+.12*i,.21,.45)
def linsen(F,n,rad,z,cx=0,cy=0,wo=None,gr=(.024,.031),name='lin'):
    K=[form(mat(name,F,rough=.42,sss=.12,scale=1,rnd=.3,coat=.3,fleck=.25,bump=.2,bscale=5),'ell',(1,1,.48),.07,1,sub=2,seed=i) for i in range(4)]
    for _ in range(n):
        a=R.random()*6.28;d=rad*sqrt(R.random());x,y=cx+cos(a)*d,cy+sin(a)*d
        if not wo or wo(x,y):inst(R.choice(K),(x,y,z(x,y)+R.uniform(-.02,.022)),rr(1.1),R.uniform(*gr))
def kw44_mo(): # Lachs auf Linsen
    table();plate();z=lambda x,y:.07+.17*max(0,1-(B(x,y)/1.0)**2)**.6+.03*fbm(x,y,2,2.5)
    bett('lib',wob(.93,.05),lambda x,y,t:z(x,y)-.03,('#2E2A14','#453E1E','#1E1A0C'),rough=.5);linsen(['#3E3A1C','#66602E','#8C8044'],3000,.97,z)
    streu(wuerfel('rbw',['#D2640F','#EC8A2C']),110,.93,.06,z,(.028,.042),pi,(0,.02));streu(Tzwie(),40,.9,.1,z,(.05,.08),.8,(0,.02));filet(.02,.02,.37,.25,.98)
    g2.G0.zitrone(.18,.06,.545,(.1,.06,.4),.165);S=[(-.62,-.38),(-.2,-.66),(.45,-.55)]
    for i,(x,y) in enumerate(S):creme(x,y,z(x,y)-.01,(.17,.22,.15)[i],.07,('#E9CF86','#F6E8BE'),'senf',i)
    kraut([(R.uniform(-.55,.5),R.uniform(-.2,.2)) for _ in range(26)],lambda x,y:.535+.0*x,.6);kraut(poisson(40,.95,.12),lambda x,y:z(x,y)+.03 if abs(y)>.4 or abs(x)>.8 else -1,.8);pfeffer(poisson(60,.9,.05),lambda x,y:z(x,y)+.03 if abs(y)>.42 else .53 if abs(x)<.5 and abs(y)<.2 else -1)
def fleisch(name,F,n=7,sc=(1,.42,.3),knus=.5):
    def mk(i):
        def c(x,y,z):return mix(mix(h(F[0]),h(F[1]),.5+fbm(x+i,y,z,1.4)),h(F[2]),knus*2*ss(-.05,.5,fbm(x,y+i,z,1.6)))
        return form(vmat(name,rough=.46,sss=.22,sssr=(.05,.025,.012),bump=.7,bscale=7,coat=.3),'box',(sc[0]*R.uniform(.8,1.2),sc[1]*R.uniform(.8,1.2),sc[2]),.45,1.3,4,4,i,c,R.uniform(-.25,.25))
    return [mk(i) for i in range(n)]
def kw44_di(): # Gyros
    table();plate();z=lambda x,y:.08+.26*max(0,1-B(x+.42,y+.12)**2/.36);bett('gyb',lambda a:.5,lambda x,y,t:z(x-.42,y-.12)-.08,('#8A4A1C','#A86428','#5A2A0E'),-.42,-.12)
    streu(fleisch('gyr',('#C98A4C','#DDAA6A','#7A3510')),95,.60,.085,z,(.12,.17),.7,(-.02,.06),-.42,-.12)
    def c(x,y,d):return mix(mix(h('#DB6E1C'),h('#EE9440'),.5+fbm(x,y,d,1.5)),h('#6E2A0A'),.9*ss(.05,.45,fbm(x,y+3,d,1.4)+.25*abs(x)-.1))
    K=[form(vmat('sus',rough=.46,sss=.3,sssr=(.06,.025,.006),bump=.4,bscale=9,coat=.25),'box',(1,.27,.24),.2,1,3.2,4,i,c,R.uniform(-.12,.12)) for i in range(5)];streu(K,26,.42,.11,lambda x,y:.11+.14*max(0,1-B(x-.3,y-.62)**2/.2),(.21,.27),.35,(0,.06),.28,.60)
    napf(.50,-.62,.05,.36);creme(.50,-.62,.20,.31,.07,seed=2);streu(wuerfel('gurw',['#A9C66A','#DDE8AE']),18,.2,.07,lambda x,y:.275,(.018,.03),cx=.50,cy=-.62);kraut(poisson(14,.2,.06,.5,-.62),lambda x,y:.28,.7)
    tomhalb(17,.36,lambda x,y:.13,.86,.08);streu(Tgur(),16,.36,.13,lambda x,y:.13,(.10,.13),.7,(0,.10),.84,.08);streu(Tzwie(),14,.36,.1,lambda x,y:.2,(.07,.10),.8,(0,.05),.84,.08)
    kraut(poisson(50,.55,.08,-.42,-.12),lambda x,y:z(x,y)+.09,.8);pfeffer(poisson(120,1.1,.04),lambda x,y:max(z(x,y)+.08,.09));g2.G0.zitrone(-.72,-.72,.13,(.35,.1,.5),.18)
def kw45_cevapcici():
    table();plate();z=reis(-.40,.34,.66,.24,2800,('#D9803A','#EBA860'),'dju')
    streu(Tpepe(),40,.6,.12,z,(.04,.06),.9,(0,.03),-.4,.34);streu(Terbs(),65,.62,.08,z,(.034,.042),pi,(0,.025),-.4,.34)
    def c(i):return lambda x,y,d:mix(mix(h('#7A3E1C'),h('#9E5A2C'),.5+fbm(x*2+i,y,d,1.6)),h('#2A1208'),.9*ss(.0,.42,fbm(x*2,y+i,d,1.5)+.18*(sin(x*11)>.55)))
    for i,(x,y,a,zz) in enumerate(((-.28,-.58,.25,.17),(.06,-.50,.35,.17),(.38,-.36,.45,.17),(-.10,-.36,.28,.36),(.22,-.24,.42,.36),(.62,-.12,.7,.17))):
        o=form(vmat('cev',rough=.42,sss=.15,sssr=(.04,.015,.008),bump=1,bscale=11,coat=.45),'log',(2.5,1,.95),.16,1.6,5,5,i,c(i));o.location=(x,y,zz);o.rotation_euler=(R.random()*6,0,a+1.1);o.scale=(.122,)*3
    creme(.80,.36,.07,.21,.12,('#A82A0A','#CC4E18'),'ajv',1);streu(Ttom(),16,.16,.06,lambda x,y:.17,(.02,.035),cx=.8,cy=.36);creme(.42,.68,.07,.21,.12,seed=3);kraut(poisson(18,.4,.09,.6,.5),lambda x,y:.19,.8);kraut(poisson(40,.6,.09,-.4,.34),lambda x,y:z(x,y)+.03,.8);pfeffer(poisson(50,1.1,.06),lambda x,y:.09)
def ragubett(name,cx,cy,rad,ho,basis,F=('#74220A','#A03C10','#5A1806','#CF7A2C'),n=500):
    z=lambda x,y:basis+ho*max(0,1-B(x-cx,y-cy)**2/(rad*1.05)**2)**.7+.04*fbm(x,y,1,3.5);f=wob(rad,.09,cx+1);bett(name,f,lambda x,y,t:z(x+cx,y+cy)-.10*t**6,F,cx,cy,sss=0,rough=.42,bump=.8)
    streu(Thack(),n,rad*.96,.03,z,[.02,.026,.032,.042,.052],pi,(-.01,.02),cx,cy);streu(Ttom(),int(n/18),rad*.9,.12,z,(.035,.06),.6,(0,.02),cx,cy);return z
def kw45_gnocchi():
    table();plate();z=lambda x,y:.09+.20*max(0,1-B(x+.22,y+.12)**2/.7)
    m=mat('gno',['#C9853A','#E3BE82','#EFDAB0'],rough=.55,sss=.3,sssr=(.05,.035,.015),scale=1.6,coat=.12,rnd=.08,bump=.45,bscale=7,fleck=.10);K=[]
    for i in range(4):
        o=form(m,'box',(1.12,.84,.70),.10,1,2.7,5,i)
        for w in o.data.vertices:
            if w.co.z>0:w.co.z-=.20*math.exp(-(w.co.x**2+w.co.y**2)/.12)+.045*(sin(w.co.y*15)>.2)
        K.append(o)
    streu(K,105,.80,.145,z,(.095,.11),.8,(-.03,.04),-.22,-.12);ragubett('rag2',-.22,-.04,.60,.13,.27,n=620);streu(Thack(),60,.8,.07,lambda x,y:z(x,y)+.10,(.015,.03),cx=-.22,cy=-.12)
    for i,(x,y,s) in enumerate(((.62,.58,.72),(.92,.26,.66),(.80,-.10,.58),(.34,.82,.6),(1.0,.0,.45))):broc(x,y,.13,s,(R.uniform(-.7,.4),R.uniform(-.3,.6),i),i,1,260)
    parm(260,.55,lambda x,y:.45-.25*B(x+.22,y+.02)**2,-.22,-.02);m=mat('bro',['#A8651E','#D39A48'],rough=.8,fleck=.3);streu(ico(m,1,.6,1.5),240,.42,.012,lambda x,y:.30+.08*n3(x*3,y*3),(.007,.014),cx=.74,cy=.36)
    basil(-.28,.02,.50,2.6,.8,.25,1);basil(-.12,.03,.50,.5,.75,.3,2);basil(-.20,-.08,.50,-1.1,.55,.3,3)
def kw46_aelpler():
    table();tief();z=lambda x,y:.32+.18*max(0,1-B(x,y)**2/1.1)
    bett('aeb',lambda a:1.13,lambda x,y,t:z(x,y)-.05,('#E0B768','#EFD08C','#D09A48'),sss=.3);K=[rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,sssr=(.05,.03,.012),scale=2.5,coat=.35,bump=.1,fleck=.07,rnd=.06),.22,.042,.11,0,0) for _ in range(3)]
    streu(K,520,1.06,.062,z,(.9,1.1),1.6,(-.04,.05));streu(Tkart(),42,1.0,.19,z,(.065,.085),pi,(.0,.05));o=creme(0,0,.0,.01,.01)
    m=vmat('kae',rough=.32,sss=.4,sssr=(.05,.035,.015),bump=.2,coat=.35)
    for i,(x,y) in enumerate(poisson(20,.95,.25)):o=disc(wob(R.uniform(.07,.14),.18,i),lambda u,v,t:.03*(1-t**2)+.03*n3(u*8+i,v*8),m,16,50,(x,y,z(x,y)+.05));vcol(o,[h('#F3D68A')]*len(o.data.vertices))
    zwiebeln(330,.62,lambda x,y:z(x,y)+.06,-.05,.05);kraut(poisson(60,1.0,.11),lambda x,y:z(x,y)+.08,.7);pfeffer(poisson(90,1,.04),lambda x,y:z(x,y)+.07)
    napf(1.42,-.92,0,.42);creme(1.42,-.92,.17,.36,.09,('#D9B14A','#EBCB72'),'apf',3,.03)
def kw46_kernotto():
    table();tief();z=lambda x,y:.33+.10*max(0,1-B(x,y)**2/1.1)+.02*fbm(x,y,2,3)
    bett('keb',lambda a:1.215,z,('#D88A2C','#E9A94A','#C06E1A'),sss=.3,rough=.32);linsen(['#C8904A','#E2B36C','#F0CB8C'],2700,1.18,z,gr=(.03,.04),name='ker')
    def c(x,y,d):return mix(mix(h('#E07A14'),h('#F09A34'),.5+fbm(x,y,d,1.3)),h('#9A4A0E'),.7*ss(.15,.5,fbm(x,y+5,d,1.3)))
    K=[form(vmat('but',rough=.38,sss=.4,sssr=(.06,.025,.006),bump=.3,bscale=9,coat=.3),'box',(1,.9,.85),.13,1.0,5,4,i,c) for i in range(5)];streu(K,62,1.0,.16,z,(.065,.095),.9,(.01,.05))
    parm(380,.95,lambda x,y:z(x,y)+.04,gr=(.008,.02));m=mat('sab',['#4A6438','#6F8A56','#8FA574'],rough=.6,sss=.15,scale=5,bump=.6,bscale=40,fleck=.15);L=leafmesh(m,.34,.07,.8,.3,.012)
    for i in range(6):a=i*1.05;inst(L,(cos(a)*.15,sin(a)*.15+.02,z(0,0)+.09),(R.uniform(-.4,.4),-.3,a),R.uniform(.7,1.05))
    pfeffer(poisson(120,1,.04),lambda x,y:z(x,y)+.04);zwei(poisson(20,1,.2),lambda x,y:z(x,y)+.03)
def kw46_polenta():
    table();tief()
    z=lambda x,y:.34+.10*max(0,1-B(x,y)**2/1.3)+.055*fbm(x,y,2,1.6,2)+.030*sin(12*B(x+.1,y)+1.6*math.atan2(y,x+.1)+2*n3(x,y,3,1.5))*ss(.05,.3,B(x,y))*(1-ss(1.0,1.2,B(x,y)))
    bett('pol',lambda a:1.215+.0*a,z,('#E6BE55','#EBC863','#E2B648'),sss=.4,rough=.34,bump=.9,bscale=75,coat=.35)
    f=lambda x,y:B(x,y)/(.72*(1+.14*sin(2*math.atan2(y,x)+1)+.10*sin(5*math.atan2(y,x))))
    s=lambda x,y:z(x,y)+.075*max(0,1-f(x,y)**3)**.6
    bett('sug',lambda a:.72*(1+.14*sin(2*a+1)+.10*sin(5*a)),lambda x,y,t:s(x,y)+.01-.05*t**9+.03*fbm(x,y,5,6),('#8E1E08','#B03A10','#6A1606','#CC6420'),rough=.3,sss=.1,bump=.8,coat=.5)
    streu(Ttom(),90,.66,.09,lambda x,y:s(x,y)+.012,[.03,.045,.06,.08],.5,(-.01,.012),wo=lambda x,y:f(x,y)<.92);streu(Tzwie(),36,.6,.1,lambda x,y:s(x,y)+.02,(.04,.07),.6,(0,.02))
    for i,(x,y) in enumerate(((-.34,.10),(.20,.28),(.30,-.16),(-.10,-.28),(-.02,.06))):
        o=disc(wob(.15,.2,i),lambda u,v,t:.05*(1-t**3)+.02*fbm(u+i,v,1,6),vmat('mzz',rough=.3,sss=.5,sssr=(.05,.042,.03),bump=.25,bscale=14,coat=.45),40,100,(x,y,s(x,y)+.035));vcol(o,[mix(h('#F1E2BE'),h('#FFF8E6'),.5+fbm(w.co.x,w.co.y,i,6)) for w in o.data.vertices])
    parm(260,1.0,lambda x,y:s(x,y)+.02);basil(.06,.10,.60,2.6,.9,.25,1);basil(.22,.12,.60,.5,.85,.3,2);basil(.13,.0,.60,-1.1,.65,.3,3);pfeffer(poisson(110,1.0,.05),lambda x,y:s(x,y)+.01);zwei(poisson(26,1.1,.13),lambda x,y:z(x,y)+.012 if B(x,y)>.8 else -1)
def kw47_geschnetzeltes():
    table();plate();zr=roesti(-.42,.34,.62);s=rahm('ra2',.22,-.34,.80,.19,('#CFA672','#E2C596','#B98750','#EFDFBE'))
    streu(fleisch('kal',('#C9966A','#DDB48A','#8A4E24'),knus=.35),52,.62,.13,lambda x,y:s(x,y)+.02,(.12,.16),.6,(0,.05),.22,-.34);streu(Tchamp(),30,.62,.15,lambda x,y:s(x,y)+.05,(.085,.115),.8,(0,.05),.22,-.34)
    P=smoothprof([(-1,0),(-.6,.42),(0,.55),(.6,.42),(1,0),(.5,.02),(0,.06),(-.5,.02),(-1,0)],5)[:-1];K=[scheibe(P,.22,vmat('apfe',rough=.36,sss=.45,sssr=(.05,.04,.015),bump=.2,coat=.35),lambda x,y,k,z:mix(mix(h('#EBCB78'),h('#F6E2A4'),.5+fbm(x,y,1,2)),h('#B5341A'),ss(.9,1,k)*(y>.25)),seed=i) for i in range(3)];streu(K,13,.58,.26,lambda x,y:s(x,y)+.07,(.12,.15),.6,(0,.03),.22,-.34)
    salat(.84,.46,.32,34,L=.62,W=.26);kraut(poisson(45,.65,.09,.22,-.34),lambda x,y:s(x,y)+.09,.8);pfeffer(poisson(80,.7,.05,.2,-.3),lambda x,y:s(x,y)+.07)
def kw47_luganighe():
    table();tief();z=lambda x,y:.30+.24*max(0,1-B(x,y)**2/1.15);bett('peb',lambda a:1.0,lambda x,y,t:z(x,y)-.10,('#C08A40','#D9AE64','#8A5220'))
    streu(pennep(),300,1.02,.095,z,(.95,1.15),.7,(-.04,.06));K=fleisch('lug',('#A65A34','#C07A4C','#5E2610'),8,(1,.85,.7));streu(K,75,.95,.13,lambda x,y:z(x,y)+.05,[.04,.055,.07,.085],pi,(0,.03));fenchel(48,.92,lambda x,y:z(x,y)+.06)
    parm(420,.9,lambda x,y:z(x,y)+.08,gr=(.007,.018));P=[]
    for x0,y0 in poisson(9,.6,.3):
        a0=R.random()*6.28;q=z(x0,y0)+.12
        for i in range(10):
            t=i/10;x=x0+cos(a0)*t*.2;y=y0+sin(a0)*t*.2
            for g in(-1,1):b=a0+g*.8;l=.06*(1-t*.6);P.append([(x,y,q),(x+cos(b)*l*.5,y+sin(b)*l*.5,q+.02),(x+cos(b)*l,y+sin(b)*l,q,.4)])
        P.append([(x0,y0,q),(x0+cos(a0)*.1,y0+sin(a0)*.1,q+.01),(x0+cos(a0)*.2,y0+sin(a0)*.2,q)])
    curve(P,mat('feg',['#3E6B1E','#6B9438'],rough=.5,sss=.2),.0045,2);pfeffer(poisson(140,1,.04),lambda x,y:z(x,y)+.09)
def kw48_cavolfiore():
    table();tief();z=lambda x,y:.30+.24*max(0,1-B(x,y)**2/1.15);bett('cab',lambda a:1.0,lambda x,y,t:z(x,y)-.10,('#D9B470','#E9CC92','#B98A44'),sss=.3)
    K=[rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,sssr=(.05,.03,.012),scale=2.5,coat=.35,bump=.1,fleck=.07,rnd=.06),.26,.05,.16,.3,.05) for _ in range(3)];streu(K,300,1.02,.085,z,(.95,1.1),1.4,(-.04,.05))
    for i,(x,y) in enumerate(poisson(17,.85,.33)):broc(x,y,z(x,y)+.0,R.uniform(.38,.55),(R.uniform(-.8,.8),R.uniform(-.8,.8),i),i,1+i%2,230)
    m=mat('bro',['#9A5818','#C98C3C'],rough=.8,fleck=.3);streu([ico(m,1,.6,1.5,(1,.8,.7),i) for i in range(3)],700,.95,.008,lambda x,y:z(x,y)+.08,(.006,.015),dz=(0,.05));parm(260,.9,lambda x,y:z(x,y)+.10,gr=(.007,.018));kraut(poisson(80,.95,.09),lambda x,y:z(x,y)+.12,.9);pfeffer(poisson(120,1,.04),lambda x,y:z(x,y)+.10)
def suppe(name,F,z0,**k):
    z=lambda x,y:z0+.010*fbm(x,y,2,2);bett(name,lambda a:1.215,z,F,**{**dict(rough=.12,sss=.25,bump=.12,coat=.5),**k});return z
def kw48_linsen():
    table();tief();z=suppe('lsu',('#5E3214','#7E4A20','#46220C','#A5652A'),.35);Z=lambda x,y:z(x,y)+.015+.05*max(0,1-B(x,y)**2);linsen(['#4A2A12','#74461F','#966030'],2300,1.18,Z)
    def c(x,y,k,q):return mix(mix(h('#A84A30'),h('#C2684A'),.5+fbm(x,y,1,3)),mix(h('#EBC9A8'),h('#5A1C0C'),ss(.9,1,k)),max(ss(.16,.34,fbm(x,y,6,4,2)),ss(.9,1,k)))
    K=[scheibe(kreis(110,.04,i),.32,vmat('wur',rough=.36,sss=.25,sssr=(.04,.015,.008),bump=.35,bscale=12,coat=.4),c,[.06*k for k in range(1,16)]+[.95],seed=i) for i in range(4)]
    streu(K,26,.95,.27,lambda x,y:Z(x,y)+.035,(.115,.13),.45,(0,.05));streu(Trueb(),34,1.0,.2,lambda x,y:Z(x,y)+.02,(.07,.09),.6,(0,.03));streu(Tkart(),38,1.0,.19,lambda x,y:Z(x,y)+.02,(.06,.09),pi,(0,.02));streu(Tpepe(),34,1.0,.2,lambda x,y:Z(x,y)+.03,(.05,.075),.6,(0,.02))
    creme(.05,.0,Z(0,0)+.05,.24,.12);kraut(poisson(60,.95,.11),lambda x,y:Z(x,y)+(.17 if B(x,y)<.22 else .07),.9);pfeffer(poisson(60,1,.05),lambda x,y:Z(x,y)+.05)
def kw48_minestrone():
    table();tief();z0=.37;bett('msu',lambda a:1.24,lambda x,y:z0+.006*fbm(x,y,2,3),('#B8742A','#C8883A','#A5621F','#D69C48'),rough=.10,sss=.3,bump=.06,coat=.6)
    A=lambda x,y:z0-.022+.028*fbm(x,y,7,1.3,2);G=lambda n,F:wuerfel(n,F,(1,.9,.85),4);k=(-.03,.022)
    streu(G('sel',['#D2C284','#E9DCAA']),44,1.14,.16,A,(.055,.08),pi,k);streu(G('rbg',['#D2640F','#EC8A2C']),70,1.14,.14,A,(.05,.08),pi,k);streu(Trueb(),26,1.1,.22,A,(.075,.095),.6,k);streu(Tkart(),38,1.14,.19,A,(.06,.09),pi,k);streu(Ttom(),28,1.1,.2,A,(.05,.08),.6,k)
    la=[rohr(mat('lau',['#6E9A34','#A9C466','#DCE4AC'],rough=.34,sss=.45,sssr=(.05,.06,.02),scale=6,coat=.4,bump=.3,stretch=(1,5,5),rnd=.2),.05,.085,0,0,0,w) for w in(.85,.6)];streu(la,46,1.12,.18,A,(.7,1.0),1.5,k)
    K=[rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,sssr=(.05,.03,.012),scale=2.5,coat=.35,bump=.1,fleck=.07,rnd=.06),.19,.048,.11) for _ in range(2)];streu(K,62,1.12,.15,A,(.95,1.15),1.0,k)
    mw=mat('wirz',['#3F6E1C','#6E9438','#AFC470'],rough=.4,sss=.3,sssr=(.03,.05,.012),scale=2.5,bump=.6,bscale=8,coat=.4,fleck=.15);streu([form(mw,'ell',(.16,R.uniform(.08,.12),.018),.75,2.0,sub=4,seed=i,biege=.03) for i in range(8)],34,1.08,.2,lambda x,y:z0+.004,(.6,1.0),.25,(0,.012))
    parm(260,.5,lambda x,y:z0+.03,gr=(.008,.02));kraut(poisson(60,1.1,.11),lambda x,y:z0+.012,.8);zwei(poisson(190,1.16,.05),lambda x,y:z0+.005);pfeffer(poisson(110,1.1,.05),lambda x,y:z0+.008)
def rauchlachs(x,y,z,a,s,sd):
    nu,nv=90,34;v=[];fa=[];C=[]
    for i in range(nu+1):
        u=i/nu
        for j in range(nv+1):
            w=j/nv-.5;X=(u-.5)*1.0+.10*sin(w*5+sd);Y=w*.55*(1-.35*abs(u-.5)*2)*(1+.25*n3(u*3,sd));Z=.09*abs(sin(u*9+sd+w*1.5))*(.6+.6*n3(u*4+sd,w*2)**2)+.02;v.append((X*.72,Y,Z));g=mix(h('#E8693A'),h('#F08E5E'),.5+fbm(X,Y,sd,4));l=abs(((X*9+4*abs(w)+.6*fbm(X,Y,1,3))%1)-.5)*2;C.append(mix(g,h('#F9CFAE'),.8*(1-ss(0,.2,l))))
    for i in range(nu):
        for j in range(nv):q=i*(nv+1)+j;fa.append((q,q+1,q+nv+2,q+nv+1))
    o=mesh(v,fa,vmat('rla',rough=.26,sss=.45,sssr=(.05,.02,.01),bump=.2,bscale=30,coat=.4));vcol(o,C);m=o.modifiers.new('d','SOLIDIFY');m.thickness=.014;o.location=(x,y,z);o.rotation_euler=(0,0,a);o.scale=(s,)*3
def kw48_rauchlachs():
    table();plate();z=roesti(-.10,.05,.86,.08,.11);Z=lambda x,y:z(x,y)+.02
    for i,(x,y,a) in enumerate(((-.42,.30,.3),(-.52,-.08,-.3),(-.10,.42,.9),(-.22,-.42,.15))):rauchlachs(x,y,Z(x,y)+.01,a,.85,i*1.7)
    ei(.24,-.06,Z(.24,-.06),1.15,2.1);creme(.18,.50,Z(.2,.5)-.01,.17,.10);kraut(poisson(60,.8,.09,-.1,.05),lambda x,y:Z(x,y)+.07,.7)
    def c(x,y,k,q):return mix(mix(h('#F4F1E2'),h('#FFFFFA'),.5+fbm(x,y,1,3)),h('#E8E6CC'),ss(.93,1,k))
    streu([scheibe(kreis(40,.03,i),.07,vmat('ret',rough=.28,sss=.5,sssr=(.05,.05,.04),bump=.1,coat=.45),c,woelb=R.uniform(-.25,.25),seed=i) for i in range(4)],24,.24,.07,lambda x,y:.13,(.11,.14),.6,(0,.14),.98,.28)
    g2.G0.zitrone(.84,-.46,.15,(.5,-.2,.6),.19);pfeffer(poisson(130,.85,.04,-.1,.05),lambda x,y:Z(x,y)+.055)
def kw51_lachs():
    table();plate();z=nest(0,0,.98,.30,130,F=('#DDB466','#EBCB88','#F2DAA4'));bett('sah',wob(1.05,.07,1),lambda x,y,t:.10+.02*(1-t)+.01*fbm(x,y,1,4),('#E6CC98','#F0DEB8','#D8B47C'),0,-.05,sss=.35,rough=.22,coat=.5)
    for i,(x,y) in enumerate(poisson(26,.85,.24)):o=disc(wob(R.uniform(.10,.2),.25,i),lambda u,v,t:z(x+u,y+v)-z(x,y)+.035*(1-t**2)-.03*t**4+.02*n3(u*9+i,v*9),vmat('sa2',rough=.2,sss=.4,sssr=(.05,.035,.02),coat=.5,bump=.15),24,70,(x,y,z(x,y)+.03));vcol(o,[h('#EFDDB4')]*len(o.data.vertices))
    m=vmat('spi',rough=.4,sss=.2,sssr=(.03,.05,.01),bump=.5,bscale=16,coat=.35);ms=mat('spn',['#1E4212','#33611C','#4C7C2A'],rough=.4,sss=.2,sssr=(.03,.05,.01),scale=3,bump=.6,bscale=14,coat=.35,fleck=.2);K=[form(ms,'ell',(.15,R.uniform(.05,.08),.03),.55,2.6,sub=4,seed=i,biege=R.uniform(-.04,.04)) for i in range(9)]
    streu(K,62,.88,.11,lambda x,y:z(x,y)+.035,(.7,1.2),.45,(-.02,.02))
    def c(i):return lambda x,y,d:mix(mix(h('#E58A5E'),h('#F2AC86'),.5+fbm(x,y,d+i,1.5)),h('#F8DCC2'),.85*(1-ss(0,.22,abs(((x*2.6+.5*abs(y)+.3*fbm(x,y,d,2))%1)-.5)*2)))
    L=[form(vmat('lwu',rough=.4,sss=.4,sssr=(.06,.025,.012),bump=.5,bscale=8,coat=.3),'box',(1,.8,.6),.24,1.2,4,5,i,c(i)) for i in range(6)];streu(L,17,.8,.32,lambda x,y:z(x,y)+.07,(.14,.19),.5,(0,.04))
    parm(420,.9,lambda x,y:z(x,y)+.07,gr=(.007,.018));pfeffer(poisson(170,.95,.035),lambda x,y:z(x,y)+.08)
def g_gschwellti():
    table();mh=mat('bret',['#8A5A30','#B0804C','#CFA26A'],rough=.55,scale=1.6,detail=9,stretch=(.6,6,1),bump=.25,fleck=.08);form(mh,'box',(1.75,1.12,.05),0,1,12,5).location=(0,0,.05);b=.10
    for i,(x,y,a,hb) in enumerate(((-1.05,.42,.3,0),(-.62,.62,1.2,0),(-.78,.18,2,1),(-1.18,.0,.6,1),(-.40,.30,.2,0),(-.84,.46,.9,0))):gschwellti(x,y,b+(.19 if i<5 else .46),.21,a,hb,i)
    def kaese(x,y,a,F,loch,sc):
        o=form(vmat('ks'+F[0],rough=.42,sss=.45,sssr=(.06,.045,.015),bump=.2,bscale=10,coat=.15),'box',(1,1,1),.05,1,9,6)
        for w in o.data.vertices:w.co.y*=(.35+.65*(1-(w.co.x+1)/2));w.co.x*=sc[0];w.co.y*=sc[1];w.co.z*=sc[2]
        C=[]
        for w in o.data.vertices:
            g=mix(h(F[0]),h(F[1]),.5+fbm(*w.co,3));u=-w.co.x/sc[0]
            if u>.86:g=h(F[2])
            C.append(g)
            if loch and w.co.z>sc[2]*.8:
                for lx,ly,lr in((-.1,.02,.055),(.12,-.03,.04),(-.24,-.10,.045),(-.25,.13,.035)):
                    d=B(w.co.x-lx,w.co.y-ly)
                    if d<lr:w.co.z-=sqrt(lr*lr-d*d)*.9
        vcol(o,C);o.location=(x,y,b+sc[2]);o.rotation_euler=(0,0,a)
    kaese(.28,.62,.35,('#EFCB6A','#F6DD92','#A8702E'),1,(.42,.30,.12));kaese(.98,.60,-.35,('#E8B84E','#F0CC78','#7A4A20'),0,(.40,.26,.11))
    for i in range(4):
        o=form(vmat('ksb',rough=.42,sss=.4,sssr=(.06,.045,.015),bump=.15),'box',(.24,.17,.016),.03,1,10,5);vcol(o,[mix(h('#F0D080'),h('#F8E4A6'),.5+fbm(*w.co,4)) for w in o.data.vertices]);o.location=(.62+i*.13,.16+.02*i,b+.03+.022*i);o.rotation_euler=(.1,-.12,.5+.12*i)
    napf(-.10,-.30,b,.40);creme(-.10,-.30,b+.17,.345,.08,seed=2);m=mat('sch',['#2F5E18','#5E8F34'],rough=.5,sss=.2);k=rohr(m,.055,.011,n=10,k=2);streu(k,90,.27,.025,lambda x,y:b+.262,(.8,1.2),.4,(0,.012),-.10,-.30)
    mr=mat('rbs',['#D9680F','#EC8426'],rough=.42,sss=.4,sssr=(.06,.025,.006),scale=2,stretch=(1,6,6),coat=.2,bump=.25)
    for i in range(13):o=form(mr,'box',(1,.13,.12),.08,1,5,4,i);o.location=(.55+R.uniform(-.04,.04),-.55+(i%6)*.062,b+.03+.055*(i//6));o.rotation_euler=(0,0,.15+R.uniform(-.09,.09));o.scale=(.24,)*3
    G=Tgur()
    for i in range(9):inst(G[i%4],(1.02+.075*i-.0,-.46+.03*i,b+.05+.01*i),(.0,-.5,.4),.135)
    for i in range(5):birne(-.92+i*.13,-.52-.05*i,b+.05+.02*i,1.2+.1*i,.21,.4)
    for i,(x,y) in enumerate(((1.0,-.08),(1.12,-.02),(1.22,-.12),(1.08,.10),(1.30,.04))):cornichon(x,y,b+.05,i*.5,.13)
    pfeffer(poisson(40,1.0,.08),lambda x,y:b+.004)
def kw51_risotto():
    table();tief();z=lambda x,y:.33+.09*max(0,1-B(x,y)**2/1.1)+.02*fbm(x,y,2,3)
    bett('rib',lambda a:1.215,z,('#E2BFA0','#EDD6BC','#C99A86'),sss=.35,rough=.28,coat=.45);m=mat('rik',['#E8CDB0','#F4E4CB','#FBF3E2'],rough=.32,sss=.3,sssr=(.03,.022,.016),scale=1.2,coat=.35,rnd=.1,fleck=.06);K=[form(m,'ell',(1.75,.9,.85),.08,1,sub=2,seed=i) for i in range(4)]
    for _ in range(3500):a=R.random()*6.28;d=1.18*sqrt(R.random());x,y=cos(a)*d,sin(a)*d;inst(R.choice(K),(x,y,z(x,y)+R.uniform(-.02,.02)),(R.uniform(-.4,.4),R.uniform(-.5,.5),R.random()*6.28),R.uniform(.021,.026))
    v=vmat('rad',rough=.36,sss=.25,sssr=(.04,.015,.015),bump=.35,bscale=20,coat=.35);P=lambda i:smoothprof([(-1,-.16),(-.3,-.36),(.4,-.28),(1,-.12),(1,.14),(.3,.34),(-.4,.26),(-1,.12),(-1,-.16)],5)[:-1]
    K=[scheibe(P(i),.05,v,(lambda i:lambda x,y,k,q:mix(mix(h('#4A0A1A'),h('#7C1C2E'),.5+fbm(x,y,i,2)),h('#E8C4C0'),.85*math.exp(-((y+.03*sin(x*3))/.045)**2)*ss(-1,.2,-x+.4)))(i),woelb=R.uniform(-.6,.6),seed=i) for i in range(6)]
    streu(K,95,1.02,.09,z,(.11,.19),.6,(.0,.05));parm(420,.95,lambda x,y:z(x,y)+.05,gr=(.008,.024));kraut(poisson(24,.9,.2),lambda x,y:z(x,y)+.06,.8);pfeffer(poisson(150,1.05,.04),lambda x,y:z(x,y)+.04);zwei(poisson(26,1.05,.15),lambda x,y:z(x,y)+.025)
IDS=['kw44-mi','kw44-do','kw44-fr','kw44-so','kw44-mo','kw44-di','kw45-cevapcici','kw45-gnocchi','kw46-aelpler','kw46-kernotto','kw46-polenta','kw47-geschnetzeltes','kw47-luganighe','kw48-cavolfiore','kw48-linsen','kw48-minestrone','kw48-rauchlachs','kw51-lachs','g-gschwellti','kw51-risotto']
WEIT={'g-gschwellti':dict(lens=70,tgt=(0,.02,.2)),'kw44-fr':dict(lens=66,cam=(.25,-4.2,4.0)),'kw46-aelpler':dict(lens=72,tgt=(.12,-.08,.2))}
if __name__=='__main__':
    import time,os,traceback
    q=sys.argv[2];os.makedirs('out',exist_ok=True)
    for k in(IDS if sys.argv[1]=='alle' else sys.argv[1].split(',')):
        t=time.time()
        try:
            reset();R.seed(5);globals()[k.replace('-','_')]();t1=time.time()-t
            scene(('out/v_' if q=='v' else 'out/f_')+k+'.png',*((540,360,20) if q=='v' else (960,640,60)),**WEIT.get(k,{}));print('ZEIT',k,round(t1),round(time.time()-t),flush=True)
        except Exception:print('FEHLER',k,traceback.format_exc()[-500:],flush=True)
