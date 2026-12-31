import bpy, json, math
from mathutils import Vector
from pathlib import Path
s=bpy.context.scene
data=json.load(open('tmp/take.json'))
assert len(data['frames'])==s.frame_end==1020 and s.render.fps==30
assert len(s.timeline_markers)==10
assert len([ob for ob in s.objects if ob.type=='MESH'])==100
assert any(ob.name.endswith('北墙老式电视柜') for ob in s.objects)
assets=[im for im in bpy.data.images if im.source=='FILE']
assert len(assets)>40 and all(im.packed_file and im.size[0]>0 for im in assets)
e=s.camera
for frame in [1,46,70,101,194,267,363,410,546,680,776,910,972,1020]:
 s.frame_set(frame)
 k=data['frames'][frame-1]
 for obj in [o for o in s.objects if '活动门 · 铁门' in o.name]:
  x=4.589 if '西扇' in obj.name else 7.763
  hinge=Vector((x,-data['gateZ'],0))
  assert (obj.matrix_world @ hinge-hinge).length<.001
  assert abs(abs(obj.rotation_euler[2])-1.49*k['doors']['gate'])<.001
 y,p=map(math.radians,(k['yaw'],k['pitch']))
 pos=Vector((k['x'],-k['z'],k['y']))
 direction=Vector((math.cos(p)*math.sin(y),math.cos(p)*math.cos(y),math.sin(p)))
 assert (e.location-pos).length<1e-4
 assert (e.matrix_world.to_quaternion() @ Vector((0,0,-1))-direction).length<1e-4
 assert abs(s.view_settings.exposure-(.137+2.1*math.log2(k['gain']/1.104)))<1e-4
assert e.data.dof.focus_distance<1
print('PASS',s.frame_end,'frames',len(assets),'packed images',len(s.timeline_markers),'markers')

