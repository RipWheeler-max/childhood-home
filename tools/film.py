"""Create a self-contained, editable camera rehearsal. No video rendering at build."""
import bpy, json, sys, os, math
from pathlib import Path
from mathutils import Matrix, Vector
from math import radians,log2
args=sys.argv[sys.argv.index('--')+1:]
root=Path.cwd()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'dist/home.glb'))
scene=bpy.context.scene
scene.name='河南 · 2010 年夏'
scene.render.engine='CYCLES'
scene.cycles.samples=128
scene.cycles.use_adaptive_sampling=False
scene.cycles.use_denoising=False
scene.cycles.max_bounces=7
scene.cycles.diffuse_bounces=4
scene.cycles.transparent_max_bounces=14
scene.cycles.sample_clamp_indirect=7.0
scene.cycles.use_animated_seed=False
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//frames/take_'
scene.render.use_motion_blur=True
scene.render.motion_blur_shutter=.38
scene.render.film_transparent=False
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.use_persistent_data=True
scene.unit_settings.system='METRIC'
scene.world=bpy.data.worlds.new('夏日天光')
world=scene.world
world.use_nodes=True
nt=world.node_tree
bg=nt.nodes.get('Background')
bg.inputs[0].default_value=(.692,.825,1.,1.)
bg.inputs[1].default_value=.843
env=nt.nodes.new('ShaderNodeTexEnvironment')
env.image=bpy.data.images.load(str(root/'dist/v/sky.webp'))
env.image.pack()
env.location=(-790,-190)
lightpath=nt.nodes.new('ShaderNodeLightPath')
lightpath.location=(-820,190)
mix=nt.nodes.new('ShaderNodeMixRGB')
mix.inputs[1].default_value=(.648,.801,1.,1.)
mix.location=(-464,240)
nt.links.new(lightpath.outputs['Is Camera Ray'],mix.inputs[0])
nt.links.new(env.outputs[0],mix.inputs[2])
nt.links.new(mix.outputs[0],bg.inputs[0])
sun=bpy.data.lights.new('透过树叶的阳光','SUN')
sun.energy=4.92
sun.angle=radians(1.36)
sun.color=(1.,.854,.701)
ob=bpy.data.objects.new(sun.name,sun)
scene.collection.objects.link(ob)
ob.location=(-9,-10,12)
ob.rotation_euler=Vector((.58,.72,-.961)).to_track_quat('-Z','Y').to_euler()
# 低采样下补出窗洞和地面二次漫反射的宽光源。窗外树荫偏冷，砖地反光偏暖。
def bounce(name,loc,target,w,h,watt,color):
 data=bpy.data.lights.new(name,'AREA')
 data.color=color
 data.energy=watt*(.085 if '灶屋' in name or '门厅' in name else .185)
 data.shape='RECTANGLE';data.size=w;data.size_y=h
 obj=bpy.data.objects.new(name,data)
 scene.collection.objects.link(obj)
 obj.location=(loc[0],-loc[1],loc[2])
 obj.rotation_euler=(Vector((target[0],-target[1],target[2]))-obj.location).to_track_quat('-Z','Y').to_euler()
 return obj
cool=(.809,.907,1.)
warm=(1.,.871,.746)
bounce('灶屋 · 东面的小窗',(8.386,5.335,2.221),(5.183,6.115,1.081),.39,.292,12,cool)
bounce('灶屋 · 门洞的天光',(3.452,3.93,1.31),(4.817,2.953,.8),.846,1.79,42,cool)
bounce('灶屋 · 墙面反光',(5.364,5.18,2.543),(4.904,5.92,.186),2.29,2.54,66,warm)
bounce('门厅 · 门口的反光',(6.16,16.828,1.23),(6.04,9.06,1.04),2.03,2.21,97,warm)
bounce('门厅 · 院子透光',(3.67,10.348,1.46),(5.41,11.0,1.301),1.48,2.29,69,cool)
bounce('廊下 · 砖地反光',(1.03,2.124,1.114),(1.04,.1,1.95),6.619,2.06,166,warm)
for x in [-3.391,1.36,6.111]:
 bounce('北屋 · 门窗进光',(x,-.332,1.72),(x,-6.05,1.21),1.45,1.43,98,cool)
bounce('库房 · 窗下',(.101,11.429,1.95),(.31,12.81,.871),.91,.58,38,cool)

# 玻璃让阳光穿过。纹理和饰面使用不同的粗糙度、微小起伏及表面涂层。
for mat in list(bpy.data.materials):
 if not mat.use_nodes: continue
 nt=mat.node_tree
 p=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
 if not p:continue
 key=mat.get('key',mat.name)
 image=next((n for n in nt.nodes if n.type=='TEX_IMAGE'),None)
 if mat.name in ('窗玻璃','茶几透明玻璃'):
  p.inputs['Alpha'].default_value=.109 if mat.name=='窗玻璃' else .23
  p.inputs['Roughness'].default_value=.115
  p.inputs['IOR'].default_value=1.48
 if mat.name in ('旧红漆铁皮','老树皮','旧水泥','虎纹沙发垫','砖院与青苔','室内铺砖','红砖','青砖','白灰墙','水泥砂浆','石灰砂浆','返潮墙面','小灰瓦','旧木','绿漆木窗','烟熏顶','旧铁','麦圈编席','原木','麦粒') and image:
  bump=nt.nodes.new('ShaderNodeBump');bump.location=(-282,-520)
  bump.inputs['Strength'].default_value=.32
  bump.inputs['Distance'].default_value=.011 if mat.name in ('旧红漆铁皮','老树皮','旧水泥','虎纹沙发垫','砖院与青苔','室内铺砖','红砖','青砖') else .0035
  nt.links.new(image.outputs[0],bump.inputs['Height'])
  nt.links.new(bump.outputs['Normal'],p.inputs['Normal'])
 if mat.name in ('老釉缸','挂车蓝漆','浅绿漆木','红棕漆木','实木亮漆','门楼绛红釉砖','果皮','旧红漆铁皮'):
  p.inputs['Coat Weight'].default_value=.42 if mat.name=='老釉缸' else .27
  p.inputs['Coat Roughness'].default_value=.18 if mat.name=='老釉缸' else .27
 if mat.name=='缸中水':
  p.inputs['IOR'].default_value=1.333
  p.inputs['Roughness'].default_value=.059
  p.inputs['Transmission Weight'].default_value=.615
  p.inputs['Coat Weight'].default_value=.26
  p.inputs['Coat Roughness'].default_value=.056
 if mat.name in ('旧铁','挂车蓝漆'):p.inputs['Metallic'].default_value=.31
 if mat.name in ('绿叶','树冠'):
  p.inputs['Roughness'].default_value=.765
# 浅色面有单独顶点色，铁锅与水舀拆出自己的表面特性。
for obj in list(scene.objects):
 if obj.type!='MESH':continue
 if '鸽棚 · ' in obj.name or '柿子树' in obj.name:
  for poly in obj.data.polygons:
   if obj.data.materials[poly.material_index].name in ('果皮','white'):poly.use_smooth=True
 if '老釉水缸' in obj.name or '搪瓷水舀' in obj.name or '边大锅' in obj.name or '边小锅' in obj.name or '单水龙头' in obj.name:
  pot='锅' in obj.name
  for slot in obj.material_slots:
   if slot.material.name!='white':continue
   m=slot.material.copy();m.name='熟铁锅' if pot else '釉边' if '水缸' in obj.name else '镀锌管' if '水龙头' in obj.name else '搪瓷'
   p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   p.inputs['Roughness'].default_value=.39 if pot else .18
   p.inputs['Metallic'].default_value=.47 if pot else .71 if '水龙头' in obj.name else .04
   if not pot:p.inputs['Coat Weight'].default_value=.45
   slot.material=m
movie=json.load(open(root/'tmp/take.json'))
scene.render.fps=movie['fps']
scene.frame_start=1;scene.frame_end=len(movie['frames'])
cam=bpy.data.cameras.new('回家 · 低机位')
cam.sensor_fit='VERTICAL';cam.sensor_height=24.;cam.clip_start=.025;cam.clip_end=150
cam.dof.use_dof=True;cam.dof.aperture_fstop=4.2
eye=bpy.data.objects.new('从大门到水缸边',cam)
scene.collection.objects.link(eye)
scene.camera=eye
eye.rotation_mode='QUATERNION'
previous=None
def focus(t):
 stops=[(0,4.7),(2,3.12),(3.5,2.08),(5.1,4.58),(6.3,3.5),(8.1,2.48),(10.6,4.46),(12,9.00),(16,5.54),(18.85,3.53),(20.22,2.45),(24.3,2.84),(25.3,3.38),(27.73,2.18),(29.92,2.08),(30.96,1.59),(32.72,.971),(34,.947)]
 for (a,u),(b,v) in zip(stops,stops[1:]):
  if a<=t<=b:
   s=(t-a)/(b-a)
   return u+(v-u)*s*s*(3-2*s)
 return 2.
# GLB 的北向为负 Z，导入 Blender 后变为正 Y。门轴与网页坐标保持一致。
gate=[obj for obj in scene.objects if '活动门 · 铁门' in obj.name]
assert len(gate)==5
for obj in gate:
 obj.rotation_mode='XYZ'
for i,f in enumerate(movie['frames'],1):
 if i<=110:
  for obj in gate:
   west='西扇' in obj.name
   x,z=(4.589 if west else 7.763),movie['gateZ']
   a=(1.49 if west else -1.49)*f['doors']['gate']
   obj.rotation_euler[2]=a
   obj.location=(x-x*math.cos(a)-z*math.sin(a),-z-x*math.sin(a)+z*math.cos(a),0)
   obj.keyframe_insert(data_path='location',frame=i)
   obj.keyframe_insert(data_path='rotation_euler',frame=i)
 eye.location=(f['x'],-f['z'],f['y'])
 q=(Matrix.Rotation(-radians(f['yaw']),4,'Z') @ Matrix.Rotation(radians(90+f['pitch']),4,'X') @ Matrix.Rotation(radians(f['roll']),4,'Z')).to_quaternion()
 if previous and q.dot(previous)<0:q.negate()
 eye.rotation_quaternion=q; previous=q.copy()
 eye.keyframe_insert(data_path='location',frame=i)
 eye.keyframe_insert(data_path='rotation_quaternion',frame=i)
 cam.lens=12/math.tan(radians(f['fov']*.5))
 cam.dof.focus_distance=focus((i-1)/scene.render.fps)
 cam.keyframe_insert(data_path='dof.focus_distance',frame=i)
 scene.view_settings.exposure=.137+2.1*log2(f['gain']/1.104)
 scene.keyframe_insert(data_path='view_settings.exposure',frame=i)
for t,name in [(0,'大门'),(4.1,'过门槛'),(6.36,'库房的麦圈'),(8.3,'迎门画'),(13.4,'北屋'),(19.6,'进厨房'),(23.1,'地锅'),(25.3,'烟道'),(30,'碗柜'),(32.9,'水舀')]:
 scene.timeline_markers.new(name,frame=1+round(t*scene.render.fps))
for scr in bpy.data.screens:
 for area in scr.areas:
  if area.type=='VIEW_3D':
   sv=area.spaces.active
   sv.region_3d.view_perspective='CAMERA'
   sv.shading.type='SOLID';sv.shading.color_type='TEXTURE'
   sv.overlay.show_overlays=False
scene.frame_set(1)
scene['复原说明']='第十九版。堂屋北墙的老电视柜从东墙铺到西墙，整组风景画移至柜顶上方。柜门、抽屉与尺寸暂拟。前后房檐同高，北屋另起灰瓦坡。正房前墙到库房约 11.15 米，库房与楼梯第一步对齐。灶面约 80 厘米高。尺寸为估算值。中间两扇小门各随所在大门转动。门垛贴红瓷砖。门外南侧种柿子树，东院墙外有榆树。西屋写字柜靠西墙。东方红小四轮机头朝北。厨房东墙一扇木框高窗，西墙只有门。平屋面栏板移到檐外沿，留有水口。'
scene['拍摄说明']='30 帧/秒 · 34 秒。剪辑前先确认院子。材质已打包，按数字键盘 0 切换镜头，时间轴标记可定位。'
for image in bpy.data.images:
 if image.source=='FILE' and not image.packed_file and image.has_data:image.pack()
assert all(im.packed_file for im in bpy.data.images if im.source=='FILE')
if 'save' in args:
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'tmp/童年的家-回家试镜.blend'),compress=True)
if 'test' in args:
 scene.render.resolution_percentage=29
 scene.render.use_motion_blur=False;scene.cycles.samples=18
 for frame in [194,410,698,989]:
  scene.frame_set(frame)
  scene.render.filepath=str(root/('tmp/b%d.jpg'%frame))
  scene.render.image_settings.file_format='JPEG'
  bpy.ops.render.render(write_still=True)

