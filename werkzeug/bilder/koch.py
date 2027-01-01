import bpy, math, random, sys
from math import sin, cos, pi, sqrt
from mathutils import Vector, noise, Matrix, Euler
R=random.Random(3)
def n3(x,y,z=0,s=1): return noise.noise(Vector((x*s,y*s,z*s)))
def hexc(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(((c+.055)/1.055)**2.4 if c>.04045 else c/12.92 for c in v)+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
MATS={}
def mat(name,cols,rough=.45,sss=0,sssr=(.1,.04,.02),scale=6,detail=5,bump=0,bscale=30,coat=0,metal=0,spec=.5,rnd=0,stretch=None,trans=0,contrast=.25,ior=1.45):
    """cols: Farbverlauf über Rauschen; rnd: Helligkeit pro Objekt"""
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=N.get('Principled BSDF')
    if b is None: b=[x for x in N if x.type=='BSDF_PRINCIPLED'][0]
    tc=N.new('ShaderNodeTexCoord');src=tc.outputs['Object']
    oi=N.new('ShaderNodeObjectInfo')
    ad=N.new('ShaderNodeVectorMath');ad.operation='ADD';L.new(src,ad.inputs[0])
    sc=N.new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[3].default_value=40;cb=N.new('ShaderNodeCombineXYZ');L.new(oi.outputs['Random'],cb.inputs[0]);L.new(oi.outputs['Random'],cb.inputs[1]);L.new(cb.outputs[0],sc.inputs[0]);L.new(sc.outputs[0],ad.inputs[1]);src=ad.outputs[0]
    if stretch:
        mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;L.new(src,mp.inputs[0]);src=mp.outputs[0]
    no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;no.inputs['Detail'].default_value=detail;L.new(src,no.inputs['Vector'])
    cr=N.new('ShaderNodeValToRGB');L.new(no.outputs[0],cr.inputs[0]);k=len(cols)
    lo,hi=.5-contrast,.5+contrast
    e=cr.color_ramp.elements;e[0].position=lo;e[0].color=hexc(cols[0]);e[-1].position=hi;e[-1].color=hexc(cols[-1])
    for i in range(1,k-1): q=e.new(lo+(hi-lo)*i/(k-1));q.color=hexc(cols[i])
    out=cr.outputs[0]
    if rnd:
        hs=N.new('ShaderNodeHueSaturation');mr=N.new('ShaderNodeMapRange');mr.inputs[3].default_value=1-rnd;mr.inputs[4].default_value=1+rnd;L.new(oi.outputs['Random'],mr.inputs[0]);L.new(mr.outputs[0],hs.inputs['Value']);L.new(out,hs.inputs['Color']);out=hs.outputs[0]
    L.new(out,b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Specular IOR Level'].default_value=spec;b.inputs['IOR'].default_value=ior
    if sss: b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(1,sssr[1]/sssr[0],sssr[2]/sssr[0]);b.inputs['Subsurface Scale'].default_value=sssr[0]
    if coat: b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.06
    if trans: b.inputs['Transmission Weight'].default_value=trans
    if bump:
        bn=N.new('ShaderNodeTexNoise');bn.inputs['Scale'].default_value=bscale;bn.inputs['Detail'].default_value=6;L.new(src,bn.inputs['Vector'])
        bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.02;L.new(bn.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal'])
    MATS[name]=m;return m
def link(o): bpy.context.scene.collection.objects.link(o);return o
def mesh(v,fa,m,smooth=True,sub=0,name='m'):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],fa);me.update()
    if smooth:
        for p in me.polygons: p.use_smooth=True
    me.materials.append(m);o=link(bpy.data.objects.new(name,me))
    if sub: s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def inst(o,loc,rot=(0,0,0),s=1):
    p=bpy.data.objects.new('i',o.data);p.location=loc;p.rotation_euler=rot;p.scale=(s,s,s) if not hasattr(s,'__len__') else s
    for md in o.modifiers: q=p.modifiers.new(md.name,md.type);q.levels=q.render_levels=md.render_levels
    return link(p)
def lathe(prof,m,seg=128,sub=0,loc=(0,0,0)):
    v=[];fa=[]
    for r,z in prof:
        for i in range(seg): a=i/seg*2*pi;v.append((r*cos(a),r*sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg): a=j*seg+i;b=j*seg+(i+1)%seg;fa.append((a,b,b+seg,a+seg))
    o=mesh(v,fa,m,sub=sub);o.location=loc;return o
def smoothprof(P,k=6):
    from mathutils.geometry import interpolate_bezier
    out=[]
    for i in range(len(P)-1):
        p0=P[max(0,i-1)];p1=P[i];p2=P[i+1];p3=P[min(len(P)-1,i+2)]
        for t in range(k):
            t/=k;out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3) for j in(0,1)))
    return out+[P[-1]]
def disc(rf,zf,m,nr=60,na=160,loc=(0,0,0)):
    v=[(0,0,zf(0,0,0))];fa=[]
    for j in range(1,nr+1):
        for i in range(na): a=i/na*2*pi;r=rf(a)*j/nr;x,y=r*cos(a),r*sin(a);v.append((x,y,zf(x,y,j/nr)))
    for i in range(na): fa.append((0,1+i,1+(i+1)%na))
    for j in range(nr-1):
        for i in range(na): a=1+j*na+i;b=1+j*na+(i+1)%na;fa.append((a,a+na,b+na,b))
    o=mesh(v,fa,m);o.location=loc;return o
def ico(m,sub=2,def_=0,ds=2,sc=(1,1,1),seed=0,name='ico'):
    import bmesh
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for w in bm.verts:
        k=1+def_*n3(w.co.x*ds+seed*7.1,w.co.y*ds,w.co.z*ds+seed);w.co=Vector((w.co.x*k*sc[0],w.co.y*k*sc[1],w.co.z*k*sc[2]))
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    me.materials.append(m);o=link(bpy.data.objects.new(name,me));o.location=(0,0,-50);return o
def curve(paths,m,w=.03,res=3,prof=None):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=w;cu.bevel_resolution=res;cu.use_fill_caps=True;cu.resolution_u=4
    for P in paths:
        s=cu.splines.new('NURBS');s.points.add(len(P)-1);s.order_u=4;s.use_endpoint_u=True
        for i,p in enumerate(P): s.points[i].co=(*p[:3],1);s.points[i].radius=p[3] if len(p)>3 else 1
    cu.materials.append(m);return link(bpy.data.objects.new('c',cu))
def leafmesh(m,L=.3,W=.11,bend=.5,cup=.25,wav=.012,seed=0,name='leaf'):
    v=[];fa=[];nu,nv=22,10
    for i in range(nu+1):
        t=i/nu;w=W*(sin(pi*t**.8)**.75)*(1-.15*t)+.0015
        for j in range(nv+1):
            s=j/nv*2-1;x=L*(t-.5);y=s*w
            z=-bend*L*(t-.45)**2*1.6+cup*abs(s)**1.3*w-.012*math.exp(-(s*7)**2)+wav*sin(t*17+seed+s*2)*abs(s)+.006*sin((t*9-abs(s)*2.2)*pi)*(1-abs(s))
            v.append((x,y,z))
    for i in range(nu):
        for j in range(nv): a=i*(nv+1)+j;fa.append((a,a+1,a+nv+2,a+nv+1))
    o=mesh(v,fa,m,name=name);o.location=(0,0,-50);return o
def poisson(n,rad,mind,cx=0,cy=0):
    o=[];t=0
    while len(o)<n and t<30000:
        t+=1;a=R.random()*2*pi;d=sqrt(R.random())*rad;p=(cx+cos(a)*d,cy+sin(a)*d)
        if all((p[0]-q[0])**2+(p[1]-q[1])**2>=mind*mind for q in o): o.append(p)
    return o
def rr(k=pi): return (R.uniform(-k,k),R.uniform(-k,k),R.uniform(-pi,pi))
# ---------- Grundausstattung
def M_basil(): return mat('basil',['#2C6B1C','#4A9A2C','#6DB540'],rough=.42,sss=.35,sssr=(.03,.05,.01),scale=5,bump=.25,bscale=28,spec=.6)
def M_pars(): return mat('pars',['#1E5C17','#3F8D27','#62AD3B'],rough=.42,sss=.2,sssr=(.02,.04,.01),scale=9,bump=.2,rnd=.25)
def table(kind='holz'):
    if kind=='holz':
        m=bpy.data.materials.new('holz');m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=[x for x in N if x.type=='BSDF_PRINCIPLED'][0]
        tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.55,7,1);L.new(tc.outputs['Object'],mp.inputs[0])
        no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.2;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=.6;L.new(mp.outputs[0],no.inputs['Vector'])
        cr=N.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.3;e[0].color=hexc('#4A2E1B');e[1].position=.72;e[1].color=hexc('#A87749');q=e.new(.5);q.color=hexc('#7A5030');L.new(no.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],b.inputs['Base Color'])
        bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.02;L.new(no.outputs[0],bu.inputs['Height']);L.new(bu.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=.5
        for k in range(-7,9):
            y=k*1.15;v=[(-9,y+.008,0),(9,y+.008,0),(9,y+1.142,0),(-9,y+1.142,0)];o=mesh([(p[0],p[1]-y,0) for p in v],[(0,1,2,3)],m,False);o.location=(R.uniform(-3,3),y,0)
        mesh([(-12,-12,-.03),(12,-12,-.03),(12,12,-.03),(-12,12,-.03)],[(0,1,2,3)],mat('fuge',['#1A100A','#1A100A'],rough=.9),False)
    else:
        cols={'stein':['#B9B2A5','#CFC9BD','#DDD8CE'],'dunkel':['#23282A','#2F3638','#3D4547'],'leinen':['#C9BCA5','#D8CDB9','#E3DAC9']}[kind]
        mesh([(-12,-12,0),(12,-12,0),(12,12,0),(-12,12,0)],[(0,1,2,3)],mat('tisch',cols,rough=.6,scale=1.6,detail=10,bump=.15,bscale=14),False)
def cloth(c=('#5E7F8C','#7598A5'),loc=(-1.9,-.5),rot=.4,w=1.1,h=2.4):
    v=[];fa=[];nx,ny=90,130
    for j in range(ny+1):
        for i in range(nx+1):
            x=(i/nx-.5)*2*w;y=(j/ny-.5)*2*h/1.2
            z=.045+.05*(n3(x*1.1,y*.5,3)+.5)+.07*max(0,sin(x*5+n3(x,y,1)*3))**3*(.5+n3(x,y,8,.8))
            v.append((x+.05*n3(y,x,2),y+.05*n3(x,y,4),max(.012,z)))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i;fa.append((a,a+1,a+nx+2,a+nx+1))
    m=mat('stoff',list(c),rough=.95,scale=60,detail=2,bump=.5,bscale=130,spec=.1)
    o=mesh(v,fa,m);o.location=(*loc,0);o.rotation_euler=(0,0,rot);s=o.modifiers.new('d','SOLIDIFY');s.thickness=.02
def M_ker(c='#F4F1EA',c2='#FCFAF5'): return mat('ker'+c,[c,c2],rough=.16,coat=.6,scale=2,spec=.5)
def plate(m=None,R0=1.42):
    P=[(0,.05),(.5,.05),(.86,.055),(.98,.085),(1.06,.125),(1.3,.165),(1.42,.19),(1.435,.183),(1.43,.168),(1.3,.135),(1.05,.09),(.85,.0),(.6,0)]
    return lathe([(r*R0/1.42,z) for r,z in smoothprof(P)],m or M_ker())
def fork(loc,rot,s=1):
    m=mat('stahl',['#C9CACB','#DADBDC'],rough=.18,metal=1,scale=30)
    pr=[];P=[(-1.35,0,.06,1.5),(-1.1,0,.05,1.7),(-.4,0,.09,.75),(0,0,.12,.75),(.25,0,.07,1.6),(.45,0,.05,2.2)]
    a=curve([P],m,.045,4);T=[[(.42,k*.052,.05,1),(.6,k*.06,.055,1),(.82,k*.057,.1,.9),(1.0,k*.052,.16,.45)] for k in(-1.5,-.5,.5,1.5)]
    b=curve(T,m,.021,3)
    for o in(a,b): o.location=loc;o.rotation_euler=(0,0,rot);o.scale=(s,s,s*.8)
def scene(out,w=900,h=600,spp=64,cam=(0,-4.35,4.15),tgt=(0,-.04,.14),lens=70,fst=.30,sun=1.0,focus=None,expo=.75):
    S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.samples=spp;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=6;C.adaptive_threshold=.03;C.device='CPU'
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.threads_mode='AUTO'
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Punchy';S.view_settings.exposure=expo
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=[x for x in wd.node_tree.nodes if x.type=='BACKGROUND'][0];bg.inputs[0].default_value=(1,.96,.90,1);bg.inputs[1].default_value=.42
    def area(loc,size,power,col,to=(0,0,.2)):
        l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=power;l.color=col;o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-3.6,4.2,4.2),1.7,760*sun,(1,.91,.78));area((4.5,-2.5,4.5),4,90*sun,(1,.95,.9));area((3.5,4.5,3),1.5,120*sun,(1,.93,.84))
    c=bpy.data.cameras.new('c');c.lens=lens;o=link(bpy.data.objects.new('c',c));o.location=cam;o.rotation_euler=(Vector(tgt)-Vector(cam)).to_track_quat('-Z','Y').to_euler()
    c.dof.use_dof=True;c.dof.focus_distance=(Vector(focus or (0,-.25,.35))-Vector(cam)).length;c.dof.aperture_fstop=fst;S.camera=o
    S.render.image_settings.file_format='PNG';S.render.filepath=out;bpy.ops.render.render(write_still=True)
