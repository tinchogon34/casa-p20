from PIL import Image,ImageFilter
import numpy as np, subprocess,sys,os,tempfile
from pathlib import Path
im=Image.open(sys.argv[1]).convert('RGB')
w,h=im.size
with tempfile.TemporaryDirectory() as td:
 a,b=Path(td)/'in.pfm',Path(td)/'out.pfm'
 with a.open('wb') as f:
  f.write(f'PF\n{w} {h}\n-1.0\n'.encode())
  (np.array(im,dtype='<f4')[::-1]/255.).tofile(f)
 subprocess.run(['oidnDenoise','--ldr',a,'--srgb','--threads','2','-o',b],check=True,stdout=subprocess.DEVNULL)
 pixels=np.frombuffer(b.read_bytes()[-12*w*h:],'<f4').reshape(h,w,3)[::-1]
 im=Image.fromarray((pixels.clip(0,1)*255).astype('uint8')).filter(ImageFilter.UnsharpMask(1.6,50,3))
 im.save(sys.argv[2],quality=93,method=5)
