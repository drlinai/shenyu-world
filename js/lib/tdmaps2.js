'use strict';
/* ═══ 十六區俯視地圖 ═══ 規劃表＋地形鋪設；寶箱、礦脈、挖掘點、首領位置由 TD.prep 依種子固定配置 */
/* 世界格局：走到區的邊緣就到隔壁區 */
const WORLD=[['戎國','白骨荒原','冰霧山','冰天雪原',null],['青雲山','山河宗','雲紋省府','水麒麟平原',null],['青山礦區','青山城','長河州府','亭江城','蘇洋州府'],[null,'赤金礦','烈金火脈','象峰州府','天元河']];
const RLV={青山礦區:1,青山城:27,赤金礦:38,山河宗:59,長河州府:79,雲紋省府:120,水麒麟平原:130,冰天雪原:144,冰霧山:174,亭江城:214,象峰州府:258,烈金火脈:262,白骨荒原:284,蘇洋州府:302,戎國:314,青雲山:325,天元河:140};
(()=>{
const L=k=>typeof BODY!='undefined'&&BODY[k]?k:null;
/* ── 怪與首領 ── */
const mk=(id,n,look,tier,sk,mov,kind)=>{if(!EN[id])EN[id]={id,n,look,tier,kind:kind||'beast',str:5,agi:5,hk:1,sk,mov:mov||4}};
for(const[k,lk]of[['天狼衛','天狼衛'],['天狼衛奸細','天狼衛'],['手弩盜匪','手弩盜匪'],['w_bandit','流寇']])if(EN[k]&&L(lk))EN[k].look=lk;
mk('漕幫惡徒','漕幫惡徒',L('漕幫惡徒')||'thug','mid',['e_hit','e_stab'],4,'human');
mk('火狐','火狐',L('火狐')||'p_wolf','mid',['e_bite','e_fire'],5);
mk('劍傀','劍傀',L('劍傀')||'zei','strong',['e_cut','e_stab','e_sweep'],4);
mk('礦賊','礦賊',L('礦賊')||'zei','weak',['e_hit','e_cut'],4,'human');
mk('w_frog','修羅蛙','修羅蛙','mid',['e_bite','e_poison'],5);
mk('w_bear','冰霜力熊','冰霜力熊','strong',['e_claw','e_ice','e_charge'],4);
mk('w_eagle','巨力金雕','巨力金雕','strong',['e_claw','e_charge'],6);
mk('w_croc','火脈毒鱷','火脈毒鱷','strong',['e_bite','e_fire'],4);
const MN={山狼:['w_wolf',2],洞蝠:['w_bat',3],礦鼠:['w_rat',2],礦蟲:['scorp',3],岩蛛:['w_spider',2],流寇:['w_bandit',2],鐵刺蜘蛛:['鐵刺蜘蛛',3],赤金螳:['赤金螳',3],修羅蛙:['w_frog',2],手弩盜匪:['手弩盜匪',3],巨力金雕:['w_eagle',1],巨型泥鰍:['巨型泥鰍',1],骷髏:['骷髏戰士',2],食肉蟲:['雪原食肉蟲',3],冰霜力熊:['w_bear',1],天狼衛:['天狼衛',3],漕幫惡徒:['漕幫惡徒',2],火狐:['火狐',2],火脈毒鱷:['w_croc',1],赤血娃娃魚:['赤血娃娃魚',3],白骨道人:['白骨道人',1],劍傀:['劍傀',2],礦賊:['礦賊',2]};
const BS={
 流寇頭子:['流寇頭子',1.25,['w_bandit','w_bandit'],['e_cut','e_stab','e_charge','e_roar']],
 赤金螳王:['赤金螳王',1.3,['赤金螳','赤金螳'],['e_claw','e_cut','e_charge','e_roar']],
 鬼蛛母:['鬼蛛母',1.35,['鐵刺蜘蛛','鐵刺蜘蛛'],['e_bite','e_web','e_poison','e_roar']],
 修羅巨蛙:['修羅巨蛙',1.35,['w_frog','w_frog'],['e_bite','e_poison','e_charge','e_roar']],
 潭中巨蛙:['蛙王',1.35,['w_frog','w_frog'],['e_bite','e_poison','e_charge']],
 盜匪頭領:['盜匪頭領',1.25,['手弩盜匪','手弩盜匪'],['e_cut','e_sweep','e_charge','e_roar']],
 林中狼王:['狼王',1.35,['w_wolf','w_wolf'],['e_bite','e_claw','e_charge','e_roar']],
 /* 同名首領改名，各地點分開（使用者 2026-12-11）：流寇頭子→荒野流寇頭子／廢城匪首，林中狼王→南苑狼王／竹林狼王 */
 荒野流寇頭子:['流寇頭子',1.25,['w_bandit','w_bandit'],['e_cut','e_stab','e_charge','e_roar']],
 廢城匪首:['流寇頭子',1.3,['w_bandit','w_bandit'],['e_cut','e_sweep','e_charge','e_roar']],
 南苑狼王:['狼王',1.35,['w_wolf','w_wolf'],['e_bite','e_claw','e_charge','e_roar']],
 竹林狼王:['狼王',1.35,['w_wolf','w_wolf'],['e_bite','e_claw','e_charge','e_roar']],
 湖心水怪:['水怪',1.3,['w_frog','w_frog'],['e_hit','e_web','e_sweep','e_roar']],
 水麒麟殘影:['麒麟影',1.4,[],['e_charge','e_ice','e_sweep','e_roar']],
 暴雪熊王:['熊王',1.35,['w_bear'],['e_claw','e_ice','e_charge','e_roar']],
 冰殼蟲后:['冰殼蟲后',1.3,['雪原食肉蟲','雪原食肉蟲'],['e_bite','e_ice','e_charge','e_roar']],
 霧中白狼:['白狼',1.35,['w_wolf','w_wolf'],['e_bite','e_ice','e_charge','e_roar']],
 寒潭冰蛟:['冰蛟',1.4,[],['e_bite','e_ice','e_sweep','e_roar']],
 江岸水匪頭:['江岸水匪頭',1.25,['漕幫惡徒','漕幫惡徒'],['e_cut','e_sweep','e_charge']],
 象峰鷹王:['鷹主',1.4,['w_bat','w_bat'],['e_claw','e_charge','e_roar']],
 火脈鱷王:['火脈鱷王',1.35,['火狐','火狐'],['e_bite','e_fire','e_sweep','e_charge']],
 岩漿巨鱷:['岩漿鱷',1.4,['火狐','火狐'],['e_bite','e_fire','e_charge','e_roar']],
 斷碑骨將:['骨將',1.25,['骷髏戰士','骷髏戰士'],['e_cut','e_stab','e_sweep','e_roar']],
 白骨殘王:['白骨妖王',1.3,['骷髏戰士','骷髏戰士'],['e_hit','e_charge','e_sweep','e_roar']],
 湖底老黿:['老黿',1.35,['w_frog'],['e_bite','e_charge','e_roar']],
 天狼衛百長:['天狼衛百長',1.25,['天狼衛','天狼衛'],['e_cut','e_stab','e_charge','e_roar']],
 飛龍山鷹主:['鷹主',1.4,['w_eagle'],['e_claw','e_charge','e_roar']],
 水寨悍匪首:['水寨悍匪首',1.25,['漕幫惡徒','漕幫惡徒'],['e_hit','e_sweep','e_charge','e_roar']],
 沉船巨鰍:['沉船巨鰍',1.35,['巨型泥鰍'],['e_bite','e_web','e_sweep','e_roar']]};
for(const n in BS)mk('bx_'+n,n,L(BS[n][0])||'scorp','boss',BS[n][3],5);
Object.assign(LOOT,{bossX1:[['wx',1200],['xpill2',2],['pill4',2],['core',4],['gem',1,.7],['fx',140]],bossX:[['wx',[400,700]],['xpill2',1,.5],['pill4',1,.6],['core',[1,3]],['fx',60]],epic:[['wx',[500,900]],['xpill2',1],['pill4',1],['gem',1,.5]]});
const VK={ore2:'vein_r',ore3:'vein_l',ore4:'vein_k'};
/* ── 規劃表：格＝[圖鍵, 名稱, 地形, 怪, 首領, 其他] ── */
const R={
雲紋省府:[[['yw1','省府北郊','草','流寇x2'],['行宮庭院','行宮','宮',''],['yw3','北校場','營','']],
 [['yw4','鐵衣司坊','城',''],['雲紋省府街','省府大街','城','','',{st:1}],['雲紋省府港口','省府港口','水岸','']],
 [['雲紋省府城外官道','省府城外官道','草','流寇x3'],['yw8','南苑林','林','山狼x3','南苑狼王'],['yw9','東郊田','田','手弩盜匪x2']]],
水麒麟平原:[[['sq1','北林','林','山狼x3 洞蝠x2','',{hb:6}],['sq2','湖北岸','水','修羅蛙x2','',{st:1}],['sq3','碎石山道','石','巨力金雕x1 山狼x2','',{v:4,ore:'ore4'}]],
 [['sq4','舊村遺跡','遺跡','骷髏x2 流寇x2','',{c:3}],['sq5','麒麟湖','島','巨型泥鰍x1','湖心水怪',{c:2}],['sq6','水麒麟洞口','山','鐵刺蜘蛛x2']],
 [['sq7','官道口','草','流寇x2'],['sq8','蘆葦灘','水','修羅蛙x3'],['sq9','荒丘','石','岩蛛x3']]],
冰天雪原:[[['bt1','極北冰原','雪','食肉蟲x4'],['bt2','冰山','雪','食肉蟲x2'],['bt3','暴雪嶺','雪','冰霜力熊x2','暴雪熊王']],
 [['bt4','雪松林','雪','山狼x3'],['冰天雪原','冰天雪原','雪','食肉蟲x3','',{st:1}],['bt6','冰湖','雪湖','巨型泥鰍x1']],
 [['罹難谷口','罹難谷口','雪','天狼衛x2'],['罹難谷','罹難谷','雪','天狼衛x3'],['bt9','南雪道','雪','山狼x2']]],
冰霧山:[[['bw1','霧頂','雪','冰霜力熊x1'],['bw2','冰霧山','雪','冰霜力熊x2','',{st:1}],['bw3','霧凇林','雪','山狼x3']],
 [['bw4','西霧坡','雪','食肉蟲x2'],['bw5','寒潭岸','雪湖','修羅蛙x2'],['bw6','東霧坡','雪','食肉蟲x2']],
 [['bw7','碎冰溪','雪湖','巨型泥鰍x1'],['bw8','山腳驛道','草','流寇x2'],['bw9','迷霧谷','雪','洞蝠x3','霧中白狼']]],
象峰州府:[[['xf1','北峰','山','巨力金雕x1 山狼x2','象峰鷹王'],['xf2','象峰北門','城門N',''],['xf3','北田','田','流寇x2']],
 [['象峰流民區','象峰流民區','村',''],['xf5','象峰大街','城','','',{st:1}],['xf6','周正坊','城','']],
 [['xf7','西林','林','山狼x3'],['xf8','象峰南門','城門S',''],['象峰州府碼頭','象峰碼頭','水岸','']]],
烈金火脈:[[['lj1','焦土坡','焰','火狐x3'],['烈金礦礦工村','烈金礦工村','營','','',{st:1}],['lj3','赤岩台','焰','火狐x2','',{v:4,ore:'ore3'}]],
 [['lj4','烈金西場','礦','礦鼠x3','',{v:6,ore:'ore3'}],['烈金礦入口','烈金礦入口','礦','','',{v:4,ore:'ore3'}],['lj6','烈金東場','礦','赤金螳x3','',{v:6,ore:'ore3'}]],
 [['lj7','岩漿溪','焰','火脈毒鱷x1 火狐x2'],['lj8','火脈口','焰','火狐x2'],['lj9','硫磺谷','焰','火狐x3','火脈鱷王']]],
白骨荒原:[[['bg1','灰骨坡','遺跡','骷髏x3'],['白骨洞山谷','白骨山谷','遺跡','骷髏x3'],['bg3','枯林','枯林','山狼x3']],
 [['bg4','亂葬崗','遺跡','骷髏x4'],['bg5','荒原中央','遺跡','骷髏x2','',{st:1}],['bg6','斷碑林','遺跡','骷髏x2','斷碑骨將']],
 [['bg7','南荒','枯林','流寇x2'],['bg8','白骨洞口','遺跡','骷髏x3'],['bg9','塌陷坑','遺跡','骷髏x2','',{c:2}]]],
蘇洋州府:[[['sy1','劍宗後山','山','巨力金雕x1'],['sy2','大衍劍宗','宗','','',{st:1}],['大衍劍宗湖邊','劍宗湖','水','修羅蛙x2','湖底老黿']],
 [['sy4','西林道','林','山狼x3 流寇x2'],['大衍劍宗山門','劍宗山門','山門',''],['sy6','東坡','草','流寇x2']],
 [['sy7','蘇洋西市','城',''],['蘇洋州府街','蘇洋大街','城','','',{st:1}],['sy9','蘇洋港','水岸','']]],
戎國:[[['rg1','大草原','草','山狼x4'],['肅北王府前','王帳','帳',''],['rg3','北牧場','田','山狼x3']],
 [['rg4','西戈壁','石','巨力金雕x1 流寇x2'],['戎國街道','戎國街','城','','',{st:1}],['rg6','天狼崗','山','天狼衛x3','天狼衛百長']],
 [['城外山野','城外山野','山','山狼x3'],['戎國官道','戎國官道','草','流寇x2'],['rg9','破廟荒野','遺跡','骷髏x2']]],
青雲山:[[['qy1','石窟山','山','岩蛛x3'],['qy2','吞天道宮','宗','','',{st:1}],['qy3','飛龍山','山','巨力金雕x2','飛龍山鷹主']],
 [['qy4','普渡山','山','洞蝠x2'],['青雲山','青雲山','山',''],['qy6','雲海崖','山','洞蝠x3']],
 [['qy7','竹徑','竹','山狼x3'],['qy8','山腳','草','流寇x2'],['qy9','東麓','林','山狼x2']]],
天元河:[[['ty1','上游渡口','水岸',''],['ty2','蘆葦洲','水','修羅蛙x3'],['ty3','漕幫水寨','水岸','漕幫惡徒x2']],
 [['ty4','江心島','島','','水寨悍匪首',{c:2}],['ty5','天元河','水','巨型泥鰍x1','',{st:1}],['ty6','東岸','草','流寇x2']],
 [['ty7','下游灘','水','修羅蛙x2'],['ty8','沉船灣','水岸','巨型泥鰍x1'],['ty9','南岸林','林','山狼x3']]]};
/* ── 洞窟與室內：[圖鍵, 由哪裡進, 種類, {怪 m,首領,礦脈 v,寶箱 c,名稱 n,外觀 b,開放章 f}] ── */
const I=[
['行宮演武場','行宮庭院','院'],['ywx','行宮庭院','庫',{n:'行宮地庫',m:'流寇x2',c:2}],['雲紋省府鐵衣司','yw4','院',{b:'iron'}],['雲紋省府鐵衣司大堂','雲紋省府鐵衣司','大堂'],['雲紋省府客院','yw4','院'],['雲紋省府宅院','yw4','屋',{b:'mansion'}],['雲紋省府演武堂','雲紋省府街','院'],['漕幫巨艦','雲紋省府港口','船',{b:'ship'}],['巨艦船艙','漕幫巨艦','艙'],
['sqa','sq6','水洞',{n:'水麒麟洞一層',m:'修羅蛙x3',c:2,f:156}],['sqb','sqa','水洞',{n:'水麒麟洞二層',m:'巨型泥鰍x2',c:2,st:1}],['sqc','sqb','水洞',{n:'水麒麟洞三層',m:'鐵刺蜘蛛x3',v:4,c:2,ore:'ore4'}],['sqd','sqc','水洞',{n:'水麒麟洞底',boss:'水麒麟殘影',c:3,small:1}],['麒麟鐵礦洞','sq3','洞',{m:'礦鼠x3',v:5,c:1,ore:'ore4'}],['sqe','sq9','洞',{n:'荒丘隱洞',m:'岩蛛x2',c:2,small:1}],
['冰山洞窟','bt2','冰洞',{m:'食肉蟲x4',c:2}],['btx','冰山洞窟','冰洞',{n:'冰窟底',m:'冰霜力熊x1',boss:'冰殼蟲后',c:2}],
['冰霧山洞窟','bw2','冰洞',{m:'冰霜力熊x1 洞蝠x2',c:1}],['冰霧山寒潭','bw5','冰洞',{m:'修羅蛙x1',c:1}],['冰霧山寒潭隧道','冰霧山寒潭','冰洞',{m:'修羅蛙x3',c:1}],['冰霧山冰室','冰霧山寒潭隧道','冰洞',{boss:'寒潭冰蛟',c:3}],['湛藍空間','bw2','異界'],
['象峰民宅','象峰流民區','屋',{b:'hut'}],['象峰州府鐵衣司','xf5','大堂',{b:'iron'}],['象峰府衙後院','xf5','院',{b:'yamen'}],['象峰治安處二處院子','xf5','院'],['象峰審訊室','象峰治安處二處院子','牢'],['周正宅院','xf6','院'],['周正秘密鍛造房','周正宅院','鋪'],['周正的秘密鍛造房','周正宅院','鋪',{hidden:1/* 跟「周正秘密鍛造房」重複，院子裡只留一間（使用者 2026-12-07：同類型的房子只要一間） */}],['象峰州府牢獄','xf8','牢',{b:'iron'}],['xfx','xf1','洞',{n:'象峰石洞',m:'岩蛛x3',c:2}],
['烈金礦鍛造房','烈金礦礦工村','鋪',{b:'forge'}],['烈金礦洞','烈金礦入口','洞',{m:'礦鼠x2 赤金螳x2',v:5,c:1,ore:'ore3'}],['烈金礦礦洞','烈金礦洞','洞',{m:'赤血娃娃魚x3',v:5,c:2,ore:'ore3'}],['火脈岩漿池','lj8','焰洞',{m:'火狐x3',boss:'岩漿巨鱷',c:3}],
['白骨洞','bg8','骨洞',{m:'骷髏x4',c:1}],['白骨洞溶洞','白骨洞','骨洞',{m:'骷髏x3 白骨道人x1',c:2}],['bgx','白骨洞溶洞','骨洞',{n:'白骨洞底',boss:'白骨殘王',c:3,small:1}],
['大衍劍宗拍賣院','sy2','院',{b:'daogong'}],['syx','sy1','洞',{n:'劍塚',m:'劍傀x3',c:2,sword:1}],['蘇洋州府茶樓雅室','蘇洋州府街','酒樓'],['蘇洋茶樓雅室','蘇洋州府街','酒樓'],
['戎國小院','戎國街道','院'],['戎國小院屋內','戎國小院','屋'],['天狼衛牢獄','rg6','牢',{b:'iron'}],['郊外破廟','rg9','院',{b:'temple'}],['rgx','郊外破廟','庫',{n:'破廟地窖',m:'骷髏x2',c:2}],
['吞天道宮議事殿','qy2','大堂',{b:'daogong'}],['吞天道宮演武場','qy2','院'],['吞天掌教居所','qy2','屋',{b:'mansion'}],['青雲山小院','青雲山','院',{b:'mansion'}],['青雲山石窟','青雲山','洞',{m:'岩蛛x2',c:2}],
['漕幫大船','ty5','船',{b:'ship'}],['漕幫船艙','漕幫大船','艙'],['天元河水下','ty5','水底',{m:'巨型泥鰍x2',c:2}],['tyx','ty8','艙',{n:'沉船艙',boss:'沉船巨鰍',c:3,b:'ship'}],
['高空','qy6','雲海']];
/* ── 工具 ── */
const H=k=>Ink.hash(k),NPC=['農夫','大嬸','小販','書生2','船夫','城衛','富商','老翁'];
for(const k of[...NPC,'天狼衛','天狼衛百長','漕幫惡徒','流寇','流寇頭子','手弩盜匪','盜匪頭領','礦賊','水寨悍匪首','江岸水匪頭'])if(!LOOK[k])LOOK[k]=LOOK.thug;
const mobs=s=>!s?[]:s.split(' ').map(q=>{const[n,c]=q.split('x'),e=MN[n];return[e[0],e[1],+c]});
const boss=n=>n?[{id:'x_'+n,n,en:'bx_'+n,look:EN['bx_'+n].look,s:BS[n][1],at:[20,15],adds:BS[n][2],d:'盤踞此地的首領，每日清晨重現。',first:'bossX1',loot:'bossX'}]:[];
const GE=[12,17],GN=[18,23];
/* 室外線型（40×30）＋兩塊空地 */
const TP=[[[[0,14.5],[9,14.5],[9,22],[22,22],[22,8],[32,8],[32,14.5],[39,14.5]],[[3,3,15,9],[25,18,12,9]]],
 [[[20.5,0],[20.5,6],[8,6],[8,15],[28,15],[28,23],[20.5,23],[20.5,29]],[[24,3,13,9],[3,18,14,9]]],
 [[[0,14.5],[13,14.5],[13,6],[27,6],[27,22],[33,22],[33,14.5],[39,14.5]],[[3,17.5,20,10],[30,3,7,9]]],
 [[[20.5,29],[20.5,24],[32,24],[32,15],[10,15],[10,7],[20.5,7],[20.5,0]],[[24,3,13,9],[3,18,14,9]]],
 [[[0,14.5],[7,14.5],[7,8],[18,8],[18,19],[30,19],[30,14.5],[39,14.5]],[[22,3,14,9],[3,18,12,9]]]];
const flip=(T,fx,fy)=>[T[0].map(([x,y])=>[fx?39-x:x,fy?29-y:y]),T[1].map(([x,y,w,h])=>[fx?40-x-w:x,fy?30-y-h:y,w,h])];
const edgeOf=p=>p[0]<=.5?'w':p[0]>=38.5?'e':p[1]<=.5?'n':p[1]>=28.5?'s':null;
const GP={w:[0,14.5],e:[39,14.5],n:[20.5,0],s:[20.5,29]};
function pick(k,gaps){let best=null;for(let i=0;i<TP.length;i++)for(let f=0;f<4;f++){const[P,Q]=flip(TP[i],f&1,f&2),s=(gaps[edgeOf(P[0])]?1:0)+(gaps[edgeOf(P[P.length-1])]?1:0)+(H(k+i+'.'+f)%100)/101;if(!best||s>best[0])best=[s,P,Q]}
 const P=best[1].map(p=>p.slice());for(const i of[0,P.length-1]){const e=edgeOf(P[i]);if(e&&!gaps[e]){if(e=='w')P[i][0]=3.5;if(e=='e')P[i][0]=35.5;if(e=='n')P[i][1]=4.5;if(e=='s')P[i][1]=25}}return[P,best[2]]}
const nearOn=(P,q)=>{let b=null;for(let i=1;i<P.length;i++){const[A,B]=[P[i-1],P[i]],n=Math.hypot(B[0]-A[0],B[1]-A[1])||1;let k=((q[0]-A[0])*(B[0]-A[0])+(q[1]-A[1])*(B[1]-A[1]))/(n*n);k=Math.max(0,Math.min(1,k));const x=A[0]+(B[0]-A[0])*k,y=A[1]+(B[1]-A[1])*k,d=Math.hypot(q[0]-x,q[1]-y);if(!b||d<b[0])b=[d,x,y]}return[b[1],b[2]]};
const link=(P,gaps)=>{const out=[],st=[P[0],P[P.length-1]].map(edgeOf);for(const e of'wens')if(gaps[e]&&!st.includes(e)){const g=GP[e],q=nearOn(P,g);out.push(e=='w'||e=='e'?[q,[q[0],g[1]],g]:[q,[g[0],q[1]],g])}return out};
/* 區與鄰接 */
const POS={};WORLD.forEach((r,j)=>r.forEach((n,i)=>{if(n)POS[n]=[i,j]}));
const nb=(n,i,j,dx,dy)=>{const a=i+dx,b=j+dy;if(a>=0&&a<3&&b>=0&&b<3)return 1;const[x,y]=POS[n],w=WORLD[y+(b<0?-1:b>2?1:0)],m=w&&w[x+(a<0?-1:a>2?1:0)];return m?1:0};
const gapsOf=(n,i,j)=>({w:nb(n,i,j,-1,0),e:nb(n,i,j,1,0),n:nb(n,i,j,0,-1),s:nb(n,i,j,0,1)});
const bd=g=>({w:g.w?GE:0,e:g.e?GE:0,n:g.n?GN:0,s:g.s?GN:0});
/* 建築外觀 */
const bprop=(k,kind,o)=>o&&o.b||(/洞|水底/.test(kind)?'mouth':/藥/.test(k)?'yao':/鐵衣司|牢/.test(k)?'iron':/府衙|衙門|治安|議事/.test(k)?'yamen':/客棧|茶樓|酒樓|小館/.test(k)?'inn':/鐵匠|鍛造/.test(k)?'forge':/總舵|演武|造冊/.test(k)?'hall':kind=='院'||kind=='大堂'?'mansion':'house');
const ONLY={異界:1,雲海:1};
const KID={};for(const q of I)if(!ONLY[q[2]]&&!(q[3]&&q[3].hidden))(KID[q[1]]=KID[q[1]]||[]).push(q);
const DOOR={};/* 子圖 → 由子圖回到父圖的位置；子圖.in → 進子圖的位置 */
const nm=k=>{const q=I.find(v=>v[0]==k);return q&&q[3]&&q[3].n||MAP[k]&&MAP[k].n||k};
const into=q=>q[3]&&q[3].f?q[3].f:0;
const rgOf=k=>{let q=k,n=0;while(n++<8){for(const a in R)if(R[a].some(r=>r.some(c=>c[0]==q)))return a;const z=I.find(v=>v[0]==q);if(!z)return null;q=z[1]}return null};
/* ── 地形 ── */
const CITY={base:'dirt',alt:'grass',road:'stone',wall:'wall'};
const TR={
 林:{tex:{base:'grass',alt:'dirt',road:'road'},sc:[['tree',24,[0,1],.8,1.15],['pine',16,[0,1],.85,1.2],['bush',14,[0,1],.7,1],['stump',4,[0,1],.8,1],['boulder',4,[0,1],.6,.9]],wb:2},
 草:{tex:{base:'grass',alt:'dirt',road:'road'},sc:[['tree',12,[0,1],.8,1.15],['bush',16,[0,1],.7,1],['boulder',4,[0,1],.6,.9],['stump',3,[0],.8,1]],wb:1,pond:.5},
 田:{tex:{base:'dirt',alt:'grass',road:'road'},sc:[['hay',6,[0,1],.8,1.1],['fence',8,[0,1],.8,1],['tree',7,[0,1],.8,1.1],['bush',8,[1],.7,1],['barrel',3,[0],.8,1],['well',1,[0],.9,.9]],wb:0,pond:1},
 寺:{tex:{base:'grass',alt:'stone',road:'stone'},sc:[['pine',12,[0,1],.9,1.2],['incense',5,[0,1],.8,.95],['lamp',6,[0,1],.9,1],['bush',8,[0],.7,1],['boulder',4,[0],.6,.9]],town:1,fill:['temple','hall','temple'],gr:6,folk:['hn','np','老翁','農夫']},
 竹:{tex:{base:'grass',alt:'dirt',road:'road'},sc:[['bamboo',38,[0,1],.8,1.2],['bush',10,[0,1],.7,1],['boulder',4,[0,1],.6,.9]],wb:1,pond:.4},
 枯林:{tex:{base:'dirt',alt:'stone',road:'road'},sc:[['dead',26,[0,1],.75,1.15],['stump',8,[0,1],.8,1],['boulder',6,[0,1],.6,1],['bones',4,[0,1],.6,.9]],wb:2},
 礦:{tex:{base:'mine',alt:'dirt',road:'road',wall:'wall'},sc:[['boulder',10,[0,1],.6,1.05],['dead',7,[0,1],.7,1],['barrel',5,[0,1],.8,1],['cart',2,[0,1],.8,.9],['crate',3,[0,1],.8,1]],wb:3},
 石:{tex:{base:'stone',alt:'dirt',road:'road'},sc:[['boulder',18,[0,1],.6,1.15],['dead',8,[0,1],.7,1],['pine',6,[0,1],.8,1.05]],wb:3},
 山:{tex:{base:'grass',alt:'stone',road:'road'},sc:[['pine',22,[0,1],.85,1.2],['boulder',12,[0,1],.6,1.1],['bush',8,[0],.7,1],['tree',6,[0],.8,1.1]],wb:4},
 山門:{tex:{base:'grass',alt:'stone',road:'stone'},sc:[['pine',16,[0,1],.9,1.2],['lamp',6,[0,1],.9,1],['boulder',5,[0,1],.6,1],['bush',8,[0],.7,1]],wb:2,gate:1},
 宗:{tex:{base:'grass',alt:'stone',road:'stone'},sc:[['pine',14,[0,1],.9,1.2],['lamp',8,[0,1],.9,1],['incense',3,[0,1],.8,.9],['bush',10,[0],.7,1],['boulder',4,[0],.6,.9]],town:1,fill:['daogong','mansion','temple'],folk:['書生2','老翁','gd']},
 宮:{tex:{base:'stone',alt:'grass',road:'road'},sc:[['lamp',10,[0,1],.9,1],['tree',10,[1],.8,1.05],['incense',4,[0],.9,1],['bush',10,[1],.7,1]],town:1,fill:['daogong','mansion','hall','yamen'],folk:['城衛','富商','gd']},
 村:{tex:{base:'dirt',alt:'grass',road:'road'},sc:[['tree',12,[0,1],.75,1.05],['bush',10,[1],.7,1],['barrel',4,[0],.8,1],['crate',3,[0],.8,1],['fence',5,[0,1],.8,1],['lamp',3,[0,1],.8,.9],['hay',3,[0],.8,1],['well',1,[0],.9,.9]],town:1,fill:['hut','hut','stall','house'],gr:5,folk:['農夫','大嬸','老翁','小販']},
 城:{tex:CITY,sc:[['tree',10,[1,0],.75,1],['lamp',8,[0,1],.85,.95],['barrel',5,[0],.8,1],['crate',5,[0],.8,1],['bush',8,[1],.7,1],['well',1,[0],.9,.9]],town:1,fill:['house','stall','mansion','inn','house','hall'],gr:4},
 帳:{tex:{base:'grass',alt:'dirt',road:'road'},sc:[['tent',4,[0,1],.75,.9],['torch',6,[0,1],.85,1],['hay',5,[0,1],.8,1],['fence',6,[0,1],.8,1],['rack',3,[0,1],.8,.9]],town:1,fill:['yurt','tent','yurt'],folk:['天狼衛','農夫','小販']},
 營:{tex:{base:'dirt',alt:'mine',road:'road'},sc:[['rack',4,[0,1],.8,.95],['barrel',6,[0,1],.8,1],['crate',6,[0,1],.8,1],['torch',6,[0,1],.85,1],['cart',3,[0,1],.8,.9],['dead',4,[1],.7,1]],town:1,fill:['tent','hut','tent','stall'],folk:['m2','m3','m1']},
 遺跡:{tex:{base:'dirt',alt:'stone',road:'road'},sc:[['grave',9,[0,1],.8,1.05],['bones',7,[0,1],.65,.95],['stele',5,[0,1],.75,1.05],['dead',10,[0,1],.75,1.1],['boulder',5,[0,1],.6,.95]],wb:2},
 雪:{tex:{base:'snow',alt:'stone',road:'road',wall:'wall'},sc:[['snowpine',22,[0,1],.85,1.2],['ice',9,[0,1],.65,1.05],['boulder',6,[0,1],.6,1],['stump',3,[0],.8,1]],wb:3},
 雪湖:{tex:{base:'snow',alt:'stone',road:'road',wall:'wall'},sc:[['snowpine',16,[0,1],.85,1.15],['ice',12,[0,1],.65,1.1],['boulder',5,[0,1],.6,1]],wb:2,lake:1},
 焰:{tex:{base:'mine',alt:'lava',road:'road',wall:'wall',water:'lava'},sc:[['lavarock',12,[0,1],.65,1.05],['boulder',8,[0,1],.6,1.05],['dead',8,[0,1],.7,1]],wb:3,lake:.8},
 水:{tex:{base:'grass',alt:'dirt',road:'road'},sc:[['reed',18,[0,1],.75,1.1],['lotus',10,[3],.7,1],['tree',8,[0,1],.8,1.1],['boulder',5,[0,1],.6,.9],['bush',6,[0],.7,1]],river:1,lake:1},
 島:{tex:{base:'grass',alt:'dirt',road:'road'},sc:[['reed',18,[0,1],.75,1.1],['lotus',14,[3],.7,1],['tree',10,[0,1],.8,1.1],['boulder',5,[0,1],.6,.9],['boat',3,[3],.8,.95]],isle:1},
 水岸:{tex:{base:'dirt',alt:'grass',road:'stone'},sc:[['barrel',6,[0],.8,1],['crate',7,[0],.8,1],['reed',8,[0,1],.75,1],['tree',6,[1],.75,1],['lamp',4,[0,1],.85,.95],['boat',4,[3],.8,1],['lotus',5,[3],.7,.9]],dock:1},
 城門N:{tex:CITY,sc:[['tree',8,[1],.75,1],['lamp',5,[0,1],.85,.95],['barrel',4,[0],.8,1],['crate',5,[0],.8,1],['bush',8,[1],.7,1]],town:1,cg:'n',fill:['house','stall','house'],gr:4,folk:['城衛','城衛','小販','農夫']},
 城門S:{tex:CITY,sc:[['tree',8,[1],.75,1],['lamp',5,[0,1],.85,.95],['barrel',4,[0],.8,1],['crate',5,[0],.8,1],['bush',8,[1],.7,1]],town:1,cg:'s',fill:['house','stall','house'],gr:4,folk:['城衛','城衛','小販','農夫']}};
const BGS={雪:'snow',雪湖:'snow',焰:'volcano',礦:'vein',水:'river',島:'river',水岸:'river',城:'city',城門N:'city',城門S:'city',村:'village',遺跡:'ruin'},THS={雪:'snow',雪湖:'snow',焰:'fire',礦:'dusk',遺跡:'dusk',枯林:'dusk'};
const newMap=(k,n,o)=>MAP[k]=Object.assign({n,bg:'forest',th:'day',deco:'forest',bgm:'calm',w:2400,pos:[0,0],noworld:1,prop:[],exit:[]},o);
const enter=c=>()=>DOOR[c+'.in']||null,back=k=>()=>DOOR[k]||null;
/* 一張圖只能有一間的房子類型（民宅 house、hut、帳篷，和攤子 stall 不算） */
const UNIQ=new Set(['forge','inn','hall','mansion','daogong','temple','yamen','yao','iron']);
/* 裝飾用的房子（進不去的）只畫民宅（使用者 2026-12-07：同一個城村同一種店只要一間；裝飾房子不能畫成店）。
   攤子 stall、寺廟 temple、道宮 daogong 不是店、也不是房子的「店面」，照舊可以當裝飾；鐵匠鋪、藥鋪、客棧、會館、衙門、鐵衣司、茶棚一律改畫民宅 */
const DECO=new Set(['house','hut','mansion','tent','yurt','stall','temple','daogong']);
/* 後來才加的門（addDoor）跟原本的裝飾房子同類型：裝飾那間改成民宅 */
function dedupe(objs,p,t){if(!UNIQ.has(p))return;const d=objs.find(b=>b[0]==p&&!b[4]);if(d)d[0]=/村|營/.test(t||'')?'hut':'house'}
function enterAt(q,x,y,objs,doors){const[c,,kind,o]=q,p=bprop(c,kind,o),n=nm(c);objs.push([p,x,y,p=='mouth'?.86:.96,n]);doors.push([x,y+.45,c,p=='mouth'?'進 '+n:n,enter(c),into(q)]);DOOR[c]=[x,y+1.5]}
function outdoor(n,i,j,cell,g0){const[k,name,t,mb,bs,o={}]=cell,T=TR[t],g=g0||gapsOf(n,i,j);
 const M=MAP[k]||newMap(k,name,{bg:BGS[t]||'forest',th:THS[t]||'day',bgm:T.town?'town':'calm'});if(mb)M.mob=[];
 const kids=KID[k]||[],objs=[],doors=[],paint=[],roads=[],pos={},r=Ink.rng(H(k)%7001+5);let P,Q,band=null;
 if(T.town){/* 城鎮：兩條橫街＋環路 */
  const m=H(k+'m')&1,fx=x=>m?40-x:x,X=L=>L.map(([x,y])=>[fx(x),y]),ty=o.ty!=null?o.ty:T.cg?0:H(k+'ty')%3;
  P=X([[[37,21],[4,21],[4,10],[37,10]],[[31,21],[9,21],[9,9.5],[31,9.5],[31,16]],[[3,14.5],[20.5,14.5],[20.5,24],[35,24],[35,14.5],[26,14.5]]][ty]);if(H(k+'n')&1)P.reverse();
  paint.push(['noise',1,T.gr||7,3],['border',4,2,bd(g)]);
  const N0=[10,9.5,14.5][ty],S0=[21,21,24][ty],W0=[4,9,4][ty],E0=[36,31,36][ty];
  if(ty==0)roads.push([[4,10],[4,21]],[[36,10],[36,21]],[[20.5,10],[20.5,21]]);
  if(ty==1)roads.push([[9,9.5],[9,21]],[[31,9.5],[31,21]],[[9,15],[31,15]]);
  if(ty==2)roads.push([[4,14.5],[36,14.5]],[[20.5,14.5],[20.5,24]],[[5,24],[35,24]],[[fx(35),14.5],[fx(35),24]],[[fx(35),14.5],[20,14.5]]);
  if(g.n)roads.push([[20.5,N0],[20.5,0]]);if(g.s)roads.push([[20.5,S0],[20.5,29]]);if(g.w)roads.push([[W0,14.5],[0,14.5]]);if(g.e)roads.push([[E0,14.5],[39,14.5]]);
  if(T.cg=='n'){paint.push(['rect',4,0,0,18,5],['rect',4,24,0,16,5]);objs.push(['wallgate',20.5,6,1,name])}
  if(T.cg=='s'){paint.push(['rect',4,0,25,18,5],['rect',4,24,25,16,5]);objs.push(['wallgate',20.5,27.4,1,name])}
  const top=T.cg=='n'?8.7:8.3,S=[[[8.4,top],[14.6,top],[27,top],[33,top],[8.8,19.2],[15,19.2],[26.4,19.2],[32.2,19.2]],[[10,7.7],[15.8,7.7],[25.6,7.7],[31.4,7.7],[15,19.2],[25.4,19.2],[4.6,12.3],[35.6,12.3],[4.6,21.6],[35.6,21.6]],[[6.4,12.7],[12.6,12.7],[28,12.7],[34.2,12.7],[7.4,22.2],[14,22.2],[25.6,22.2],[31,22.2]]][ty].map(([x,y])=>[fx(x),y]).sort((a,b)=>a[1]-b[1]||Math.abs(a[0]-20)-Math.abs(b[0]-20));
  (M.prop||[]).forEach((p,pi)=>{if(p[0]=='none'&&S.length){const b=/藥/.test(p[3])?'yao':/兵|鐵/.test(p[3])?'forge':'stall';p[0]=b;pos[pi]=S.shift()}});
  let ex=0;for(const q of kids){const s=S.shift()||[6+(ex++)*7,26.4];enterAt(q,s[0],s[1],objs,doors)}
  if(ty==1)objs.push([/村|營|帳/.test(t)?'well':'incense',20.5,12.9,1.1]);const FL=o.fill||T.fill;
  /* 同一張圖同類型的房子只留一間（使用者 2026-12-07：不要有兩間鐵匠鋪）：裝飾房子跟真的鋪子、或彼此同類型的，改擺民宅 */
  const have=new Set(objs.map(b=>b[0]).concat((M.prop||[]).map(p=>p[0]))),home=/村|營/.test(t)?'hut':/帳/.test(t)?'tent':'house';
  S.forEach((s,f)=>{if(f<4||H(k+f)%3){let b=FL[(H(k)+f)%FL.length];if(!DECO.has(b)||UNIQ.has(b)&&have.has(b))b=home;have.add(b);objs.push([b,s[0],s[1],.94])}});
  if(!M.crowd||!M.crowd.length){const F=o.folk||T.folk||NPC,c=o.folk||T.folk?4:6;M.crowd=[];for(let q=0;q<c;q++)M.crowd.push([260+q*(2000/c)+H(k+q)%160,F[(H(k)+q*3)%F.length],'idle'])}
 }else{
  [P,Q]=pick(k,g);for(const l of link(P,g))roads.push(l);const Rr=Q.slice().sort((a,b)=>b[2]*b[3]-a[2]*a[3]);
  if(T.isle)paint.push(['fill',3],['blob',0,20,15,17,11.5],['noise',1,6,2.6]);else paint.push(['noise',1,9,3],['border',T.river?3:4,3,bd(g)]);
  for(let q=0;q<(T.wb||0);q++)paint.push(['blob',4,4+r()*32,4+r()*22,2.6+r()*2.4,1.8+r()*1.4]);
  if(T.river)paint.push(['path',3,1,[[26+r()*6,0],[24+r()*6,9],[29+r()*4,18],[25+r()*6,29]]]);
  if(T.dock){band=!g.s?'s':!g.e?'e':!g.w?'w':'s';paint.push(band=='s'?['rect',3,0,23,40,7]:band=='e'?['rect',3,32,0,8,30]:['rect',3,0,0,8,30]);objs.push(['pier',band=='s'?11:band=='e'?31:9,band=='s'?24.8:22,1]);if(band=='s'&&!kids.some(q=>bprop(q[0],q[2],q[3])=='ship'))objs.push(['ship',31,28.4,.9])}
  /* 子圖入口 */
  kids.forEach((q,a)=>{const R0=Rr[a%Rr.length],p=bprop(q[0],q[2],q[3]),c=q[0],n2=nm(c);let x=R0[0]+R0[2]/2+(a>=Rr.length?5:0),y=R0[1]+Math.min(R0[3]-1.6,6.4);if(o.slots&&o.slots[a]){x=o.slots[a][0];y=o.slots[a][1]}
   if(p=='ship'){if(band=='s'){x=27;y=29;paint.push(['rect',5,26,22,3,3]);doors.push([27.5,23.6,c,n2,enter(c),into(q)]);DOOR[c]=[27.5,21.4]}else{paint.push(['blob',3,x,y-2,5.4,3]);doors.push([x,y+.6,c,n2,enter(c),into(q)]);DOOR[c]=[x,y+1.8]}objs.push(['ship',x,y,band=='s'?1:.85,n2])}
   else if(q[2]=='水底'){paint.push(['blob',3,x,y-2,3.6,2]);doors.push([x,y+.2,c,'潛入 '+n2,enter(c),into(q)]);DOOR[c]=[x,y+1.3]}
   else{if(p=='mouth')paint.push(['blob',4,x,y-3.2,4,2.4],['rect',4,Math.round(x-2.4),Math.round(y-4),5,3]);else paint.push(['rect',0,Math.round(x-3),Math.round(y-3),7,5]);enterAt(q,x,y,objs,doors)}
   const z=p=='ship'&&band=='s'?[27.5,21.4]:[x,y+1.4],w=nearOn(P,z);roads.push([z,[z[0],w[1]],w])});
  if(T.gate)objs.push(['paifang',g.s?20.5:20.5,g.s?26.4:15.8,1,name]);
  const free=Rr.filter((_,q)=>q>=kids.length);if(free[0]){const v=free[0];if(T.lake&&r()<T.lake)paint.push(['blob',3,v[0]+v[2]/2,v[1]+v[3]/2,Math.min(5.5,v[2]*.36),Math.min(3.4,v[3]*.36)]);else if(T.pond&&r()<T.pond)paint.push(['blob',3,v[0]+v[2]/2,v[1]+v[3]/2,3.4,2])}
  if(t=='水岸'&&!mb&&(!M.crowd||!M.crowd.length))M.crowd=[[500,'船夫','idle'],[1300,'小販','idle'],[1900,'農夫','idle']];
 }
 M.td={tex:T.tex,paint,roads,objs,doors,pos,scatter:T.sc,line:P,mobs:mobs(mb),boss:boss(bs),vk:VK[o.ore]||null,ore:o.ore,auto:{st:o.st?1:0,v:o.v||0,c:o.c!=null?o.c:T.town?0:2,d:T.town?1:2,hb:o.hb||0,ct:RLV[n]>=120?['good','rare']:['common','good']}}}
/* ── 洞窟 ── */
const CP=[[[20,27],[20,21],[9,21],[9,11],[20,11],[20,6],[32,6],[32,16],[32,23]],[[20,27],[20,20],[30,20],[30,10],[18,10],[10,10],[10,18]],[[20,27],[20,18],[10,18],[10,9],[22,9],[32,9],[32,20]],[[20,27],[20,19],[9,19],[9,9],[30,9],[30,20]],[[20,27],[13,24],[8,17],[14,10],[24,8],[32,12],[31,21]]];
const CV={洞:{tex:{base:'cave',alt:'mine',road:'mine',wall:'wall'},sc:[['boulder',6,[0,1],.5,.85],['crystal',7,[0,1],.5,.95]],dark:.12},
 水洞:{tex:{base:'cave',alt:'stone',road:'mine',wall:'wall'},sc:[['boulder',6,[0,1],.5,.85],['crystal',8,[0,1],.55,1],['lotus',4,[3],.6,.8]],dark:.1,water:3},
 冰洞:{tex:{base:'snow',alt:'stone',road:'snow',wall:'wall'},sc:[['ice',14,[0,1],.55,1.05],['boulder',4,[0,1],.5,.8]],dark:.06,water:1},
 骨洞:{tex:{base:'cave',alt:'dirt',road:'mine',wall:'wall'},sc:[['bones',9,[0,1],.55,.9],['stele',4,[0,1],.6,.85],['boulder',4,[0,1],.5,.8]],dark:.14},
 焰洞:{tex:{base:'cave',alt:'lava',road:'mine',wall:'wall',water:'lava'},sc:[['lavarock',10,[0,1],.55,1],['boulder',5,[0,1],.5,.85]],dark:.08,water:3},
 水底:{tex:{base:'stone',alt:'grass',road:'stone',wall:'wall'},sc:[['reed',14,[0,1],.6,1],['boulder',8,[0,1],.5,.9],['crystal',6,[0,1],.5,.9]],dark:.06,tint:'rgba(20,80,150,.34)'}};
function caveMap(q){const[k,par,kind,o={}]=q,C=CV[kind],fx=H(k+'f')&1,M=MAP[k]||newMap(k,o.n||k,{bg:kind=='冰洞'?'snow':kind=='焰洞'?'volcano':kind=='水底'?'water':'cave',th:kind=='焰洞'?'fire':'mine',deco:'cave',bgm:'mine'});
 M.cave=1;if(o.m)M.mob=[];if(C.tint)M.tint=C.tint;const small=o.small||M.w<1800,P=(small?[[20,27],[20,20],[12,15],[20,8]]:CP[H(k)%CP.length]).map(([x,y])=>[fx?40-x:x,y]),paint=[['fill',4],['path',0,2,P]],r=Ink.rng(H(k)%6007+3);
 P.slice(1).forEach((p,i)=>{if(i%2==P.length%2||i==P.length-2)paint.push(['blob',0,p[0],p[1],3.6+r()*2.2,2.6+r()*1.4])});if(small)paint.push(['blob',0,20,9.5,9,5.6]);
 const ends=[];for(let b=0;b<(small?2:3);b++){const p=P[1+(r()*(P.length-1)|0)],a=r()*6.28,e=[Math.max(5,Math.min(34,p[0]+Math.cos(a)*9)),Math.max(5,Math.min(24,p[1]+Math.sin(a)*6))];paint.push(['path',0,1,[p,e]],['blob',0,e[0],e[1],2.8,2.1]);ends.push(e)}
 paint.push(['blob',1,12+r()*16,10+r()*10,2.6,1.6]);for(let w=0;w<(C.water||0);w++)paint.push(['blob',3,8+r()*24,8+r()*12,2.2+r()*1.6,1.2+r()*.8]);
 const E=P[P.length-1],kids=KID[k]||[],doors=[[P[0][0],28.6,par,MAP[par]&&MAP[par].cave?'往上':'出洞',back(k)]],objs=[],roads=[[P[0],[P[0][0],29]]];DOOR[k+'.in']=[P[0][0],26.4];
 kids.forEach((c,i)=>{const p=i?ends[(i-1)%ends.length]:[E[0],E[1]+(small?-3:0)];paint.push(['blob',0,p[0],p[1],3,2.4]);objs.push(['dug',p[0],p[1]+.3,1.7]);doors.push([p[0],p[1]+.2,c[0],'往下：'+nm(c[0]),enter(c[0]),into(c)]);DOOR[c[0]]=[p[0],p[1]+1.5]});
 M.td={W:40,H:30,lineT:0,dark:C.dark,tex:C.tex,line:P,paint,doors,objs,roads,pos:{},scatter:o.sword?[['swordrock',12,[0,1],.7,1],['boulder',6,[0],.5,.8]]:C.sc,mobs:mobs(o.m),boss:boss(o.boss),vk:VK[o.ore]||null,ore:o.ore,anim:1,in0:120,auto:{st:o.st||0,v:o.v||0,c:o.c||0,d:1,ct:RLV[rgOf(par)]>=120?['good','rare','epic']:['good','rare']}}}
/* ── 室內 ── */
const RM={藥鋪:[['counter',12,5.4],['shelf',4,4.4],['shelf',7.5,4.4],['shelf',17,4.4],['crate',20,4.8]],店:[['counter',12,5.4],['shelf',4.5,4.4],['crate',8,4.8],['barrel',17,4.8],['shelf',20,4.4]],宅:[['bed',4,5],['table',10,5.4],['screen',15,4.6],['shelf',20,4.4]],禪房:[['bed',4,5],['bed',9,5],['incense',14,5],['shelf',19.5,4.4]],殿:[['incense',12,5.2],['desk',12,7],['incense',7,5],['incense',17,5],['screen',20.5,4.6]],帳房:[['desk',12,5.4],['shelf',4.5,4.4],['shelf',8,4.4],['crate',17,4.8],['shelf',20,4.4]],練功:[['rack',5,4.8],['rack',19,4.8],['incense',12,5]],伙房:[['counter',6,5.2],['barrel',10,4.6],['table',15,5.6],['crate',19.5,4.6]],客房:[['bed',4,5],['table',9,5.4],['shelf',19,4.4],['screen',14,4.6]],屋:[['bed',4,5],['table',10,5.4],['shelf',19,4.4],['screen',15,4.6]],大堂:[['desk',12.5,5.4],['screen',6,4.6],['rack',20,4.8],['incense',9.2,5],['incense',16,5]],牢:[['cage',5,5.4],['cage',11,5.4],['cage',18,5.4],['torch',8,4.2],['torch',14.6,4.2]],靜室:[['incense',12,5.2],['screen',6,4.6],['shelf',18,4.4]],/* 室內不放房子圖（使用者 2026-12-10：鐵匠鋪裡面怎麼有房子）：原本的打鐵爐用的是鐵匠鋪外觀圖，改放淬火水桶 */鋪:[['counter',12,5.4],['barrel',5.4,4.8],['anvil',9,6.2],['rack',18,4.8]],酒樓:[['counter',5,5.2],['table',11,5.6],['table',16,5.6],['screen',20.5,4.6]],庫:[['shelf',4,4.4],['shelf',8,4.4],['crate',12,4.6],['barrel',14,4.6],['crate',16,4.8],['shelf',19.5,4.4]],艙:[['bed',4,5],['barrel',9,4.6],['crate',11,4.6],['table',15,5.4],['crate',19,4.6]]};
function roomMap(q){const[k,par,kind,o={}]=q,M=MAP[k]||newMap(k,o.n||k,{bg:kind=='庫'?'jail':'inn',th:'mine',deco:'beams',w:1400});
 const W=M.w>1800?34:24,Hh=15,cx=12,objs=[],doors=[],pos={},paint=[['rect',4,0,0,W,3],['rect',4,0,0,1,Hh],['rect',4,W-1,0,1,Hh],['rect',4,0,Hh-1,W,1],['rect',0,cx-2,Hh-2,4,2]],kids=KID[k]||[];if(o.m)M.mob=[];
 let F=(RM[kind]||RM.屋).map(f=>[f[0],f[1]*(W/24),f[2]]);(M.prop||[]).forEach((p,i)=>{if(p[0]=='bed'){const b=F.findIndex(v=>v[0]=='bed');pos[i]=b>=0?[F[b][1],F[b][2]]:[4,5];if(b>=0)F.splice(b,1)}else pos[i]=p[0]=='none'?[W-4.5,6.4]:[6+i*3,5.4]});
 const dx=[W-3.5,7.4,W-8.5,13.4];kids.forEach((c,i)=>{const x=dx[i%4],s=nm(c[0]).replace(nm(k),'').replace(/^.*(鐵衣司|府衙)/,'');paint.push(['rect',0,Math.round(x)-1,1,3,3]);F=F.filter(f=>Math.abs(f[1]-x)>2.6);doors.push([x,3.3,c[0],s||nm(c[0]),enter(c[0]),into(c)]);DOOR[c[0]]=[x,5]});
 for(const f of F)objs.push([f[0],f[1],f[2],1]);
 doors.push([cx,Hh-.8,par,'出門',back(k)]);DOOR[k+'.in']=[cx,Hh-2.6];
 M.td={room:1,W,H:Hh,tex:{base:kind=='牢'||kind=='庫'?'stone':'wood',wall:kind=='牢'||kind=='靜室'?'stone':'wood'},paint,line:[[2.6,9.5],[W-3.4,9.5]],objs,doors,pos,in0:Math.round(M.w*.45),scatter:[],mobs:mobs(o.m),boss:boss(o.boss),auto:{c:o.c||0,v:0,d:0,ct:['good','rare']}}}
/* 院落、街面、船、茶攤、異界 */
function yardMap(q){const[k,par,kind,o={}]=q,grove=kind=='林',M=MAP[k]||newMap(k,o.n||k,{bg:'yard'}),ship=kind=='船',only=ONLY[kind],W=34,Hh=22,objs=[],doors=[],pos={},kids=KID[k]||[],sh=M.w<1800,S=[[17,6.4],[8,6.4],[26,6.4],[30.5,6.4]];
 const paint=ship?[['fill',3],['rect',0,2,3,30,17]]:only?[]:(kind=='茶攤'||grove)?[['noise',1,5,2.4],['border',4,1,{s:[15,19]}],['rect',4,0,0,W,2]]:[['noise',1,4,2],['rect',4,0,0,W,2],['rect',4,0,0,1,Hh],['rect',4,W-1,0,1,Hh],['rect',4,0,Hh-1,15,1],['rect',4,20,Hh-1,W-20,1]],line=sh?[[4,16],[30,16]]:[[30,16.5],[4,16.5],[4,10],[30,10]];
 kids.forEach((c,i)=>{const s=S[i],p=bprop(c[0],c[2],c[3]);if(ship||p=='mouth'||c[2]=='庫'){objs.push(['dug',s[0],s[1],1.6]);doors.push([s[0],s[1],c[0],ship?'下船艙':'往下：'+nm(c[0]),enter(c[0]),into(c)])}else{objs.push([p,s[0],s[1],.92,nm(c[0])]);doors.push([s[0],s[1]+.45,c[0],nm(c[0]),enter(c[0]),into(c)])}DOOR[c[0]]=[s[0],s[1]+1.5]});
 let n0=kids.length;(M.prop||[]).forEach((p,i)=>{if(p[0]=='bed'||p[0]=='none'){p[0]=p[0]=='bed'?'house':'rack';pos[i]=S[Math.min(3,n0++)]}else pos[i]=[6+i*5,7]});
 if(!ship&&!only){const F=kind=='店面'?['house','house','stall']:kind=='街'?['house','mansion','stall']:grove?[]:(kind=='茶攤'||grove)?['tea','stall','hay']:o.b=='temple'?['temple']:['mansion','house','house'];for(let i=n0;i<3;i++)if(F[i-n0]){let b=F[i-n0];if(!DECO.has(b)&&kind!='茶攤'||UNIQ.has(b)&&objs.some(x=>x[0]==b))b='house';/* 同類型只留一間；裝飾只畫民宅（茶攤的茶棚就是它自己）（使用者 2026-12-07） */objs.push([b,S[i][0],S[i][1],.92])}}
 doors.push([17,ship?18.6:21.2,par,ship?'下船':'離開',only?null:back(k)]);DOOR[k+'.in']=[17,ship?17:19.4];
 M.td={W,H:Hh,tex:ship?{base:'wood',water:'water',road:'wood',alt:'wood'}:only?{base:'snow',alt:'stone',road:'snow'}:(kind=='茶攤'||grove)?{base:'grass',alt:'dirt',road:'road'}:{base:'stone',alt:'grass',road:'road',wall:'wall'},lineT:(kind=='茶攤'||grove)?2:0,paint,line,objs,doors,pos,in0:Math.round(M.w*.5),roads:ship||only?[]:[[[17,16.5],[17,21.5]]],scatter:ship?[['barrel',4,[0],.8,1],['crate',5,[0],.8,1]]:kind=='異界'?[['ice',10,[0,1],.6,1],['crystal',8,[0,1],.6,1]]:only?[]:grove?[['tree',22,[0,1],.85,1.2],['pine',8,[0,1],.85,1.15],['bush',10,[0,1],.7,1]]:(kind=='茶攤'||grove)?[['tree',8,[0,1],.8,1],['bush',8,[0,1],.7,1]]:[['tree',4,[1,0],.75,.95],['bush',6,[0,1],.7,.95],['lamp',4,[0,1],.85,.95],['barrel',2,[0],.8,1]],mobs:mobs(o.m),boss:boss(o.boss),auto:{c:o.c||0,v:0,d:0,ct:['good','rare']}}}
/* ── 產生 ── */
for(const n in R){REG[n]={n,grid:R[n].map(r=>r.map(c=>c[0]))};R[n].forEach((r,j)=>r.forEach((c,i)=>outdoor(n,i,j,c)))}
const OUT={林:yardMap,洞:caveMap,水洞:caveMap,冰洞:caveMap,骨洞:caveMap,焰洞:caveMap,水底:caveMap,院:yardMap,街:yardMap,店面:yardMap,船:yardMap,茶攤:yardMap,異界:yardMap,雲海:yardMap};
for(const q of I)(OUT[q[2]]||roomMap)(q);
/* ═══ TDGEN：給 data/pNN/maps_*.js 用的地圖產生 API ═══
   登記後延到 App.start 才一次產生（TDGEN.build），所以各資料檔的登記順序不限，也可以分在不同檔案。
   TDGEN.region(區名,[[格,...],...])　格＝[id,名稱,地形,怪,首領,{st,v 礦脈數,ore,c 寶箱,hb 草藥,ty 街型0~2,fill 空房外觀,folk 路人,slots 入口座標}]
   TDGEN.inner([[id,父圖,種類,{n 名稱,u 用途,m 怪,v 礦脈,c 寶箱,ore,b 外觀,boss,small,hidden 沒有入口（劇情用 Ex.enter 進）}],...])
   TDGEN.link(圖a,邊a,圖b,邊b)　邊＝n/s/w/e，雙向；走到圖 a 的那一邊就到圖 b 的那一邊
   TDGEN.mob(怪名,敵人id,每群數)　讓格子的「怪」欄可以寫這個名字（例：'野狗x3'）
   TDGEN.addDoor(既有手工圖,[格x,格y],子圖id)　在舊的手工地圖（青山礦區）上加入口
   TDGEN.after(函式)　全部產生完之後要再補改的地方（例如手工調整某張圖的物件）
   產生後：MAP[id].rg＝所屬區名、MAP[id].par＝小地圖的父圖、MAP[id].u＝用途說明 */
const TG={R:{},RO:[],I:[],L:{},D:[],A:[],built:0};
function tgGaps(grid,i,j,id){const g={};for(const[e,dx,dy]of[['w',-1,0],['e',1,0],['n',0,-1],['s',0,1]]){const r=grid[j+dy];g[e]=(r&&r[i+dx])||TG.L[id+':'+e]?1:0}return g}
function openEdge(k,e){const t=MAP[k]&&MAP[k].td;if(!t)return;const b=(t.paint||[]).find(p=>p[0]=='border');if(b){if(b[3][e])return;b[3][e]=e=='e'||e=='w'?GE:GN}t.roads=t.roads||[];const gp=GP[e],q=nearOn(t.line,gp);t.roads.push(e=='e'||e=='w'?[q,[q[0],gp[1]],gp]:[q,[gp[0],q[1]],gp]);delete t._g}
const TDGEN={
 region(n,rows){if(!TG.R[n])TG.RO.push(n);TG.R[n]=rows},
 inner(list){for(const q of list)TG.I.push(q)},
 link(a,da,b,db){TG.L[a+':'+da]=[b,db];TG.L[b+':'+db]=[a,da]},
 linkOf(k,e){return TG.L[k+':'+e]||null},
 mob(name,en,n){MN[name]=[en,n||2]},
 addDoor(k,at,c){TG.D.push([k,at,c])},
 after(f){TG.A.push(f)},
 get links(){return TG.L},regions:()=>TG.RO.slice(),rows:n=>TG.R[n],inners:()=>TG.I.slice(),
 get built(){return!!TG.built},
 build(){if(TG.built)return;TG.built=1;
  for(const q of TG.I){I.push(q);if(!ONLY[q[2]]&&!(q[3]&&q[3].hidden))(KID[q[1]]=KID[q[1]]||[]).push(q)}
  for(const n of TG.RO){const rows=TG.R[n],grid=rows.map(r=>r.map(c=>c&&c[0]));REG[n]={n,grid,own:1};rows.forEach((r,j)=>r.forEach((c,i)=>{if(!c)return;try{outdoor(n,i,j,c,tgGaps(grid,i,j,c[0]));MAP[c[0]].td._tg=1;MAP[c[0]].n=c[1];MAP[c[0]].rg=n;if(c[5]&&c[5].u)MAP[c[0]].u=c[5].u}catch(e){console.error('地圖 '+c[0]+' 產生失敗',e)}}))}
  for(const q of TG.I){const o=q[3]||{};try{(OUT[q[2]]||roomMap)(q);if(o.u)MAP[q[0]].u=o.u;if(o.n)MAP[q[0]].n=o.n;MAP[q[0]].par=q[1]}catch(e){console.error('小地圖 '+q[0]+' 產生失敗',e)}}
  for(const[k,at,c]of TG.D){const t=MAP[k]&&MAP[k].td,q=TG.I.find(v=>v[0]==c);if(!t||!q){console.warn('addDoor 失敗 '+k+'→'+c);continue}t.objs=t.objs||[];t.doors=t.doors||[];enterAt(q,at[0],at[1],t.objs,t.doors);dedupe(t.objs,bprop(c,q[2],q[3]),MAP[k].th);delete t._sc}
  for(const f of TG.A)try{f()}catch(e){console.error('TDGEN.after 失敗',e)}
  for(const key in TG.L){const i=key.lastIndexOf(':'),k=key.slice(0,i),e=key.slice(i+1),M=MAP[k];if(!M||!M.td){console.warn('連結的地圖不存在 '+k);continue}if(!M.td._tg)openEdge(k,e)}}};
window.TDGEN=TDGEN;
})();
