# Kamera-Look: leichte Kurve, Vignette, Korn
from PIL import Image,ImageFilter
import numpy as np,sys
for k in sys.argv[1:]:
    i=Image.open('n_'+k+'.png').convert('RGB').filter(ImageFilter.UnsharpMask(1.2,40,2));a=np.asarray(i).astype(float)/255
    a=np.clip((a-.012)/.93,0,1);a=a+.10*(a-.5)*4*a*(1-a);g=a.mean(2,keepdims=True);a=g+(a-g)*1.08
    h,w=a.shape[:2];y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j];a*=(1-.13*np.clip((x*x+y*y)/2,0,1)**1.3)[...,None]
    n=np.random.default_rng(1).normal(0,1,(h,w,1));a+=n*.009*(1-g*.6)
    Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(k+'_f.jpg',quality=92)
