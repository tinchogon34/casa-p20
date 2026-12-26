if not shots:
 import json
 Path("/tmp/p20-"+args[0]+".json").write_text(json.dumps(dict(boxes=footprints,openings=openings,cameras=views)))
camera=obj(b.data.cameras.new('P20'),(0,0,0));s.camera=camera
for name in shots:
 a,target,lens,ev=views[name]
 camera.location=a;camera.data.lens=lens;camera.data.clip_start=.023
 camera.rotation_euler=(Vector(target)-Vector(a)).to_track_quat('-Z','Y').to_euler()
 s.view_settings.exposure=ev
 key=args[0]+'-'+name
 s.render.filepath='/tmp/'+key+'.png'
 b.ops.render.render(write_still=True)
 if size>600:subprocess.run(['python',str(root/'revelar.py'),s.render.filepath,str(root/'img'/(key+'.webp'))],check=True)
