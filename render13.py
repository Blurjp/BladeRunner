import bpy as b
from mathutils import Vector
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=22;s.cycles.max_bounces=3;s.cycles.use_denoising=False
s.render.resolution_x=880;s.render.resolution_y=510;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Softbox');s.world.color=(.038,.06,.094)
s.view_settings.view_transform='AgX'
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.lens=53
lights=[]
for rgb in [(1,.83,.67),(.51,.71,1),(1,.97,.87)]:
 b.ops.object.light_add(type='AREA');l=b.context.object;l.data.color=rgb;lights.append(l)
for k in range(4):
 mini=k>=2;scale=.041 if mini else 1.1
 for i,n in enumerate(['Solstice_S2','Recorder']):b.data.collections[n].hide_render=i!=int(mini)
 p=Vector((12,0,.215) if mini else (0,0,1.59))
 cam.location=p+Vector([(32,-25,17),(-31,-29,14),(23,-35,17),(-28,28,17)][k])*scale
 aim(cam,p)
 for l,xyz,en in zip(lights,[(9,-11,26),(-15,-12,7),(-7,14,13)],[13300,6100,12500]):
  l.location=p+Vector(xyz)*scale;aim(l,p);l.data.energy=en*scale*scale;l.data.size=13*scale
 s.render.filepath='/tmp/s2_%d.png'%k;b.ops.render.render(write_still=True)
