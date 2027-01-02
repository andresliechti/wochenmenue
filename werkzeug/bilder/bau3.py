# Anrichten: Keramik, Portionen, Blickwinkel, Lage auf dem Teller
import re,sys,zlib,os,time,traceback,random as _r
import bau2,bau,zwanzig,teile,g2,k2,gerichte
from bau2 import *
Q=_r.Random(1)   # eigener Zufall fürs Anrichten, damit das Essen gleich bleibt
TON={'weiss':('#E4DFD5','#F1EDE5'),'creme':('#DCCFB4','#EADFC8'),'sand':('#C6B493','#D8C8AA'),'grau':('#ADA9A0','#C3BFB6'),'rauch':('#8FA2AC','#AABAC2'),'salbei':('#9DA98E','#B6C0A7'),'rose':('#D2B9AE','#E2CDC3')}
def hk(c):return tuple(teile._h0(c)[:3])   # Keramik ohne Farbverstärkung
MAL=['#4A6A88','#5E7A5A','#8A5A48','#6A7A8A']
def keramik(prof,ton,art,seg=220,nm=''):
    F=TON[ton];mk=vmat('ker'+ton+nm,rough=.40,sss=.05,bump=.10,bscale=5,coat=.45);nt=mk.node_tree
    if 'spr' not in mk:   # feine Sprenkel in der Glasur
        mk['spr']=1;N_=nt.nodes;L=nt.links;b=[x for x in N_ if x.type=='BSDF_PRINCIPLED'][0];src=b.inputs['Base Color'].links[0].from_socket;tc=N_.new('ShaderNodeTexCoord');vo=N_.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=15;L.new(tc.outputs['Object'],vo.inputs['Vector']);mr=N_.new('ShaderNodeMapRange');mr.inputs[1].default_value=.05;mr.inputs[2].default_value=.11;mr.inputs[3].default_value=.45 if ton in('sand','grau','creme') else .12;mr.inputs[4].default_value=0;L.new(vo.outputs['Distance'],mr.inputs[0]);n=N_.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=4;L.new(tc.outputs['Object'],n.inputs['Vector']);g=N_.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.54;L.new(n.outputs[0],g.inputs[0]);mu=N_.new('ShaderNodeMath');mu.operation='MULTIPLY';L.new(mr.outputs[0],mu.inputs[0]);L.new(g.outputs[0],mu.inputs[1]);mx=N_.new('ShaderNodeMix');mx.data_type='RGBA';L.new(mu.outputs[0],mx.inputs[0]);L.new(src,mx.inputs[6]);mx.inputs[7].default_value=hexc('#7A5A42');L.new(mx.outputs[2],b.inputs['Base Color'])
    P=smoothprof(prof,7);rm=max(r for r,z in P);ir=max(range(len(P)),key=lambda i:P[i][0]);o=lathe(P,mk,seg);sd=Q.random()*50;C=[];lin=Q.choice(MAL)
    for i,w in enumerate(o.data.vertices):
        x,y,z=w.co;r=B(x,y);a=math.atan2(y,x);t=r/rm;oben=i//seg>=ir
        k=1+.0022*n3(cos(a)*1.5,sin(a)*1.5,sd)*(t>.6)
        if art=='rille' and oben and t>.68:z+=.010*cos(36*a)*ss(.68,.76,t)*(1-ss(.96,1,t))
        if oben and t<.95:z+=.0022*sin(r*55+1.5*n3(x,y,sd))
        w.co=(x*k,y*k,z)
        c=mix(hk(F[0]),hk(F[1]),.5+1.1*fbm(x,y,sd,1.6,4));c=mix(c,tuple(q*.86 for q in hk(F[0])),.4*ss(.12,.5,fbm(x,y,sd+5,3.2,5)));c=mix(c,hk(F[1]),.35*ss(.3,0,t))
        if art=='linie' and oben:c=mix(c,h(lin),.72*(abs(t-.90)<.012+.004*n3(a*3,sd))+.45*(abs(t-.86)<.004))
        c=mix(c,hk('#9A8468'),(.55 if ton in('sand','grau','salbei') else .18)*ss(.982,.998,t+.008*n3(cos(a)*5,sin(a)*5,sd)));C.append(c)
    vcol(o,C);return o
AKT={}
def _mark(f):
    vor=set(bpy.data.objects);r=f();[o.__setitem__('ges',1) for o in bpy.data.objects if o not in vor];return r
def plate(*a,**k):
    AKT['g']='flach';art=AKT['art']
    def f():
        if AKT['form']==0:P=[(0,.0),(.75,.0),(.85,.02),(1.2,.07),(1.5,.17),(1.525,.185),(1.505,.198),(1.2,.10),(1.0,.055),(.6,.05),(0,.05)]
        elif AKT['form']==1:P=[(0,0),(.8,0),(.95,.01),(1.30,.06),(1.44,.20),(1.47,.245),(1.44,.25),(1.38,.19),(1.20,.07),(.9,.05),(0,.05)]
        else:P=[(0,0),(.8,0),(.9,.02),(1.10,.10),(1.52,.14),(1.55,.155),(1.52,.168),(1.12,.13),(1.04,.075),(.9,.05),(0,.05)]
        keramik(P,AKT['ton'],art,nm='f')
    _mark(f)
def tief(*a,**k):
    AKT['g']='tief'
    def f():
        if AKT['form']==0:P=[(0,.02),(.5,.02),(.6,0),(.72,.03),(.96,.16),(1.04,.27),(1.5,.36),(1.53,.38),(1.50,.395),(1.08,.34),(.995,.325),(.955,.25),(.84,.12),(.5,.06),(0,.06)]
        elif AKT['form']==1:P=[(0,.02),(.45,.02),(.52,0),(.66,.02),(.96,.16),(1.06,.34),(1.16,.56),(1.17,.60),(1.13,.60),(1.03,.42),(.955,.25),(.84,.12),(.5,.06),(0,.06)]
        else:P=[(0,.02),(.5,.02),(.6,0),(.72,.03),(.98,.16),(1.12,.36),(1.30,.46),(1.33,.48),(1.30,.49),(1.08,.40),(.985,.31),(.955,.25),(.84,.12),(.5,.06),(0,.06)]
        keramik(P,AKT['ton'],AKT['art'],nm='t')
    _mark(f)
_table=k2.table
def table(kind='holz'):
    def f():
        k=AKT['tisch']
        if k=='holz':_table('holz')
        elif k=='hell':
            _table('holz');m=[m for m in bpy.data.materials if m.name.startswith('holz')][-1]
            for n in m.node_tree.nodes:
                if n.type=='VALTORGB':
                    for e,c in zip(n.color_ramp.elements,('#8E6E4A','#AE8C64','#CBAE86')):e.color=hexc(c)
        else:_table(k)
    _mark(f)
def napf(x,y,z,r,m=None):
    t=AKT['ton2'];F=TON[t];h=lambda c:hk(c);o=lathe(smoothprof([(0,0),(.55,0),(.6,.03),(.9,.35),(1,.62),(.985,.64),(.93,.60),(.8,.35),(.5,.14),(0,.12)],5),vmat('npf'+t,rough=.32,bump=.15,bscale=6,coat=.4),96,loc=(x,y,z));o.scale=(r,r,r);vcol(o,[mix(mix(h(F[0]),h(F[1]),.5+fbm(*w.co,2)),h('#94694A'),.3*ss(.615,.635,w.co.z)) for w in o.data.vertices])
for m in(k2,g2,teile,zwanzig,bau,bau2,gerichte):
    for n,f in(('plate',plate),('tief',tief),('table',table),('napf',napf),('cloth',lambda *a,**k:None),('fork',lambda *a,**k:None)):
        if hasattr(m,n):setattr(m,n,f)
bau.FORM.update(weiss=['#E2DDD2','#EFEBE2'],blau=['#DAD2C2','#E8E1D3'],gruen=['#C2BDB2','#D2CEC4'],rot=['#DDD6C8','#EAE5DA'])
# Sauce: seitlich angegossen statt mittig
_sauce=bau.sauce
def sauce(nm,cx,cy,rad,ho=.07,z0=.09,ell=1):
    if rad<.9 and z0<.2:
        a=Q.choice([2.9,.25,-.5,3.6,-1.2]);cx+=cos(a)*rad*.30;cy+=sin(a)*rad*.22;rad*=Q.uniform(.78,.92);ell=ell*Q.uniform(.72,.95)
    return _sauce(nm,cx,cy,rad,ho,z0,ell)
bau.sauce=bau2.sauce=sauce
_sf=bau2.scheibenfleck
def scheibenfleck(z,cx,cy,rad,n,F,nm,ell,gr=(.10,.2),**k):
    if nm.startswith('us'):a=Q.choice([0,pi,.4,2.7]);cx+=cos(a)*rad*.55;cy+=sin(a)*rad*.25;rad*=.72;n=max(4,int(n*.6))
    return _sf(z,cx,cy,rad,n,F,nm,ell,gr,**k)
bau2.scheibenfleck=scheibenfleck
#          Blickhöhe in Grad        Portion   Bildbreite
SICHT={'A':((46,58,38,66),(.86,.95),(2.65,3.1)),'N':((42,55,34,70),(.72,.80),(2.7,3.1)),'S':((58,74,48),(.78,.78),(3.0,3.5)),'E':((52,68,42),(.78,.78),(3.0,3.5)),'K':((52,70,44),(.78,.78),(3.0,3.5)),'R':((56,74,46),(.78,.78),(3.0,3.5)),'M':((58,80,46),(.70,.76),(2.9,3.4)),'B':((80,62,70),(.78,.78),(2.9,3.3)),
'G':((48,62,38),None,(3.2,3.6)),'O':((60,82,50),None,(3.3,3.6)),'W':((62,48,80),None,(3.0,3.4)),'Z':((80,56,66),None,(3.3,3.7)),'I':((60,78,46),None,(3.1,3.5)),'F':((50,62),None,(3.5,3.7)),'T':((34,42,28),(.84,.92),(2.9,3.3)),'H':((16,22,28),(.84,.92),(2.9,3.2)),'P':((26,36,44),(.80,.88),(2.9,3.3)),'U':((24,32),(.86,.92),(2.9,3.2)),'Y':((44,58,36),(.84,.93),(2.7,3.1)),'L':((46,60,36),(.84,.93),(2.7,3.1)),'D':((48,64,38),(.84,.93),(2.7,3.1)),'X':((42,56,34),(.84,.93),(2.7,3.1))}
SICHT['tief']=SICHT['E'];SICHT['flach']=SICHT['A']
ASIA='mie |reisn|glas |miso|bibimbap|sushi|ramen|teriyaki|katsu|kung|mapo|tofu|okonom|oyako|omurice|nasi|gado|satay|pho|nudelsuppe|sommerr|vietnam|japan|rindfleisch mit broc|süss-sau|gebratener|gebratene nud|yakisoba|chow'
def geschirr(name,art,sp):
    n=(name+' '+sp).lower();has=lambda w:re.search(w,n) is not None
    if has(ASIA):return dict(ton=Q.choice(['grau','rauch','weiss']),form=1,tisch=Q.choice(['hell','stein']))
    if art=='S':
        f=sp.split(';')[0].strip()
        t={'orange':['creme','grau'],'gelb':['creme','grau'],'gruen':['weiss','creme'],'creme':['rauch','grau'],'weiss':['rauch','salbei'],'birch':['rauch','salbei']}.get(f,['weiss','creme']);return dict(ton=Q.choice(t),form=Q.choice([0,1]),tisch=Q.choice(['hell','leinen']))
    if has('tomate|ragu|rotw|braun|chili con|chili sin|borsch|bolog|polenta al|gnocchi al r|linsenein|minestrone|feijoada|hack'):return dict(ton=Q.choice(['weiss','creme','rauch']),form=0,tisch=Q.choice(['holz','hell']))
    if art=='R' or has('hell|rahm|carbonara|cacio|risotto|stock|spargel|magronen|pasta e cav|luganighe'):return dict(ton=Q.choice(['salbei','grau','rauch','weiss']) if art in 'RN-' else Q.choice(['weiss','salbei','rauch']),form=0,tisch='hell')
    if has('curry|kürbis|kuerb|casimir|süsskart|moqueca|couscous|kernotto'):return dict(ton=Q.choice(['creme','grau','weiss']),form=0,tisch='hell')
    if art=='M' or has('salat'):return dict(ton=Q.choice(['creme','sand','rose']),form=Q.choice([0,1]),tisch=Q.choice(['hell','leinen']))
    if art in 'THD' or has('fladen|souvlaki|gyros|ćevap'):return dict(ton=Q.choice(['sand','creme','grau']),form=0,tisch=Q.choice(['hell','holz']))
    if art=='P':return dict(ton=Q.choice(['rose','weiss','rauch']),form=1,tisch='leinen')
    if has('dorsch|lachs|fisch|egli|forelle|zander'):return dict(ton=Q.choice(['weiss','rauch','salbei']),form=Q.choice([0,1]),tisch=Q.choice(['hell','leinen']))
    return dict(ton=Q.choice(['weiss','creme','salbei','sand']),form=Q.choice([0,1]),tisch=Q.choice(['hell','holz','hell']))
def anrichten(name,art,bau_f):
    global Q;Q.seed(zlib.crc32(name.encode())+7);reset();R.seed(zlib.crc32(name.encode()));bau.VEGI[0]='Reis und Feta' in name
    G=geschirr(name,art,lade().get(name,'  ')[2:]);AKT.clear();AKT.update(ton2={'weiss':'weiss','creme':'creme','sand':'creme','grau':'weiss','rauch':'weiss','salbei':'weiss','rose':'weiss','anth':'weiss'}[G['ton']],art='glatt',g='',**G)
    if art in 'FI':AKT['tisch']='hell' if art=='I' else 'leinen'
    bau_f();a=art if art in SICHT else (AKT['g'] or 'I');ho,po,br=SICHT[a]
    if AKT['g']:
        k=.78 if AKT['g']=='tief' and a not in('M','N') else Q.uniform(*(po or (.8,.8)));z0=.06 if AKT['g']=='tief' else .05
        if a in('A','flach','Y','L','D','X','P','H','U','T'):w=Q.uniform(-.75,.75);sp=Q.choice([1,-1])
        else:w=Q.uniform(0,2*pi);sp=1
        ox,oy=(Q.uniform(-.09,.09),Q.uniform(-.07,.07)) if AKT['g']=='flach' else (0,0)
        if AKT['g']=='tief' and a in('M','N'):ox,oy=Q.uniform(-.05,.05),Q.uniform(-.05,.05)
        T=Matrix.Translation((ox,oy,z0))@Matrix.Rotation(w,4,'Z')@Matrix.Diagonal((k*sp,k,k,1))@Matrix.Translation((0,0,-z0))
        bpy.context.view_layer.update()
        for o in list(bpy.context.scene.collection.objects):
            if o.get('ges') or o.parent or o.location.z<-20:continue
            r=B(o.location.x,o.location.y)
            if r>1.40:  # Brot oder Schälchen neben dem Teller
                f=(1.50 if AKT['g']=='tief' and AKT['form']==1 else 1.95)/r;o.location.x*=f*(sp if sp<0 else 1);o.location.y*=f*(.62 if AKT['g']=='tief' and AKT['form']==1 else .92);continue
            o.matrix_world=T@o.matrix_world
    e=math.radians(Q.choice(ho)+Q.uniform(-3,3));b=Q.uniform(*br);d=6.2;zt=.34 if a in 'HU' else .18;tx,ty=Q.uniform(-.14,.14),Q.uniform(-.06,.06);az=Q.uniform(-.18,.18)
    return dict(cam=(tx+d*cos(e)*sin(az),ty-d*cos(e)*cos(az),zt+d*sin(e)),tgt=(tx,ty,zt),lens=36*d/b,fst=.42 if e>.9 else .34,focus=(tx,ty-.25*cos(e),.25))
FEST={'Chügeli an Pilz-Rahmsauce':'kw44_mi','Chili con carne':'kw44_do','Dinkel-Pizza vom Blech':'kw44_fr','Raclette':'kw44_so','Lachs auf Linsen':'kw44_mo','Poulet-Gyros-Teller':'kw44_di','Ćevapčići mit Ajvar':'kw45_cevapcici','Gnocchi al ragù':'kw45_gnocchi','Älplermagronen mit Apfelmus':'kw46_aelpler','Butternut-Kernotto':'kw46_kernotto','Polenta al sugo':'kw46_polenta','Kalbsgeschnetzeltes an Apfel-Pilz-Rahmsauce':'kw47_geschnetzeltes','Penne mit Luganighe und Fenchel':'kw47_luganighe','Pasta e cavolfiore':'kw48_cavolfiore','Linseneintopf Balkan-Art':'kw48_linsen','Minestrone':'kw48_minestrone','Rösti mit Rauchlachs':'kw48_rauchlachs','Tagliatelle mit Lachs und Spinat':'kw51_lachs','Gschwellti-Buffet':'g_gschwellti','Risotto al radicchio':'kw51_risotto','Spaghetti Bolognese':'bolognese','Shakshuka':'shakshuka','Lachs aus dem Steamer mit Reis und Broccoli':'lachs'}
FA={'kw44_fr':'Z','g_gschwellti':'F','shakshuka':'I','kw48_luganighe':'N','kw47_luganighe':'N','kw48_cavolfiore':'N','bolognese':'N','kw51_lachs':'N'}
def alle():
    L={k:(v[0],(lambda v:lambda:bau.BAUARTEN[v[0]](v[2:]))(v)) for k,v in lade().items()}
    for t,f in FEST.items():L[t]=(FA.get(f,'-'),getattr(zwanzig,f,None) or getattr(g2,f))
    return L
if __name__=='__main__':
    from fertig import name as slug
    L=alle();q=sys.argv[1];W=sys.argv[2:];os.makedirs('neu',exist_ok=True);t=list(L)
    if W:t=[x for x in t if any(w.lower() in x.lower() for w in W)]
    t=sorted(t,key=lambda x:x not in FEST)
    for k in t:
        f='neu/'+('v_' if q=='v' else 'f_')+slug(k)+'.png'
        if q=='f' and os.path.exists(f):continue
        t0=time.time()
        try:K=anrichten(k,*L[k]);scene(f,*((360,240,14) if q=='v' else (810,540,20)),**K);print('ZEIT',slug(k),round(time.time()-t0),flush=True)
        except Exception:print('FEHLER',k,traceback.format_exc()[-600:],flush=True)
