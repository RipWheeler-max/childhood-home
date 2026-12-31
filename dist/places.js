// 北为负 Z，东为正 X，坐标单位为米。平台和房顶的视点随檐板标高移动。
import {roofY,landingY} from './layout.js?v=19'
export const spots=[{"id":"gate","title":"大门","x":6.144,"y":1.305,"z":21.394,"yaw":0,"pitch":6,"fov":63,"gain":1.065,"story":"两个贴红瓷砖的门垛各伸出一张小凳。两扇大铁门中间还有一对小门，门上焊着菱形铁片。那把大挂锁就挂在中缝。","draft":"先留着菱形铁片，不贴年画。小门往里对开，挂锁随右边的小门移动。门垛釉砖用原来的深红，铁门漆略浅，保留锈迹；小门与锁旁小窗朝院内开启。","high":false},
 {"id":"print","title":"迎门画","x":5.33,"y":1.466,"z":12.094,"yaw":19,"pitch":-5,"fov":63,"gain":2.18,"story":"穿过水泥门道，迎面是墙上的山水画。往西一拐，就进了红砖院。门道、库房、厨房连着同一片水泥顶。","draft":"迎门画仍在厨房南墙外，往西是砖院，左手边是库房。","high":false},
 {"id":"yard","title":"院子","x":-0.26,"y":1.536,"z":9.96,"yaw":9,"pitch":-1.5,"fov":57,"gain":1.095,"story":"砖院前头是三间正房。迈过两级普通台阶，最上面第三级就是堂屋的门前平台。回头往南看，楼梯从库房北墙那条线起步。","draft":"正房到储藏间约 11.15 米。第一级和第二级各深约 34 厘米，第三级约 1.12 米深。","high":false},
 {"id":"hall","title":"堂屋","x":1.36,"y":1.873,"z":-2.049,"yaw":0,"pitch":-1,"fov":57,"gain":2.171,"story":"进门有一片空地。左边是三人沙发，右边两把单人沙发，中间有个小茶几。虎皮纹的坐垫，红漆木扶手，玻璃茶几上摆着瓜子和糖。西墙贴着一张张奖状。北墙下的老电视柜从东墙一直铺到西墙，漆色比沙发浅一些。整幅风景画挂在柜面上方。","draft":"北墙的画记得有云，别的景物暂时补上。红色奖状每行五张、共四行，紧贴西墙，没有相框；名字和学校留空。挂历先翻到二〇一〇年七月。","high":false},
 {"id":"west","title":"西屋","x":-2.67,"y":1.834,"z":-1.87,"yaw":-16,"pitch":-9,"fov":63,"gain":2.215,"story":"老木床东西摆，枕头在东边。南窗底下是脚踏缝纫机，浅绿色写字柜贴着西墙，柜面朝东，跟东屋的陪嫁柜是一套。","draft":"西屋朝西放宽，先撤了小木柜和皮箱，保留写字柜。床面约 2.38×2.64 米（暂拟），床头顶着东隔墙。","high":false},
 {"id":"main","title":"东屋","x":5.45,"y":1.865,"z":-2.1,"yaw":11,"pitch":-11,"fov":59,"gain":2.172,"story":"床靠北墙，头朝西，铺着厚床垫。躺下往东南斜着看，正好能看到妈妈的陪嫁柜。电视摆在豁口里，下面是VCD和音箱。","draft":"房间往东放宽，浅绿色大柜跟着东墙移动。床面约 2.38×2.64 米（暂拟），床头顶着西隔墙，躺下来还能看见电视。软包床头、床垫厚度和花色先按印象试配。","high":false},
 {"id":"stairs","title":"楼梯","x":-3.23,"y":1.56,"z":7.18,"yaw":201,"pitch":-3,"fov":67,"gain":1.128,"story":"贴着西墙往南走，压水井和绿盆就在楼梯前。楼梯到了上面才拐弯，底下的狗洞一直空着。","draft":"狗洞拱口后面沿着楼梯伸到转角底下，里面是空的。楼梯在高处往东转弯。","high":false},
 {"id":"landing","title":"转角","x":-5.092,"y":landingY+1.46,"z":14.085,"yaw":123,"pitch":-24,"fov":79,"gain":1.019,"story":"上来先到小平台，转身朝东再走几级就上了门房顶。再往南看，旱厕的平顶低了一截。","draft":"沿西墙先走十四级，转向东再走三级。旱厕屋面和转角平台齐平，比门厅低三级。","high":true},
 {"id":"terrace","title":"房顶","x":2.458,"y":roofY+1.501,"z":16.298,"yaw":-6,"pitch":-16,"fov":64,"gain":1.036,"story":"走到门房顶的南边，墙外的柿子枝就伸在手边。往东看，老榆树在东墙外撑起一大片树荫。","draft":"柿子树在门房外向西移至旱厕房顶南边，枝叶探过屋顶边沿。树干与门垛的距离、枝条高度先按站在屋顶能摘到果子的感觉复原。","high":true},
 {"id":"cart","title":"车棚","x":3.507,"y":1.459,"z":1.047,"yaw":89,"pitch":1,"fov":53,"gain":1.96,"story":"车棚里只停着四轮车的挂斗。靠东墙上方有一个占满东端的木鸽棚，小时候常趴在车斗上看里面的两只鸽子。","draft":"鸽棚贴满东墙这一片的顶部与两侧，有网门和粮食，两只鸽子羽色仍待确定。","high":false},
 {"id":"cook","title":"厨房","x":6.161,"y":1.443,"z":4.366,"yaw":179,"pitch":-4.5,"fov":65,"gain":2.26,"story":"灶东边摞着玉米芯，墙根靠着两捆晒干的苞米秆，一道火膛通着一大一小两口锅。墙上斜贴着“小心灯火”。东墙的高窗下面，桌边夹着手摇压面机。旁边贴了老灶爷，底下摆着水果和枣糕。","draft":"灶屋南墙往北收了一点，东墙向外移。老灶爷参照河南朱仙镇木版年画，暂放在东墙小窗和柴堆之间。","high":false},
 {"id":"passage","title":"门厅","x":6.143,"y":1.51,"z":15.71,"yaw":5,"pitch":-4,"fov":65,"gain":2.16,"story":"沿水泥门道走，左边是库房朝东的门。前面是迎门画，东北角停着一辆红色的东方红小四轮，机头朝北，车尾朝着大门。","draft":"门柱南侧坐凳南北方向延长至三块砖，东西方向一块砖宽；东北角停着旧拖拉机，迎门画上边和左右铺到边。","high":false},
 {"id":"store","title":"库房","x":2.074,"y":1.633,"z":13.871,"yaw":-98,"pitch":-9,"fov":75,"gain":2.211,"story":"库房方方正正，西南角有张床。北窗跟前放着麦圈，敞着口，看得见里面的麦子。","draft":"库房保留长方形，西南角的木床露床板，放杂物，不铺被褥。","high":false},
 {"id":"toilet","title":"旱厕","x":-3.664,"y":1.384,"z":15.907,"yaw":252,"pitch":-27,"fov":82,"gain":1.976,"story":"沿着楼梯和库房之间的小道往南走，尽头是旱厕。四面红砖墙，地是水泥的，北墙装着纸架，旁边还有放手纸的桶。","draft":"南墙和大门、库房在同一条线上。纸架移到北墙，桶先按旧塑料桶试做。","high":false},
 {"id":"overview","title":"俯瞰","x":1.36,"y":33.61,"z":14.631,"yaw":0,"pitch":-73,"fov":49,"gain":1.118,"story":"上北下南，左西右东。最北边是西屋、堂屋和东屋。东侧是车棚和厨房，最南边从西到东是旱厕、库房和门厅。","draft":"第十九版按口述复原。东西约 14.62 米，南北约 25.33 米。三间正房保留原先的进深，东西两屋各放宽约 1.15 米。","high":false}]
export const memories={"print":{"id":"tractor","label":"看拖拉机","back":"回到迎门画","x":4.354,"y":1.39,"z":9.121,"yaw":120,"pitch":-8,"fov":53,"gain":2.45},
 "cook":{"id":"scoopView","label":"去水缸边","back":"回到地锅","x":4.413,"y":1.346,"z":3.746,"yaw":-27,"pitch":-29.7,"fov":60,"gain":2.17},
 "store":{"id":"grainView","label":"看看麦圈","back":"回到库房","x":0.62,"y":1.597,"z":13.28,"yaw":-56,"pitch":-24,"fov":64,"gain":2.225},
 "stairs":{"id":"nookView","label":"看楼梯下","back":"回到楼梯","x":-3.799,"y":0.74,"z":12.239,"yaw":214,"pitch":-18,"fov":65,"gain":1.534},
 "terrace":{"id":"flueView","label":"看烟囱","back":"回到房顶","x":5.477,"y":roofY+1.477,"z":10.939,"yaw":-28,"pitch":-20,"fov":58,"gain":1.086},
 "hall":{"id":"cloudView","label":"看画里的云","back":"回到堂屋","x":1.36,"y":1.865,"z":-4.10,"yaw":0,"pitch":7.5,"fov":48,"gain":2.17},
 "west":{"id":"machineView","label":"看缝纫机","back":"回到西屋","x":-2.905,"y":1.729,"z":-2.356,"yaw":209,"pitch":-17,"fov":53,"gain":1.963},
 "main":{"id":"pillowView","label":"躺在床头","back":"起身","x":4.28,"y":1.368,"z":-6.53,"yaw":132.18,"pitch":4.53,"fov":57,"gain":2.21},
 "yard":{"id":"threshold","label":"看门前台阶","back":"回到院子","x":0.024,"y":1.54,"z":4.477,"yaw":15,"pitch":-14,"fov":58,"gain":1.101},
 "gate":{"id":"lock","label":"看大挂锁","back":"回到大门","x":6.12,"y":1.283,"z":18.752,"yaw":2,"pitch":-5,"fov":45,"gain":1.085},
 "cart":{"id":"coop","label":"趴在车斗上看鸽子","back":"回到车棚","x":6.15,"y":1.96,"z":1.08,"yaw":90,"pitch":-1,"fov":75,"gain":2.274}}
export const more={
 "yard":{"id":"eaves","label":"看房檐","back":"回到院子","x":-4.25,"y":1.57,"z":3.31,"yaw":56,"pitch":11.5,"fov":57,"gain":1.058},
 "cook":{"id":"fire","label":"看烧火口","back":"回到地锅","x":6.873,"y":1.239,"z":5.385,"yaw":178,"pitch":-9.5,"fov":73,"gain":2.362},
 "terrace":{"id":"tree","label":"看枝头的柿子","back":"回到房顶","x":-1.62,"y":roofY+1.45,"z":15.91,"yaw":221,"pitch":-16,"fov":52,"gain":1.049},
 "hall":{"id":"awards","label":"看奖状","back":"回到堂屋","x":2.464,"y":1.904,"z":-3.307,"yaw":-78,"pitch":2,"fov":61,"gain":2.173},
 "west":{"id":"desk","label":"看写字柜","back":"回到西屋","x":-2.12,"y":1.71,"z":-3.67,"yaw":-90,"pitch":-4,"fov":58,"gain":2.24},
 "stairs":{"id":"sideView","label":"侧看楼梯","back":"回到楼梯","x":-1.581,"y":1.503,"z":8.162,"yaw":210,"pitch":5,"fov":68,"gain":1.136},
 "gate":{"id":"outside","label":"树下看大门","back":"回到大门","x":-1.79,"y":1.35,"z":21.215,"yaw":52,"pitch":13,"fov":63,"gain":1.038},
 "store":{"id":"bedStore","label":"西南角的床","back":"回到库房","x":0.742,"y":1.373,"z":14.098,"yaw":-133,"pitch":-19,"fov":51,"gain":2.36}}
export const extra={"stairs":{"id":"well","label":"看压水井","back":"回到楼梯","x":-2.42,"y":1.43,"z":7.837,"yaw":232,"pitch":-21,"fov":52,"gain":1.119},
 "hall":{"id":"tea","label":"看茶几","back":"回到堂屋","x":2.135,"y":1.405,"z":-4.419,"yaw":-28,"pitch":-20,"fov":61,"gain":2.306},
 "cook":{"id":"flue","label":"看白烟道","back":"回到地锅","x":5.17,"y":1.517,"z":5.652,"yaw":198,"pitch":1,"fov":63,"gain":2.235},
 "terrace":{"id":"elm","label":"看大榆树","back":"回到房顶","x":4.86,"y":roofY+1.485,"z":10.89,"yaw":77,"pitch":14,"fov":63,"gain":1.056},
 "west":{"id":"bedWest","label":"看看老木床","back":"回到西屋","x":-4.355,"y":1.84,"z":-4.379,"yaw":43,"pitch":-19,"fov":54,"gain":2.26},
 "main":{"id":"bedEast","label":"看东屋的床","back":"回到东屋","x":6.984,"y":1.85,"z":-4.12,"yaw":-40,"pitch":-16,"fov":56,"gain":2.25}}
export const closeups={
 "stairs":{"id":"canopy","label":"看门厅挑檐","back":"回到楼梯","x":-3.02,"y":1.56,"z":5.94,"yaw":135,"pitch":9,"fov":64,"gain":1.09},
 "terrace":{"id":"roofline","label":"看北屋灰瓦","back":"回到房顶","x":-.04,"y":roofY+1.488,"z":11.938,"yaw":5,"pitch":-6,"fov":54,"gain":1.058},
 "main":{"id":"cabinet","label":"看陪嫁柜","back":"回到东屋","x":4.217,"y":1.827,"z":-3.586,"yaw":94,"pitch":1,"fov":55,"gain":2.216},
 "cook":{"id":"zaoye","label":"看老灶爷","back":"回到地锅","x":5.92,"y":1.55,"z":5.285,"yaw":112,"pitch":-2,"fov":56,"gain":2.365}}
export const details16={
 hall:{id:'hallCabinet',label:'看老电视柜',back:'回到堂屋',x:1.36,y:2.12,z:-3.42,yaw:0,pitch:-3.5,fov:49,gain:2.22},
 print:{id:'plate',label:'看东方红铭牌',back:'回到迎门画',x:6.096,y:1.38,z:10.033,yaw:115,pitch:-13,fov:44,gain:2.48},
 cook:{id:'press',label:'看压面机',back:'回到厨房',x:7.465,y:1.208,z:5.701,yaw:63,pitch:-27,fov:43,gain:2.5},
 yard:{id:'spout',label:'看檐下水口',back:'回到院子',x:.832,y:1.628,z:4.11,yaw:125,pitch:40,fov:39,gain:1.19},
 terrace:{id:'drain',label:'看栏板水口',back:'回到房顶',x:1.685,y:roofY+1.021,z:11.634,yaw:27,pitch:-33,fov:46,gain:1.08}
}
export const windowViews={
 cook:{id:'highWindow',label:'看东墙小窗',back:'回到厨房',x:6.298,y:1.494,z:4.631,yaw:106.5,pitch:1,fov:55,gain:2.61},
 store:{id:'storeWindow',label:'看库房小窗',back:'回到库房',x:1.343,y:1.448,z:13.939,yaw:-26,pitch:5,fov:56,gain:2.32}
}
export function detailAt(room,id){return [memories,more,extra,closeups,details16,windowViews].map(group=>group[room]).find(m=>m&&m.id===id)||memories[room]}
