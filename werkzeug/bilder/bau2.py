import bau
from bau import *
I.update({
'chips':(Tchips,26,.24,(.17,.21),.7),'chipss':(Tchips,14,.2,(.10,.14),.9),'thonf':(lambda:FO('tfi','box',(1,.75,.5),('#F0E4CC','#FBF6E8','#D2A868'),.15,q=3.2,d=.22,bump=.5),24,.27,(.11,.15),.7),
'brotw':(lambda:FO('bwu','box',(1,.9,.8),('#E0BC80','#F0D8A8','#8A4E1C'),.4,q=5,d=.16,coat=0,bump=1,rough=.8),26,.25,(.10,.13),pi),'croutg':(lambda:FO('bwg','box',(1,.9,.7),('#C08238','#DCA860','#7A4214'),.5,q=5,d=.16,coat=.1,bump=1),30,.22,(.09,.13),pi),
'cashew':(lambda:einf('csh','ell',(1,.38,.36),['#DDB878','#F2DCAE'],bi=.5,d=.08),30,.19,(.06,.075),.8),'kaesst':(lambda:FO('kst','box',(1,.75,.10),('#EBC868','#F4DC92','#E0B450'),.1,q=10,d=.03,coat=.15),9,.3,(.2,.24),.35),'kaesst2':(lambda:FO('kw2','box',(1,.55,.45),('#EBC868','#F4DC92','#E0B450'),.1,q=7,d=.05,coat=.15),40,.16,(.055,.08),pi),
'rindr':(lambda:FO('rir','box',(1,.7,.12),('#A8403A','#C4625A','#E8B8A8'),.3,q=3,d=.35,bi=.2,coat=.4),16,.22,(.17,.22),.5),'kalb':(lambda:fleisch('kal',('#C9966A','#DDB48A','#8A4E24'),knus=.35),52,.15,(.12,.16),.6),'filetst':(lambda:gold('rsn',(1,.68,.13),.25,3,10),7,.42,(.27,.31),.2),
'borlo':(lambda:einf('brl','ell',(1,.6,.55),['#8A5040','#B88468','#D8B090'],bi=.25,d=.08),64,.13,(.07,.085),.9),'kirsch':(lambda:einf('kir','ell',(1,1,.95),['#8A0A1E','#B82038'],d=.04,coat=.6,rough=.15),10,.35,(.065,.075),pi),'linsk':(lambda:einf('lik','ell',(1,1,.5),['#4A3E1C','#7A6A32'],d=.06,sub=2),330,.03,(.028,.036),pi),'linsz':(lambda:einf('liz','ell',(1,1,.5),['#4A2A12','#7E4E26'],d=.06,sub=2),420,.04,(.026,.032),pi),
'lugst':(lambda:fleisch('lug',('#A65A34','#C07A4C','#5E2610'),8,(1,.85,.7)),40,.17,(.06,.09),pi),'spargst':(lambda:FO('sps','log',(1,.17,.17),('#5E8A34','#8CB050','#4A5E3A'),.3,d=.06,coat=.35),44,.15,(.12,.17),.4),'tofuw':(lambda:FO('tow','box',(1,.95,.9),('#EFE2C4','#FBF4E2','#E6D2A8'),.1,q=7,d=.06,coat=.35),34,.2,(.08,.10),pi),
'kartsch':(lambda:rund('krs',['#E8C870','#F4E0A0'],'#D8AE54',.10,muster=fleck('#A8641E',.15,.45,1.5)),34,.2,(.15,.19),.25),'tomsch':(lambda:rund('tos',['#C8381C','#DA5634'],'#A01E08',.12,muster=fleck('#EBA05C',.18,.4,3)),22,.28,(.15,.19),.25),'ananr':(lambda:rund('anr',['#EBB92E','#F6D460'],'#D89A1A',.16,muster=fleck('#B87820',.15,.45,2)),3,.3,(.20,.24),.1),
'hoern':(lambda:[rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,scale=2.5,coat=.35,bump=.1,rnd=.06),.22,.045,.12)],150,.10,(.95,1.15),.8),'penn':(pennep,80,.15,(.95,1.15),.5),'zucst':(lambda:einf('zst','box',(1,.07,.03),['#3E6E22','#A8C468','#DCE4A8'],bi=.4,d=.15,stretch=(1,4,4)),60,.1,(.22,.32),.4),
'gurkw':(lambda:wuerfel('gurw',['#8EB050','#DDE8AE'],(1,.9,.8)),70,.09,(.03,.045),pi),'banang':(lambda:FO('bng','box',(1,.34,.28),('#DDA848','#EEC878','#8E4E14'),.6,q=2.6,bi=.3,coat=.45),22,.25,(.20,.24),.4),'haferfl':(lambda:einf('haf','ell',(1,.8,.2),['#D2B078','#E8CFA0'],d=.3,sub=2),120,.06,(.03,.045),pi),
'milchrz':(lambda:einf('mrz','ell',(1.7,.9,.85),['#F0E4CC','#FBF4E4'],d=.08,sub=2),900,.03,(.022,.027),pi),'krithz':(lambda:einf('ktz','ell',(2.1,.8,.75),['#DDB060','#EBCB88'],d=.06,sub=2),700,.035,(.024,.03),pi),'zimt':(lambda:einf('zim','ell',(1,.8,.7),['#7A3E16','#A8622A'],d=.5,sub=1,rough=.9,coat=0),500,.01,(.004,.008),pi),'puder':(lambda:einf('pud','ell',(1,.9,.8),['#F8F4EC','#FFFFFF'],d=.4,sub=1,rough=.95,coat=0),900,.008,(.004,.009),pi),
'kantal':(None,0,0,0)})
SAUCEN.update({'braunb':('#B87428','#D29A48','#7E4614'),'braunc':('#8A4E16','#A86A24','#6A3A0E','#C48A3C'),'klarb':('#B8803A','#CC9A54','#9A6426','#DDB470'),'braunt':('#8E4A1A','#A86428','#6E3410','#C07E3C'),'schwarzb':('#241414','#3E2420','#180C0C','#5A362C'),'zit':('#E6D08C','#F3E4B4','#D2B45E')})
_leg=bau.legauf
def scheibenfleck(z,cx,cy,rad,n,F,nm,ell,gr=(.10,.2),**k):
    for i,(x,y) in enumerate(poisson(n,rad*.85,.17)):
        x+=cx;y=cy+y*ell;o=disc(wob(R.uniform(*gr),.22,i),lambda u,v,t:max(-.12,z(x+u,y+v)-z(x,y))+.03*(1-t**2)+.03*n3(u*9+i,v*9),vmat('sf'+nm,**{**dict(rough=.26,sss=.25,sssr=(.05,.03,.015),coat=.5,bump=.5,bscale=18),**k}),20,60,(x,y,z(x,y)+.03));vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+fbm(x+w.co.x,y+w.co.y,2,5)),h(F[2]),ss(.15,.5,fbm(x+w.co.x,y+w.co.y,6,6))) for w in o.data.vertices])
def legauf(name,z,cx=0,cy=0,rad=1,f=1.,ell=1,dz=(0,.04)):
    W=lambda n:max(1,int(n*rad*rad*f))
    if name=='tomsauce':return scheibenfleck(z,cx,cy,rad,W(34),SAUCEN['tomate'],'to',ell)
    if name=='tomstr' or name=='kokosk':
        F=['#A82408','#CC3E14'] if name=='tomstr' else ['#F6EAD0','#FFFAEE'];P=[]
        q=lambda x,y:z(x,y)+.035
        P=[[(cx+x*rad*.8,cy+rad*.16*sin(x*11),q(cx+x*rad*.8,cy+rad*.16*sin(x*11)),1+.3*sin(x*7)) for x in [-1+i/20 for i in range(41)]]] if name=='tomstr' else [[(cx+cos(u)*(.1+u*.045),cy+sin(u)*(.1+u*.045),q(cx,cy)-.02,1+.5*sin(u*3)) for u in [i*.25 for i in range(44)]]]
        return curve(P,mat('str'+name,F,rough=.25,sss=.3,coat=.45),.024,3)
    if name=='hackso' or name=='ragpilz':
        zz=sauce('braun' if name=='hackso' else 'rahm',cx,cy,rad,.16)
        if name=='hackso':streu(Thack(),int(620*rad*rad),rad*.93,.03,zz,[.02,.026,.034,.045,.055],pi,(-.01,.02),cx,cy);return
        zz=lambda x,y:z(x,y)+.01;scheibenfleck(z,cx,cy,rad*.9,W(40),SAUCEN['rahm'],'ra',ell);return _leg('champ',zz,cx,cy,rad*.9,1.5*f,ell,dz)
    if name=='baellchenz':
        K=FO('bal','ell',(1,.95,.92),('#B08050','#CBA070','#6E3A18'),.45,d=.14,sub=4,bump=.7,coat=.4);return streu(K,W(30),rad*.85,.24,lambda x,y:z(x,y)+.06,(.12,.14),pi,(0,.02),cx,cy)
    if name=='basilk':
        for i,(x,y) in enumerate(poisson(W(7),rad*.75,.28)):basil(cx+x,cy+y*ell,z(cx+x,cy+y*ell)+.07,R.random()*6,R.uniform(.5,.75),.25,i+1)
        return
    if name=='peterlik':return kraut([(cx+x,cy+y) for x,y in poisson(10,rad,.03)],lambda x,y:z(x,y)+.10,1.2)
    if name=='spiegeleib':
        ei(cx-.02,cy+.02,.10,1.25*max(.8,rad/.5),cx*5+1);return
    if name=='joghurtf':return scheibenfleck(z,cx,cy,rad,max(5,W(12)),('#F0E6D2','#FFFBF0','#E8DCC4'),'jo',ell,(.07,.14))
    if name=='rahmk':return scheibenfleck(z,cx,cy,rad,max(3,W(14)),SAUCEN['rahm'],'rk',ell,(.12,.18))
    if name=='beerenk':return scheibenfleck(z,cx,cy,rad,14,('#6E0A24','#98183C','#4E061A'),'bk',ell,(.14,.26))
    if name=='limettes':
        for i in range(3):zitr(cx-.10+.13*i,cy+.06*i,.14+.03*i,(.35,-.2,.5*i),.20,True)
        return
    if name=='schenkelk':
        for u,v,a in((-.38,.30,2.6),(.30,.05,2.9),(-.15,-.42,2.3),(.42,.52,2.0)):schenkel(cx+u,cy+v+.0,.42,1) if 0 else None
        mk,m=FV('skl',('#B86A24','#D2904A','#6A300E'),.45,rough=.32,bump=.6,coat=.5);o=form(m,'log',(1,.44,.42),.12,1.3,5,5,1)
        for w in o.data.vertices:t=(w.co.x+1)/2;k=.22+.9*ss(.18,.72,t)*(1-.35*ss(.8,1,t));w.co.y*=k;w.co.z*=k
        c=mk(1);vcol(o,[mix(c(*w.co),h('#EAD9BC'),1-ss(-.96,-.82,w.co.x)) for w in o.data.vertices])
        for u,v,a in((-.62,.42,2.6),(.35,.55,3.4),(.05,-.05,2.9),(-.55,-.50,2.2),(.66,-.34,3.0)):x,y=cx+u,cy+v;inst(o,(x,y,z(x,y)+.12),(R.uniform(-.2,.2),0,a),.38)
        return
    if name=='gerste':return legk('gerste',z,f)
    if name=='gratbrot':
        for i,(x,y) in enumerate(((-.42,.30),(.34,.34),(-.05,-.34),(.62,-.25),(-.66,-.35))):
            brot(cx+x,cy+y,1,'bag',z(x,y)+.05,.34,.4*i);zz=lambda a,b:z(x,y)+.11;o=disc(wob(.27,.05,i),lambda u,v,t:.05*(1-t**4)+.03*fbm(u+i,v,1,6)-.05*t**9,vmat('grk',rough=.3,sss=.35,sssr=(.06,.035,.012),coat=.45,bump=.4),40,100,(cx+x,cy+y,z(x,y)+.10));o.scale=(1.1,.66,1);o.rotation_euler=(0,0,.4*i);vcol(o,[mix(mix(h('#E6B04A'),h('#F2D084'),.5+fbm(w.co.x+i,w.co.y,2,4)),h('#8E4A12'),.9*ss(.05,.4,fbm(w.co.x+i,w.co.y,6,5))) for w in o.data.vertices])
        return
    if name=='muschelp':
        K=nudel_conch();
        for i,(x,y) in enumerate(poisson(24,1.15,.34)):
            y*=.68;q=z(x,y)+.06;a=R.random()*6;inst(R.choice(K),(x,y,q),(0,0,a),.24);creme(x,y,q+.03,.11,.07,('#DCE0B8','#F6F4E0'),'rif',i)
        return
    if name=='cannel':
        K=[rohr(mat('can',['#DDB060','#EBCB88','#F2DAA2'],rough=.45,sss=.3,scale=2,coat=.25,bump=.2),1.15,.15,0,0,0,.85,28,20)]
        for i in range(8):x=-1.05+.30*i;inst(K[0],(x,0,z(x,0)+.02),(0,0,pi/2+R.uniform(-.03,.03)),1)
        return scheibenfleck(lambda x,y:z(x,y)+.13,cx,cy,1.0,22,SAUCEN['tomate'],'to',.62)
    if name=='lasag':
        scheibenfleck(z,cx,cy,1.2,26,('#F0DCA8','#FAF0D2','#B4702A'),'be',.66,(.12,.22));return scheibenfleck(z,cx,cy,1.25,16,SAUCEN['tomate'],'to',.68,(.08,.16))
    return _leg(name,z,cx,cy,rad,f,ell,dz)
def nudel_conch():
    K=[]
    for i in range(3):
        o=form(mat('cnc',['#D9AC5C','#EAC888','#F4DDAC'],rough=.42,sss=.3,scale=2,stretch=(1,7,1),bump=.8,coat=.25),'ell',(1,.68,.55),.06,1,sub=5,seed=i)
        for w in o.data.vertices:
            if w.co.z>0 and abs(w.co.y)<.42:w.co.z-=.75*(1-(w.co.y/.42)**2)*ss(0,.3,w.co.z)
        K.append(o)
    return K
bau.legauf=legauf
def pastetli(x,y,r):
    mt=vmat('pas',rough=.45,sss=.2,bump=.7,bscale=12,coat=.3)
    for u,v in((-.40,.15),(.38,-.2)):
        X,Y=x+u*r,y+v*r;o=lathe([(0,.05),(.40,.05),(.43,.12),(.42,.2),(.45,.28),(.43,.36),(.46,.44),(.44,.50),(.36,.50),(.33,.44),(0,.40)],mt,90,loc=(X,Y,0));o.scale=(r*1.1,r*1.1,.9);vcol(o,[teig_c(w.co.x*2,w.co.y*2+w.co.z*9,u) for w in o.data.vertices]);z=lambda a,b:.45+.06*max(0,1-B(a-X,b-Y)**2/.1);zz=sauce('rahm',X,Y,.34*r*1.5,.08,.42)
        streu(FO('bal2','ell',(1,.95,.92),('#C8986A','#DDB890','#8E5024'),.35,d=.14,coat=.4),9,.28*r*1.3,.15,lambda a,b:.54,(.085,.10),pi,(0,.05),X,Y);streu(Tchamp(),7,.3*r*1.3,.14,lambda a,b:.56,(.08,.10),.8,(0,.05),X,Y);kraut([(X+a,Y+b) for a,b in poisson(8,.25,.06)],lambda a,b:.66,.8)
    return lambda a,b:.5
def risob(x,y,r):
    z=lambda a,b:.08+.16*max(0,1-(B(a-x,b-y)/r)**2)**.6;bett('rbb',lambda a:r,lambda u,v,t:z(u+x,v+y),('#E2C894','#F0DFB8','#D0AE70'),x,y,40,120,sss=.35,rough=.3);K=einf('rkb','ell',(1.75,.9,.85),['#E6CFA0','#F6E8C8'],d=.08,sub=2,rough=.32)
    for _ in range(900):a=R.random()*6.28;d=r*sqrt(R.random());u,v=x+cos(a)*d,y+sin(a)*d;inst(R.choice(K),(u,v,z(u,v)),rr(.5),R.uniform(.021,.026))
    return z
def gschwk(x,y,r):
    for i,(u,v,hb) in enumerate(((-.45,.35,0),(.35,.42,0),(0,-.05,0),(-.5,-.4,1),(.45,-.42,1))):gschwellti(x+u*r,y+v*r,.25 if i!=2 else .40,.17,i*1.3,hb,i)
    return lambda a,b:.4
def raclk(x,y,r):
    K=[(x-.35*r,y+.3*r),(x+.4*r,y+.25*r),(x,y-.35*r)]
    for i,(u,v) in enumerate(K):gschwellti(u,v,.15,.20,i*1.1,True,i)
    ko=lambda a,b:max([0]+[.19*sqrt(max(0,1-(B(a-u,b-v)/.27)**4)) for u,v in K]);o=disc(wob(r*.95,.12,2),lambda u,v,t:max(ko(u+x,v+y),.07)+.045*(1-t**5)+.012*fbm(u,v,3,4),vmat('rac',rough=.27,sss=.45,sssr=(.07,.04,.012),bump=.18,coat=.5),80,200,(x,y,0));m=o.modifiers.new('g','SMOOTH');m.iterations=8;m.factor=.6;vcol(o,[mix(mix(h('#E2A232'),h('#EFC25C'),.5+fbm(q.co.x,q.co.y,2,3)),h('#A85A18'),.9*ss(.12,.42,fbm(q.co.x,q.co.y,7,4.5,5))) for q in o.data.vertices]);pfeffer([(x+a,y+b) for a,b in poisson(60,r*.8,.04)],lambda a,b:ko(a,b)+.07);return ko
def kaes2(x,y,r):
    for cx,cy,a,F,loch in((x-.02,y+.24*r,.35,('#EFCB6A','#F6DD92','#A8702E'),1),(x+.10,y-.45*r,-.25,('#E8B84E','#F0CC78','#7A4A20'),0)):
        o=form(vmat('ks'+F[0],rough=.42,sss=.45,sssr=(.06,.045,.015),bump=.2,bscale=10,coat=.15),'box',(1,1,1),.05,1,9,6);sc=(r*.9,r*.6,.12);C=[]
        for w in o.data.vertices:w.co.y*=(.35+.65*(1-(w.co.x+1)/2));w.co.x*=sc[0];w.co.y*=sc[1];w.co.z*=sc[2]
        for w in o.data.vertices:
            C.append(h(F[2]) if -w.co.x/sc[0]>.86 else mix(h(F[0]),h(F[1]),.5+fbm(*w.co,3)))
            if loch and w.co.z>sc[2]*.8:
                for lx,ly,lr in((-.1,.02,.055),(.12,-.03,.04),(-.24,-.10,.045)):
                    d=B(w.co.x-lx,w.co.y-ly)
                    if d<lr:w.co.z-=sqrt(lr*lr-d*d)*.9
        vcol(o,C);o.location=(cx,cy,.22);o.rotation_euler=(0,0,a)
    return lambda a,b:.34
def ofenk(x,y,r):
    for i,(u,v) in enumerate(((-.38,.32),(.42,.28),(0,-.42))[:3 if r>.45 else 2]):
        X,Y=x+u*r,y+v*r;gschwellti(X,Y,.24,min(.27,r*.48),.4+i*.8,False,i);creme(X,Y,.40,.13,.11,seed=i);kraut([(X+a,Y+b) for a,b in poisson(8,.11,.04)],lambda a,b:.50,.8)
    return lambda a,b:.4
def okono(x,y,r):
    z=lambda a,b:.10+.14;o=disc(wob(r*.95,.03,1),lambda u,v,t:.20*(1-t**12)+.03*fbm(u,v,1,5),vmat('okn',rough=.5,bump=.8,coat=.2),80,200,(x,y,.07));vcol(o,[mix(mix(h('#D09A3C'),h('#E6C070'),.5+fbm(w.co.x,w.co.y,1,5)),h('#7E4010'),.9*ss(-.05,.4,fbm(w.co.x,w.co.y,5,4))) for w in o.data.vertices]);zz=lambda a,b:.27+.03*fbm(a-x,b-y,1,5);scheibenfleck(zz,x,y,r*.8,26,('#3A1608','#5E260E','#240C04'),'oks',1,(.14,.24))
    for F,ph,nm in((['#F4E6BC','#FCF4DC'],0,'may'),):curve([[(x-r*.8+a*r*1.6/24,y+(k-3)*r*.24+.06*(a%2),.345) for a in range(25) if B(-r*.8+a*r*1.6/24,(k-3)*r*.24)<r*.82] for k in range(7)],mat(nm,F,rough=.3,sss=.3,coat=.4),.014,3)
    for n,m in(('kabis',.3),('fruehl',1.6),('sesam',1)):legauf(n,lambda a,b:zz(a,b)+.05,x,y,r*.75,m)
    return zz
def causa(x,y,r):
    z0=.05
    for F,ho,nm in((('#E2B234','#F0CE66','#E2B234'),.20,'ca1'),(('#CFA888','#F0E0C8','#9AB45A'),.10,'ca2'),(('#E2B234','#F0CE66','#E2B234'),.18,'ca1')):
        o=lathe([(0,0),(.60,0),(.625,.03),(.625,ho-.03),(.60,ho),(0,ho)],vmat(nm,rough=.5,sss=.3,bump=.6,bscale=14,coat=.15),110,loc=(x,y,z0));vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+1.3*fbm(w.co.x*2,w.co.y*2,w.co.z*3,2)),h(F[2]),ss(.1,.4,fbm(w.co.x,w.co.y,w.co.z*3+5,3))) for w in o.data.vertices]);z0+=ho
    z=lambda a,b:z0;legauf('avo',z,x,y,.55,1.2);legauf('ei',z,x+.02,y-.05,.12,1);legauf('rzw',lambda a,b:z0+.08,x,y,.4,.8);legauf('peterli',lambda a,b:z0+.05,x,y,.5,1);legauf('salat',lambda a,b:.08,x+.85,y+.35,.3,2);legauf('oliv',lambda a,b:.10,x-.78,y-.3,.25,6);return z
def puffer(x,y,r):
    for i,(u,v,zz) in enumerate(((-.42,.30,.08),(.38,.26,.08),(-.05,-.42,.08),(0,.02,.20))):roesti(x+u*r,y+v*r,r*.44,zz,.06)
    return lambda a,b:.25
def melo(x,y,r):
    P=smoothprof([(-1,.25),(-.6,-.18),(0,-.34),(.6,-.18),(1,.25),(.5,.12),(0,.06),(-.5,.12),(-1,.25)],6)[:-1];o=scheibe(P,.42,vmat('mel',rough=.3,sss=.5,coat=.4,bump=.2),lambda a,b,k,q:mix(mix(h('#EE9438'),h('#F6B868'),.5+fbm(a,b,1,2)),h('#B8C47A'),ss(.86,1,k)*(b<-.02)))
    for i in range(5):inst(o,(x+(-.5+.25*i)*r,y+(.35-.18*i)*r,.20),(.5,0,.5+.12*i),r*.58)
    return lambda a,b:.30
def burr(x,y,r):_leg('burrata',lambda a,b:.03,x,y);return lambda a,b:.38
def gschw(x,y,r):return gschwk(x,y,r)
BIG.update(pastetli=pastetli,risob=risob,gschw=gschwk,raclk=raclk,kaes2=kaes2,ofenk=ofenk,okono=okono,causa=causa,puffer=puffer,melo=melo,burr=burr,reisb=lambda x,y,r:reis(x,y,r,.24,int(3600*r*r)+600,('#B8803C','#D2A25E'),'rxb'),reisr=lambda x,y,r:reis(x,y,r,.24,int(3600*r*r)+600,('#CC6E28','#E09248'),'rxr'))
_teil=bau.teil
def teil(s,x,y,r):
    b=s.partition('+')[0].strip()
    if b in('hackso','spiegeleib','limettes','joghurtf'):legauf(b,lambda u,v:.09,x,y,r);return lambda u,v:.2
    if b.startswith('so:') and '+' in s and b!='so:x':
        z=sauce(b[3:],x,y,r,.10);bau.auflegen(s.partition('+')[2],z,x,y,r*.92);return z
    if '+so:' in s: # Sauce über das Hauptstück
        a,_,c=s.partition('+so:');nm=c.split()[0];z=sauce(nm,x,y,r*1.05,.03);z=_teil(a,x,y,r);F=SAUCEN[nm];scheibenfleck(z,x,y,r*.55,max(5,int(16*r*r)),F,'us'+nm,.8,(.13,.22));rest=' '.join(c.split()[1:])
        if rest:bau.auflegen(rest,lambda u,v:z(u,v)+.04,x,y,r*.7)
        return z
    return _teil(s,x,y,r)
bau.teil=teil
def zieg(s=''):
    table();formr('blau');zs=rund('zuk',['#E6E3A6','#D3D98C'],'#2F5A1C',.14,muster=fleck('#A9661F',.05,.45,1.6));au=rund('auk',['#DDBf84','#C9A25E'],'#3A1830',.14,muster=fleck('#8A5420',.05,.45,1.6));to=rund('tok',['#C8381C','#DA5634'],'#8E1A06',.14,muster=fleck('#EBA05C',.2,.4,3));sauce('tomate',0,0,1.15,.05,.24,.68);S=[zs,au,to]
    for j in range(5):
        for i in range(21):x=-1.18+i*.118;y=-.70+j*.35;inst(R.choice(S[(i+j)%3]),(x,y,.40+.01*(i%2)),(0,-.95,R.uniform(-.08,.08)),.185)
    z=lambda x,y:.50;legauf('feta',z,0,0,1.1,.8,.66);legauf('peterli',z,0,0,1.15,1,.66);legauf('pfeffer',z,0,0,1.15,.7,.66);legauf('oel',z,0,0,1.1,.6,.66)
def spana(s=''):
    table();formr('weiss');z=lambda x,y:.40+.05*fbm(x,y,2,3)+.05*max(0,1-abs(n3(x*2,y*2,5))*7)+.03*max(0,1-abs(n3(x*3.5,y*3,9))*7);rf(2.68,1.84,lambda x,y:z(x,y)-.06*(ss(.0,.03,.03-abs(((x+1.34)%.67)-.335-.335+.0) if 0 else 0)),lambda x,y:teig_c(x,y,0,'#D0943E','#EBC07A','#8A4A12'),vmat('spt',rough=.45,bump=.6,bscale=22,coat=.3),240,170)
    sp=mat('spl',['#2A4416','#4E6A28'],rough=.7,scale=8)
    curve([[(x,-.9,z(x,-.9)+.0,1),(x,0,z(x,0)+.005,1),(x,.9,z(x,.9),1)] for x in(-.67,0,.67)]+[[(-1.3,y,z(-1.3,y),1),(0,y,z(0,y)+.005,1),(1.3,y,z(1.3,y),1)] for y in(-.3,.3)],sp,.022,2);legauf('sesam',lambda x,y:z(x,y)+.0,0,0,1.2,1.2,.68)
_G=bau.Gr
def Gr(s):
    if s.strip() in('ziegen','spana'):return {'ziegen':zieg,'spana':spana}[s.strip()]()
    return _G(s)
bau.BAUARTEN['G']=Gr
# Farben für Suppe/Pfanne ergänzen
_S=bau.S_
def S2(s):
    f=s.split(';')[0].strip()
    if f=='birch':s='weiss'+s[s.index(';'):]
    return _S(s)
bau.BAUARTEN['S']=S2
_N=bau.N
def N2(s):
    if ' ragul' in s:
        g=bau.Thack;bau.Thack=lambda:einf('lbo','ell',(1,1,.6),['#B04A14','#D2782E','#E0984A'],d=.12,sub=3);s=s.replace('ragul','ragu')
        try:return _N(s)
        finally:bau.Thack=g
    return _N(s)
bau.BAUARTEN['N']=N2
def lade():return {l.split(' = ')[0]:l.split(' = ',1)[1].strip() for l in open('gerichte.txt') if ' = ' in l}
if __name__=='__main__':
    import time,os,traceback
    from fertig import name as slug
    L=lade();q=sys.argv[1];W=sys.argv[2:];os.makedirs('aus',exist_ok=True);t=list(L)
    if W and W[0].startswith('teil'):i,n=map(int,W[0][4:].split('/'));t=t[i::n]
    elif W and W[0]=='liste':t=[x for x in t if slug(x) in set(open(W[1]).read().split())]
    elif W:t=[x for x in t if any(w.lower() in x.lower() for w in W)]
    for k in t:
        art,sp=L[k][0],L[k][2:];f='aus/'+('v_' if q=='v' else 'f_')+slug(k)+'.png'
        if q=='f' and os.path.exists(f):continue
        t0=time.time()
        try:
            reset();R.seed(zlib.crc32(k.encode()));bau.VEGI[0]='Reis und Feta' in k;bau.BAUARTEN[art](sp);t1=time.time()-t0
            scene(f,*((300,200,12) if q=='v' else (810,540,20)),**bau.KAM.get(art,{}));print('ZEIT',slug(k),round(t1),round(time.time()-t0),flush=True)
        except Exception:print('FEHLER',k,traceback.format_exc()[-420:],flush=True)
