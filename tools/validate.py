import bpy
import os,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(sys.argv[-1]))
items=[o for o in bpy.context.scene.objects if o.type=='MESH']
print(len(items),'mesh groups',sum(len(o.data.polygons) for o in items),'faces',len(bpy.data.images),'textures')
assert len(items) ==99
assert any(o.name.endswith('北墙老式电视柜') for o in items)
assert len([i for i in bpy.data.images if i.size[0]==0])==0
assert any(o.name.endswith('陪嫁柜') for o in items)
assert any(m.name=='窗纱' for m in bpy.data.materials)
assert all(len(o.data.uv_layers)>=1 for o in items)
assert all(any(k in o.name for o in items) for k in ['铸铁压水井','绿色大塑料盆','三叶大吊扇','空狗洞','三人实木沙发','单人实木沙发','柿子树','西南角木床','浅绿写字柜','单火口连膛地锅','旧水泥护栏','铁门小门','西墙的奖状','七月挂历','瓜子和糖','厕纸架','三级水泥台阶','旱厕','水泥楼梯','四轮车的挂斗','旱厕低水泥平顶','老釉水缸','水舀','麦圈','东边大锅','西边小锅','红砖烟囱','单水龙头','旧碗柜','北屋小灰瓦','大波纹石棉瓦','库房东门','镶框风景画','透明玻璃大茶几','脚踏缝纫机','显像管电视','老灶爷','东墙高窗','青灰鸽子','浅灰鸽子','大榆树','VCD 与音箱','东方红机罩铭牌','案边手摇压面机','老水泥排水口','平顶外沿水泥栏板'])
assert all(any(k==m.name for m in bpy.data.materials) for k in ['茶几透明玻璃','浅绿漆木','堂屋云景'])
from mathutils import Vector
def bounds(tag):
    obj=next(o for o in items if tag in o.name)
    pts=[obj.matrix_world @ Vector(v) for v in obj.bound_box]
    return [(min(p[i] for p in pts),max(p[i] for p in pts)) for i in range(3)]
long_cab,wall_art=map(bounds,['北墙老式电视柜','镶框风景画'])
assert abs(long_cab[0][0]+.844)<.001 and abs(long_cab[0][1]-3.564)<.001
assert abs(wall_art[2][0]-long_cab[2][1]-.12)<.001 and wall_art[2][1]<3.36
print('Cabinet and frame',long_cab,wall_art)
west,east,tv,wardrobe=map(bounds,['旧木床','东屋 · 木床','显像管电视','陪嫁柜'])
assert west[0][1]<0 and east[0][0]>0 and east[1][0]>tv[1][1] and tv[0][0]>3.7
assert wardrobe[2][1]>2.95 and wardrobe[1][1]-wardrobe[1][0]>3.4
assert any('东北角旧拖拉机' in o.name for o in items)
small,big,flue,fuel,tap,cab=map(bounds,['西边小锅','东边大锅','红砖烟囱','玉米秆和玉米芯','单水龙头','旧碗柜'])
assert small[0][1]<big[0][0] and big[0][1]<fuel[0][0] and fuel[0][1]<8.43
assert tap[0][1]<cab[0][0]
assert not any('东墙边的柴火' in o.name for o in items)
assert bounds('浅绿写字柜')[0][1]<-4.7
assert bounds('绿色大塑料盆')[0][1]-bounds('绿色大塑料盆')[0][0]>1.3
assert any('正房顶棚与灯' in o.name for o in items)
assert all(abs(bounds(group)[2][1]-3.50)<.002 for group in ["正房顶棚与灯", "三间正房水泥挑檐", "门厅库房灶屋连挑水泥檐"])
assert bounds("北屋小灰瓦")[2][1]>bounds("门口连通平台")[2][1]+1.2
assert all(any(m.name==name for m in bpy.data.materials) for name in ['菱格床垫','脱粒玉米芯'])
duct=bounds('厨房 · 小锅烟道')
assert abs(duct[0][0]-3.4)<.02
assert sum(flue[0])<sum(small[0])
assert all(abs(sum(duct[i])-sum(flue[i]))<.04 for i in (0,1))
assert duct[1][1] < small[1][0]
assert .845<duct[2][0]<.865 and duct[2][1]>2.7
# 窗台和窗楣向院内挑出约十厘米，放线只取北面白墙。
store=next(o for o in items if '库房东门与方正库房' in o.name)
wallYs=[(store.matrix_world @ store.data.vertices[v].co).y for f in store.data.polygons if store.data.materials[f.material_index].name=='白灰墙' for v in f.vertices]
assert abs(bounds('西墙 · 水泥楼梯')[1][1]-max(wallYs))<.002
assert abs(bounds('三级水泥台阶')[1][0]+1.815)<.02
print('Stairs & store',bounds('西墙 · 水泥楼梯')[1],max(wallYs), 'Flue',duct)
print('Blender pass')
