'use strict';
/* ═══ 第 1 期 NPC ═══
   DB.npc({id,name,look（BODY 圖鍵，沒有就用 LOOK 鍵）,port（ART 立繪鍵）,talk（對話 id）,romance,
     sched:[{h:[起,迄],map,x 或 at:[格x,格y],ps（姿勢 mine/idle）,hide（這段時間不出現）,cond}],cond（整個人出現的條件）,
     panel:{lv,job,str,agi,spi,faction,native（原住民：不顯示等級和生命）}}（偷看面板用）
   x 是地圖「演出線」上的位置（和舊地圖 prop 的 x 同一套），at 是格子座標。 */
DB.npc({id:'牛管事',name:'牛管事',look:'niu',port:'niu',talk:'d_牛管事',
 sched:[{h:[5,19],map:'vein',x:520},{h:[19,22],map:'village',x:2420},{h:[22,5],hide:1}],panel:{job:'礦脈管事',str:16,agi:10,spi:9,faction:'礦幫',native:1}});
DB.npc({id:'王叔',name:'王叔',look:'wang',port:'wang',talk:'d_王叔',
 sched:[{h:[5,17],map:'vein',x:1240,ps:'mine'},{h:[17,21],map:'village',x:1840},{h:[21,5],hide:1}],cond:'!flag:王叔失蹤',panel:{job:'礦工',str:8,agi:6,spi:4,native:1}});
DB.npc({id:'王鐵匠',name:'王鐵匠',look:'smith',port:'smith',talk:'d_王鐵匠',
 sched:[{h:[7,19],map:'village',x:1100},{h:[19,22],map:'village',x:1900},{h:[22,7],hide:1}],panel:{job:'鐵匠',str:14,agi:6,spi:6,native:1}});
DB.npc({id:'五哥',name:'五哥',look:'wu5',port:'wu5',talk:'d_五哥',
 sched:[{h:[6,18],map:'vein',x:2300},{h:[18,23],map:'village',x:2250},{h:[23,6],hide:1}],cond:'!flag:五哥死',panel:{lv:4,job:'礦工頭目',str:9,agi:6,spi:3,faction:'（礦賊）'}});
DB.npc({id:'楊凌',name:'楊凌',look:'yang',port:'yang',talk:'d_楊凌',
 sched:[{h:[6,18],map:'vein',x:960,ps:'mine'},{h:[18,22],map:'village',x:520},{h:[22,6],hide:1}],cond:'!flag:楊凌死',panel:{lv:3,job:'礦工',str:7,agi:6,spi:10}});
DB.npc({id:'張偉',name:'張偉',look:'zw',port:'zw',talk:'d_張偉',
 sched:[{h:[6,18],map:'vein',x:1800,ps:'mine'},{h:[18,22],map:'village',x:700},{h:[22,6],hide:1}],panel:{lv:2,job:'礦工',str:6,agi:5,spi:4}});
DB.npc({id:'趙侯',name:'趙侯',look:'zh',port:'zh',talk:'d_趙侯',
 sched:[{h:[6,20],map:'village',x:2120},{h:[20,6],hide:1}],panel:{lv:3,job:'礦工',str:6,agi:7,spi:6}});
