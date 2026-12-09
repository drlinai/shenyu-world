'use strict';
/* ═══ 第 1 期物品 ═══ DB.item({id,name,desc,price（文）,unit,use,eq,battle})
   use：{hp,stam,qi,exp,artxp:'內功'|'武技',n,pill,fx}　eq：{slot:'wield'|'armor'|'acc',str,agi,atk,def,mine（鑿擊倍率）,look}
   錢的單位是文；1 兩＝1000 文。 */
DB.item({id:'ore',name:'火晶岩',unit:'兩',price:10,desc:'礦上最常見的礦。十兩一斤，一斤約一百文。'});
DB.item({id:'ore2',name:'赤金',unit:'兩',price:40,desc:'比火晶岩值錢四倍。'});
DB.item({id:'pick1',name:'破鎬子',price:50,desc:'礦上發的普通鎬子，又舊又鈍。力量 +1。',eq:{slot:'wield',str:1,mine:1,look:'pick'}});
DB.item({id:'pick2',name:'精鐵鎬子',price:200,desc:'王鐵匠打的精鐵鎬。鑿礦快一成；力量 +2、攻擊 +1。',eq:{slot:'wield',str:2,atk:1,mine:1.1,look:'pick'}});
DB.item({id:'pick3',name:'精鋼鎬子',price:500,desc:'外觀和精鐵鎬一模一樣，其實是精鋼。鑿礦快兩成；力量 +3、攻擊 +8。',eq:{slot:'wield',str:3,atk:8,mine:1.2,look:'pick'}});
DB.item({id:'knife',name:'精鐵短刀',price:1000,desc:'敏捷 +1、攻擊 +5。',eq:{slot:'wield',agi:1,atk:5,look:'blade'}});
DB.item({id:'cloth',name:'粗布衣',price:30,desc:'流民穿的粗布衣。防禦 +1。',eq:{slot:'armor',def:1}});
/* 吃的：use.meal 算一頓，一天最多 3 頓（設計書 5.1）。使用者 2026-12-07：低等（粥、餅）一頓體力 +10、中等（包子、麵、客棧飯菜）+15、高等（酒樓好菜）+20 */
DB.item({id:'bing',name:'餅子',price:2,desc:'乾糧。吃一頓體力 +10。一天最多吃三頓。',use:{stam:10,meal:1}});
DB.item({id:'noodle',name:'一碗麵',price:5,desc:'麵攤的熱湯麵。吃一頓體力 +15、生命 +10。一天最多吃三頓。',use:{stam:15,hp:10,meal:1}});
DB.item({id:'caifan',name:'客棧飯菜',price:20,desc:'一葷一素一碗飯。吃一頓體力 +15。一天最多吃三頓。',use:{stam:15,meal:1}});
DB.item({id:'haocai',name:'酒樓好菜',price:100,desc:'醉仙樓的招牌菜，有魚有肉。吃一頓體力 +20、生命 +20。一天最多吃三頓。',use:{stam:20,hp:20,meal:1}});
DB.item({id:'jcy',name:'金瘡藥',price:30,desc:'恢復 30 點生命。戰鬥中也能用。',use:{hp:30}});
DB.item({id:'jdw',name:'解毒丸',price:20,desc:'解除毒傷。',use:{cleanse:1}});
/* 價格照小說與設計書附錄：培元丹 5000 兩〔189、261〕、養氣丸 300 兩〔622〕、蓄元丸 30 兩〔628〕；原本少寫三個零（使用者 2026-12-09） */DB.item({id:'yangqi',name:'養氣丸',price:300000,desc:'內功經驗 +50，不算每日上限。',use:{artxp:'內功',n:50}});
DB.item({id:'xuyuan',name:'蓄元丸',price:30000,desc:'武技熟練度 +50，不算每日上限。',use:{artxp:'武技',n:50}});
DB.item({id:'peiyuan',name:'培元丹',price:5000000,desc:'服下後靜坐 3 天（36 個時辰），內功經驗 +500。中途不能停。',use:{pill:'培元丹'}});
DB.item({id:'map5',name:'礦洞地圖',price:200,desc:'火晶岩礦 1～5 號礦洞的地圖。'});
DB.item({id:'herb',name:'草藥',price:5,desc:'路邊採的草藥，藥房收。'});
DB.item({id:'moss',name:'岩苔',price:8,desc:'石縫、礦坡上長的苔，藥房收。'});
/* 野外採藥偶爾採到的（使用者 2026-12-06：採藥點隨機出各種藥材）；收草藥的店都收 */
DB.item({id:'金銀花',name:'金銀花',price:12,cat:'材料',desc:'清熱解毒的花，藥房收。'});
DB.item({id:'當歸',name:'當歸',price:25,cat:'材料',desc:'補血的藥根，藥房收。'});
DB.item({id:'野山參',name:'野山參',price:300,cat:'材料',desc:'長在深山的野參，難得一見，藥房出好價收。'});

/* ═══ 商店 ═══ DB.shop({id,name,items:[物品id 或 [物品id,價格]],buy:[收購的物品],rate（收購折數）,open（營業條件）}) */
DB.shop({id:'smith',name:'王鐵匠的鐵匠鋪',items:['pick1','pick2','knife','精鐵棍','布頭巾','皮帽','皮甲','布護腕','皮護腕','草鞋','皮靴','銅指環'],/* 九品凡品（使用者 2026-12-06：鐵匠鋪分級賣裝備，見 gear.js） */open:'hour:7-19',closed:'鐵匠鋪打烊了（辰時 AM 07:00 到戌時 PM 07:00 營業）'});
DB.shop({id:'yao',name:'藥房',items:['jcy','jdw'],buy:['herb','moss','金銀花','當歸','野山參'],rate:.6,open:'hour:6-20',closed:'藥房打烊了'});
DB.shop({id:'bing',name:'乾糧鋪・麵攤',items:['bing','noodle'],open:'hour:5-22',closed:'麵攤收了'});
DB.shop({id:'inn',name:'客棧・茶樓',items:['caifan','noodle','bing'],open:'hour:6-23',closed:'灶上熄火了（卯時正 AM 06:00 到子時 PM 11:00 有飯）'});
DB.shop({id:'jiulou',name:'醉仙樓',items:['haocai','caifan'],open:'hour:9-23',closed:'醉仙樓打烊了（巳時 AM 09:00 到子時 PM 11:00）'});
DB.shop({id:'huofang',name:'礦上伙房',items:['bing'],open:'hour:5-20',closed:'伙房收了'});
/* 吃飯的互動點 */
[['青山城酒樓','jiulou','點菜'],['青山城茶樓','inn','叫飯菜'],['青山城客棧','inn','叫飯菜'],['柳樹鎮客棧','inn','叫飯菜'],['礦工客棧','inn','叫飯菜'],['香客客棧','inn','叫飯菜'],['赤金伙房','huofang','打飯']]
 .forEach(([m,sh,l])=>DB.map({id:m,points:[{id:'吃飯:'+m,x:500,label:l,prop:'counter',act:'shop '+sh}]}));

/* ═══ 寶物表 ═══ DB.loot({id,items:[[物品id 或 money／exp, 數量或[最少,最多], 機率]]}) */
DB.loot({id:'common',items:[['money',[10,40]],['ore',[1,3],.6],['herb',[1,2],.5]]});
DB.loot({id:'good',items:[['money',[60,150]],['jcy',1,.7],['ore',[3,6]],['yangqi',1,.2]]});
DB.loot({id:'rare',items:[['money',[200,400]],['yangqi',1,.6],['xuyuan',1,.6],['jcy',2]]});
DB.loot({id:'dig',items:[['money',[5,30],.7],['ore',[1,2],.7],['moss',1,.4],['jcy',1,.12]]});
DB.loot({id:'herb',items:[['herb',[1,2]]]});
DB.loot({id:'boss1',items:[['money',800],['yangqi',1],['jcy',3],['exp',200]]});
DB.loot({id:'boss',items:[['money',[150,300]],['jcy',1,.6]]});
/* 劇情裡吃一頓（算頓數）：call eatMeal 體力值 */
DB.hook('eatMeal',a=>{const n=G.daily.meal||0;if(n>=3){UI.toast('今天已經吃了三頓，吃不下了');return}G.daily.meal=n+1;Pl.stamina(+a||10)});
