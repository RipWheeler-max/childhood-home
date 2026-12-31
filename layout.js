// 以正房外墙为零点，沿南向读数。共用坐标让楼梯第一步与库房外墙对齐。
export const front=11.15, tread=.17, turnZ=front+14*tread
export const southZ=turnZ+3.795, kitchenZ=front-2.65
export const southShift=southZ-13.8, yardShift=kitchenZ-7.81
export const gateZ=southZ-.167, storeDoorZ=(front+southZ)*.5-.737
export const toiletZ=southZ-2.6, landingZ=turnZ+.555
// 堂屋口自下而上两级普通踏步，最上面整段平台与室内地坪齐平。
export const porch=1.12, first={left:.175,right:2.545,back:porch+.34,edge:porch+.68}
export const grow=1.15, gateShift=grow/2, gateCentre=5.601+gateShift, innerGate=.74
export const westEdge=-4.8-grow,eastEdge=7.52+grow, span=eastEdge-westEdge
export const centreZ=(southZ-8.008)/2, halfZ=(southZ+8.008)/2
export const flueZ=kitchenZ-.298, counterY=.856

// 共用院地为零点。北屋瓦下的檐板、南屋上人平顶同高，低顶同转角平台齐平。
export const roofY=3.50, landingY=14*roofY/17

// 堂屋北墙。以院地为标高零点，柜面、画框及茶几倒影共用这一组尺寸。
export const northWall={cx:1.36,half:2.207,innerZ:-7.769,floor:.45,ceiling:3.47}
export const longCabinet={
 width:2*northWall.half-.006,depth:.48,height:.86,
 z:northWall.innerZ+.010+.24,pull:.032
}
export const mural={
 bottom:northWall.floor+longCabinet.height+.12,top:northWall.ceiling-.12,
 z:-7.747,scaleX:1.27,lowerY:.085,lowerW:3.087,lowerH:1.310
}
export const wallPrint={
 x:northWall.cx,y:mural.bottom+mural.lowerY+.037,z:mural.z+.049,
 width:(mural.lowerW-.073)*mural.scaleX,height:mural.lowerH-.074
}

// 水泥栏板中心线距水泥檐外沿约 14 厘米。按同一组折点放样和判断能否行走。
export const railLine={
 storeWest:-1.96-grow-.265+.14,storeNorth:front-.739+.14,passageWest:3.68-.716+.14,
 kitchenSouth:kitchenZ+.643-.14,kitchenWest:3.16-.716+.14,kitchenNorth:2.16-.356+.14,
 east:eastEdge+.383-.14,south:southZ+.812-.14,lowSide:-1.96-grow+.092
}
