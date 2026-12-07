'use strict';
/* ═══ 舊引擎基本資料（招式 SK、物品 IT、樣貌 LOOK、舊敵人 EN、狀態 ST）═══
   從 shenyu-next 的 data.js、ext.js 複製。新遊戲的內容請寫在 data/p01/，不要改這裡。 */

/* ═══ 招式 ═══ 數值由小說的力量、敏捷換算；小說未命名的動作用動作稱呼 */
const SK={};
const S=(id,n,o)=>SK[id]=Object.assign({id,n,t:'拳',pw:1,sa:1,si:0,mp:0,cd:0,rg:[1,1],sh:'single',n2:1,fx:'fist',eff:[],g:1,d:''},o);
S('basic','揮擊',{d:'隨手一擊。'});
S('kick','一腳',{t:'腿',pw:1.35,cd:1,push:1,fx:'fist',d:'一腳踢飛，擊退一格。'});
S('punch','一拳',{pw:1.5,cd:1,d:'使出全身力量的一拳。'});
S('zao','全力一鑿',{t:'鎬',pw:1.7,cd:1,fx:'pick',d:'精鋼鎬全力鑿下。'});
S('sweep','瘋狂揮鎬',{t:'鎬',pw:1.05,cd:2,sh:'self',rg:[0,0],n2:1,fx:'pick',d:'看不見也無妨，周身一圈全部鑿到。'});
S('stone','投擲巨石',{t:'石',pw:1.9,rg:[2,5],sh:'diamond',n2:1,cd:0,fx:'quake',d:'撈起巨石砸向蟲團，命中目標與四周。'});
S('bengshan','崩山拳',{pw:2.1,cd:2,push:1,g:3,fx:'fist',d:'心意如山，一拳打出好似巨山傾塌。'});
S('yungong','運功：金剛明王功',{t:'內',kind:'buff',rg:[0,0],sh:'self',cd:9,fx:'gold',g:3,free:1,eff:[['might',1,4],['haste',1,4]],d:'力量與敏捷大增，只能支撐片刻。'});
S('e_hit','拳腳',{pw:1});S('e_cut','刀劈',{t:'刀',pw:1.15,fx:'slash'});S('e_stab','捅刺',{t:'刀',pw:1.35,cd:2,fx:'thrust'});
S('e_sting','毒刺',{t:'獸',pw:1,fx:'bite',eff:[['poison',.35,2]],d:'礦蟲的毒刺。'});

/* ═══ 物品 ═══ */
const IT={};const I=(id,n,k,o)=>IT[id]=Object.assign({id,n,k,p:0,d:''},o);
I('jcy','金瘡藥（殘次品）','use',{p:5,hp:10,d:'可恢復10點生命值'});I('jdw','解毒丸','use',{p:10,cleanse:1,d:'解除毒傷'});
I('bing','餅子','key',{p:1,d:'乾糧'});I('pick1','普通鎬子','key',{d:'礦脈發下來的鎬子'});I('pick3','精鋼鎬子','key',{p:200,d:'力量加3，攻擊力8'});
I('pick2','精鐵鎬子','key',{p:200,d:'力量加2，攻擊力1'});I('knife','精鐵短刀','key',{p:1000,d:'敏捷加1，攻擊力5'});I('rod','精鐵棍','key',{p:1000,d:'力量加1，攻擊力8'});
I('ore','火晶岩','key',{d:'單位：兩。十兩為一斤，一兩可換十文'});I('map5','火晶岩礦洞地圖','key',{d:'1、2、3、4、5'});I('jing','火晶岩礦精','key',{d:'已埋藏在礦洞'});I('jade','青山城身份玉簡','key',{d:'還需到府衙畫像留檔'});I('book1','金剛明王功（典籍）','key',{});I('book2','崩山拳（古籍）','key',{});
const SHOPS={smith:['王鐵匠的鐵匠鋪',['knife','rod','pick2','pick3']],yao:['藥房',['jcy','jdw']],bing:['乾糧鋪',['bing']]};

/* ═══ 樣貌（小說未描寫者自行設計） ═══ */
const LOOK={
 yang:{robe:'#4b3b2d',acc:CIN,hair:'short',weapon:'pick',back:1},yangb:{robe:'#4b3b2d',acc:CIN,hair:'short'},
 wang:{robe:'#5a5046',acc:'#6a5a44',hair:'hat',old:1,beard:1,h:.95},wu5:{robe:'#3d2c24',acc:'#8a5a24',hair:'band',evil:1,bulk:1.4,h:1.14,beard:1},
 wq:{robe:'#2b2230',acc:GOLD,hair:'topknot',beard:1,evil:1,bulk:1.12,h:1.04},niu:{robe:'#4a4636',acc:GOLD,hair:'cap',beard:1,bulk:1.15,skirt:1},zw:{robe:'#6a6250',acc:'#8a7a5a',hair:'short',h:.96,bulk:.86},
 smith:{robe:'#4a3026',acc:'#8a4a24',hair:'band',bulk:1.45,h:1.12,beard:1,weapon:'hammer'},zh:{robe:'#4b4a3e',acc:'#6a6a4a',hair:'short',bulk:.85,beard:1},
 cx:{robe:'#5c584a',acc:'#7a8a6a',hair:'short',h:.98},lgl:{robe:'#5a5a5c',acc:'#8a6a6a',hair:'short',h:1.03},wm:{robe:'#7a6a6a',acc:'#c08a8a',hair:'long',f:1,h:.93},
 clerk:{robe:'#4a5a4a',acc:JADE,hair:'cap',skirt:1,h:.96},lin:{robe:'#20262d',acc:GOLD,hair:'cap',beard:1,weapon:'blade',cape:1},cop:{robe:'#25303c',acc:CIN,hair:'cap',weapon:'blade'},
 hao:{robe:'#2c1f1c',acc:CIN,hair:'mask',evil:1,scar:1},hn:{robe:'#9a7030',acc:'#7a2c1c',hair:'bald',skirt:1},wj:{robe:'#b9c0bc',acc:JADE,hair:'topknot',weapon:'sword',skirt:1},xq:{robe:'#54483a',acc:JADE,hair:'topknot',weapon:'pick'},
 cj:{robe:'#3c4648',acc:'#5a7a8a',hair:'short',h:1.05,bulk:1.08},mh:{robe:'#4a3c30',acc:CIN,hair:'band',evil:1,weapon:'pick',h:.92,bulk:.86},
 gd:{robe:'#39404a',acc:'#8a6a3a',hair:'cap',weapon:'spear'},gd2:{robe:'#39404a',acc:'#5a6a7a',hair:'band',weapon:'spear',beard:1},m1:{robe:'#54483a',acc:'#6a5a44',hair:'short',weapon:'pick'},m2:{robe:'#4c463c',acc:'#7a5a3a',hair:'band',weapon:'pick',beard:1},m3:{robe:'#5e5244',acc:'#5a6a5a',hair:'hat',weapon:'pick'},
 np:{robe:'#66645c',acc:'#8a8a7a',hair:'short'},np2:{robe:'#5c5a60',acc:'#7a7a8a',hair:'short',h:.97},zei:{robe:'#241d1a',acc:'#5a3a2a',hair:'mask',weapon:'blade',evil:1},thug:{robe:'#463a30',acc:'#8a6a3a',hair:'short',evil:1,bulk:1.1},bing:{robe:'#6a6050',acc:'#8a7a5a',hair:'cap',bulk:1.15},
 scorp:{beast:'scorpion',col:'#1a1714',s:.5},sys:{beast:'wraith',col:'#2a2740'}
};
/* ═══ 敵人 ═══ [力量, 敏捷, 血量係數]；小說沒寫數值者取合理範圍 */
const EN={};const N=(id,n,look,str,agi,hk,sk,o={})=>EN[id]=Object.assign({id,n,look,str,agi,hk,sk,mov:3},o);
N('lackey','五哥手下','thug',4,3,.7,['e_hit']);
N('zei','礦賊','zei',4,4,.6,['e_cut','e_stab']);
N('scorp','礦蟲','scorp',5,6,.5,['e_sting'],{df:.5,mov:4});
const ST={stun:['暈','#c9a23a',0],bleed:['血','#b5322a',0],poison:['毒','#5a8a3a',0],burn:['灼','#d8622a',0],slow:['緩','#4a7a9a',0],armor:['破','#8a6a4a',0],weak:['虛','#6a6a6a',0],mark:['印','#9a4a9a',0],taunt:['怒','#c84a3a',0],might:['奮','#c4622a',1],guard:['護','#4d7a62',1],haste:['疾','#3a8aa0',1],regen:['春','#5aa06a',1],shield:['盾','#b98a2e',1],evade:['影','#5a5a8a',1],focus:['專','#c4952f',1],fear:['懼','#7a5a9a',0],hungry:['餓','#8a6a3a',2]};/* 第 3 欄 2＝整場都在、淨化拿不掉（體力 0 的餓肚子，使用者 2026-12-07） */
const DIFF=[{n:'輕鬆',d:'敵人較弱，適合看劇情',hp:.8,atk:.75},{n:'標準',d:'一般挑戰',hp:1,atk:1},{n:'困難',d:'敵人較強',hp:1.12,atk:1.1}];

/* 通用敵人招式與武學招式（原 ext.js） */
S('e_palm','掌風',{t:'掌',pw:1.2,rg:[1,2],fx:'fist'});S('e_arrow','放箭',{t:'暗',pw:1,rg:[2,5],fx:'thrust'});S('e_bite','撕咬',{t:'獸',pw:1.2,fx:'bite'});S('e_claw','爪擊',{t:'獸',pw:1.1,fx:'slash',eff:[['bleed',.35,2]]});S('e_web','纏縛',{t:'獸',pw:.6,cd:2,rg:[1,3],fx:'bite',eff:[['slow',.8,2]]});S('e_poison','噴毒',{t:'獸',pw:.8,cd:2,rg:[1,3],fx:'bite',eff:[['poison',.7,2]]});S('e_fire','烈火',{t:'氣',pw:1.2,cd:2,rg:[1,3],sh:'diamond',n2:1,fx:'quake',eff:[['burn',.5,2]]});S('e_ice','冰霜',{t:'氣',pw:1.1,cd:2,rg:[1,3],fx:'quake',eff:[['slow',.6,2]]});S('e_charge','衝撞',{t:'獸',pw:1.5,cd:2,push:1,fx:'fist'});S('e_roar','咆哮',{kind:'buff',rg:[0,0],sh:'self',cd:5,fx:'roar',eff:[['might',1,2]]});S('e_sweep','橫掃',{pw:1,cd:2,sh:'self',rg:[0,0],n2:1,fx:'slash'});S('e_qi','內勁',{t:'氣',pw:1.35,cd:2,rg:[1,3],fx:'gold'});S('e_heal','回氣',{kind:'heal',pw:1,si:1,rg:[0,0],sh:'self',cd:4,fx:'gold'});
S('a_blade','擒賊刀法',{t:'刀',pw:1.7,cd:1,fx:'slash',d:'刀出如電。'});S('a_blade2','刀勢',{t:'刀',pw:1.5,cd:3,sh:'line',n2:3,rg:[1,3],fx:'slash',d:'一刀劈開身前一線。'});S('a_leg','金剛腿',{t:'腿',pw:1.8,cd:1,push:1,fx:'fist',d:'腿勁沉重，擊退一格。'});S('a_leg2','連環腿',{t:'腿',pw:1.25,cd:3,sh:'self',rg:[0,0],n2:1,fx:'fist',d:'旋身連踢周身。'});S('a_step','凌虛步',{t:'身',kind:'buff',rg:[0,0],sh:'self',cd:5,fx:'gold',free:1,eff:[['haste',1,2],['evade',1,1]],d:'身形縹緲，速度大增並易於閃避。'});S('a_spirit','精神震懾',{t:'神',kind:'debuff',pw:0,rg:[1,4],cd:4,fx:'roar',eff:[['stun',.6,1],['weak',1,2]],d:'以精神力壓迫對手。'});S('a_fire','火球',{t:'氣',pw:1.9,cd:2,rg:[2,5],sh:'diamond',n2:1,fx:'quake',eff:[['burn',.6,2]],d:'火球轟炸一片。'});S('a_sword','劍氣',{t:'劍',pw:1.8,cd:2,sh:'line',n2:4,rg:[1,4],fx:'slash',d:'劍氣貫穿一線。'});S('a_dart','飛刀',{t:'暗',pw:1.35,cd:1,rg:[2,6],fx:'thrust',d:'百步之外取人性命。'});S('a_dragon','大品青龍勁',{t:'內',pw:2,cd:3,sh:'cone',n2:2,fx:'gold',d:'內勁如龍，轟擊前方。'});S('a_fist','重拳',{pw:1.7,cd:1,fx:'fist',d:'勢大力沉。'});
/* 靈寵招式（原 sidedata.js） */
S('p_bite','撲咬',{t:'獸',pw:1.2,fx:'bite'});S('p_screech','尖嘯',{t:'獸',kind:'debuff',pw:0,cd:3,rg:[1,4],fx:'roar',eff:[['weak',1,2]]});S('p_howl','嗥叫',{kind:'buff',cd:4,rg:[0,0],sh:'diamond',n2:3,fx:'roar',eff:[['might',1,2]]});S('p_rend','裂爪',{t:'獸',pw:1.9,cd:2,fx:'slash',eff:[['bleed',.6,2]]});
