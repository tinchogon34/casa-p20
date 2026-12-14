"""Posproceso de los PNG de Cycles con Open Image Denoise 2.3, numpy y Pillow."""
from pathlib import Path
import subprocess, tempfile, sys
from PIL import Image, ImageFilter
import numpy as np
dest=Path('renders')
dest.mkdir(exist_ok=True)
for key in sys.argv[1:]:
    im=Image.open('/tmp/p20/'+key+'.png').convert('RGB')
    w,h=im.size
    with tempfile.TemporaryDirectory() as td:
        a,b=Path(td)/'a.pfm',Path(td)/'b.pfm'
        with a.open('wb') as out:
            out.write(f'PF\n{w} {h}\n-1.0\n'.encode())
            (np.array(im,dtype='<f4')[::-1]/255.).tofile(out)
        subprocess.run(['oidnDenoise','--ldr',a,'--srgb','--threads','2','-o',b],check=True)
        pixels=np.frombuffer(b.read_bytes()[-12*w*h:],'<f4').reshape(h,w,3)[::-1]
        result=Image.fromarray((pixels.clip(0,1)*255).astype('uint8'))
        result.filter(ImageFilter.UnsharpMask(1.4,48,4)).save(dest/(key+'.jpg'),quality=94)
