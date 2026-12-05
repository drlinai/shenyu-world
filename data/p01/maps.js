'use strict';
/* ═══ 第 1 期地圖設定 ═══
   地形與物件沿用舊引擎（js/lib/tdmaps.js、tdmaps2.js 的 MAP[id].td）；這裡只寫新遊戲要的規則：
   DB.map({id,name,danger（掛機每輪的遭遇機率，0～1；礦洞沒寫就是 0.15，其他沒寫就是 0）,cave（礦洞：挖礦經驗 ×2）,ore（礦種）,
     lock:{cond,msg,hide}（進入條件）, spot:{舊地點鍵:對話id 或 效果}, points:[{x 或 at:[格x,格y],label,prop,act,cond}],
     ambush:[掛機遭遇的敵人], mobs:false（不刷路怪）, boss:false（不出首領）, bgm})
   區的開放：Ex.OPEN（WORLD 裡的區名）。時間一律照現實走，地圖不用標野外。 */
const CAVE_LOCK={cond:'has:map5',msg:'礦洞裡岔路多，沒有地圖會迷路。（向礦工村的趙侯買礦洞地圖，200 文）'};
/* 青山礦區 */
DB.map({id:'vein',name:'火晶岩礦脈',spot:{sell:'d_牛管事'},mobs:false,ambush:[]})/* 使用者定案：礦脈不刷怪 */;
DB.map({id:'village',name:'礦工村'});
DB.map({id:'hut',name:'礦工木屋',mobs:false});
DB.map({id:'吳監事住所',name:'吳監事的院子',lock:{cond:'flag:吳缺召見',msg:'護衛擋在門口：「監事大人不見閒人。」'}});
DB.map({id:'qs1',name:'後山林',danger:.12});DB.map({id:'qs2',name:'北礦坑'});DB.map({id:'qs3',name:'斷崖',danger:.12});
DB.map({id:'qs6',name:'東礦坡'});DB.map({id:'qs7',name:'南溪谷',danger:.12});DB.map({id:'礦工村外',name:'礦工村外',danger:.12});DB.map({id:'qs9',name:'亂石崗',danger:.12});
for(const k of['cave1','cave2','cave5','4號礦洞'])DB.map({id:k,name:MAP[k].n,cave:1,lock:CAVE_LOCK,ambush:['zei','w_rat','scorp']});
DB.map({id:'cave5b',name:'五號洞底',cave:1,ambush:['scorp','w_spider']});DB.map({id:'cave_h',name:'裂縫石窟',cave:1,ambush:['w_spider']});
/* 青山城 */
DB.map({id:'as1',name:'北郊獵場',danger:.12});DB.map({id:'as2',name:'青山城北門'});DB.map({id:'青山城外官道',name:'青山城外官道',danger:.12});
DB.map({id:'as4',name:'西市街'});DB.map({id:'青山城街',name:'青山城大街'});DB.map({id:'蛇幫宅邸門前',name:'深宅坊'});
DB.map({id:'青山城外荒野',name:'青山城外荒野',danger:.12});DB.map({id:'青山城碼頭',name:'青山城碼頭'});DB.map({id:'as9',name:'南郊田野',danger:.12});
/* 地名層級（名聲往上傳）：城 → 州府 → 省府 → 全國 */
DB.place({id:'青山城',layer:'城',up:'長河州府'});DB.place({id:'火晶岩礦',layer:'城',up:'長河州府'});DB.place({id:'長河州府',layer:'州府',up:'雲紋省府'});DB.place({id:'雲紋省府',layer:'省府'});
/* 舊地圖的文字改成新遊戲的說法（原本是楊凌的木屋） */
MAP.village.prop[1][3]='礦工木屋';MAP.hut.n='礦工木屋';

