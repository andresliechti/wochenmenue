# Entwicklung: Schwarzpunkt, sanfte Kurve, Essen etwas satter, neutrales Weiss, Vignette, Korn
from PIL import Image,ImageFilter
import numpy as np
def look(src,dst=None):
    i=Image.open(src).convert('RGB').filter(ImageFilter.UnsharpMask(1.0,55,2));a=np.asarray(i).astype(float)/255
    lo=min(.13,np.percentile(a.mean(2),.7)*.8);hi=max(.80,np.percentile(a.mean(2),99.3));a=np.clip((a-lo)/(hi-lo)*.965,0,1)
    a=a**1.08;a=a+.13*(a-.5)*4*a*(1-a)*.9
    a=a*np.array([.995,1.0,1.022]);g=a@np.array([.3,.55,.15]);g=g[...,None];s=np.ptp(a,2,keepdims=True) if 0 else (a.max(2,keepdims=True)-a.min(2,keepdims=True));k=.98+.10*np.clip((s-.10)/.25,0,1)*(1-np.clip((s-.6)/.3,0,1));ro=np.clip((a[...,:1]-a[...,1:2]-.34)/.22,0,1)*np.clip((a[...,:1]-a[...,2:]-.36)/.2,0,1);a=g+(a-g)*k*(1-.17*ro);a=a*(1-.05*ro)
    h,w=a.shape[:2];y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j];a*=(1-.12*np.clip((x*x+y*y)/2,0,1)**1.3)[...,None]
    a+=np.random.default_rng(1).normal(0,1,(h,w,1))*.007*(1-g*.6);o=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
    if dst:o.save(dst,quality=93)
    return o
