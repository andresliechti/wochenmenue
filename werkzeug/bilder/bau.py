# Baukasten: Gerichte aus kurzen Beschreibungen. Grammatik siehe BAUARTEN unten.
from zwanzig import *
import zlib
def lin(x,y,z=0):return n3(x,y,z)
def FV(name,F,sp=.5,**k):  # Vertexfarbe: zwei Töne + Röstflecken
    def mk(i):return lambda x,y,z:mix(mix(h(F[0]),h(F[1]),.5+fbm(x+i,y,z,1.5)),h(F[2]),sp*2*ss(-.05,.45,fbm(x,y+i,z,1.5)))
    return mk,vmat(name,**{**dict(rough=.45,sss=.25,sssr=(.05,.025,.012),bump=.45,bscale=9,coat=.25),**k})
def FO(name,art,sc,F,sp=.3,n=5,d=.2,ds=1.3,q=5,sub=4,var=.15,bi=0,**k):
    mk,m=FV(name,F,sp,**k);return [form(m,art,[c*R.uniform(1-var,1+var) for c in sc],d,ds,(2.8 if art=='log' and sc[1]<.35 and sc[0]==1 and 'rol' not in name and 'spa' not in name else q),sub,i,mk(i),R.uniform(-bi,bi)) for i in range(n)]
def einf(name,art,sc,F,n=4,d=.15,sub=3,bi=0,q=5,**k):
    m=mat(name,F,**{**dict(rough=.4,sss=.3,sssr=(.05,.03,.012),scale=1.6,bump=.25,bscale=7,coat=.3,rnd=.12,fleck=.1),**k});return [form(m,art,sc,d,1.3,q,sub,i,biege=R.uniform(.5*bi,bi)) for i in range(n)]
def rund(name,F,Fr,th,a=.04,n=4,muster=None,**k):  # Scheiben mit Rand
    m=vmat(name,**{**dict(rough=.38,sss=.35,sssr=(.05,.035,.015),bump=.25,bscale=12,coat=.3),**k})
    def c(i):
        def g(x,y,kk,z):
            o=mix(h(F[0]),h(F[1]),.5+fbm(x+i,y,1,2.5))
            if muster:o=muster(x,y,kk,o,i)
            return mix(o,h(Fr),ss(.9,1,kk))
        return g
    return [scheibe(kreis(48,a,i),th,m,c(i),(.15,.3,.45,.6,.75,.85,.93),R.uniform(-.06,.06),i) for i in range(n)]
def fleck(f,t0=.05,t1=.4,s=1.6):return lambda x,y,k,o,i:mix(o,h(f),.85*ss(t0,t1,fbm(x+i*3,y,4,s)))
def seg(f):return lambda x,y,k,o,i:mix(o,h(f),.8*(abs(sin(math.atan2(y,x)*4.5))<.16)*(k<.86)+.9*ss(.8,.86,k))
def Tcrev():
    m=mat('crv',['#E2662E','#EE9058','#F8C4A0'],rough=.3,sss=.45,sssr=(.05,.03,.02),scale=2.2,stretch=(7,1,1),coat=.45,bump=.25,fleck=.08);K=[]
    for i in range(4):
        o=rohr(m,.36,.05,.088,0,0,.05,16,20)
        for w in o.data.vertices:
            pass
        K.append(o)
    return K
def Tblattk():
    m=mat('blk2',['#3E7018','#74A636','#B4D070'],rough=.36,sss=.35,sssr=(.03,.05,.012),scale=1.6,bump=.5,bscale=9,coat=.35,fleck=.12);return [form(m,'ell',(.30,R.uniform(.17,.24),.03),.8,1.9,sub=5,seed=i,biege=R.uniform(-.1,.1)) for i in range(7)]
def Tblatt_alt():return [leafmesh(mat('blk',['#3E6B1E','#79A23C','#AECB6C'],rough=.42,sss=.3,sssr=(.03,.05,.012),scale=2.5,bump=.5,bscale=14,coat=.25,fleck=.15),.46,.2,R.uniform(.8,2),R.uniform(.3,.9),.05,i*1.9) for i in range(6)]
def Tchips():
    m=vmat('tch',rough=.6,bump=.4,bscale=14,coat=.1);P=[]
    for k in range(3):a=k*2.094;b=a+2.094;P+=[(cos(a)*(1-t)+cos(b)*t,sin(a)*(1-t)+sin(b)*t) for t in [j/8 for j in range(8)]]
    return [scheibe(P,.07,m,lambda x,y,k,z:mix(mix(h('#E0AE52'),h('#EBC474'),.5+fbm(x,y,2,2)),h('#A8641E'),.7*ss(.1,.5,fbm(x,y,i_,2)))if 0 else mix(h('#DDA848'),h('#B87426'),ss(-.1,.6,fbm(x,y,2,2))),woelb=R.uniform(-.35,.35),seed=i_) for i_ in range(4)]
def Tkern():return einf('krn','ell',(1,.5,.2),['#4E6B2A','#7E9648'],d=.05)
def Torange():return rund('org',['#F0921E','#F8AE40'],'#E07A10',.16,.02,muster=seg('#FBE2B0'),rough=.25,coat=.5)
I={ # name: (Formen, Anzahl auf Radius 1, Abstand, Grösse, Kippen, Höhe)
'tomh':(None,26,.2,(.08,.10)),'tom':(Ttom,60,.12,(.05,.085),.6),'tomw':(lambda:FO('tmw','box',(1,.75,.6),('#C22E10','#DA5030','#E88A58'),.25,rough=.25,coat=.5,sss=.4),44,.17,(.07,.10),pi),
'erbsli':(Terbs,110,.08,(.034,.042),pi),'rueb':(Trueb,34,.2,(.07,.09),.6),'ruew':(lambda:wuerfel('rbw',['#D2640F','#EC8A2C']),110,.1,(.03,.045),pi),'ruest':(lambda:FO('rst','box',(1,.14,.13),('#DA6E14','#EE8E30','#F6B060'),.15,q=4),60,.1,(.13,.18),.5),
'zuc':(Tzuc,26,.26,(.11,.14),.5),'aub':(lambda:FO('aub','box',(1,.9,.55),('#C9A25E','#DDBf84','#4A2436'),.5,q=3.5),44,.18,(.08,.115),pi),'pepr':(lambda:einf('ppr','box',(1,.24,.09),['#9E1A08','#C8380F'],bi=.45,coat=.45),40,.16,(.11,.16),.7),'pepg':(lambda:einf('ppg','box',(1,.24,.09),['#DC8E10','#EFB030'],bi=.45,coat=.45),36,.17,(.11,.16),.7),'pepw':(Tpepe,40,.14,(.05,.07),.8),
'champ':(Tchamp,36,.19,(.085,.12),.7),'zwi':(Tzwie,44,.12,(.06,.10),.7),'rzw':(lambda:einf('rzw','box',(1,.13,.10),['#7A2450','#B46A92','#EAD4E0'],bi=.5,coat=.3,d=.1),44,.12,(.08,.12),.6),'speck':(lambda:FO('spk','box',(1,.6,.5),('#A8402A','#D08A70','#6A2410'),.45,rough=.35,coat=.45),90,.1,(.04,.06),pi),
'schink':(lambda:FO('shk','box',(1,.34,.06),('#D98A80','#E8AC9E','#C06A60'),.2,bi=.25,coat=.35),40,.16,(.10,.15),.6),'hack':(Thack,420,.035,[.022,.03,.042,.055],pi),'poul':(lambda:fleisch('pou',('#D2A26A','#E4C08E','#9A5A22'),7,(1,.45,.34),.45),48,.18,(.11,.15),.8),'rind':(lambda:fleisch('rin',('#6E3A20','#8E5430','#38180A'),7,(1,.42,.26),.5),54,.16,(.11,.155),.8),'ragout':(lambda:FO('rgt','box',(1,.85,.75),('#6A3418','#8A4C28','#3A180A'),.5,q=3.5,d=.3,bump=.8,coat=.45),34,.24,(.11,.15),pi),
'lachsw':(lambda:FO('lwx','box',(1,.8,.6),('#E88E62','#F2B08C','#C8702E'),.3,q=4,d=.22),22,.3,(.12,.16),.6),'crev':(Tcrev,22,.28,(.95,1.25),1.2),'thon':(lambda:FO('thn','box',(1,.6,.4),('#CFA888','#E2C6AA','#B48462'),.3,q=3,d=.5,bump=.9),60,.13,(.045,.09),pi),'jakob':(lambda:FO('jak','cyl',(1,1,.55),('#F0DEC0','#FAF0DC','#B06A24'),.55,q=7,d=.08),9,.42,(.14,.17),.25),
'muschel':(None,24,.27,(.15,.19)),'brocc':(None,13,.4,(.38,.5)),'blum':(None,13,.4,(.38,.5)),'blumr':(None,13,.4,(.38,.5)),'spin':(lambda:[form(mat('spn',['#1E4212','#33611C','#4C7C2A'],rough=.4,sss=.2,sssr=(.03,.05,.01),scale=3,bump=.6,bscale=14,coat=.35,fleck=.2),'ell',(.15,R.uniform(.05,.08),.03),.55,2.6,sub=4,seed=i,biege=.03) for i in range(8)],52,.13,(.75,1.25),.45),
'bohg':(lambda:FO('bhg','log',(1,.085,.085),('#4E8426','#6FA23C','#3A6A1A'),.3,bi=.12,coat=.35),46,.14,(.17,.24),.35),'kicher':(lambda:einf('kic','ell',(1,.95,.9),['#C9964A','#E0B870','#EBCD92'],d=.16),80,.11,(.045,.055),pi),'bohw':(lambda:einf('bow','ell',(1,.6,.55),['#DDCBA0','#EFE3C4'],bi=.25,d=.08),64,.13,(.07,.085),.9),'bohs':(lambda:einf('bos','ell',(1,.6,.52),['#140C0E','#2E1E20'],bi=.25,d=.08,coat=.5),80,.11,(.055,.068),.9),'kidney':(Tbohne,64,.13,(.07,.088),.9),
'mais':(lambda:einf('mai','box',(1,.85,.7),['#E8AE1E','#F6CC4A'],q=3,d=.12,coat=.4),130,.07,(.028,.036),pi),'oliv':(lambda:einf('oli','ell',(1.15,1,1),['#1E141C','#3E2A36'],d=.05,coat=.55),20,.25,(.055,.065),pi),'kapern':(lambda:einf('kap','ell',(1,1,1),['#4E5A1E','#7A8638'],d=.25),40,.12,(.022,.03),pi),'feta':(lambda:einf('fet','box',(1,.9,.75),['#F4EEDE','#FFFDF4'],d=.45,q=4,rough=.8,coat=0,bump=.9),40,.17,(.035,.075),pi),'fetaw':(lambda:einf('few','box',(1,.95,.8),['#F4EEDE','#FFFDF4'],d=.14,q=6,rough=.8,coat=0),22,.26,(.07,.09),pi),
'mozz':(None,8,.45,(.13,.18)),'nuss':(lambda:FO('nus','ell',(1,.7,.4),('#9A6A36','#C09258','#6A4018'),.4,d=.8,ds=2.4,bump=.9),26,.22,(.06,.085),.6),'mandel':(lambda:einf('man','ell',(1,.55,.10),['#DDB074','#F0D6AA'],d=.06),80,.09,(.035,.05),.6),'kerne':(Tkern,60,.1,(.04,.05),.6),'pinien':(lambda:einf('pin','ell',(1,.5,.48),['#D2A050','#EBCB8C'],d=.06),70,.1,(.03,.038),.8),'erdn':(lambda:einf('erd','ell',(1,.62,.5),['#C08A44','#DDB070'],d=.15),50,.12,(.035,.05),pi),
'avo':(None,12,.3,(.16,.2)),'gurk':(Tgur,26,.22,(.10,.13),.6),'radi':(lambda:rund('rad2',['#F4F0EA','#FFFDF8'],'#B81E3C',.10,coat=.45,rough=.25),26,.2,(.07,.085),.6),'tofu':(lambda:FO('tof','box',(1,.9,.8),('#E0B46A','#EFD29A','#A8641E'),.45,q=7,d=.06),30,.23,(.085,.105),pi),'halloumi':(lambda:FO('hal','box',(1,.62,.16),('#F0DFB4','#F8ECCC','#A8641E'),.6,q=7,d=.05),13,.36,(.17,.2),.3),
'ananas':(lambda:FO('ana','box',(1,.7,.45),('#EBB92E','#F6D460','#D89A1A'),.25,q=4,coat=.45),28,.22,(.07,.10),pi),'orange':(Torange,12,.36,(.15,.18),.35),'apfel':(None,26,.24,(.11,.14)),'birne':(None,7,.4,(.17,.2)),'rosin':(lambda:einf('ros','ell',(1,.7,.6),['#2E160C','#5A3018'],d=.5,bump=.8),34,.15,(.026,.035),pi),'aprik':(lambda:FO('apk','ell',(1,.85,.4),('#D9801A','#EBA23C','#A85410'),.3,d=.18),16,.3,(.09,.11),.5),
'crout':(lambda:FO('cru','box',(1,.95,.85),('#C88C3E','#E0B268','#8A4E18'),.4,q=6,d=.12,coat=.1,bump=.9),34,.2,(.06,.08),pi),'wurst':(lambda:rund('wus',['#B8583A','#CC7856'],'#6E2410',.32,muster=fleck('#EBC9A8',.2,.38,4)),22,.28,(.11,.13),.45),'wien':(lambda:rund('wie',['#D98A68','#E6A688'],'#A8401E',.55),26,.24,(.07,.085),.7),'sparg':(None,10,.3,(1,1)),'fench':(None,40,.1,(.13,.2)),
'lauch':(lambda:[rohr(mat('lau',['#6E9A34','#A9C466','#DCE4AC'],rough=.34,sss=.45,sssr=(.05,.06,.02),scale=6,coat=.4,bump=.3,stretch=(1,5,5),rnd=.2),.05,.085,0,0,0,w) for w in(.85,.6)],50,.16,(.75,1.05),1.3),'kabis':(lambda:einf('kab','box',(1,.14,.06),['#C9D69A','#E6EBC8','#F4F5E2'],bi=.5,d=.2),90,.08,(.10,.16),.7),'rotk':(lambda:einf('rtk','box',(1,.13,.07),['#4E1440','#7E2E68','#A8608E'],bi=.5,d=.2),90,.08,(.10,.16),.7),
'rande':(lambda:einf('ran','box',(1,.9,.85),['#5E0A24','#8A1838'],d=.14,coat=.45),46,.17,(.06,.085),pi),'kohlr':(lambda:einf('koh','box',(1,.5,.16),['#DDE2B4','#F0F2D8'],d=.1),40,.17,(.09,.12),.7),'kart':(Tkart,46,.18,(.07,.095),pi),'suesk':(lambda:FO('ssk','box',(1,.9,.8),('#DA7018','#EE9438','#A04A0E'),.35,q=4),40,.2,(.08,.11),pi),'kuerb':(lambda:FO('kbs','box',(1,.9,.8),('#E07A14','#F09A34','#A8540E'),.35,q=4.5),40,.2,(.08,.11),pi),'topin':(lambda:FO('tpi','ell',(1,.8,.6),('#DDB878','#EBD2A0','#8E5A24'),.4,d=.4),24,.25,(.08,.12),pi),
'salat':(Tblattk,30,.16,(.55,1.0),.7),'nuessli':(lambda:[leafmesh(mat('nsl',['#2E5E1A','#5A8A30'],rough=.45,sss=.3,scale=3,bump=.3,coat=.2,rnd=.15),.24,.07,1.6,.8,.012,i) for i in range(4)],110,.07,(.6,1.0),.9),'radic':(lambda:[leafmesh(mat('rdb',['#4A0A1A','#7C1C2E','#D8A8A8'],rough=.4,sss=.25,scale=3,stretch=(1,4,1),bump=.4,coat=.3),.36,.15,1.2,.6,.03,i) for i in range(4)],30,.16,(.6,1),.7),'chic':(lambda:[leafmesh(mat('chb',['#D8DC9A','#F0F0CC','#FBFAE6'],rough=.35,sss=.4,scale=2,stretch=(1,3,1),bump=.3,coat=.35),.42,.11,.9,.9,.01,i) for i in range(4)],24,.17,(.7,1),.5),
'pak':(lambda:[leafmesh(mat('pkb',['#2E6420','#5C9438','#DDE8B8'],rough=.36,sss=.35,scale=1.5,stretch=(3,1,1),bump=.4,coat=.35),.5,.16,1.0,.5,.025,i) for i in range(5)],14,.26,(.7,1),.4),'wirz':(lambda:[form(mat('wirz',['#3F6E1C','#6E9438','#AFC470'],rough=.4,sss=.3,sssr=(.03,.05,.012),scale=2.5,bump=.6,bscale=8,coat=.4,fleck=.15),'ell',(.16,R.uniform(.08,.12),.018),.75,2.0,sub=4,seed=i,biege=.03) for i in range(7)],44,.17,(.65,1.05),.5),'federk':(lambda:[form(mat('fdk',['#1C3C16','#345C24'],rough=.5,sss=.15,scale=2.5,bump=.8,bscale=8,coat=.25,fleck=.2),'ell',(.15,R.uniform(.07,.1),.022),1.0,2.6,sub=4,seed=i,biege=.03) for i in range(7)],46,.16,(.65,1.05),.6),
'beeren':(None,60,.13,(.05,.07)),'banan':(lambda:rund('ban',['#EBD28E','#F6E6B4'],'#DDC070',.22,muster=fleck('#A8682A',.18,.45,1.6)),18,.26,(.10,.12),.35),'spross':(lambda:einf('spr','box',(1,.07,.07),['#EFE8CC','#FCFAEC'],bi=.35,d=.1,q=3),90,.08,(.10,.14),.5),'edam':(lambda:einf('eda','ell',(1,.65,.6),['#6E9E34','#9CC45C'],d=.06),60,.12,(.045,.055),pi),'mango':(lambda:FO('mng','box',(1,.85,.75),('#EA9A1C','#F6BC44','#F6BC44'),0,q=4,coat=.4),34,.2,(.06,.085),pi),'melone':(None,6,.4,(1,1)),
'rohs':(None,7,.36,(.5,.62)),'saros':(lambda:einf('ske','box',(1,.14,.07),['#D8C27A','#EDE0AE'],bi=.5,d=.2),110,.07,(.10,.16),.7),'pelati':(Ttom,40,.17,(.08,.12),.6),'eist':(lambda:einf('eis','box',(1,.2,.06),['#EEB83C','#F8D878'],bi=.3),44,.13,(.11,.15),.7),'ruehr':(lambda:einf('rue','ell',(1,.8,.5),['#EDBE4A','#F8DC86'],d=.7),44,.16,(.08,.13),pi),'sardell':(lambda:einf('sar','box',(1,.16,.07),['#5A3420','#8E6244'],bi=.1,coat=.5),12,.3,(.16,.2),.15),
'fruehl':(lambda:[rohr(mat('frz',['#4E8A28','#8ABA4E','#DCE8B8'],rough=.4,sss=.4,scale=3,coat=.3,rnd=.25),.03,.032,0,.3,0,.7,12,2) for _ in range(2)],80,.07,(.7,1.1),1.4),'schnitt':(lambda:[rohr(mat('sch',['#2F5E18','#5E8F34'],rough=.5,sss=.2),.055,.011,n=10,k=2)],120,.05,(.8,1.3),.5),'chili':(lambda:[rohr(mat('chl',['#A01408','#CC2A10'],rough=.3,sss=.3,coat=.4),.02,.03,0,0,0,.7,12,2)],26,.16,(.7,1),1.2),'knobl':(lambda:einf('kno','ell',(1,.7,.14),['#D9AE60','#F0D8A0'],d=.1),40,.13,(.032,.045),.5),
'sesam':(lambda:einf('ses','ell',(1,.55,.4),['#E6CF9C','#F8ECCC'],d=.02,sub=2),260,.03,(.010,.014),pi),'brosam':(lambda:einf('bro2','ell',(1,.8,.7),['#9A5818','#C98C3C'],d=.6,sub=2,rough=.8,coat=0),420,.018,(.007,.016),pi),'salsiz':(lambda:einf('slz','box',(1,.9,.7),['#5A1810','#8A3424'],d=.25,coat=.35),60,.11,(.035,.05),pi),'belug':(None,0,0,0),'rosk':(lambda:FO('rsk','ell',(1,.9,.9),('#6E9438','#9CBA5C','#5A3A14'),.35,d=.25,bump=.9),24,.24,(.085,.10),pi),'paska':(lambda:FO('pnk','box',(1,.4,.35),('#DDBE80','#EFDCAE','#A8661E'),.35,q=3.5),34,.2,(.11,.15),.7),
'kohln':(None,0,0,0),'selle':(lambda:einf('sel','box',(1,.9,.85),['#D2C284','#E9DCAA'],d=.14),50,.16,(.055,.075),pi),'sellst':(lambda:einf('sls','box',(1,.4,.3),['#9CB85C','#CBDA98'],bi=.3,coat=.35),46,.15,(.055,.08),pi),'geback':(None,0,0,0),
}
ALIAS={'peterli':'#k','pfeffer':'#p','parm':'#m','oel':'#o','basil':'#b','roestz':'#r','dill':'#k'}
FREI={'melone','geback','kohln','belug'}
def legauf(name,z,cx=0,cy=0,rad=1,f=1.,ell=1,dz=(0,.04)):
    "Zutat verstreuen. z(x,y)=Oberfläche"
    A=rad*rad
    W=lambda n:max(1,int(n*A*f))
    if name=='peterli':return kraut([(cx+x,cy+y*ell) for x,y in poisson(W(70),rad,.07)],lambda x,y:z(x,y)+.05,.85)
    if name=='pfeffer':return pfeffer([(cx+x,cy+y*ell) for x,y in poisson(W(110),rad,.03)],lambda x,y:z(x,y)+.03)
    if name=='parm':return parm(W(380),rad,lambda x,y:z(x,y)+.05,cx,cy,(.007,.02))
    if name=='oel':return zwei([(cx+x,cy+y) for x,y in poisson(W(24),rad,.14)],lambda x,y:z(x,y)+.015)
    if name=='basil':
        q=z(cx,cy)+.13
        for i,(a,s) in enumerate(((2.6,.9),(.5,.85),(-1.1,.62))):basil(cx+cos(a)*.09,cy+sin(a)*.06,q,a,s,.28,i+1)
        return
    if name=='salbei':
        L=leafmesh(mat('sab',['#4A6438','#6F8A56','#8FA574'],rough=.6,sss=.15,scale=5,bump=.6,bscale=40,fleck=.15),.34,.07,.8,.3,.012)
        for x,y in poisson(W(7),rad*.7,.2):inst(L,(cx+x,cy+y*ell,z(cx+x,cy+y*ell)+.09),(R.uniform(-.4,.4),-.25,R.random()*6),R.uniform(.7,1.05))
        return
    if name=='roestz':return zwiebeln(W(330),rad*.62,lambda x,y:z(x,y)+.06,cx,cy)
    if name=='tomh':return tomhalb(W(26),rad,lambda x,y:z(x,y)+.01,cx,cy,(.08,.10),ell)
    if name=='zitrone' or name=='limette':
        x,y=cx+rad*.55,cy-rad*.5;return zitr(x,y,z(x,y)+.10,(.4,-.2,.6),.18,name=='limette')
    if name in('joghurt','sauerrahm','ricotta','quark'):return creme(cx+.05,cy,z(cx,cy)+.02,.22*min(1,rad+.15)*f**.5,.12,seed=cx*7+1)
    if name=='guac':return creme(cx+.05,cy,z(cx,cy)+.02,.24*min(1,rad+.15)*f**.5,.13,('#7E9A36','#AFC25C'),'gua',2)
    if name=='spiegelei':return ei(cx,cy,z(cx,cy)+.05,1.1*f,cx*5+2.1)
    if name=='spiegelei2':
        for i,(a,b) in enumerate(((-.34,.12),(.34,-.12))):ei(cx+a*rad,cy+b*rad,z(cx+a*rad,cy+b*rad)+.05,.95,i*2+1)
        return
    if name=='ei':  # gekochte Eihälften
        for i,(x,y) in enumerate(poisson(W(6),rad*.72,.36)):
            x+=cx;y=cy+y*ell;o=form(vmat('geh',rough=.3,sss=.5,sssr=(.05,.04,.028),bump=.05,coat=.35),'ell',(1.25,1,.8),0,1,sub=5)
            for w in o.data.vertices:
                if w.co.z>.06:
                    d=B(w.co.x*.95-.05,w.co.y);w.co.z=.06+.05*max(0,1-(d/.6)**4)
            vcol(o,[mix(mix(h('#EE9A12'),h('#F8B83A'),.5+fbm(w.co.x,w.co.y,1,4)),h('#FFFCF2'),ss(.55,.62,B(w.co.x*.95-.05,w.co.y)) if w.co.z>.05 else 1) for w in o.data.vertices]);o.location=(x,y,z(x,y)+.10);o.rotation_euler=(R.uniform(-.25,.25),R.uniform(-.2,.2),R.random()*6);o.scale=(.135,)*3
        return
    if name in('brocc','blum','blumr'):
        for i,(x,y) in enumerate(poisson(W(13),rad*.86,.34)):x+=cx;y=cy+y*ell;broc(x,y,z(x,y)+.03,R.uniform(.42,.58),(R.uniform(-.7,.7),R.uniform(-.7,.7),i),i,{'brocc':0,'blum':1,'blumr':2}[name],150)
        return
    if name=='mozz' or name=='burrata':
        if name=='burrata':
            o=form(vmat('bur',rough=.28,sss=.5,sssr=(.05,.042,.03),bump=.15,bscale=8,coat=.45),'ell',(1,.95,.7),.10,1.5,sub=5);vcol(o,[mix(h('#F6EBD2'),h('#FFFBF0'),.5+fbm(*w.co,2)) for w in o.data.vertices]);o.location=(cx,cy,z(cx,cy)+.13);o.scale=(.27,)*3;return
        for i,(x,y) in enumerate(poisson(W(8),rad*.8,.3)):
            x+=cx;y=cy+y*ell;o=disc(wob(R.uniform(.11,.17),.2,i),lambda u,v,t:max(-.05,z(x+u,y+v)-z(x,y))+.045*(1-t**3)+.02*fbm(u+i,v,1,6),vmat('mzz',rough=.3,sss=.5,sssr=(.05,.042,.03),bump=.25,bscale=14,coat=.45),30,80,(x,y,z(x,y)+.04));vcol(o,[mix(h('#F1E2BE'),h('#FFF8E6'),.5+fbm(w.co.x,w.co.y,i,6)) for w in o.data.vertices])
        return
    if name=='muschel':
        ms=mat('mus',['#0E1016','#232838','#3E4660'],rough=.25,scale=2,stretch=(1,6,1),coat=.6,bump=.3);mi=mat('mui',['#E0802A','#F0A854'],rough=.35,sss=.45,coat=.45);S=leafmesh(ms,.42,.13,.3,1.1,.0);f_=ico(mi,3,.35,1.3,(1,.5,.35),3)
        for x,y in poisson(W(24),rad,.25):
            x+=cx;y+=cy;a=R.random()*6.28;q=z(x,y)+R.uniform(.06,.12);inst(S,(x,y,q),(R.uniform(-.3,.3),0,a),1);inst(S,(x-sin(a)*.05,y+cos(a)*.05,q+.05),(-1.0+R.uniform(-.2,.2),0,a),1);inst(f_,(x,y,q+.03),(0,0,a),.10)
        return
    if name=='avo':
        P=smoothprof([(-1,0),(-.7,.42),(0,.55),(.7,.38),(1,0),(.55,-.02),(0,.10),(-.55,0),(-1,0)],5)[:-1];K=[scheibe(P,.22,vmat('avo',rough=.35,sss=.4,sssr=(.05,.05,.02),bump=.12,coat=.3),lambda x,y,k,q:mix(mix(h('#E6DC84'),h('#B9CC58'),ss(.1,.5,y)),h('#5E7E22'),ss(.9,1,k)*(y>.2)),seed=i) for i in range(3)]
        return streu(K,W(16),rad*.9,.2,lambda x,y:z(x,y)+.06,(.15,.19),.45,dz,cx,cy)
    if name=='apfel':
        P=smoothprof([(-1,0),(-.6,.42),(0,.55),(.6,.42),(1,0),(.5,.02),(0,.06),(-.5,.02),(-1,0)],5)[:-1];K=[scheibe(P,.22,vmat('apfe',rough=.36,sss=.45,sssr=(.05,.04,.015),bump=.2,coat=.35),lambda x,y,k,q:mix(mix(h('#EBCB78'),h('#F6E2A4'),.5+fbm(x,y,1,2)),h('#B5341A'),ss(.9,1,k)*(y>.25)),seed=i) for i in range(3)]
        return streu(K,W(26),rad*.92,.2,lambda x,y:z(x,y)+.05,(.12,.15),.6,dz,cx,cy)
    if name=='birne':
        for i,(x,y) in enumerate(poisson(W(8),rad*.8,.3)):birne(cx+x,cy+y*ell,z(cx+x,cy+y*ell)+.05,R.random()*6,.18,.12)
        return
    if name=='fench':return fenchel(W(46),rad*.92,lambda x,y:z(x,y)+.05,cx,cy)
    if name=='corn':
        for x,y in poisson(W(9),rad*.8,.22):cornichon(cx+x,cy+y,z(cx+x,cy+y)+.05,R.random()*6,.15)
        return
    if name=='beeren':
        K=[]
        for nm,F in(('bhi',['#A80E2A','#D63250']),('bhe',['#1E2448','#3E4A7E']),('bbr',['#22081E','#4A163C'])):K.append(form(mat(nm,F,rough=.35,sss=.35,sssr=(.05,.015,.015),scale=3,bump=1 if nm!='bhe' else .1,bscale=5,coat=.35),'ell',(1,1,.95),.14,4.5,sub=4))
        return streu(K,W(60),rad*.92,.11,lambda x,y:z(x,y)+.03,(.05,.068),pi,dz,cx,cy)
    if name in('spargg','spargw'):
        F=(['#5E8A34','#8CB050','#4A5E3A'] if name=='spargg' else ['#E6DCB4','#F6F0D6','#D8C890']);m=vmat('spa'+name,rough=.38,sss=.4,sssr=(.05,.055,.02),bump=.4,bscale=14,coat=.35)
        o=form(m,'log',(1,.075,.075),.05,1.5,5,5);vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+fbm(w.co.x*3,w.co.y,1,2)),h(F[2]),ss(.6,.95,w.co.x)+.4*(abs((w.co.x*3.3)%1-.5)<.06)) for w in o.data.vertices])
        for w in o.data.vertices:
            k=1+.35*ss(.55,.8,w.co.x)-1.1*ss(.82,1,w.co.x);w.co.y*=k;w.co.z*=k
        for i,(x,y) in enumerate(poisson(W(13),rad*.55,.12)):inst(o,(cx+x*.6,cy+y,z(cx+x*.6,cy+y)+.07+.03*(i%3)),(R.random()*6,0,.25+R.uniform(-.25,.25)),R.uniform(.38,.46))
        return
    if name=='rohs':
        for i,(x,y) in enumerate(poisson(W(7),rad*.75,.3)):rschinken(cx+x,cy+y*ell,z(cx+x,cy+y*ell)+.03,R.random()*6,R.uniform(.45,.6),i*1.7)
        return
    if name=='rauchl':
        for i,(x,y) in enumerate(poisson(W(6),rad*.7,.36)):rauchlachs(cx+x,cy+y*ell,z(cx+x,cy+y*ell)+.04,R.random()*6,.55,i*1.7)
        return
    if name=='kaesz':  # geschmolzene Käseflecken
        for i,(x,y) in enumerate(poisson(W(22),rad*.9,.22)):
            x+=cx;y=cy+y*ell;o=disc(wob(R.uniform(.09,.17),.2,i),lambda u,v,t:max(-.06,z(x+u,y+v)-z(x,y))+.03*(1-t**2)+.02*n3(u*8+i,v*8),vmat('kaz',rough=.32,sss=.4,sssr=(.05,.035,.015),bump=.2,coat=.4),16,50,(x,y,z(x,y)+.045));vcol(o,[mix(mix(h('#E8B44A'),h('#F4D484'),.5+fbm(w.co.x+i,w.co.y,2,6)),h('#A85A18'),.8*ss(.15,.45,fbm(w.co.x+i,w.co.y,5,7))) for w in o.data.vertices])
        return
    t=I[name];K=t[0]();kipp=t[4] if len(t)>4 else pi;return streu(K,W(t[1]),rad*.94,t[2],lambda x,y:z(x,y)+.02,t[3],kipp,dz,cx,cy,ell=ell)
def zitr(x,y,z,rot,r,lim=False):
    if not lim:return g2.G0.zitrone(x,y,z,rot,r)
    K=rund('lim',['#B8CC5A','#D2DE88'],'#4E7E1E',.2,.02,1,seg('#EEF2C8'),rough=.25,coat=.5)[0];inst(K,(x,y,z),rot,r*.8)
def rschinken(x,y,z,a,s,sd):
    nu,nv=70,26;v=[];fa=[];C=[]
    for i in range(nu+1):
        u=i/nu
        for j in range(nv+1):
            w=j/nv-.5;v.append(((u-.5)*.9+.1*sin(w*5+sd),w*.5*(1+.3*n3(u*3,sd)),.13*abs(sin(u*10+sd+w*2))*(.5+.8*n3(u*4+sd,w*2)**2)+.02));g=mix(h('#8E2420'),h('#B4483E'),.5+fbm(u*2,w,sd,2));C.append(mix(g,h('#F2D8C8'),ss(.3,.42,w+.12*n3(u*5,sd))+.6*ss(.28,.42,fbm(u*3,w*6,sd,2))))
    for i in range(nu):
        for j in range(nv):q=i*(nv+1)+j;fa.append((q,q+1,q+nv+2,q+nv+1))
    o=mesh(v,fa,vmat('rsk2',rough=.3,sss=.4,sssr=(.05,.02,.015),bump=.2,bscale=30,coat=.4));vcol(o,C);o.modifiers.new('d','SOLIDIFY').thickness=.012;o.location=(x,y,z);o.rotation_euler=(0,0,a);o.scale=(s*1.3,)*3
def haufen(names,cx,cy,rad,z0=.10,ho=.14,f=1.5):
    z=lambda x,y:z0+ho*max(0,1-B(x-cx,y-cy)**2/(rad*1.05)**2)
    for n in names:
        nm,m=(n.split('*')+['1'])[:2];m=float(m)
        if nm in I and nm not in('brocc','blum','blumr','mozz','muschel','avo','apfel','birne'):
            legauf(nm,lambda x,y:z0-.02+.35*(z(x,y)-z0),cx,cy,rad,m*f);legauf(nm,z,cx,cy,rad*.8,m*f*.8)
        else:legauf(nm,z,cx,cy,rad,m*(1.3 if nm in('brocc','blum','blumr','birne') else 1))
    return lambda x,y:z(x,y)+.06
# ---- Beilagen / Hauptstücke: f(cx,cy,rad) -> Oberfläche
SAUCEN={'rahm':('#CFA672','#E2C596','#B98750','#EFDFBE'),'hell':('#E6CC98','#F0DEB8','#D8B47C'),'tomate':('#8E1E08','#B83A10','#6A1606','#D06A24'),'braun':('#4A2410','#6E3A1A','#30140A','#8E5428'),'curry':('#C98A1E','#E0A83A','#A86C12','#EBC468'),'gruen':('#4E6E1E','#7A963A','#34500F'),'erdnuss':('#A8682A','#C48A48','#8A5018'),'soja':('#3A1A0A','#5A2C12','#241006'),'kokos':('#DDB878','#EBD2A0','#C99A50'),'senf':('#C99A34','#DDB85C','#E8CF8C'),'pfeffer':('#9A7248','#BC9468','#7A5430'),'rotw':('#3E140E','#5E241A','#280A08'),'wein':('#D2B880','#E6D4A8','#BC9C5C')}
def sauce(nm,cx,cy,rad,ho=.07,z0=.09,ell=1):
    F=SAUCEN[nm];z=lambda x,y:z0+ho*max(0,1-(B(x-cx,(y-cy)/ell)/rad)**2)**.6+.02*fbm(x,y,2,3);o=bett('so_'+nm,wob(rad,.08,cx*3+1),lambda x,y,t:z(x+cx,y*ell+cy)*(1-.5*t**9),F,cx,cy,rough=.26,sss=.25,sssr=(.05,.03,.015),bump=.25,coat=.45);o.scale=(1,ell,1);return z
def korn(nm,cx,cy,rad,ho):
    T={'couscous':(['#D9B060','#EBCB86','#F4DFAE'],(.0125,.018),4200,(1,1,.95)),'bulgur':(['#A8743A','#C8965A','#DDB680'],(.018,.026),2600,(1.2,.9,.8)),'quinoa':(['#D8BE8A','#EEDDB4','#F8EED4'],(.014,.019),3600,(1,1,.6)),'hirse':(['#DDAE3E','#EEC866','#F6DC92'],(.013,.017),4200,(1,1,1)),'ebly':(['#C89A54','#DEB87A','#EED2A0'],(.03,.038),1500,(1.5,.85,.8)),'linsg':(['#3E3A1C','#66602E','#8C8044'],(.024,.031),2400,(1,1,.48)),'linsb':(['#4A2A12','#74461F','#966030'],(.024,.031),2400,(1,1,.48)),'linss':(['#120E0E','#2A2422','#3A322C'],(.022,.028),2600,(1,1,.55)),'krith':(['#DDB060','#EBCB88','#F4DEAC'],(.019,.023),2600,(2.1,.8,.75)),'milchr':(['#F0E4CC','#FBF4E4'],(.02,.026),2400,(1.7,.9,.85)),'maluns':(['#B87828','#D9A24A','#EBC878'],(.03,.055),1100,(1,.9,.8))}[nm]
    z=lambda x,y:.07+ho*max(0,1-(B(x-cx,y-cy)/rad)**2)**.6*(1+.4*fbm(x,y,3,2.2,3));bett('kb'+nm,lambda a:rad*.95,lambda x,y,t:z(x+cx,y+cy)-.035,T[0],cx,cy,rough=.6,coat=.1)
    K=[form(mat('ko'+nm,T[0],rough=.5,sss=.25,sssr=(.025,.018,.01),scale=1,rnd=.2,coat=.15,fleck=.15),'ell',T[3],.14,1.4,sub=2,seed=i) for i in range(4)]
    for _ in range(int(T[2]*min(1.25,rad**2)*1.15)):a=R.random()*6.28;d=rad*sqrt(R.random())*(1+.05*sin(a*5));x,y=cx+cos(a)*d,cy+sin(a)*d;inst(R.choice(K),(x,y,z(x,y)+R.uniform(-.02,.015)),rr(1.2),R.uniform(*T[1]))
    return z
def fest(K,cx,cy,rad,lag):  # Stücke an festen Plätzen (u,v,höhe,winkel,grösse)
    for i,(u,v,zz,a,s) in enumerate(lag):inst(K[i%len(K)],(cx+u*rad,cy+v*rad,zz),(R.uniform(-.08,.08),R.uniform(-.1,.1),a),s*rad)
    return lambda x,y:max([.09]+[zz+.09 for u,v,zz,a,s in lag if B(x-cx-u*rad,y-cy-v*rad)<s*rad*.75])
def tranchen(cx,cy,rad,F,Fr,n=6,th=.26,oval=.72,mu=None,nm='tra'):
    P=[(x,y*oval) for x,y in kreis(60,.08,3)];K=[scheibe(P,th,vmat(nm,rough=.42,sss=.3,sssr=(.05,.02,.012),bump=.6,bscale=12,coat=.35),(lambda i:lambda x,y,k,z:mix((mu(x,y,i) if mu else mix(h(F[0]),h(F[1]),.5+fbm(x,y,i,2))),h(Fr),ss(.80,.97,k)))(i),(.15,.3,.45,.6,.7,.78,.85,.9,.95),seed=i) for i in range(3)]
    for i in range(n):
        u=(i-(n-1)/2)/(n/2);inst(K[i%3],(cx+u*rad*.74,cy+.20*u*rad,.20+.012*i),(.62,-.42,.15),rad*.44)
    return lambda x,y:.09+.28*(abs(y-cy)<rad*.38 and abs(x-cx)<rad*.9)
def teig_c(x,y,s=0,a='#D79A44',b='#E8BC70',d='#96541A'):return mix(mix(h(a),h(b),.5+fbm(x,y,3+s,4)),h(d),.9*ss(.02,.45,fbm(x,y,9+s,3)))
def gold(nm='schn',sc=(1,.68,.11),d=.22,n=3,bsc=26):return FO(nm,'ell' if sc[2]<.3 else 'log',sc,('#C8822C','#DEA24A','#8E4E14'),.4,n,d,1.5,sub=5,rough=.6,bump=1,bscale=bsc,coat=.1,sss=.12)
def schenkel(cx,cy,rad,n=3,F=('#B86A24','#D2904A','#6A300E')):
    mk,m=FV('skl',F,.45,rough=.32,bump=.6,coat=.5);K=[]
    for i in range(2):
        o=form(m,'log',(1,.44,.42),.12,1.3,5,5,i)
        for w in o.data.vertices:
            t=(w.co.x+1)/2;k=(.22+.9*ss(.18,.72,t)*(1-.35*ss(.8,1,t)));w.co.y*=k;w.co.z*=k
        c=mk(i);vcol(o,[mix(c(w.co.x,w.co.y,w.co.z),h('#EAD9BC'),1-ss(-.96,-.82,w.co.x)) for w in o.data.vertices]);K.append(o)
    L=[(-.25,.28,.24,2.7,.68),(.22,-.05,.25,2.9,.72),(-.15,-.45,.24,2.5,.68)][:n];return fest(K,cx,cy,rad,L)
def spiesse(cx,cy,rad,nm='poul',n=4):
    K=FO('spiw','box',(1,.9,.8),('#CF9A5C','#E2BC88','#8A4816'),.5,q=4,d=.22);st=mat('stab',['#C9A468','#DDBE88'],rough=.7)
    for i in range(n):
        y=cy+(i-(n-1)/2)*rad*.42;curve([[(cx-rad*1.05,y-.08,.19,1),(cx,y,.20,1),(cx+rad*.95,y+.08,.19,1)]],st,.016,2)
        for j in range(5):inst(R.choice(K),(cx-rad*.62+j*rad*.31,y+(j-2)*.02,.20),(R.uniform(-.3,.3),R.uniform(-.2,.2),R.uniform(-.2,.2)),rad*.165)
    return lambda x,y:.30 if abs(x-cx)<rad*.7 and abs(y-cy)<rad*.8 else .09
def fischf(cx,cy,rad,n=2):
    mk,m=FV('fif',('#F0E4CC','#FBF6E8','#C98A3C'),.32,rough=.4,sss=.45,sssr=(.05,.042,.03),bump=.6,bscale=12,coat=.3);K=[]
    for i in range(2):
        o=form(m,'box',(1,.42,.15),.10,1.5,3.2,6,i)
        c=mk(i);C=[]
        for w in o.data.vertices:
            g=abs(((w.co.x*4.5+2.2*abs(w.co.y)+.5*fbm(w.co.x,w.co.y,i,2))%1)-.5)*2;w.co.z-=.02*(1-ss(0,.25,g))*(w.co.z>0);C.append(mix(h('#D8C8A4'),c(w.co.x,w.co.y,w.co.z),ss(0,.25,g)))
        vcol(o,C);K.append(o)
    return fest(K,cx,cy,rad,[(-.05,.24,.21,.25,.78),(.08,-.34,.22,.32,.80)][:n] if n>1 else [(0,0,.23,.3,.95)])
def pom(cx,cy,rad):
    K=FO('pom','box',(1,.13,.13),('#DDA03C','#EEC060','#B8701E'),.3,q=7,d=.05,bi=.06,rough=.5,coat=.15);z=lambda x,y:.10+.30*rad*max(0,1-B(x-cx,y-cy)**2/rad**2)
    streu(K,int(150*rad**2)+10,rad,.05,z,(.20,.29),.45,(-.03,.07),cx,cy);return lambda x,y:z(x,y)+.06
def knollen(cx,cy,rad,roh=True):
    K=FO('knl','ell',(1.2,.95,.9),('#DDB650','#EED488','#C8963A') if roh else ('#D09A3C','#E6BC62','#8E5014'),.2 if roh else .6,d=.16,rough=.5,coat=.2);z=lambda x,y:.15+.16*rad*max(0,1-B(x-cx,y-cy)**2/rad**2)
    
    for u,v in poisson(int(26*rad**2)+4,rad*.86,.15):
        u+=cx+R.uniform(-.03,.03);v+=cy+R.uniform(-.03,.03);inst(R.choice(K),(u,v,z(u,v)+R.uniform(-.02,.05)),rr(),R.uniform(.095,.155))
    return lambda x,y:z(x,y)+.08
def schnitz(cx,cy,rad,F=('#D29A3A','#E8BE66','#8E5014')):
    K=FO('szk'+F[0],'box',(1,.42,.36),F,.5,q=2.6,d=.15,bi=.15,rough=.5,coat=.2);z=lambda x,y:.13+.18*rad*max(0,1-B(x-cx,y-cy)**2/rad**2)
    streu(K,int(70*rad**2)+5,rad*.92,.14,z,(.16,.20),.6,(0,.05),cx,cy);return lambda x,y:z(x,y)+.07
def stock(cx,cy,rad,F=('#EBCB7C','#F6E2AC'),nm='sto'):
    creme(cx,cy,.06,rad,.26*rad+.05,F,nm,cx*3,.055,.45);return lambda x,y:.06+(.26*rad+.05)*max(0,1-(B(x-cx,y-cy)/rad)**2.4)**.45
def nudel(art,cx,cy,rad,ho=.28):
    if art in('spag','mie','reisn','glas'):
        F,w,q={'spag':(('#D49F4C','#E4BA68','#EECD86'),.0175,'n1'),'mie':(('#C8923C','#DDB060','#E8C886'),.019,'n2'),'reisn':(('#EBE0C8','#F6F0E0','#FCF9F0'),.017,'n3'),'glas':(('#A87E4A','#C49E6A','#D8BC8E'),.018,'n4')}[art]
        H=lambda r:.10+ho*max(0,1-(r/(rad*1.03))**2);P=[]
        for i in range(int(250*rad)):
            L=i/(250*rad);off=R.uniform(0,.34)*rad;k=R.random()*6.28;ox,oy=cos(k)*off,sin(k)*off;q_=R.uniform(.2*rad,rad-off);a=R.random()*6.28;sp=R.uniform(3,8)*R.choice([1,1,-1]);tl=R.uniform(-.2,.2);ph=R.random()*6.28;dr=R.uniform(-.35,.35)*rad;p=[];n=int(6+abs(sp)*5)
            for j in range(n+1):
                t=j/n;u=a+sp*t;r=min(rad-off*.9,q_+dr*(t-.5)+.05*rad*sin(u*3.1+ph));x=ox+cos(u)*r;y=oy+sin(u)*r;d=B(x,y);p.append((cx+x,cy+y,max(.088,H(d)*(.3+.7*L)+.04*sin(u*2.3+ph)+tl*r*sin(u+ph)*.5-(.05 if j in(0,n) else 0))))
            P.append(p)
        curve(P,mat('nu'+q,list(F),rough=.38,sss=.3,sssr=(.05,.03,.012),scale=2.2,coat=.28,bump=.1,fleck=.07),w,4);return lambda x,y:H(B(x-cx,y-cy))
    if art=='tagl':return nest(cx,cy,rad,ho,int(130*rad**1.3))
    z=lambda x,y:.13+ho*max(0,1-B(x-cx,y-cy)**2/rad**2/1.05);f=rad**2
    if art=='penne':streu(pennep(),int(290*f),rad,.095,z,(.95,1.15),.7,(-.04,.06),cx,cy)
    elif art=='hoernli':streu([rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,sssr=(.05,.03,.012),scale=2.5,coat=.35,bump=.1,fleck=.07,rnd=.06),.22,.045,.12) for _ in range(3)],int(420*f),rad,.07,z,(.9,1.1),1.6,(-.04,.05),cx,cy)
    elif art=='orec':
        K=[]
        for i in range(4):
            o=form(mat('ore',['#D2A252','#E4BE78','#F0D49C'],rough=.45,sss=.3,scale=2,bump=.4,bscale=10,coat=.25,fleck=.08),'ell',(1,.9,.5),.1,1.2,sub=4,seed=i)
            for w in o.data.vertices:
                if w.co.z>0:w.co.z=.5*w.co.z-.42*max(0,1-(w.co.x**2+w.co.y**2)/.7)
            K.append(o)
        streu(K,int(190*f),rad,.115,z,(.09,.105),1.2,(-.03,.05),cx,cy)
    elif art=='conch':
        K=[]
        for i in range(3):
            o=form(mat('cnc',['#D9AC5C','#EAC888','#F4DDAC'],rough=.42,sss=.3,scale=2,stretch=(1,7,1),bump=.8,coat=.25),'ell',(1,.68,.55),.06,1,sub=5,seed=i)
            for w in o.data.vertices:
                if w.co.z>0 and abs(w.co.y)<.42:w.co.z-=.75*(1-(w.co.y/.42)**2)*ss(0,.3,w.co.z)
            K.append(o)
        streu(K,int(44*f),rad*.92,.24,z,(.17,.19),.35,(0,.03),cx,cy)
    elif art in('tort','ravi'):
        K=[]
        for i in range(4):
            o=form(mat('trt',['#D9AE5A','#EAC880','#F2DAA2'],rough=.4,sss=.35,scale=2,bump=.25,coat=.3,fleck=.08),'box',(1,1,.16),.05,1,5,5,i)
            for w in o.data.vertices:
                d=max(abs(w.co.x),abs(w.co.y));w.co.z*=1+2.0*(1-ss(.35,.72,d));
                if art=='tort':w.co.z+=.35*w.co.x*w.co.x*(1 if w.co.y>0 else .4)
            K.append(o)
        streu(K,int(60*f),rad*.95,.20,z,(.125,.145),.5,(-.02,.06),cx,cy)
    elif art=='spaetz':streu(FO('spz','ell',(1.5,.5,.42),('#DDB04E','#EDCB7C','#C08A30'),.25,n=7,d=.5,bi=.2,coat=.3),int(430*f),rad,.065,z,(.05,.075),pi,(-.03,.04),cx,cy)
    elif art=='gnoc':
        K=[form(mat('gno',['#C9853A','#E3BE82','#EFDAB0'],rough=.55,sss=.3,sssr=(.05,.035,.015),scale=1.6,coat=.15,rnd=.08,bump=.45,bscale=7,fleck=.1),'box',(1.12,.84,.7),.1,1,2.7,5,i) for i in range(4)]
        for o in K:
            for w in o.data.vertices:
                if w.co.z>0:w.co.z+=.04*(sin(w.co.y*15)>.2)
        streu(K,int(150*f),rad,.14,z,(.095,.115),.8,(-.03,.05),cx,cy)
    elif art=='pizok':streu(FO('pzk','box',(1.3,.5,.25),('#9A7448','#B89468','#7A542C'),.3,n=6,d=.2,coat=.25),int(150*f),rad,.11,z,(.08,.11),.9,(-.03,.05),cx,cy)
    return lambda x,y:z(x,y)+.05
def risobett(F,cx=0,cy=0,rad=1.18,basis=.33):
    z=lambda x,y:basis+.09*max(0,1-B(x-cx,y-cy)**2/1.1)+.02*fbm(x,y,2,3)
    bett('rib',lambda a:min(1.215,rad*1.03),z,F,sss=.35,rough=.28,coat=.45);l=[F[0],F[1],F[1]];K=[form(mat('rik',l,rough=.32,sss=.3,sssr=(.03,.022,.016),scale=1.2,coat=.35,rnd=.1,fleck=.06),'ell',(1.75,.9,.85),.08,1,sub=2,seed=i) for i in range(4)]
    for _ in range(3300):a=R.random()*6.28;d=rad*sqrt(R.random());x,y=cos(a)*d,sin(a)*d;inst(R.choice(K),(x,y,z(x,y)+R.uniform(-.02,.02)),(R.uniform(-.4,.4),R.uniform(-.5,.5),R.random()*6.28),R.uniform(.021,.026))
    return z
def polb(cx,cy,rad):
    return stock(cx,cy,rad,('#DDA630','#EDC25A'),'pob')
def fladen(cx,cy,r,z=.10,n=1,F=('#DDB878','#EFD6A6','#9A5E26')):
    for i in range(n):
        o=disc(wob(r,.03,i),lambda u,v,t:.03+.02*fbm(u+i,v,2,3)-.03*t**8,vmat('fla',rough=.65,bump=.4,bscale=16,sss=.15),40,120,(cx+.03*i,cy+.02*i,z+.045*i));vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+fbm(w.co.x,w.co.y,i,3)),h(F[2]),.85*ss(.12,.4,fbm(w.co.x+i,w.co.y,7,6))) for w in o.data.vertices]);o.modifiers.new('d','SOLIDIFY').thickness=.03
    return lambda x,y:z+.045*n+.02
def brot(cx,cy,n=3,art='brot',z=.14,s=.34,a0=.5,step=(.17,-.05)):
    P={'brot':smoothprof([(-.8,-.6),(-.9,0),(-.95,.35),(-.6,.66),(0,.72),(.6,.66),(.95,.35),(.9,0),(.8,-.6),(0,-.64),(-.8,-.6)],4)[:-1],'bag':[(x*.95,y*.55) for x,y in kreis(44,.04)],'toast':smoothprof([(-.8,-.8),(-.84,0),(-.8,.8),(0,.84),(.8,.8),(.84,0),(.8,-.8),(0,-.84),(-.8,-.8)],5)[:-1]}[art]
    K=[scheibe(P,.24,vmat('brt',rough=.8,sss=.15,bump=1,bscale=14),(lambda i:lambda x,y,k,q:mix(mix(mix(h('#DDBA80'),h('#EFD8AA'),.5+fbm(x,y,i,5)),h('#B88A4C'),.5*ss(.15,.35,fbm(x,y,i,9))),h('#7A4216'),ss(.86,.97,k)))(i),(.2,.4,.55,.7,.8,.87,.93,.97),seed=i) for i in range(2)]
    for i in range(n):inst(K[i%2],(cx+step[0]*i,cy+step[1]*i,z+.045*i),(.12,-.18,a0+.1*i),s)
    return lambda x,y:z+.05
def paeck(cx,cy,rad,n,F,nm,sc,lag,d=.1,art='ell',sp=.4,**k):return fest(FO(nm,art,sc,F,sp,3,d,1.4,sub=5,**k),cx,cy,rad,lag)
LS=[(-.16,.26,.20,.42,.66),(.12,-.20,.27,.30,.70)];L2=[(-.05,.25,.22,.25,.74),(.08,-.34,.23,.35,.74)];L3=[(-.34,.30,.21,.4,.5),(.34,.12,.21,.1,.5),(-.05,-.42,.21,.25,.5)];L4=[(-.36,.34,.21,.4,.42),(.36,.28,.21,.1,.42),(-.30,-.34,.21,.25,.42),(.38,-.38,.21,1,.42)]
BIG={
'reis':lambda x,y,r:reis(x,y,r,.27,int(3600*r*r)+600),'couscous':lambda x,y,r:korn('couscous',x,y,r,.2),'bulgur':lambda x,y,r:korn('bulgur',x,y,r,.2),'quinoa':lambda x,y,r:korn('quinoa',x,y,r,.2),'hirse':lambda x,y,r:korn('hirse',x,y,r,.2),'linsg':lambda x,y,r:korn('linsg',x,y,r,.15),'linsb':lambda x,y,r:korn('linsb',x,y,r,.18),'linss':lambda x,y,r:korn('linss',x,y,r,.15),'ebly':lambda x,y,r:korn('ebly',x,y,r,.2),'krith':lambda x,y,r:korn('krith',x,y,r,.2),'maluns':lambda x,y,r:korn('maluns',x,y,r,.22),
'stock':stock,'pommes':pom,'knollen':knollen,'bratk':lambda x,y,r:knollen(x,y,r,False),'schnitze':schnitz,'suesse':lambda x,y,r:schnitz(x,y,r,('#DA6E18','#EE9440','#8A3A0A')),'polenta':polb,'roesti':lambda x,y,r:roesti(x,y,r),
**{k:(lambda k:lambda x,y,r:nudel(k,x,y,r,.22))(k) for k in('spag','tagl','penne','hoernli','spaetz','gnoc','mie','reisn')},
'schnitzel':lambda x,y,r:fest(gold(),x,y,r,LS),'cordon':lambda x,y,r:fest(gold('crd',(1,.60,.25),.14),x,y,r,LS),'nuggets':lambda x,y,r:fest(gold('nug',(1,.7,.45),.3),x,y,r,[(u,v,z+.02*i,i*1.3,.27) for i,(u,v,z,a,s) in enumerate(L4+[(0,0,.26,1,1),(.02,.62,.2,1,1),(-.72,0,.2,1,1),(.05,-.68,.2,1,1)])]),'staebli':lambda x,y,r:fest(FO('fst','box',(1,.3,.24),('#C8822C','#DEA24A','#9A5818'),.3,q=6,d=.05,rough=.6,bump=1,bscale=26,coat=.1,sub=5),x,y,r,[(0,.38,.18,.2,.55),(.02,.0,.18,.28,.55),(-.05,-.38,.18,.15,.55),(.15,.15,.36,.9,.55)]),
'steak':lambda x,y,r:fest(FO('stk2','box',(1,.66,.25),('#5A2A14','#7A4022','#260E06'),.5,q=3,d=.14,sub=5,bump=.9,coat=.45),x,y,r,[(0,0,.27,.3,.82)]),'tagliata':lambda x,y,r:tranchen(x,y,r*1.1,('#B4443A','#C86056'),'#3E1C0E',8,.2,.62,nm='tg'),'ente':lambda x,y,r:tranchen(x,y,r*1.1,('#B85A4C','#CC7A68'),'#8A4A18',7,.2,.6,nm='ent'),'braten':lambda x,y,r:tranchen(x,y,r*1.1,('#7A4628','#9A6440'),'#4A220E',5,.22,.74,nm='brn'),'hackbr':lambda x,y,r:tranchen(x,y,r*1.1,('#8E5834','#AC7850'),'#5A2A10',5,.26,.72,mu=lambda a,b,i:mix(mix(h('#8A5230'),h('#B0805A'),.5+1.2*fbm(a,b,i,6)),h('#E8A04A'),.5*(n3(a*7,b*7,i)>.42)),nm='hbr'),'filets':lambda x,y,r:tranchen(x,y,r*1.1,('#DDB498','#EBCBB2'),'#8E5420',6,.24,.8,nm='fis'),'saucis':lambda x,y,r:tranchen(x,y,r,('#A8503A','#C07258'),'#6A2A14',7,.24,.95,mu=lambda a,b,i:mix(mix(h('#A84A34'),h('#C06A50'),.5+fbm(a,b,i,3)),h('#F0D4BC'),ss(.16,.34,fbm(a,b,i,5,2))),nm='sau'),'imteig':lambda x,y,r:tranchen(x,y,r*1.15,('#DDB498','#EBCBB2'),'#C07E2C',4,.32,.84,mu=lambda a,b,i:mix(mix(h('#DDB094'),h('#EBCBB2'),.5+fbm(a,b,i,3)),h('#5A3A1E'),ss(.52,.58,B(a,b/.84))*(1-ss(.68,.72,B(a,b/.84)))),nm='itg'),
'schenkel':schenkel,'schenkel2':lambda x,y,r:schenkel(x,y,r,2),'spiesse':spiesse,'fisch':fischf,'fisch1':lambda x,y,r:fischf(x,y,r,1),'lachs':lambda x,y,r:(filet(x,y,.215,.32,r*1.25),lambda a,b:.37 if B((a-x)/.8,(b-y)/.35)<r*.85 else .1)[1],'forelle':lambda x,y,r:paeck(x,y,r,1,('#8E8468','#B8A880','#6A4A24'),'for',(1,.28,.17),[(0,0,.22,.25,1.15)],.08,rough=.3,coat=.5),
'bratw':lambda x,y,r:fest(FO('brw','log',(1,.2,.2),('#B87038','#CE9058','#6A3010'),.45,3,.06,sub=5,bi=.18,coat=.45,rough=.32),x,y,r,[(0,.25,.20,.25,.82),(.05,-.18,.20,.4,.82)]),'wienerli':lambda x,y,r:fest(einf('wnl','log',(1,.14,.14),['#A84820','#C66A3C'],3,.03,5,.1,coat=.5,rough=.28),x,y,r,[(0,.28,.17,.3,.9),(.03,-.02,.17,.35,.9),(-.05,-.32,.17,.22,.9)]),'cipo':lambda x,y,r:fest(FO('cip','log',(1,.3,.3),('#B87038','#CE9058','#6A3010'),.45,3,.08,sub=4,coat=.45),x,y,r,[(u,v,.17,a+i,.36) for i,(u,v,z,a,s) in enumerate(L4+[(0,0,.2,1,1)])]),
'kotelett':lambda x,y,r:(fest(FO('ktl','box',(1,.8,.26),('#6A3018','#8E4A28','#30120A'),.5,q=2.6,d=.2,sub=5,coat=.45),x,y,r,[(-.3,.2,.22,.4,.42),(.3,-.1,.24,.6,.42),(-.25,-.42,.22,.3,.42)]),[curve([[(x+(u+.3)*r,y+(v+.18)*r,.24,1.3),(x+(u+.62)*r,y+(v+.4)*r,.27,1),(x+(u+.9)*r,y+(v+.52)*r,.26,1.3)]],mat('kno2',['#E6D6B8','#F4EAD4'],rough=.5),.035,3) for u,v in((-.3,.2),(.3,-.1),(-.25,-.42))])[0],
'baellchen':lambda x,y,r:haufb(x,y,r),'taetsch':lambda x,y,r:fest(FO('tae','cyl',(1,1,.36),('#7A4424','#9A6238','#3A180A'),.5,q=4,d=.16,sub=5,bump=.9,coat=.35),x,y,r,[(u,v,.2,a,.36) for u,v,z,a,s in L4]+[(0,0,.36,1,.36)]),'kuechlein':lambda x,y,r:fest(FO('kue','cyl',(1,1,.24),('#CF9434','#E6BA60','#8A4E14'),.5,q=4,d=.16,sub=5,bump=1,coat=.15),x,y,r,[(u,v,.15+.04*i,a,.42) for i,(u,v,z,a,s) in enumerate(L4)]+[(0,0,.34,1,.42)]),'falafel':lambda x,y,r:fest(FO('fal','ell',(1,1,.9),('#8A5420','#A8723A','#4E2A0C'),.45,d=.18,sub=5,rough=.7,bump=1,bscale=12,coat=.05),x,y,r,[(u,v,.22,a,.27) for u,v,z,a,s in L4]+[(0,0,.36,1,.27),(.0,.55,.22,1,.27)]),
'saltim':lambda x,y,r:(fest(FO('sal','ell',(1,.72,.12),('#C08A56','#D6A878','#7E4618'),.4,d=.2,sub=5),x,y,r,L3),[rschinken(x+u*r,y+v*r,.25,a,.42,a*9) for u,v,z,a,s in L3],legauf('salbei',lambda a,b:.27,x,y,r,1.2),lambda a,b:.3)[3],
'aubh':lambda x,y,r:halb(x,y,r,('#3A1830','#5A2A48'),('#C99E5C','#E0BE84','#8A5420')),'zuch':lambda x,y,r:halb(x,y,r,('#2F5A1C','#4E7E2C'),('#D6DC9C','#E6E8B8','#A87A30')),'sskh':lambda x,y,r:halb(x,y,r,('#8A3A1A','#A8542A'),('#E07A1C','#F09A3C','#A04A0E'),.62),'peph':lambda x,y,r:gefpep(x,y,r),
'omel':lambda x,y,r:paeck(x,y,r,1,('#E8AE34','#F4CC64','#B8741E'),'ome',(1,.6,.26),[(0,0,.25,.2,.98)],.12,rough=.4,coat=.3),'tortil':lambda x,y,r:kuchenst(x,y,r),
'tofu':lambda x,y,r:haufen(['tofu*1.6'],x,y,r),'camem':lambda x,y,r:camem(x,y,r),'souffle':None,
'kraut':lambda x,y,r:haufen(['saros*2'],x,y,r),'rotkr':lambda x,y,r:haufen(['rotk*2'],x,y,r),'rahmsp':lambda x,y,r:rahmspin(x,y,r),'erbsp':lambda x,y,r:stock(x,y,r,('#6E8438','#9CB05C'),'ebp'),'hummus':lambda x,y,r:stock(x,y,r,('#C9A466','#E0C48E'),'hum'),
}
def rahmspin(x,y,r):  # gehackter Rahmspinat: viele kleine Blattstücke in heller Sauce
    z=sauce('hell',x,y,r,.10);K=[form(mat('rsn2',['#24401A','#3C5E26','#5E7C3A'],rough=.5,sss=.2,scale=3,bump=.7,bscale=10,coat=.25,fleck=.2),'ell',(1,R.uniform(.5,.9),.3),.8,2.2,sub=3,seed=i) for i in range(6)]
    streu(K,int(330*r*r)+60,r*.93,.035,z,(.035,.065),pi,(-.005,.035),x,y);return lambda a,b:z(a,b)+.05
def haufb(x,y,r):
    K=FO('bal','ell',(1,.95,.92),('#8A5028','#A86C40','#44200C'),.5,d=.16,sub=4,bump=.8,coat=.35);z=lambda a,b:.19+.12*max(0,1-B(a-x,b-y)**2/r**2);streu(K,int(34*r*r)+4,r*.9,.24,z,(.12,.14),pi,(0,.02),x,y);return lambda a,b:z(a,b)+.10
def halb(cx,cy,r,Fs,Fi,b=.46):
    m=vmat('hlb'+Fs[0],rough=.42,sss=.3,sssr=(.05,.035,.012),bump=.5,bscale=12,coat=.3);K=[]
    for i in range(2):
        o=form(m,'ell',(1,b,b*.8),.06,1,sub=6,seed=i);C=[]
        for w in o.data.vertices:
            if w.co.z>.05:w.co.z=.05-.14*max(0,1-(w.co.x/.85)**2-(w.co.y/(b*.78))**2)+.02*fbm(w.co.x,w.co.y,i,4)
            e=w.co.x**2+(w.co.y/b)**2;C.append(mix(mix(mix(h(Fi[0]),h(Fi[1]),.5+fbm(w.co.x,w.co.y,i,3)),h(Fi[2]),.7*ss(0,.4,fbm(w.co.x,w.co.y,i+4,3))),h(Fs[0]),ss(.86,.95,e)) if w.co.z>-.1 and e<1.02 else mix(h(Fs[0]),h(Fs[1]),.5+fbm(*w.co,2)))
        vcol(o,C);K.append(o)
    fest(K,cx,cy,r,[(-.02,.36,.28,.12,.86),(.04,-.36,.28,.2,.86)]);return lambda x,y:.27+.05*r
def gefpep(cx,cy,r):
    for i,(u,v) in enumerate(((-.42,.1),(.36,.28),(.10,-.45))):
        m=mat('gpp%d'%(i%2),[['#9E1A08','#C8380F'],['#DC8E10','#EFB030']][i%2],rough=.25,sss=.3,scale=1.2,coat=.5,bump=.2);o=form(m,'cyl',(1,1,1.0),.05,1,4,5,i)
        for w in o.data.vertices:
            a=math.atan2(w.co.y,w.co.x);k=1+.10*cos(4*a)-.12*(w.co.z<-.5);w.co.x*=k;w.co.y*=k
            if w.co.z>.7 and B(w.co.x,w.co.y)<.78:w.co.z=.55
        o.location=(cx+u*r,cy+v*r,.34);o.scale=(r*.33,r*.33,.27);z=lambda x,y,X=cx+u*r,Y=cy+v*r:.50+.10*max(0,1-B(x-X,y-Y)**2/(r*.28)**2);X,Y=cx+u*r,cy+v*r;bett('gpf',lambda a:r*.27,lambda x,y,t:z(x+X,y+Y),SAUCEN['tomate'],X,Y,40,90)
        (FUELL_REIS if VEGI[0] else FUELL[0])(z,X,Y,r*.27)
    return lambda x,y:.1
VEGI=[0]
def FUELL_REIS(z,X,Y,r):
    K=einf('frk','ell',(1.9,.9,.85),['#E8CFA0','#F8ECCE'],d=.06,sub=2)
    for _ in range(260):a=R.random()*6.28;d=r*sqrt(R.random());x,y=X+cos(a)*d,Y+sin(a)*d;inst(R.choice(K),(x,y,z(x,y)+R.uniform(-.005,.02)),rr(.8),R.uniform(.016,.02))
    streu(Tzuc(),4,r*.8,.06,lambda x,y:z(x,y)+.03,(.04,.05),.8,(0,.01),X,Y)
FUELL=[lambda z,X,Y,r:streu(Thack(),60,r,.03,z,[.03,.04,.05],pi,(0,.02),X,Y)]
def camem(cx,cy,r):
    o=form(vmat('cam',rough=.6,sss=.35,bump=.4,bscale=16,coat=.1),'cyl',(1,1,.3),.04,1,7,6);vcol(o,[mix(mix(h('#EBDDBE'),h('#FBF4E2'),.5+fbm(*w.co,3)),h('#C88E3C'),.7*ss(.05,.45,fbm(w.co.x,w.co.y,3,2))) for w in o.data.vertices]);o.location=(cx,cy,.24);o.scale=(r*.62,)*3
    zf=lambda u,v,t:.02*(1-t**3);q=disc(wob(r*.36,.25,2),zf,vmat('cms',rough=.18,sss=.5,coat=.6),30,80,(cx+.02,cy-.02,.24+r*.19));vcol(q,[mix(h('#EFC874'),h('#F8E0A4'),.5+fbm(w.co.x,w.co.y,1,5)) for w in q.data.vertices]);return lambda x,y:.25+r*.2
def kuchenst(cx,cy,r,F=('#E0A838','#F0CA6C','#9A5A18'),ho=.24):  # Omelettkuchen mit ausgeschnittenem Stück
    o=disc(lambda a:r*(1+.01*sin(5*a)),lambda u,v,t:ho*(1-t**14)+.012*fbm(u,v,1,5),vmat('kst',rough=.45,sss=.25,bump=.6,bscale=14,coat=.25),60,160,(cx,cy,.06));vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+fbm(w.co.x,w.co.y,1,4)),h(F[2]),.9*ss(-.05,.42,fbm(w.co.x,w.co.y,4,4))) for w in o.data.vertices]);return lambda x,y:.06+ho
def parse(s):return [(n.split('*')[0],float((n.split('*')+['1'])[1])) for n in s.split()]
def auflegen(s,z,cx=0,cy=0,rad=1,ell=1,dz=(0,.04)):
    for n,m in parse(s):legauf(n,z,cx,cy,rad,m,ell,dz)
def teil(s,x,y,r):
    "ein Tellerteil: 'reis' | 'schnitzel+zitrone' | 'brocc rueb' (Gemüsehaufen) | 'napf:joghurt'"
    b,_,t=s.partition('+');b=b.strip()
    if b.startswith('napf:'):
        k=b[5:];F={'joghurt':('#F3EBDA','#FFFBF0'),'tomate':('#A82A0A','#CC4E18'),'apfelmus':('#D9B14A','#EBCB72'),'guac':('#7E9A36','#AFC25C'),'erdnuss':('#A8682A','#C48A48'),'aioli':('#EAD498','#F6E8BC'),'senf':('#C99A34','#DDB85C'),'soja':('#2A1208','#4A2410'),'hummus':('#C9A466','#E0C48E'),'krbutter':('#E6CE78','#F2E2A6'),'chimi':('#3E5E1A','#6A8A34'),'beeren':('#7A0E28','#A82846')}[k]
        napf(x,y,.05,r);creme(x,y,.05+.17*r/.4,r*.86,.07*r/.36,F,'nf'+k,2);z=lambda a,c:.05+.25*r/.36
        if t:auflegen(t,z,x,y,r*.6)
        return z
    if b in BIG:z=BIG[b](x,y,r)
    elif b.startswith('so:'):z=sauce(b[3:],x,y,r)
    elif b in('brot','brotb','brott'):return brot(x-.12,y,3,{'brot':'brot','brotb':'bag','brott':'toast'}[b])
    elif b=='fladen':z=fladen(x,y,r,.10,2)
    else:z=haufen(b.split(),x,y,r,f=2.1)
    if t:auflegen(t,z,x,y,r*.9)
    return z
# ---- Bauarten
def A(s,*_): # Teller: Haupt | Beilage | Beilage | Extra
    table();plate();q=[p.strip() for p in s.split('|')]
    if len(q)==1:return teil(q[0],0,0,.95)
    Pz={2:[(.10,-.34,.62),(-.20,.46,.56)],3:[(-.06,-.40,.60),(-.48,.40,.50),(.52,.40,.42)],4:[(-.14,-.42,.56),(-.50,.38,.47),(.34,.58,.37),(.78,-.10,.30)]}[len(q)]
    for p,(x,y,r) in zip(q,Pz):teil(p,x,y,r)
def N(s): # Pasta: art sauce ; Zutaten ; Extra
    q=[p.strip() for p in s.split(';')]+['',''];art,sc=(q[0].split()+[''])[:2];table();kurz=art not in('spag','tagl','mie','glas','reisn')
    if kurz:tief();bett('pnb',lambda a:1.0,lambda x,y,t:.24+.02*fbm(x,y,1,3),SAUCEN.get(sc.replace('!',''),('#D9B470','#E9CC92','#B98A44')));z0=nudel(art,0,0,1.02,.22);z=(lambda f:lambda x,y:f(x,y)+.15)(z0);
    else:plate();z=nudel(art,0,0,.98,.34)
    if kurz:
        for o in bpy.context.scene.collection.objects:
            if o.name.startswith('i') and o.location.z>-1:o.location.z+=.15
    if sc:
        voll=sc.endswith('!');sc=sc.strip('!')
        if sc=='ragu':
            zz=lambda x,y,z=z:z(x,y)+.10*max(0,1-(B(x,y)/.62)**2);bett('ragu',wob(.60,.1,1),lambda x,y,t:zz(x,y)-.10*t**6,('#74220A','#A03C10','#5A1806','#CF7A2C'),sss=0,rough=.42,bump=.8);streu(Thack(),620,.62,.03,zz,[.02,.026,.032,.042,.052],pi,(-.01,.02));streu(Ttom(),24,.55,.12,zz,(.035,.06),.6,(0,.02));z=zz
        else:
            r=.84 if voll else .58;F=SAUCEN[sc];m=vmat('ps'+sc,rough=.24,sss=.25,sssr=(.05,.03,.015),coat=.5,bump=.5,bscale=18)
            for i,(x,y) in enumerate(poisson((70 if sc!='hell' or kurz else 46) if voll else (34 if sc!='hell' else 22),r,.15)):
                o=disc(wob(R.uniform(.10,.20),.22,i),lambda u,v,t:max(-.12,z(x+u,y+v)-z(x,y))+.035*(1-t**2)-.04*t**5+.03*n3(u*9+i,v*9),m,20,60,(x,y,z(x,y)+.03));vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+fbm(x+w.co.x,y+w.co.y,2,5)),h(F[2]),ss(.15,.5,fbm(x+w.co.x,y+w.co.y,6,6))) for w in o.data.vertices])
    auflegen(q[1],lambda x,y:z(x,y)+(.02 if kurz else .06),0,0,.84 if sc!='ragu' else .8)
    if q[2]:teil(q[2],1.0,.42,.30) if q[2].startswith(('napf','brot')) else teil(q[2],.92,.34,.32)
def S_(s): # Suppe: farbe ; Einlage (halb versunken) ; Garnitur Mitte ; Beilage
    q=[p.strip() for p in s.split(';')]+['','',''];SU={'klar':('#B8843A','#CC9C50','#A87028','#DDB468'),'orange':('#D9801E','#E89A38','#C86C14','#F0B45C'),'gelb':('#DDB04A','#EAC670','#CF9C36'),'gruen':('#74803C','#8E9A54','#606C2E'),'rot':('#A8300E','#C04A1C','#8E240A','#D0702E'),'creme':('#E0C694','#EEDCB4','#D2B27C'),'braun':('#6A3A18','#8A5428','#522A10'),'borsch':('#7A0E2A','#9A2040','#5E081E'),'schwarz':('#2E1A1A','#462A28','#1E1010'),'miso':('#C08A44','#D4A662','#AC7630'),'weiss':('#E8D6B0','#F4E8CC','#DDC698')}[q[0]]
    table();tief();z0=.37;glatt=q[0] in('orange','gelb','gruen','creme','weiss','schwarz');SU=(SU[0],SU[1],SU[0],SU[1]) if glatt else SU;bett('sup',lambda a:1.24,lambda x,y:z0+(.018 if glatt else .006)*fbm(x,y,2,2.2)+(.010*sin(10*B(x,y)+math.atan2(y,x)) if glatt else 0),SU,rough=.22 if glatt else .10,sss=.3,bump=.3 if glatt else .06,bscale=40,coat=.5);A_=lambda x,y:z0-.03+.02*fbm(x,y,7,1.3,2)
    for n,m in parse(q[1]):
        if n in('nmie','nreis'):
            K=nudel('mie' if n=='nmie' else 'reisn',-.12,.0,.78,.14)
            for o in bpy.context.scene.collection.objects:
                if o.type=='CURVE' and o.name.startswith('c') and len(o.data.splines)>100:o.location.z=.20
            A_=lambda x,y,a=A_:max(a(x,y),.42 if B(x+.12,y)<.55 else 0)
        elif n=='nhoer':streu([rohr(mat('hoe',['#DFAE54','#EBC878','#F4DC9E'],rough=.36,sss=.3,scale=2.5,coat=.35,bump=.1,rnd=.06),.19,.048,.11)],int(62*m),1.1,.15,A_,(.95,1.15),1.0,(-.02,.02))
        elif n=='gerste':legk('gerste',A_,m)
        else:legauf(n,A_,0,0,1.10,m,1,(-.015,.02))
    if not glatt:zwei(poisson(110,1.14,.07),lambda x,y:z0+.005)
    G=lambda x,y:max(z0,A_(x,y)+.02);rahm_=0
    for n,m in parse(q[2]):
        if n=='rahm':
            P=[(cos(u)*(.12+u*.045),sin(u)*(.12+u*.045),z0+.012,1+.5*sin(u*3)) for u in [i*.25 for i in range(44)]];curve([P],mat('rhm',['#F6EAD0','#FFFAEE'],rough=.25,sss=.4,coat=.4),.022,3).scale=(1,1,1)
        else:legauf(n,G,0,0,.62 if n not in('peterli','pfeffer','oel','schnitt','fruehl') else 1.05,m)
    if q[3]:
        if q[3]=='brot':brot(1.12,-1.02,3,'brot',.06,.36,.3,(.13,.09))
        elif q[3]=='brotb':brot(1.12,-1.02,3,'bag',.06,.36,.3,(.13,.09))
def legk(n,z,m):
    K=[form(mat('ger',['#D2B078','#E8CFA0'],rough=.4,sss=.4,scale=1,coat=.3,rnd=.12),'ell',(1.2,.9,.85),.1,1,sub=2,seed=i) for i in range(3)];streu(K,int(420*m),1.14,.045,z,(.03,.037),pi,(-.01,.02))
def Ei(s): # Eintopf dick: sauce ; Zutaten ; Mitte ; Beilage
    q=[p.strip() for p in s.split(';')]+['','',''];table();tief();z=lambda x,y:.34+.08*max(0,1-B(x,y)**2/1.2)+.04*fbm(x,y,2,3,4);bett('ein',lambda a:1.215,z,SAUCEN[q[0]],rough=.28,bump=.6,coat=.5);auflegen(q[1],lambda x,y:z(x,y)-.02,0,0,1.1,1,(-.02,.03));auflegen(q[2],lambda x,y:z(x,y)+.05,0,0,.62)
    if q[3]:brot(1.12,-1.02,3,'bag' if q[3]=='brotb' else 'brot',.06,.36,.3,(.13,.09))
def Ku(s): # Curry/Sauce neben Reis: sauce ; Zutaten ; Garnitur ; [korn]
    q=[p.strip() for p in s.split(';')]+['','',''];table();tief();b=q[3] or 'reis'
    zr=reis(-.50,.24,.60,.24,2600,basis=.30) if b=='reis' else None
    z=lambda x,y:.34+.08*max(0,1-B(x-.3,y+.15)**2/.7)+.05*fbm(x,y,2,3,4);bett('kub',lambda a:1.215,z,SAUCEN[q[0]],rough=.26,bump=.5,coat=.5)
    for n,m in parse(q[1]):
        for cx,cy,r in((.38,-.34,.72),(-.52,-.62,.40),(.62,.52,.42)):legauf(n,lambda x,y:z(x,y)-.01,cx,cy,r,m,1,(-.02,.03))
    auflegen(q[2],lambda x,y:z(x,y)+.05,.30,-.26,.66)
def Ri(s): # Risotto: farbe ; Zutaten
    q=s.split(';')+[''];F={'weiss':('#E2C894','#F0DFB8','#D0AE70'),'gelb':('#DDA024','#EDBE4E','#C88A18'),'kuerbis':('#DB8A28','#EBAA4C','#C67616'),'zit':('#E6D08C','#F3E4B4','#D2B45E')}[q[0].strip()];table();tief();z=risobett(F);auflegen(q[1],lambda x,y:z(x,y)+.01,0,0,1.0)
def M(s): # Pfanne/Salat gemischt: basis ; Zutaten ; Mitte
    q=[p.strip() for p in s.split(';')]+['',''];table();tief();b=q[0];k=.20
    if b in('reis','reisb','reisr','reisg'):
        F={'reis':('#F4EAD0','#FFFAEC'),'reisb':('#B8803C','#D2A25E'),'reisr':('#CC6E28','#E09248'),'reisg':('#DDA428','#EDC256')}[b];z=reis(0,0,1.08,.26,5200,F,'rx'+b,.28)
    elif b=='salat':
        z=lambda x,y:.28+.22*max(0,1-B(x,y)**2/1.1);salat(0,0,1.0,110,z=.22,L=.55,W=.24)
        K=Tblattk();streu(K,80,1.0,.12,z,(.8,1.1),.45,(-.03,.03));z=(lambda f:lambda x,y:f(x,y)+.10)(z)
    elif b in('nuessli','nix'):
        z=lambda x,y:.28+.20*max(0,1-B(x,y)**2/1.1)
        if b=='nuessli':legauf('nuessli',lambda x,y:z(x,y)-.06,0,0,1.02,1.6);legauf('nuessli',z,0,0,.95,1.5)
    elif b in BIG and b not in('spaetz','gnoc','hoernli','penne'):
        z0=korn(b,0,0,1.06,.22);z=lambda x,y:z0(x,y)+.22
        for o in bpy.context.scene.collection.objects:
            if (o.name.startswith('i') or o.name.startswith('m')) and -1<o.location.z<.6 and o.location.z>.0 or (o.name.startswith('m') and o.data.name.startswith('m') and 'kb'+b in [m.name for m in o.data.materials]):o.location.z+=.22
    else:
        z0=nudel(b,0,0,1.04,.24);z=lambda x,y:z0(x,y)+.15
        for o in bpy.context.scene.collection.objects:
            if o.name.startswith('i') and o.location.z>-1:o.location.z+=.15
    if b=='nix':
        for n,m in parse(q[1]):legauf(n,lambda x,y:z(x,y)-.10,0,0,1.06,m);
    auflegen(q[1],lambda x,y:z(x,y)+.01,0,0,1.0);auflegen(q[2],lambda x,y:z(x,y)+.06,0,0,.6)
def Bo(s): # Bowl: korn ; Sektor | Sektor | ... ; Mitte
    q=[p.strip() for p in s.split(';')]+['',''];table();tief();b=q[0]
    if b=='reis':z=reis(0,0,1.08,.14,5200,basis=.30)
    else:
        z0=korn(b,0,0,1.08,.14);z=lambda x,y:z0(x,y)+.24
        for o in bpy.context.scene.collection.objects:
            if 'ko'+b in [m.name for m in getattr(o.data,'materials',[])] and o.location.z>-1 or 'kb'+b in [m.name for m in getattr(o.data,'materials',[])]:o.location.z+=.24
    S=[p.strip() for p in q[1].split('|')];n=len(S)
    for i,p in enumerate(S):
        a=2.6-i*2*pi/n;x,y=cos(a)*.64,sin(a)*.62;r=min(.42,1.9/n)
        for nm,m in parse(p):legauf(nm,lambda u,v:z(u,v)+.02,x,y,r,m*3.0);legauf(nm,lambda u,v:z(u,v)+.08,x,y,r*.75,m*2.6)
    auflegen(q[2],lambda x,y:z(x,y)+.05,0,0,.5)
FORM={'weiss':['#EDE6D8','#FAF6EC'],'blau':['#2E5664','#44707E'],'gruen':['#3E5A44','#5A7860'],'rot':['#7E2A1C','#9E4230']}
def formr(c='weiss',W=1.45,H=1.0,ho=.44):
    m=mat('frm'+c,FORM[c],rough=.22,coat=.6,scale=2,bump=.08);se=lambda c_,p:math.copysign(abs(c_)**p,c_);v=[];fa=[];n=120;PR=[(.0,.02),(.86,.02),(.93,.05),(.985,ho*.9),(1.03,ho),(1.03,ho+.03),(.965,ho+.035),(.935,ho*.9),(.89,.10),(0,.10)]
    for r,z in PR:
        for i in range(n):a=i/n*2*pi;v.append((se(cos(a),.36)*W*r,se(sin(a),.36)*H*r,z))
    for j in range(len(PR)-1):
        for i in range(n):a=j*n+i;b=j*n+(i+1)%n;fa.append((a,b,b+n,a+n))
    mesh(v,fa,m)
def Gr(s): # Gratin: art ; Zutaten sichtbar ; oben ; formfarbe
    q=[p.strip() for p in s.split(';')]+['','',''];table();c=q[3] or 'weiss';formr(c);AR={'kaese':('#E2A83E','#F0CB7C','#9A5216',.30),'rahm':('#E8CC90','#F4E2B8','#B4702A',.20),'tomate':('#B03A12','#C85A26','#6A1C08',.25),'hack':('#8E3A16','#AC5A2C','#4E1A0A',.2),'mais':('#E6B03A','#F2CC6C','#A8641E',.35),'bro':('#C08438','#DCA860','#7E4414',.3)}[q[0]]
    z=lambda x,y:.37+.04*(1-(abs(x)/1.35)**4)*(1-(abs(y)/.93)**4)+.035*fbm(x,y,2,2.4,4)
    def col(x,y):return mix(mix(h(AR[0]),h(AR[1]),.5+1.3*fbm(x,y,2,4)),h(AR[2]),.95*ss(.06,.44,fbm(x,y,7,3.2)+AR[3]*ss(.75,1,max(abs(x)/1.35,abs(y)/.93))))
    rf(2.68,1.84,z,col,vmat('grt',rough=.34,sss=.25,sssr=(.05,.03,.012),bump=.6,bscale=20,coat=.4),180,120)
    for n,m in parse(q[1]):legauf(n,lambda x,y:z(x,y)-.035,0,0,1.22,m*.9,.68,(-.02,.02))
    for n,m in parse(q[2]):legauf(n,lambda x,y:z(x,y)+.0,0,0,1.15,m*.9,.68)
def Of(s): # Ofenblech mit Gemüse: Teil | ... (gemischt) ; oben
    q=[p.strip() for p in s.split(';')]+[''];table();W,Hh=3.0,2.1;form(mat('ble',['#1D1C1B','#33302C','#4A443C'],rough=.38,metal=.7,scale=3,bump=.2,fleck=.25),'box',(W/2+.1,Hh/2+.1,.03),0,1,14,5).location=(0,0,.03);z=lambda x,y:.09
    o=mesh([(x,y,.066+.01*n3(x*3,y*3)) for y in [-Hh/2+Hh*j/40 for j in range(41)] for x in [-W/2+W*i/60 for i in range(61)]],[(j*61+i,j*61+i+1,j*61+i+62,j*61+i+61) for j in range(40) for i in range(60)],mat('bap',['#C9AE82','#DDC6A0'],rough=.7,scale=2,bump=.1))
    for n,m in parse(q[0]):
        if n in BIG:BIG[n](-.05,.0,.72)
        else:legauf(n,z,0,0,1.25,m*.95,.68,(0,.06))
    auflegen(q[1],lambda x,y:.18,0,0,1.15,.68)
def Wa(s): # Wähe: farbe ; Ring apfel/aprik/- ; Zutaten
    q=[p.strip() for p in s.split(';')]+['',''];table();F={'guss':('#E6BC60','#F2D68C','#A8641E'),'kaese':('#E0A840','#F0C878','#94501A'),'spinat':('#B89A4A','#D9BE72','#5E6E2E'),'zwiebel':('#D09A44','#E4BC70','#8E5018'),'tomate':('#C04A1C','#D87038','#7E2A0C')}[q[0]]
    f=lambda a:1.30*(1+.012*sin(26*a));zf=lambda x,y,t:.06+.20*ss(.86,.93,t)*(1-ss(.985,1,t)*.7)+.07+.02*fbm(x,y,2,3)*(t<.86)
    o=disc(f,zf,vmat('wae',rough=.4,sss=.25,sssr=(.05,.03,.01),bump=.55,bscale=18,coat=.3),110,260);C=[]
    for w in o.data.vertices:
        x,y=w.co.x,w.co.y;t=B(x,y)/1.3;g=mix(mix(h(F[0]),h(F[1]),.5+1.2*fbm(x,y,2,4)),h(F[2]),.9*ss(.06,.45,fbm(x,y,7,3.5)));C.append(mix(g,teig_c(x,y),ss(.865,.895,t)))
    vcol(o,C);z=lambda x,y:.14+.02*fbm(x,y,2,3)
    if q[1]=='apfel':
        P=smoothprof([(-1,-.05),(-.6,.42),(0,.58),(.6,.42),(1,-.05),(.5,-.10),(0,-.12),(-.5,-.10),(-1,-.05)],5)[:-1];K=[scheibe(P,.34,vmat('wap',rough=.34,sss=.45,bump=.25,coat=.4),(lambda i:lambda x,y,k,q_:mix(mix(h('#E6BE62'),h('#F4DA94'),.5+fbm(x,y,i,2)),h('#A8501A'),max(ss(.88,1,k)*(y>.2),.5*ss(.1,.5,fbm(x,y,i+3,2)))))(i),seed=i) for i in range(3)]
        for r,n in((.95,19),(.64,13),(.33,7)):
            for i in range(n):a=i/n*2*pi;inst(K[i%3],(cos(a)*r,sin(a)*r,z(0,0)+.05),(.35,0,a+pi/2+.25),.20)
    elif q[1]=='aprik':
        K=FO('wak','ell',(1,.62,.34),('#DD861C','#EEA83E','#9A4A0E'),.4,d=.14,sub=5,coat=.45)
        for r,n in((.96,18),(.62,12),(.28,6)):
            for i in range(n):a=i/n*2*pi;inst(K[i%5],(cos(a)*r,sin(a)*r,z(0,0)+.05),(.3,0,a+R.uniform(-.1,.1)),.165)
    auflegen(q[2],z,0,0,1.05,1,(-.01,.02))
def Zz(s): # Pizza/Flammkuchen: rot|weiss|oel dick|duenn ; Zutaten ; oben
    q=[p.strip() for p in s.split(';')]+['',''];sc,di=(q[0].split()+['dick'])[:2];table();W,Hh=(3.1,2.5) if di!='duenn' else (2.9,2.0);form(mat('ble',['#1D1C1B','#33302C','#4A443C'],rough=.38,metal=.7,scale=3,bump=.2,fleck=.25),'box',(W/2+.13,Hh/2+.13,.03),0,1,14,5).location=(0,0,.03);d_={'dick':.13,'duenn':.05,'foc':.20}[di]
    e=lambda x,y:min(W/2-abs(x),Hh/2-abs(y))-.05*fbm(x,y,1,1.7,3);zf=lambda x,y:.06+d_*ss(0,.10,e(x,y))-(.07 if di=='dick' else .02 if di=='duenn' else .03)*ss(.13,.28,e(x,y))+(.03 if di!='foc' else .07)*fbm(x,y,3,3 if di!='foc' else 4.5,4)
    F={'rot':('#A82C0C','#C44A18','#7A1C08'),'weiss':('#EBD9B2','#F8EDD2','#C9924A'),'oel':('#D2933E','#E6B868','#9A5A1C')}[sc]
    def c(x,y):
        g=mix(mix(h('#C98438'),h('#DFA75A'),.5+fbm(x,y,3,4)),h('#7A3E12'),ss(.0,.45,fbm(x,y,9,3.5)));t=mix(mix(h(F[0]),h(F[1]),.5+1.3*fbm(x,y,5,4)),h(F[2]),ss(.1,.5,fbm(x,y,2,6)));return mix(g,t,ss(.13,.20,e(x,y)+.05*fbm(x,y,6,6)))
    rf(W,Hh,zf,c,vmat('tei',rough=.48,sss=.2,sssr=(.05,.02,.008),bump=.7,bscale=18,coat=.22));Z=lambda x,y:zf(x,y)+.0
    for n,m in parse(q[1]):legauf(n,Z,0,0,1.28,m,Hh/W*.95)
    auflegen(q[2],lambda x,y:Z(x,y)+.03,0,0,1.25,Hh/W*.95)
def Ta(s): # Tacos: 3 gefaltete Tortillas; Füllung ; Extra
    q=[p.strip() for p in s.split(';')]+[''];table();plate()
    for k,(cx,cy) in enumerate(((-.52,.30),(.02,.02),(.50,-.32))):
        v=[];fa=[];n=40;m_=24;a=.42;Rr=.50
        for i in range(n+1):
            u=(i/n-.5)*2
            for j in range(m_+1):
                w=(j/m_-.5)*2;y=w*Rr*sqrt(max(.02,1-u*u*.98));bo=.13;ay=abs(y);zz=max(0,ay-.05)*.92+.5*min(ay,.05)**2*10;yy=math.copysign(min(ay,bo+.28*max(0,ay-bo)),y);v.append((u*Rr,yy+.02*n3(u*3,w,k),.10+zz*.9+.02*n3(u*2,w*2,k+4)))
        for i in range(n):
            for j in range(m_):p=i*(m_+1)+j;fa.append((p,p+1,p+m_+2,p+m_+1))
        o=mesh(v,fa,vmat('tac',rough=.6,sss=.2,bump=.4,bscale=16));vcol(o,[mix(mix(h('#DDB264'),h('#EFD08E'),.5+fbm(w.co.x,w.co.y,k,3)),h('#9A5E22'),.85*ss(.1,.4,fbm(w.co.x*1.5,w.co.z+w.co.y,k+5,5))) for w in o.data.vertices]);o.modifiers.new('d','SOLIDIFY').thickness=.022;o.location=(cx,cy,0);o.rotation_euler=(0,0,.35);z=lambda x,y:.36
        for n_,mm in parse(q[0]):
            K=I[n_][0]() if n_ in I and I[n_][0] else None
            if K:
                t=I[n_]
                for _ in range(int(max(5,t[1]*.28*mm))):
                    u=R.uniform(-.40,.40);w=R.uniform(-.10,.10);zz=.30*(1-(u/.5)**2)+.10;gr=t[3] if isinstance(t[3],tuple) else (.03,.05);inst(R.choice(K),(cx+cos(.35)*u-sin(.35)*w,cy+sin(.35)*u+cos(.35)*w,zz+R.uniform(.04,.14)),rr(1.0),R.uniform(*gr)*.85)
            else:
                for u in(-.2,.15):legauf(n_,lambda x,y:.40,cx+cos(.35)*u,cy+sin(.35)*u,.13,3*mm)
    for i,p in enumerate([p.strip() for p in q[1].split('|') if p.strip()]):teil(p,*[(.55,.72,.30),(-.62,-.66,.28)][i])
def Ro(s): # Rollen: farbe/art n ; Sauce/oben ; Beilage   (burrito, enchilada, capuns, rouladen, cannelloni, sommer, crespelle)
    q=[p.strip() for p in s.split(';')]+['',''];art=q[0];T={'burrito':(('#DDB67A','#EFD4A2','#9A5E26'),(1,.30,.27),3,.50),'capuns':(('#2E5A1E','#4E7E2E','#1C3C12'),(1,.36,.33),6,.27),'wirz':(('#6E9438','#A2BC60','#4E7024'),(1,.46,.42),4,.38),'sommer':(('#F0E6D4','#F2B890','#7EAA4E'),(1,.27,.25),5,.42),'crespelle':(('#DDAE58','#EECB86','#A0601E'),(1,.27,.20),4,.52),'chicoree':(('#D88A80','#E8AC9E','#C06A60'),(1,.34,.30),4,.44),'strudel':(('#C98436','#E0AA5C','#8A4A14'),(1,.36,.27),1,.78),'bagel':(('#C98436','#E0AA5C','#8A4A14'),(1,.5,.4),4,.36)}[art];table();plate()
    L={1:[(0,0,.3,.3,1)],3:[(-.1,.52,.24,.3,1),(0,.0,.24,.32,1),(.08,-.50,.24,.28,1)],4:[(-.12,.58,.2,.3,1),(-.04,.20,.2,.32,1),(.04,-.20,.2,.28,1),(.12,-.58,.2,.3,1)],5:[(-.3,.52,.2,.5,1),(.3,.36,.2,.5,1),(-.22,-.05,.2,.45,1),(.34,-.22,.2,.5,1),(-.05,-.58,.2,.4,1)],6:[(-.42,.48,.18,.4,1),(.28,.56,.18,.3,1),(-.50,-.02,.18,.5,1),(.14,.10,.18,.35,1),(-.2,-.5,.18,.3,1),(.46,-.36,.18,.45,1)]}[T[2]]
    bb=q[2] and not q[2].startswith('unter');sx=-.22 if bb else 0
    if q[1].startswith('so:') and art in('capuns','wirz','crespelle','chicoree'):sauce(q[1].split()[0][3:],sx,0,1.0,.02)
    K=FO('rol'+art,'log',T[1],T[0],.35,3,.09,1.6,3.2,5,.06,rough=.36 if art in('sommer','capuns','wirz') else .55,coat=.4 if art in('sommer','capuns','wirz') else .12,bump=.5,sss=.4 if art=='sommer' else .2);fest(K,sx,0,1.0,[(u,v,zz,a,T[3]*1.0) for u,v,zz,a,_ in L])
    z=lambda x,y:max([.1]+[zz+T[1][2]*T[3] for u,v,zz,a,_ in L if abs((x-sx-u)*cos(a)+(y-v)*sin(a))<T[3]*.9 and abs(-(x-sx-u)*sin(a)+(y-v)*cos(a))<T[1][1]*T[3]*.8])
    rest=q[1]
    if rest.startswith('so:'):
        sc=rest.split()[0][3:];F=SAUCEN[sc];rest=' '.join(rest.split()[1:])
        if art in('burrito','crespelle','chicoree','wirz'):
            for i,(u,v,zz,a,_) in enumerate(L):
                o=disc(wob(.30,.12,i),lambda x,y,t:max(-.12,z(sx+u+x,v+y)-z(sx+u,v))+.03*(1-t**2),vmat('rso'+sc,rough=.24,sss=.25,coat=.5,bump=.5),30,90,(sx+u,v,z(sx+u,v)+.012));vcol(o,[mix(h(F[0]),h(F[1]),.5+fbm(w.co.x+i,w.co.y,2,5)) for w in o.data.vertices])
    auflegen(rest,z,sx,0,.8)
    if bb:
        for i,p in enumerate(q[2].split('|')):teil(p,*[(.80,.34,.34),(.72,-.48,.30)][i])
def Dr(s): # Dreiecke (Quesadillas): Füllung ; Beilage | Beilage
    q=[p.strip() for p in s.split(';')]+[''];table();plate();P=[(0,0)]+[(cos(a)*1.0,sin(a)*1.0) for a in [-.45+.9*i/16 for i in range(17)]];P=[(x-.6,y) for x,y in P];PP=[]
    for i in range(len(P)):
        a,b=P[i],P[(i+1)%len(P)];n=14 if i in(0,len(P)-1) else 2;PP+=[(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n) for j in range(n)]
    K=scheibe(PP,.05,vmat('que',rough=.6,sss=.15,bump=.4,bscale=14),lambda x,y,k,z:mix(mix(h('#DDB264'),h('#EFD08E'),.5+fbm(x,y,1,3)),h('#8E4E18'),.9*ss(.05,.4,fbm(x,y,5,4))),seed=2)
    for u,v,a in((-.52,.30,.5),(-.10,.02,.3),(.02,-.48,.1),(-.58,-.30,.9)):
        ca,sa=cos(a),sin(a);z0=.12+(.10 if (u,v)==(-.10,.02) else 0);inst(K,(u,v,z0),(0,0,a),.62);inst(K,(u,v,z0+.11),(.03,-.02,a),.62)
        mz=vmat('qka',rough=.3,sss=.4,coat=.45);ke=disc(lambda t:.30,lambda x,y,t:.05*(1-t**4),mz,16,50,(u+ca*.02,v+sa*.02,z0+.03));vcol(ke,[h('#EDBE58')]*len(ke.data.vertices));ke.scale=(1.15,.8,1);ke.rotation_euler=(0,0,a)
        for n_,m in parse(q[0]):legauf(n_,lambda x,y:z0+.03,u+ca*.06,v+sa*.06,.30,m*1.3)
    for i,p in enumerate([p for p in q[1].split('|') if p.strip()]):teil(p.strip(),*[(.76,.46,.34),(.80,-.42,.30)][i])
def Bu(s): # Burger: Schichten ; Beilage
    q=[p.strip() for p in s.split(';')]+[''];table();plate();cx,cy=-.30,-.05;b=FO('bun','cyl',(1,1,.3),('#C07A2C','#D99A4C','#8E4E18'),.3,2,.04,sub=5,q=4,rough=.4,coat=.3,bump=.15);t=form(vmat('bnt',rough=.35,bump=.12,coat=.35),'ell',(1,1,.62),.03,1,sub=6)
    for w in t.data.vertices:
        if w.co.z<0:w.co.z*=.25
    vcol(t,[mix(h('#E8C88C'),mix(h('#B87026'),h('#CF8E40'),.5+fbm(*w.co,2)),ss(-.1,.1,w.co.z)) for w in t.data.vertices])
    r=.50;inst(b[0],(cx,cy,.20),(0,0,0),r);zz=.34
    for n_ in q[0].split():
        if n_=='patty':o=FO('pat','cyl',(1,1,.22),('#5E3018','#7E4828','#30140A'),.5,1,.12,q=4,sub=5,bump=1,coat=.4)[0];inst(o,(cx,cy,zz+.10),(0,0,0),r*1.06);zz+=.22
        elif n_=='kaese':o=form(vmat('sck',rough=.3,sss=.4,coat=.4),'box',(1,1,.02),0,1,12,5);[setattr(w.co,'z',w.co.z-.22*ss(.75,1.3,B(w.co.x,w.co.y))) for w in o.data.vertices];vcol(o,[h('#EBA828')]*len(o.data.vertices));inst(o,(cx,cy,zz+.01),(0,0,.5),r*.98);zz+=.03
        elif n_=='salat':
            K=Tblattk()
            for i in range(12):a=i*.52;inst(K[i%6],(cx+cos(a)*r*.78,cy+sin(a)*r*.78,zz+.02),(R.uniform(-.2,.2),.1,a),.8)
            zz+=.05
        elif n_ in('tomate','gurke'):
            K=(Tgur() if n_=='gurke' else rund('tms',['#C8381C','#DA5634'],'#A82208',.16,muster=fleck('#EBA05C',.2,.4,3)))
            for i in range(5):a=i*1.26+.4;inst(K[i%4],(cx+cos(a)*r*.52,cy+sin(a)*r*.52,zz+.03),(.03,.03,a),.24)
            zz+=.06
        else:
            legauf(n_,lambda x,y:zz,cx,cy,r,4);legauf(n_,lambda x,y:zz+.06,cx,cy,r*1.02,4);zz+=.14
    inst(t,(cx,cy,zz+.06),(0,.06,0),r*1.04)
    sm=einf('ses','ell',(1,.55,.4),['#E6CF9C','#F8ECCC'],d=.02,sub=2)
    for _ in range(80):a=R.random()*6.28;d=.8*sqrt(R.random());inst(R.choice(sm),(cx+cos(a)*d*r,cy+sin(a)*d*r,zz+.065+.62*r*1.04*sqrt(1-d*d)),(0,d*.8,a),.014)
    for i,p in enumerate([p for p in q[1].split('|') if p.strip()]):teil(p.strip(),*[(.66,.36,.44),(.72,-.48,.32)][i])
def To(s): # belegte Brote: brotart n ; Belag ; Beilage
    q=[p.strip() for p in s.split(';')]+['',''];art,n=q[0].split();table();plate();P=[(-.55,.34),(.02,-.02),(-.40,-.50),(.30,.52)][:int(n)];P=[(x-.0,y) for x,y in P]
    for i,(x,y) in enumerate(P):
        brot(x,y,1,art,.14,.46,.3+.2*i);z=lambda a,c:.24
        for n_,m in parse(q[1]):
            if n_=='schm':
                o=disc(wob(.40,.06,i),lambda u,v,t:.05*(1-t**6)+.02*fbm(u+i,v,1,6),vmat('scm',rough=.28,sss=.4,sssr=(.06,.035,.012),coat=.5,bump=.3),40,110,(x,y,.20));o.scale=(1,.92 if art!='bag' else .6,1);vcol(o,[mix(mix(h('#E8B04A'),h('#F4D080'),.5+fbm(w.co.x+i,w.co.y,2,4)),h('#9A5216'),.9*ss(.08,.42,fbm(w.co.x+i,w.co.y,6,4.5))) for w in o.data.vertices])
            else:legauf(n_,z,x,y,.34,m*2.2)
    for i,p in enumerate([p for p in q[2].split('|') if p.strip()]):teil(p.strip(),*[(.74,.30,.38),(.68,-.52,.32)][i])
def Te(s): # Teigtaschen: halbmond|gipfel|calzone n ; oben ; Beilage
    q=[p.strip() for p in s.split(';')]+['',''];art,n=q[0].split();n=int(n);table();plate();m=vmat('tta',rough=.42,sss=.18,bump=.5,bscale=14,coat=.3);K=[]
    for i in range(2):
        o=form(m,'ell',(1,.9,.34),.05,1.2,sub=6,seed=i)
        for w in o.data.vertices:
            if art=='gipfel':
                t=w.co.x;w.co.y=w.co.y*(.52-.28*abs(t))+.62*t*t-.25;w.co.z=w.co.z*(1.5-.9*abs(t))+.05*(sin(t*16+w.co.y*3)>.1)
            else:
                if w.co.y<0:w.co.y*=.28
                r=w.co.x**2+(max(w.co.y,0)/.9)**2
                if r>.72:w.co.z=w.co.z*.5+.05*sin(math.atan2(w.co.y,w.co.x)*26)*ss(.72,.9,r)
        vcol(o,[teig_c(w.co.x,w.co.y,i,'#C98A38','#E0AE62','#8A4A14') for w in o.data.vertices]);K.append(o)
    L={2:[(-.35,.30,.2,.3,.62),(-.15,-.44,.2,.2,.62)],4:[(-.56,.40,.2,.5,.40),(.10,.42,.2,.2,.40),(-.50,-.28,.2,.4,.40),(.12,-.30,.2,.1,.40)]}[n];fest(K,-.05,0,1.0,L);z=lambda x,y:.34;auflegen(q[1],z,-.1,0,.6)
    for i,p in enumerate([p for p in q[2].split('|') if p.strip()]):teil(p.strip(),*[(.84,.18,.34),(.72,-.56,.28)][i])
def Pc(s): # Pancakes/Schnitten: rund|eckig n ; oben ; Beilage
    q=[p.strip() for p in s.split(';')]+['',''];art,n=q[0].split();n=int(n);table();plate();cx=-.25
    if art=='rund':
        K=FO('pnc','cyl',(1,1,.13),('#C07A2A','#E0AC60','#7E4212'),.75,3,.10,2.2,sub=6,q=3,rough=.6,bump=.9,bscale=13,coat=.05)
        for i in range(n):inst(K[i%3],(cx+R.uniform(-.04,.04),R.uniform(-.04,.04),.16+.125*i),(0,0,i),.60)
        z=lambda x,y:.16+.125*(n-1)+.08
    else:
        K=FO('snt','box',(1,.72,.17),('#C98832','#E2AE5A','#8A4C14'),.5,3,.08,sub=5,q=6,rough=.5,coat=.15);L=[(-.5,.35,.18,.3,.40),(.12,.28,.18,.1,.40),(-.35,-.38,.18,.4,.40),(.02,-.02,.33,.7,.40),(.30,-.42,.18,.2,.40)][:n];fest(K,cx+.1,0,1,L);z=lambda x,y:.34 if B(x-cx-.1,y)<.3 else .27
    auflegen(q[1],z,cx,0,.5)
    for i,p in enumerate([p for p in q[2].split('|') if p.strip()]):teil(p.strip(),*[(.76,.34,.36),(.70,-.46,.32)][i])
def Kf(s): # Käsefondue / chinoise / Buffet auf Brett: Teile auf Brett
    q=[p.strip() for p in s.split(';')]+[''];table();form(mat('bret',['#8A5A30','#B0804C','#CFA26A'],rough=.55,scale=1.6,detail=9,stretch=(.6,6,1),bump=.25,fleck=.08),'box',(1.75,1.12,.05),0,1,12,5).location=(0,0,.05)
    T=[p.strip() for p in q[0].split('|')];Pz=[(-.05,.16,.50),(-1.10,.48,.40),(1.02,.52,.38),(-.95,-.46,.38),(.92,-.44,.38),(.02,-.72,.30)]
    for p,(x,y,r) in zip(T,Pz):
        if p.startswith('caq'):
            m=mat('caq',['#8E2A1A','#B4422C'],rough=.25,coat=.6,scale=2);lathe(smoothprof([(0,.10),(.42,.10),(.56,.2),(.60,.46),(.63,.48),(.64,.46),(.60,.18),(.45,.06),(0,.06)]),m,loc=(x,y,0)).scale=(1,1,1);zz=lambda a,c:.44
            o=disc(lambda a:.585,lambda u,v,t:.01*fbm(u,v,1,4)+.02*(1-t),vmat('fdk2',rough=.15,sss=.4,coat=.6,bump=.1),40,120,(x,y,.40));F=('#EFCB74','#F8E2A4') if p=='caq' else ('#8E5A20','#A87430');vcol(o,[mix(h(F[0]),h(F[1]),.5+fbm(w.co.x,w.co.y,1,5)) for w in o.data.vertices])
            if p=='caq':pfeffer([(x+a,y+c) for a,c in poisson(60,.5,.04)],lambda a,c:.425)
        else:
            for o in [None]:teil(p,x,y,r)
    auflegen(q[1],lambda x,y:.16,0,0,.9)
def Pf(s): # Pfanne: sauce ; Zutaten ; oben   (Gusseisen)
    q=[p.strip() for p in s.split(';')]+['',''];table();Mg=mat('gu',['#0E0D0C','#1B1917','#2A2622'],rough=.5,scale=9,bump=.7,bscale=70,fleck=.2,rvar=.16);lathe(smoothprof([(0,.07),(1.2,.07),(1.34,.12),(1.42,.40),(1.47,.425),(1.51,.40),(1.46,.16),(1.38,0),(.9,0)]),Mg);curve([[(1.4,.12,.30,1.6),(1.75,.16,.32,1.1),(2.3,.22,.34,1.15),(2.9,.29,.36,1.5),(3.1,.31,.36,1.1)]],Mg,.12,5)
    b=q[0]
    if b in SAUCEN:z=lambda x,y:.24+.05*fbm(x,y,2,2.4,4);bett('pfs',lambda a:1.385,z,SAUCEN[b],rough=.32,bump=.6,coat=.45)
    elif b in('reisg','reisr','reisb'):z=reis(0,0,1.33,.06,6500,{'reisg':('#DDA428','#EDC256'),'reisr':('#CC6E28','#E09248'),'reisb':('#B8803C','#D2A25E')}[b],'rx'+b,.20)
    elif b=='ei':z=lambda x,y:.24+.03*fbm(x,y,2,2.4,4);bett('pfe',lambda a:1.385,z,('#E2A838','#F0C868','#A8641C','#F6DC92'),rough=.42,bump=.5)
    elif b=='spag':
        z0=nudel('spag',0,0,1.25,.06);z=lambda x,y:z0(x,y)+.08
        for o in bpy.context.scene.collection.objects:
            if o.type=='CURVE' and len(o.data.splines)>100:o.location.z=.08
    else:
        z0=nudel(b,0,0,1.28,.06);z=lambda x,y:z0(x,y)+.03
    auflegen(q[1],lambda x,y:z(x,y)-.01,0,0,1.26,1,(-.02,.03));auflegen(q[2],lambda x,y:z(x,y)+.04,0,0,.8)
def Sf(s): # Soufflé / Förmchen
    table();plate();m=mat('ram',['#F0E9DC','#FCF8EE'],rough=.2,coat=.6);lathe(smoothprof([(0,.05),(.60,.05),(.64,.12),(.66,.52),(.69,.55),(.66,.57),(.62,.52),(.60,.2),(0,.2)]),m,loc=(-.28,.05,0));o=disc(lambda a:.655*(1+.03*sin(3*a)),lambda u,v,t:.30*(1-t**5)+.04*fbm(u,v,1,4),vmat('sfl',rough=.5,sss=.25,bump=.6,bscale=14,coat=.15),60,160,(-.28,.05,.54));vcol(o,[mix(mix(h('#E0A23C'),h('#F0C46C'),.5+fbm(w.co.x,w.co.y,1,4)),h('#8E4E14'),.9*ss(-.1,.4,fbm(w.co.x,w.co.y,5,3))) for w in o.data.vertices]);teil(s,.80,-.05,.42)
BAUARTEN={'A':A,'N':N,'S':S_,'E':Ei,'K':Ku,'R':Ri,'M':M,'B':Bo,'G':Gr,'O':Of,'W':Wa,'Z':Zz,'T':Ta,'L':Ro,'D':Dr,'H':Bu,'X':To,'Y':Te,'P':Pc,'F':Kf,'I':Pf,'U':Sf}
ZOOM=dict(cam=(.25,-4.2,3.5),tgt=(.04,-.02,.15),lens=92)
KAM={**{k:ZOOM for k in 'ALTYPDX'},'F':dict(lens=66,tgt=(0,.0,.2)),'Z':dict(lens=66,cam=(.25,-4.2,4.0)),'O':dict(lens=68,cam=(.25,-4.2,4.0)),'G':dict(lens=72,cam=(.25,-4.3,3.9)),'U':dict(tgt=(0,0,.35),lens=70),'H':dict(tgt=(0,0,.35),lens=72,cam=(.25,-4.7,2.7)),'W':dict(lens=74,cam=(.25,-4.3,3.8))}
