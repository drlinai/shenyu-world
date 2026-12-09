'use strict';
/* ═══ 第 2 期支線：2.6 支線／委託／通緝、2.7.2～2.7.3 機緣、2.10 感情線與夥伴、2.11 結局資料 ═══
   支線代理負責（DEV.md 17.1）。只改這個檔案；碰別人的 NPC 時，開機（DOMContentLoaded）往對話裡插選項，不改原檔。
   地圖、NPC 還沒做好時：互動點等地圖產生完（TDGEN.after）才登記，找不到地圖就換候選地圖或不登記；缺的 NPC 只在主控台 info 列一次（ev2d.missing()）。

   這個檔案登記的東西
   ─ 支線 P2Q01～P2Q17、P2Q20（P2Q18＝主線 B 的 P2E09a；P2Q19＝新勢力 2.4.1 劇情線 2，這裡不重做）。
     P2Q12 何洋在主線 C 的 X9 直接演，這裡只寫任務日誌與出洞後的客卿獎勵；P2Q13 麒麟鐵在主線 C 的 X5 沒寫 麒麟鐵 之前才由這裡接手。
   ─ 委託（2.6.2）：P2委-名冊（名冊抓捕，可重複）、P2委-收購死人谷（收購約）、P2委-傳訊、P2委-尋人、P2委-賭鬥、P2委-鑑寶、P2委-押運漕幫、P2委-押運神兵閣、
     P2委-礦蟲二層、P2委-礦蟲三層（P2Q10）、P2委-礦幫清剿。收購約資料 DB.contract：P2Q05（藥幫）、P2委約-死人谷。
   ─ 黑榜通緝（2.6.3）：P2W01～P2W09。抓人：接下後到出沒地的「通緝犯」互動點（或跟同名 NPC 說話選「亮出通緝令」）。
   ─ 機緣（2.7.2，kind:'chance'，被楊凌拿走＝taken）：P2C天意神刀、P2C行宮彩頭、P2C七寸劍、P2C冰刀、P2C冰霜靈芝、P2C麒麟靴、P2C火龍魚、P2C地圖、
     P2C麒麟鐵、P2C破甲飛刀、P2C天意真經、P2C水菩提、P2C觀星贓物。機緣本身的搶奪在各主線；這裡依主線寫的旗標判定誰拿到，並寫 2.7.3 替代發展。
   ─ 感情線（2.10）：池清瑤、方芸、葉霜遲、沈青梧、何書硯、段小蠻、姜天愛、崔鶯（接第 1 期 ev_c 的 P1C.ROM 系統：c_戀_<id>_1～4）；
     雲若第 2 期加開的關卡與「雲紋港邊的夜」；慧空結義、慧石陪練（夥伴線）。
   ─ 結局（2.11）：P2S01～P2S10、D-西郊 D-賀府 D-拒捕 D-行宮 D-溺水 D-泥鰍 D-冰封 D-罹難 D-觸手 D-修羅蛙 D-天狼衛 D-雙面暴露 D-私藏 D-驚醒 D-麒麟醒
     （D-慧悟併入第 1 期 D-夜襲，不登記；別人先登記過的 id 這裡不重登）。本檔自己觸發的：P2S03（降龍幫供奉、賀東風落網後）。

   寫的旗標（別人可以讀）
     P2Q01=輕活|挖礦|揭穿、李俊=結怨　　P2Q02=民團|幫派|拒絕、玩家民團、P2Q02護場（數字）　　P2Q03=接受|拒絕、世子幫太上長老、P2Q03出頭（數字）
     P2Q04=接受|內應|拒絕、巨靈門眼線=1、降龍幫供奉、巨靈門功勞（+200）　P2Q05=簽|履約|補差|違約、藥幫黑名單　P2Q06=交官|私吞|勒索、曾權倉庫
     P2Q07名冊（數字：抓過幾人）、P2Q07革職　P2Q08=訂|取、P2Q08取刀日　P2Q09=擊殺|被吞|放棄、鯰魚灣後門　P2Q10=全清|二層
     P2Q11=擊退|擒獲|分贓、漕幫委託數（數字，P2S07 用）　P2Q13=分成|獨吞|斷後、綿正東欠命　P2Q14=帶出|交官|交還、崔鶯夥伴、役獸術
     P2Q15=勸|反間|投戎、李狩=反間　P2Q16=賣|鑑寶|毒腺、純陽花配方　P2Q17=擂台|道歉|不理、李懷義部下伏筆　P2Q20=跟蹤|戒律院|不管、金六線索
     挖礦天數（數字：開服以來挖滿一個時辰的天數，P2S01 用）、天星門客卿、慧空結義、雲若港邊、楊凌缺:<機緣>、<機緣>持有者=玩家|楊凌|雲若…
     通緝：賀翔落網、劉武落網、曾權落網、祁三落網、銅十落網、銅十三落網、柳十七落網、覺嗔落網（殺了是 <名>死）、寒蟬劍
   讀別人的旗標：第1期結束、楊凌死／楊凌=死、巨靈門、溫空懸、賀東風落網／巨靈門=生擒、七寸劍持有者、行宮彩頭:<宗門>、天意神刀持有者、巨靈門功勞第一、
     冰霜靈芝、首位40、麒麟靴、火龍魚、銅四、地圖、麒麟鐵、賭鬥、天意真經、水菩提、揭發觀星、崔鶯、P2Q12、救張薑、港口、背雲若、讓功雲若、
     拉李懷義、李狩、神仙教、禹春春、剃度／出家、羅漢掛單、救羅漢、洞日（Sys2.Cave.day()）、人在洞裡（Sys2.Cave.inCave()）。 */
(()=>{
const F=k=>World.flag(k);
const S=(k,v)=>World.set(k,v);
const yangDead=()=>F('楊凌')=='死'||!!F('楊凌死')||!!(G&&G.yang&&G.yang.alive===0);
const yangName=()=>yangDead()?'雲若':'楊凌';
const dday=id=>{const s=G&&G.ev[id];return s&&({完成:1,放棄:1,自動:1})[s.s]?s.day:null};
const done=id=>dday(id)!=null;
const mapOk=id=>typeof MAP!='undefined'&&!!MAP[id];
const pick=(...ids)=>ids.find(mapOk)||null;
const rgOf=id=>{if(typeof MAP=='undefined')return'';let k=id,n=0;while(k&&MAP[k]&&!MAP[k].rg&&n++<6)k=MAP[k].par;return k&&MAP[k]?MAP[k].rg||'':''};
const cday=()=>{try{if(typeof Sys2!='undefined'&&Sys2.Cave)return Sys2.Cave.day();if(typeof EvB2!='undefined')return EvB2.caveDay()}catch(e){}return-1};
const inCave=()=>{try{if(typeof Sys2!='undefined'&&Sys2.Cave&&Sys2.Cave.inCave())return true}catch(e){}return!!F('_C2在洞')};
const member=f=>typeof Fac!='undefined'&&Fac.member(f);
const monkRH=()=>!!(F('剃度')||(member('羅漢寺')&&/出家|剃度/.test(String(((G.fac||{})['羅漢寺']||{}).monk||''))));
const fmt=w=>Pl.fmtMoney(w||0);
/* 對話外（互動點、公告牆）講話：講完收起對話框，不然畫面會一直卡著對話框 */
const say2=async(n,t)=>{await Dlg.line(n,t);if(!Dlg.depth)UI.hideSay()};
const MISS=new Set();
const need=id=>{if(!DB.T.npc[id])MISS.add(id);return!!DB.T.npc[id]};

/* ═══ 條件（名字都以 d2 開頭）═══
   d2洞日:a-b   洞日在 a～b 之間　　d2在洞   人在水麒麟洞裡　　d2雲紋   人在雲紋省府一帶 */
Cond.add(/^d2洞日:(-?\d+)-(\d+)$/,m=>{const d=cday();return d>=+m[1]&&d<=+m[2]});
Cond.add(/^d2在洞$/,()=>inCave());
Cond.add(/^d2掛單$/,()=>!!F('羅漢掛單')||member('羅漢寺'));
Cond.add(/^d2雲紋$/,()=>!!G&&/雲紋/.test(rgOf(G.map)+'|'+G.map));

/* ═══ 共用掛勾 ═══ */
/* 勢力好感：是成員就加貢獻，不是就記在旗標 好感:勢力 */
DB.hook('d2Fac',(f,n)=>{n=+n||0;if(member(f))Fac.addC(f,n,'支線');else S('好感:'+f,(+F('好感:'+f)||0)+n)});
DB.hook('d2Warp',async(map,x)=>{if(mapOk(map)&&DB.T.hook.warp)await DB.T.hook.warp(map,x)});

/* ═══ 物品、敵人、戰鬥（已經有人登記過就不重登）═══ */
const IT=o=>{if(!DB.T.item[o.id])DB.item(o)};
const ENM=o=>{if(!DB.T.enemy[o.id])DB.enemy(o)};
const BT=o=>{if(!DB.T.battle[o.id])DB.battle(o)};
IT({id:'百鍊赤金飛刀',name:'百鍊赤金飛刀',unit:'把',price:50000,knife:80,desc:'百鍊赤金打的飛刀，薄而沉。攻擊 80。學了飛刀術（流星飛刀、天意神刀）才用得上：不用裝備，身上有就能出手，每次用掉一把，先用攻擊最高的那種。'});
IT({id:'飛刀',name:'飛刀',unit:'把',price:500,knife:30,desc:'鐵牛打的普通飛刀，練手、救急都夠用。攻擊 30。學了飛刀術（流星飛刀、天意神刀）才用得上：不用裝備，身上有就能出手，每次用掉一把，先用攻擊最高的那種。'});
IT({id:'百格腰帶',name:'百格腰帶',price:5000,desc:'一百個皮格子的腰帶，飛刀一把一格，抽刀不用找。敏捷 +2。',eq:{slot:'acc',agi:2}});
IT({id:'鯰魚血',name:'鯰魚血',unit:'份',price:0,desc:'大鯰魚的血。喝下後一段時間不累積寒冷。'});
IT({id:'鯰魚肉',name:'鯰魚肉',unit:'塊',price:0,desc:'大鯰魚的肉，又腥又韌。'});
IT({id:'蟲蛹',name:'礦蟲蛹',unit:'個',price:3000,desc:'雲紋省府礦洞母巢裡掏出來的蟲蛹，藥鋪收來入藥。'});
IT({id:'省府通行令',name:'雲紋省府礦洞通行令',price:0,desc:'省府鐵衣司發的令牌，礦洞深層隨你進出。'});
IT({id:'火油帳',name:'崔濤的火油帳',price:0,desc:'一本油漬斑斑的帳冊：火油三十桶，從哪個碼頭上岸、存在誰的倉庫、交給誰，寫得清清楚楚。'});
IT({id:'寒蟬',name:'名劍「寒蟬」',price:0,desc:'大衍劍宗劍冢的名劍，劍身薄得能透光。二流輕劍：敏捷 +25、力量 +5、攻擊 60。照規矩要還給大衍劍宗；留著用，大衍劍宗就當你是同夥。',eq:{slot:'wield',str:5,agi:25,atk:60,look:'sword'}});/* 留下的寒蟬做成能裝備的二流劍（使用者 2026-12-09 D6） */
IT({id:'密信',name:'營地密信',price:0,desc:'上司交代要送到另一座營地的信，封蠟還熱著。'});
IT({id:'純陽花配方',name:'三百年純陽花丹方',price:0,desc:'死人谷秦長老拿修羅蛙毒腺換給你的丹方。寫明了三百年純陽花怎麼配藥、火候幾分。'});
IT({id:'百鍊赤金',name:'百鍊赤金',unit:'斤',price:50000,desc:'反覆鍛打過的赤金。'});

ENM({id:'名冊奸細',name:'名冊上的奸細',look:'thug',str:16,agi:12,hp:160,exp:300,skills:['e_hit','e_cut']});
ENM({id:'名冊奸細頭目',name:'巨靈門暗樁頭目',look:'天狼衛',str:26,agi:18,spi:6,hp:280,exp:700,skills:['e_cut','e_stab','e_charge'],elite:1});
ENM({id:'祁三',name:'「水鬼」祁三',look:'江岸水匪頭',lv:38,str:52,agi:40,spi:10,hp:900,exp:5000,skills:['e_cut','e_stab','e_charge'],boss:1});
ENM({id:'祁三水匪',name:'祁三的水匪',look:'漕幫惡徒',str:28,agi:20,hp:300,exp:500,skills:['e_cut','e_hit']});
ENM({id:'賀翔',name:'賀翔',look:'書生2',lv:30,str:30,agi:28,spi:12,hp:520,exp:2600,skills:['e_cut','e_stab'],boss:1});
ENM({id:'劉武',name:'「狂刀」劉武',look:'巨靈門外圍武者',lv:30,str:38,agi:22,spi:6,hp:560,exp:2200,skills:['e_cut','e_charge','e_roar'],boss:1});
ENM({id:'曾權',name:'曾權',look:'漕幫惡徒',lv:34,str:40,agi:28,spi:10,hp:700,exp:3200,skills:['e_cut','e_stab','e_charge'],boss:1});
ENM({id:'曾權打手',name:'曾權的打手',look:'thug',str:24,agi:16,hp:260,exp:400,skills:['e_hit','e_cut']});
ENM({id:'銅十',name:'銅十',look:'天狼衛',lv:40,str:60,agi:52,spi:20,hp:1400,exp:7000,skills:['e_cut','e_stab','e_poison'],boss:1});
ENM({id:'銅十三',name:'銅十三',look:'天狼衛',lv:46,str:84,agi:70,spi:36,hp:2600,exp:12000,skills:['e_cut','e_charge','e_roar'],boss:1});
ENM({id:'柳十七',name:'柳十七',look:'書生2',lv:42,str:58,agi:66,spi:24,hp:1500,exp:7500,skills:['e_stab','e_cut','e_charge'],boss:1});
ENM({id:'覺嗔',name:'惡僧覺嗔',look:'hn',lv:34,str:42,agi:22,spi:8,hp:600,exp:3600,skills:['e_hit','e_charge','e_roar'],boss:1});
ENM({id:'禹春春',name:'禹春春',look:'大嬸',lv:27,str:24,agi:30,spi:18,hp:600,exp:2600,skills:['e_stab','e_poison'],boss:1});
ENM({id:'海獅',name:'冰洞海獅',look:'巨型泥鰍',kind:'beast',lv:40,str:80,agi:40,spi:4,hp:2400,exp:4000,skills:['e_bite','e_charge']});
ENM({id:'礦蟲母巢',name:'礦蟲母巢',look:'b_queen',kind:'beast',lv:30,str:40,agi:16,spi:4,hp:1600,exp:4000,skills:['e_bite','e_poison'],boss:1});
ENM({id:'省府礦蟲',name:'省府礦蟲',look:'scorp',kind:'beast',lv:22,str:20,agi:18,spi:2,hp:180,exp:160,skills:['e_bite']});
ENM({id:'護場打手',name:'來砸場的幫眾',look:'thug',str:22,agi:16,hp:240,exp:360,skills:['e_hit','e_cut']});
ENM({id:'世子幫對頭',name:'對頭幫派的打手',look:'thug',str:20,agi:16,hp:220,exp:320,skills:['e_hit','e_cut']});
ENM({id:'伏路賊',name:'伏路的賊人',look:'手弩盜匪',str:30,agi:24,hp:340,exp:600,skills:['e_stab','e_cut']});
ENM({id:'李懷義',name:'李懷義',look:'m3',lv:40,str:56,agi:46,spi:20,hp:1300,exp:0,skills:['e_hit','e_charge']});

BT({id:'d2護場',title:'護場：砸場子的人',enemies:['護場打手','護場打手','護場打手'],lethal:false,flee:true,loseText:'你被掀翻在地，互助會的招牌被踩成兩半。'});
BT({id:'d2出頭',title:'替世子幫出頭',enemies:['世子幫對頭','世子幫對頭'],lethal:false,flee:true,loseText:'對頭把你打退，溫遊的臉色很難看。'});
BT({id:'d2賀翔供奉',title:'降龍幫的試招',enemies:['巨靈門外圍武者','巨靈門外圍武者'],lethal:false,flee:true});
BT({id:'d2曾權倉庫',title:'曾權的倉庫',enemies:['曾權打手','曾權打手'],lethal:false,flee:true,loseText:'打手把你扔出倉庫，火油味沾了一身。'});
BT({id:'d2名冊',title:'名冊抓捕',enemies:['名冊奸細','名冊奸細'],lethal:false,flee:true,loseText:'奸細翻牆跑了。'});
BT({id:'d2名冊頭目',title:'名冊抓捕：暗樁頭目',enemies:['名冊奸細頭目','名冊奸細'],lethal:false,flee:true,loseText:'暗樁頭目跳進水溝逃了。'});
BT({id:'d2大鯰魚',title:'鯰魚灣：大鯰魚',enemies:[Object.assign({},DB.T.enemy['大鯰魚']||EN['大鯰魚'],{str:70,agi:40,hp:900})],lethal:false,flee:false,loseText:'一張比門還大的嘴朝你合了下來……'});
BT({id:'d2母巢',title:'礦洞三層：母巢',enemies:['礦蟲母巢','省府礦蟲','省府礦蟲'],lethal:false,flee:true,loseText:'蟲潮湧上來，你只能往上層退。'});
BT({id:'d2祁三',title:'水鬼祁三',enemies:['祁三','祁三水匪','祁三水匪'],lethal:false,flee:true,loseText:'祁三一篙把你挑進江裡，等你爬上船，貨少了三箱。'});
BT({id:'d2斷後',title:'老礦洞：引開海獅',enemies:['海獅'],lethal:false,flee:true,loseText:'你被海獅拍進冰縫，好不容易才爬出來。'});
BT({id:'d2伏路',title:'送信路上的伏兵',enemies:['伏路賊','伏路賊'],lethal:false,flee:true,loseText:'伏兵搶不到信，罵罵咧咧地退了。你也耽誤了一個時辰。'});
BT({id:'d2李懷義',title:'擂台了斷：李懷義',enemies:['李懷義'],lethal:false,flee:false,loseText:'李懷義收了拳：「這筆帳，算你還了一半。」'});

/* ═══ 任務日誌 ═══ */
const Q=(id,name,giver,stages,reward)=>DB.quest({id,name,tab:'支線',giver,stages,reward});
Q('P2Q01','前任來當礦工','張妍',['張妍和男友李俊想在赤金礦謀一份輕鬆差事。替她安排、勸他們挖礦，或揭穿李俊','事情了結'],'張妍好感');
Q('P2Q02','玩家互助會','羅宇',['羅宇想在赤金礦成立玩家互助會。帶他去青山城鐵衣司登記民團、幫他自立幫派，或拒絕','自立幫派：護場三次（在赤金礦收礦廣場找羅宇）','互助會成立了'],'每月 30 斤赤金');
Q('P2Q03','世子幫太上長老','溫遊',['溫遊請你當世子幫的太上長老','替世子幫出頭三次（找溫遊）','了結'],'每月 3 顆蘊靈丹；溫遊好感');
/* 只有當內應的人這個任務會停在進行中：寫明不用再找賀翔，等結果（測試總表 85） */Q('P2Q04','降龍幫的供奉','賀翔',['你假意收下降龍幫的供奉，暗中當內應。不用再去找賀翔，等官府收拾降龍幫那天就有結果','了結'],'蘊靈丹，或功勞');
Q('P2Q05','奇花異草收購約','溫空懸',['簽下藥幫的收購約：預支五顆培元丹，出洞後二十天內交奇花異草五株（藥幫公所，或回來找溫空懸交貨）。少一株補兩千兩，一株都沒交賠五萬兩','了結'],'培元丹；溫空懸好感');
Q('P2Q06','火油的味道','（自己）',['溫府宴上那股火油味……去州府碼頭貨棧一帶找曾權的倉庫（溫府風波了結前）','拿到火油帳了。交給鐵衣司、私下轉賣火油，或拿去勒索曾權','了結'],'功勞或銀兩');
Q('P2Q08','訂製飛刀','鐵牛',['跟州府武市的鐵牛訂一批飛刀','等鐵牛打好（到期再去取，帶尾款）','完成'],'訂百鍊赤金飛刀：十把或二十把；訂普通飛刀：一百把，加一條百格腰帶');
DB.T.quest.P2Q08.prog=s=>s.stage==1&&G.flags.P2Q08=='訂'?`訂的是${G.flags._d2刀種=='赤金'?'百鍊赤金飛刀 '+G.flags._d2刀數+' 把':'普通飛刀一百把（送百格腰帶）'}。第 ${G.flags.P2Q08取刀日} 天起可以取，尾款 ${Pl.fmtMoney(+G.flags._d2尾款||0)}`:'';
Q('P2Q09','鯰魚灣的舊仇','秦末',['秦末要回天元河鯰魚灣，宰了當年吞過他的大鯰魚。到鯰魚灣的河灣邊找那條魚','了結'],'大量經驗；後門路線');
Q('P2Q10','省府礦洞的礦蟲','雲紋省府鐵衣司',['清剿雲紋省府礦洞二、三層的礦蟲（公告牆接「礦蟲清剿」委託），擊殺三層母巢','完成'],'500 兩、蟲蛹、通行令');
/* 擊殺進度（使用者 2026-12-06：打怪任務都要寫打了幾隻）：跟著現在接著的那張委託 */
/* 護場、出頭三次：寫做了幾次（使用者 2026-12-06：打怪任務都要寫打了幾隻） */
DB.T.quest.P2Q02.prog=s=>G.flags.P2Q02=='護場'?`護場 ${Math.min(3,+G.flags.P2Q02護場||0)}／3`:'';
DB.T.quest.P2Q03.prog=s=>G.flags.P2Q03=='接受'?`出頭 ${Math.min(3,+G.flags.P2Q03出頭||0)}／3`:'';
DB.T.quest.P2Q10.prog=s=>{const id=s.stage?'P2委-礦蟲三層':'P2委-礦蟲二層';return Bounty.state(id)=='接下'?Bounty.progress(id).txt:''};
Q('P2Q11','押船到蘇洋','曹俊雄',['替漕幫押一船貨，從雲紋港口順天元河南下，經亭江城到蘇洋渡口（兩天水路）','了結'],'300 兩；漕幫好感');
Q('P2Q12','天星門的何洋','何洋',['何洋被觀星書院打斷雙腿，求你帶他出洞並作證','了結'],'天星門好感；天星門客卿');
Q('P2Q13','老礦洞的麒麟鐵','綿正東',['老礦洞第三層有麒麟鐵，還有一頭海獅守著。同挖分成、獨吞，或留下斷後','了結'],'麒麟鐵；綿正東好感');
Q('P2Q14','崔鶯','崔鶯',['崔鶯求你帶她出洞，她不想回崔家當工具','了結'],'崔鶯好感');
Q('P2Q15','真臥底還是假臥底','李狩',['李狩找你商量：要不要真的去當臥底','了結'],'李狩好感');
Q('P2Q16','死人谷的秦長老','秦長老',['秦長老收奇花異草、請人鑑寶，還想要修羅蛙毒腺','了結'],'銀兩、蘊靈丹、死人谷好感');
Q('P2Q17','李懷義的帳','李懷義',['李懷義堵住你要「算帳」。擂台了斷、道歉送丹，或不理他','了結'],'李懷義好感');
Q('P2Q20','深夜的送信人','了因',['了因說深夜有人往寺外送信。跟蹤送信人、告訴戒律院，或不管','了結'],'功德；羅漢寺線索');

/* ═══════════════ 支線 ═══════════════
   接法：跟發布者說話時多一個選項（開機插進對話，見檔尾 opt()）；發布者是地圖代理還沒登記的 NPC 時，選項插不進去（ev2d.missing() 列得出來）。 */

/* ── P2Q01 張妍與李俊（赤金礦；第 1 期結束後）── */
DB.dialog('d2_P2Q01',`
# start
旁白：收礦廣場邊站著一對年輕男女，女的手上纏著新磨出來的水泡。她看見你，愣了一下。
張妍：……真的是你？遊戲裡那個天天陪我刷副本的人。我認得你說話的口氣。
張妍：我跟阿俊被扔到這礦上，鎬子都拿不穩。你在這兒混得開，能不能幫我們找份輕鬆點的活？
旁白：她身後的李俊沒說話，只是盯著你，眼神陰沉沉的。
? 「帳房缺個記帳的，我去打聲招呼。」（塞二兩給帳房管事；她不用下礦，但升級會很慢；她會繼續跟李俊在一起） [money>=2000] {time +60} -> easy
? 「在這裡，挖礦才是升級最快的路。我教你們。」（陪他們挖一下午，你也有經驗；她會繼續跟李俊在一起） -> mine
? 看著李俊：「你男朋友好像不太想看見我。」（當面點破李俊：張妍會因此跟他分開；李俊會記恨你） [spi>=20] -> expose
? 「我自己也忙，你們再找別人吧。」 -> end
# easy
旁白：你跟帳房管事說了幾句好話，又塞了點碎銀子。張妍當天就坐進了帳房，不用再下礦。
張妍：謝謝你。……跟以前一樣，你總是先替別人想。
系統：張妍輕鬆了，可帳房裡沒有經驗可拿，她升級會很慢。
! flag P2Q01=輕活; fav 張妍 +15; money -2000; mem 張妍 替她在帳房找了差事; quest P2Q01 start; quest P2Q01 done
-> end
# mine
旁白：你帶他們下了礦洞，從握鎬的姿勢教起：腰要沉、手腕要鬆、聽岩紋的聲音下鎬。挖了一下午，兩個人的手都磨破了。
張妍：（喘著氣笑）原來你就是這樣升上去的……好，我挖。
李俊：（悶聲）挖就挖。
! flag P2Q01=挖礦; fav 張妍 +8; fav 李俊 +3; time +180; exp 1h; quest P2Q01 start; quest P2Q01 done
-> end
# expose
我：你從剛才就一直在看我的手和兵器。不是吃醋——你在估我的斤兩。
李俊：（臉色一變，隨即笑了）你想多了。妍妍，我們走。
旁白：張妍回頭看了你一眼，什麼也沒說。你注意到李俊轉身時，袖口繡著一個很小的記號：一朵雲托著一座山。
! flag P2Q01=揭穿; flag 李俊=結怨; fav 張妍 +5; mem 李俊 被你當眾揭穿; mem 張妍 你揭穿了李俊; quest P2Q01 start; quest P2Q01 done
旁白：（李俊記恨上你了。）
`);
DB.dialog('d2_李俊',`
# start
@if flag:李俊=結怨 -> hate
李俊：妍妍的事謝了。礦上苦，咱們都是熬日子的人。
? 洞察 [?skill:洞察] {call insight 李俊} -> start
? 偷看面板 {call view 李俊} -> start
? 離開 -> end
# hate
李俊：（擦著鎬子，頭也不抬）有些帳，我會記著的。
? 洞察 [?skill:洞察] {call insight 李俊} -> hate
? 偷看面板 {call view 李俊} -> hate
? 離開 -> end
`);

/* ── P2Q02 羅宇的玩家互助會（P2E02 之後）── */
DB.dialog('d2_P2Q02',`
# start
羅宇：上回罷工的事，我想通了。跟人硬碰，不如自己抱團。
羅宇：我想在這赤金礦弄個玩家互助會——礦上的玩家最多：新來的玩家有人帶、受了欺負有人出頭。你肯不肯幫一把？
羅宇：不管走哪條路，往後兄弟們挖的赤金，每個月分你三十斤。
羅宇：登記民團，跑一趟鐵衣司就成；自己立幫，得先陪我護三天場子，一天一趟，護完了這一帶才認這塊招牌。
? 「去鐵衣司登記成民團，名正言順。」（跑一趟鐵衣司，羅宇好感 +15；每月三十斤赤金） {time +120} -> militia
? 「登記什麼？自己立幫，誰不服打到服。」（要護場三次；護完羅宇好感 +20、青山城名聲 +5；每月三十斤赤金） -> gang
? 「這事我不摻和。」 -> no
# militia
旁白：你陪羅宇跑了一趟青山城鐵衣司。老趙翻了翻名冊，蓋了印：「民團歸鐵衣司節制，出了事先找你們。」
羅宇：成了！往後兄弟們挖的赤金，每個月分你三十斤，算是謝禮。
! flag P2Q02=民團; flag 玩家民團; fav 羅宇 +15; quest P2Q02 start; quest P2Q02 stage 2; quest P2Q02 done
-> end
# gang
羅宇：（眼睛一亮）好！不過招牌一掛出去，青山城那幾個幫派肯定來砸場。到時候……
我：到時候我來。
系統：在赤金礦找羅宇「護場」，打退三次來砸場的人（一天一次）。
! flag P2Q02=護場; fav 羅宇 +5; quest P2Q02 start; quest P2Q02 stage 1
-> end
# no
羅宇：……行，人各有志。
! flag P2Q02=拒絕
旁白：（互助會的事你推掉了，羅宇不會再拿這件事來找你。）
`);
DB.dialog('d2_P2Q02護場',`
# start
旁白：互助會的招牌剛在赤金礦掛上，礦道口就湧進來一群拿棍子的人。
! battle d2護場
@if flag:_勝=0 -> lose
旁白：砸場子的人被你一個個扔了出去。羅宇在後頭帶著玩家們叫好。
! call dAdd P2Q02護場 1; call dDay _d2護場日; exp 1h
@if flag:P2Q02護場>=3 -> ok
-> end
# ok
羅宇：三次了，沒人敢再來。互助會站住腳了！往後每個月三十斤赤金，少不了你的。
! flag P2Q02=幫派; flag 玩家民團; fav 羅宇 +20; rep 青山城 +5 玩家互助會; quest P2Q02 stage 2; quest P2Q02 done
-> end
# lose
旁白：你被打退了，招牌也被踩裂。羅宇扶你起來：「明天再來。」
! call dDay _d2護場日
`);

/* ── P2Q03 溫遊請你當世子幫太上長老（P2E02 結交溫遊後；P2E04a 之前）── */
DB.dialog('d2_P2Q03',`
# start
@if flag:_a2榜首 -> again
溫遊：（難得沒擺架子）我想過了。世子幫缺一個鎮得住場子的人。
-> ask
# again
溫遊：（難得沒擺架子）上回在礦上說的事，你想好了沒？
# ask
溫遊：你來當太上長老。每個月三顆蘊靈丹，我親自送。只有一個條件——幫裡有事，你得出頭。
? 「行。」（先拿三顆蘊靈丹，以後每月再三顆；替世子幫出頭三次） -> yes
? 「我不當誰家的打手。」（溫遊好感 −5） -> no
# yes
溫遊：痛快！（把三顆蘊靈丹拍進你手裡）丹先給你。幫裡有事我再來找你。
系統：替世子幫出頭三次（找溫遊，一天一次）。
! flag P2Q03=接受; flag 世子幫太上長老; item yunling +3; fav 溫遊 +15; quest P2Q03 start; quest P2Q03 stage 1
-> end
# no
溫遊：（臉一沉，又笑了）也好。省得我爹說我亂拉人。
! flag P2Q03=拒絕; fav 溫遊 -5
旁白：（太上長老的位子你推掉了，溫遊不會再提這件事。）
`);
DB.dialog('d2_P2Q03出頭',`
# start
溫遊：城東那幫人又在武市搶我們的攤位，你去讓他們長長記性。
! battle d2出頭
@if flag:_勝=0 -> lose
溫遊：（拍手）這才像話！
! call dAdd P2Q03出頭 1; call dDay _d2出頭日; fav 溫遊 +3; exp 1h
@if flag:P2Q03出頭>=3 -> ok
-> end
# ok
溫遊：三回了，往後武市沒人敢惹世子幫。你這太上長老，名副其實。
! quest P2Q03 stage 2; quest P2Q03 done
-> end
# lose
溫遊：（冷哼）丟人。明天再去。
! call dDay _d2出頭日
`);

/* ── P2Q04 賀翔請你當降龍幫供奉（第 1 期結束後；P2E04d 之前）── */
DB.dialog('d2_P2Q04',`
# start
賀翔：（關上門）明人不說暗話。降龍幫缺供奉，我出十顆蘊靈丹，往後每個月再一顆。
賀翔：要做的事不多，偶爾替幫裡看看貨、擋擋人。你只要點頭。
旁白：他說「看貨」的時候，下意識瞥了一眼窗外北方。
賀翔：這碗飯好吃。不過話說在前頭，哪天出了事，誰也保不了誰。
? 「成交。」（真的收下供奉；降龍幫要是被官府抄了，你一定會被供出來，直接走到坐牢的結局；敏捷 60 以上，押解時有機會逃走） -> yes
? 「成交。」（假意收下，暗中當內應；等官府收拾降龍幫那天，鐵衣司記你一功） -> spy
? 「我不替來路不明的人辦事。」（賀翔好感 −10） -> no
# yes
賀翔：好！你是自己人了。
系統：你成了降龍幫的供奉。降龍幫背後是巨靈門——你成了巨靈門的外圍。
! flag P2Q04=接受; flag 降龍幫供奉; flag 巨靈門眼線=1; item yunling +10; camp 戎 +10; fav 賀翔 +20; quest P2Q04 start; quest P2Q04 done
旁白：（降龍幫的供奉名冊上從此有你的名字。巨靈門要是被官府連根拔起，你也脫不了干係。）
-> end
# spy
賀翔：好！你是自己人了。
旁白：你把十顆蘊靈丹收進懷裡，臉上笑著，心裡記下了他瞥向北方的那一眼。
系統：你假意當了供奉。不用再去找賀翔，等官府收拾降龍幫那天，你知道的事就是功勞。
! flag P2Q04=內應; flag 降龍幫供奉; item yunling +10; fav 賀翔 +10; quest P2Q04 start
-> end
# no
賀翔：（笑容不變）可惜了。
! flag P2Q04=拒絕; fav 賀翔 -10
旁白：（賀翔不會再來找你談供奉的事了。）
`);
DB.event({id:'P2Q04-下獄',kind:'visit',pre:'P2E04d',gap:0,hour:8,req:'flag:P2Q04=接受,!flag:P2Q04結',start:'d2_P2Q04下獄'});
DB.dialog('d2_P2Q04下獄',`
# start
@if flag:P2Q04結 -> end
@if flag:賀東風落網 -> come
@if flag:巨靈門=生擒 -> come
@if flag:巨靈門=擊殺 -> come
! flag P2Q04結
-> end
# come
旁白：天還沒亮，門被一腳踹開。四個鐵衣捕快堵在門口，手裡的鎖鏈嘩啦作響。
捕快：降龍幫供奉，巨靈門同黨。賀東風已經招了，名冊上有你的名字。跟我們走。
? 伸出雙手 -> jail
? 趁押解時找機會逃走 -> run
# jail
! flag P2Q04結; ending P2S03
-> end
# run
@if agi>=60 -> away
旁白：你剛撞開一個捕快，脖子上就被套上了第二道鎖鏈。
! flag P2Q04結; ending P2S03
-> end
# away
旁白：押解的車經過西郊石橋時，你撞斷車欄跳進了河裡。等捕快們追到下游，只撿到一件濕透的外衣。
系統：你逃了。鐵衣司的黑榜上多了你的畫像。
! flag P2Q04結; flag 降龍幫逃犯; bounty crime 鐵衣 1; camp 戎 +10
`);

/* ── P2Q05 溫空懸的奇花異草收購約（P2E04a 溫府宴起；P2E11 出航前簽）── */
DB.dialog('d2_P2Q05',`
# start
溫空懸：藥幫托我問一句。洞裡的奇花異草，外頭有錢都買不到。
溫空懸：簽個約：藥幫先預支你五顆培元丹，出洞後二十天內交五株奇花異草。
溫空懸：少一株，照市價每株兩千兩補給藥幫；一株都沒交，就是違約，要賠五萬兩，以後藥幫不跟你做生意。
溫空懸：進不進得了洞是你的事，貨照樣要交。
? 簽約（先拿五顆培元丹；出洞後二十天內交五株，交不出來最多賠五萬兩） -> sign
? 「我考慮看看。」 -> end
# sign
溫空懸：好。貨交到藥幫公所或交給我都行。
! call d2P2Q05簽; fav 溫空懸 +5; quest P2Q05 start
`);
if(DB.T.contract&&!DB.T.contract.P2Q05)DB.contract({id:'P2Q05',name:'奇花異草收購約（藥幫）',who:'藥幫',adv:{peiyuan:5},give:{cat:'奇花異草',items:['奇花異草'],n:5,price:2000000},pen:50000000,
 due:{pre:'P2E11',gap:20},black:30,ok:'flag P2Q05=履約; call d2Fac 藥幫 30; fav 溫空懸 +10; quest P2Q05 stage 1; quest P2Q05 done',
 short:'flag P2Q05=補差; quest P2Q05 stage 1; quest P2Q05 done',fail:'flag P2Q05=違約; call d2P2Q05罰; quest P2Q05 fail'});
DB.hook('d2P2Q05簽',async()=>{S('P2Q05','簽');if(DB.T.contract&&DB.T.contract.P2Q05)await Fx.run('contract sign P2Q05');else Inv.give('peiyuan',5)});
/* 完全不交：照 2.8.8 補預支物市價 ×2＝5 萬兩（培元丹藥幫價每顆 5000 兩）。系統已經照物品價扣過一筆，這裡補足差額；補不出來記帳，留在黑名單直到還清。 */
/* 違約金（5 萬兩）由收購約本身照 pen 扣、記欠款、跳視窗；這裡只記黑名單（測試總表 86：原本跳兩個金額不同的視窗） */
DB.hook('d2P2Q05罰',async()=>{S('藥幫黑名單',1)});
DB.hook('d2還藥幫',async()=>{const owe=+F('欠款:藥幫')||0;if(!owe){UI.toast('你不欠藥幫錢');return}const p=Math.min(owe,G.p.money);if(!p){UI.toast('身上沒錢');return}
 G.p.money-=p;UI.hud();const r=owe-p;S('欠款:藥幫',r||undefined);if(!r){S('藥幫黑名單',undefined);if(G.p2&&G.p2.black)G.p2.black['藥幫']=G.cal.day}UI.toast(r?`還了 ${fmt(p)}，還欠 ${fmt(r)}`:'藥幫的欠款還清了','gold')});

/* ── P2Q06 火油的味道（精神≥60；P2E04a 溫府宴起；P2E04e 完成前）── */
DB.event({id:'P2Q06-火油',kind:'visit',pre:'P2E04a',gap:1,hour:7,req:'spi>=60,!flag:P2Q06,!node:P2E04e',start:'d2_P2Q06起'});
DB.dialog('d2_P2Q06起',`
# start
@if flag:P2Q06 -> end
旁白：你一早醒來，鼻子裡還是那股味道——溫府宴上，崔濤經過你身邊時，袍角帶著一絲很淡的火油味。
旁白：火油是管制的東西。一個鐵衣捕頭身上，不該有這個味道。
系統：去長河州府碼頭貨棧一帶，找找火油存在哪裡。巨靈門的案子一結，這批火油就沒人追了。
! flag P2Q06=查; quest P2Q06 start
`);
DB.dialog('d2_P2Q06倉',`
# start
旁白：貨棧最裡頭有一間掛著曾記招牌的倉庫，門縫裡飄出的火油味濃得嗆鼻。兩個打手守在門口。
? 闖進去 -> fight
? 先不要 -> end
# fight
! battle d2曾權倉庫
@if flag:_勝=0 -> lose
旁白：倉庫裡整整齊齊碼著三十桶火油。帳桌抽屜裡有一本帳：崔濤分三次運來，收貨人寫的是「曾權」。
! item 火油帳; flag 曾權倉庫; quest P2Q06 stage 1
-> pick
# lose
旁白：你被打手扔了出來。倉庫門重新鎖上了。
-> end
# pick
? 帶著帳本去鐵衣司（有經驗；這案子記你一功，還能多揪出一個通緝犯） -> give
? 把火油偷偷轉賣給黑市（一桶四十兩，共一千二百兩；壞事） -> sell
? 拿帳本去找曾權談談（敲他五百兩；壞事，曾權會記恨） -> black
# give
旁白：鐵衣司連夜封了倉庫。帳本上的名字，成了這案子的另一條線。
! flag P2Q06=交官; call facContrib 鐵衣司 +40 火油帳; call dAdd 巨靈門功勞 60; exp 3h; bounty post P2W03; quest P2Q06 done
-> end
# sell
旁白：黑市的人連夜把火油搬走了，三十桶，一桶四十兩。
! flag P2Q06=私吞; money +1200000; karma -30; quest P2Q06 done
-> end
# black
曾權：（盯著帳本看了很久）……五百兩。帳本給我，今天的事你沒來過。
! flag P2Q06=勒索; flag 曾權記恨; money +500000; karma -20; quest P2Q06 done
`);

/* ── P2Q07 名冊抓捕（P2E04e 拿到名冊起，可重複；P2E13 完成為止）──
   公告牆「名冊抓捕」：接下時抽一個名字和出沒地（長河州府內城的舊地圖），到那裡找人。 */
const ROSTER=['錢六指','孟老蔫','郭大嘴','裘三','邢瘸腿','董二麻','韋七','蔡鐵頭','祝小乙','歐陽牛','杜九','苗二狗','宋長腿','鄒石','柯老四','胡麻子','嚴五','梁小刀','龐大','秦瞎子',
 '簡六','衛黑子','蘇老鬼','包大頭','湯十一','程啞巴','雷三炮','聶蛇','岳小七','龍老八'];
const ROSTER_MAPS=['爛泥巷','爛泥巷口','州府南門碼頭','州府碼頭貨棧','漕幫分舵','西郊山谷','礦石市','武市街','長河州府街','州府官宅區'];
DB.hook('d2RosterPick',()=>{const used=String(F('_d2名冊用')||'').split('|').filter(Boolean);const L=ROSTER.filter(n=>!used.includes(n));
 const ms=ROSTER_MAPS.filter(mapOk);if(!L.length||!ms.length){S('_d2名冊結',1);return}
 const n=L[Math.floor(Math.random()*L.length)],m=ms[Math.floor(Math.random()*ms.length)];S('_d2名冊',n);S('_d2名冊地',m);S('_d2名冊結',undefined);
 UI.sysQueue('名冊抓捕',`名冊上的「${n}」，最近在「${(MAP[m]||{}).n||m}」一帶出沒。有些是巨靈門的小頭目，比較難打。`)});
DB.dialog('d2_名冊',`
# start
旁白：你照著名冊上的畫像對了半天——就是他，{flag:_d2名冊}。他也看見了你，手往腰後一摸。
? 動手 -> fight
? 再等等 -> end
# fight
! call dRoll 30 _d2頭目
@if flag:_d2頭目=1 -> boss
! battle d2名冊
-> after
# boss
! battle d2名冊頭目
# after
@if flag:_勝=0 -> lose
旁白：{flag:_d2名冊}被你按在地上，嘴裡還在罵。
? 押回鐵衣司（賞二十兩） -> catch
? 就地格殺（賞十兩，經驗多一些；壞事） -> kill
? 收他兩百兩，放他走（壞事；有三成機會被查到，鐵衣司的人會被革職） -> free
# catch
! call d2Roster catch
-> end
# kill
! call d2Roster kill
-> end
# free
! call d2Roster free
-> end
# lose
旁白：他翻過牆頭跑了。他還會回這一帶，再來守著吧。
`);
DB.hook('d2Roster',async kind=>{const n=F('_d2名冊');const used=String(F('_d2名冊用')||'').split('|').filter(Boolean);used.push(n);S('_d2名冊用',used.join('|'));
 S('_d2名冊結',1);S('_d2名冊地',undefined);World.set('P2Q07名冊',(+F('P2Q07名冊')||0)+1);
 if(kind=='catch'){await Fx.run('call facContrib 鐵衣司 +20 名冊抓捕; exp 1.5h; money +20000; call dAdd 巨靈門功勞 20');}
 else if(kind=='kill'){await Fx.run('call facContrib 鐵衣司 +10 名冊抓捕; exp 2.5h; money +10000; karma -5; call dAdd 巨靈門功勞 10');}
 else{Pl.money(200000);Pl.karma(-20);if(Math.random()<.3){const was=member('鐵衣司');S('P2Q07革職',1);if(was&&Fac.leave)Fac.leave('鐵衣司');if(!was)Pl.camp('朝廷',-10);await UI.sys(`收錢放人的事被查出來了。${was?'你被鐵衣司革了職。':'你不是鐵衣司的人，革不了你的職，可鐵衣司在你名下記了一筆：朝廷名聲 −10。'}`)}}
 if(used.length>=ROSTER.length)S('_d2名冊完',1)});

/* ── P2Q08 鐵牛的飛刀（第 1 期結束後就有；不限期）──
   百鍊赤金飛刀每把 50 兩，先付一半；普通飛刀一百把共 50 兩，送百格腰帶。工期 3 天；加價一倍趕工 1 天（使用者 2026-12-07：打造都等 1～3 天）；自帶赤金（每把五兩）減價三成。 */
DB.hook('d2Knife',async()=>{if(F('P2Q08')=='訂'){UI.toast('上一批還沒打好');return}
 const kind=await UI.ask('訂製飛刀','<p>鐵牛：「百鍊赤金飛刀，一把五十兩，薄、沉、準。普通飛刀便宜，一百把五十兩，再送你一條百格腰帶。」</p>',[['百鍊赤金飛刀',1],['普通飛刀一百把（送百格腰帶）',2],['再想想',0]]);if(!kind)return;
 let n=100,price=50000;if(kind==1){n=await UI.ask('幾把？','<p>一把 50 兩，先付一半。</p>',[['十把（500 兩）',10],['二十把（1000 兩）',20],['算了',0]]);if(!n)return;price=n*50000}
 const way=await UI.ask('工期','<p>鐵牛：「照規矩三天。急的話加一倍工錢，明天就給你。自己帶赤金來，一把五兩，工錢減三成。」</p>',[['等三天',1],['加價一倍，明天拿',2],kind==1?['自帶赤金（每把 5 兩赤金），減三成',3,Inv.count('ore2')<n*5]:null,['算了',0]].filter(Boolean));if(!way)return;
 if(way==2)price*=2;if(way==3)price=Math.round(price*.7);const first=Math.round(price/2);if(G.p.money<first){UI.toast('錢不夠付訂金');return}
 if(way==3)Inv.take('ore2',n*5);Pl.money(-first);S('P2Q08','訂');S('_d2刀種',kind==1?'赤金':'普通');S('_d2刀數',n);S('_d2尾款',price-first);S('P2Q08取刀日',G.cal.day+(way==2?1:3));
 if(!G.quests.P2Q08)Quest.act('P2Q08','start');Quest.act('P2Q08','stage',1);await say2('鐵牛',`訂金收了。第 ${F('P2Q08取刀日')} 天來取，尾款 ${fmt(price-first)}。`)});
DB.hook('d2KnifeGet',async()=>{const due=+F('P2Q08取刀日')||0;if(G.cal.day<due){await say2('鐵牛',`還沒好。第 ${due} 天再來。`);return}
 const owe=+F('_d2尾款')||0;if(G.p.money<owe){await say2('鐵牛',`尾款 ${fmt(owe)}，錢帶夠了再來。`);return}Pl.money(-owe);
 const n=+F('_d2刀數')||0;if(F('_d2刀種')=='赤金')Inv.give('百鍊赤金飛刀',n);else{Inv.give('飛刀',n);Inv.give('百格腰帶',1)}
 S('P2Q08','取');S('_d2刀種',undefined);S('_d2刀數',undefined);S('_d2尾款',undefined);Quest.act('P2Q08','done');
 await say2('鐵牛','（把一捆刀往櫃上一放）試試手。刀不好，你回來砸我招牌。')});

/* ── P2Q09 秦末與鯰魚灣的大鯰魚（P2E07 結識秦末後）── */
DB.dialog('d2_P2Q09',`
# start
@if flag:知曉後門 -> told
秦末：你聽過天元河鯰魚灣那條大鯰魚沒有？剛進這遊戲那天，我讓牠整個吞了，在牠肚子裡待了半個時辰。
秦末：那條魚還在。我想回去宰了牠——一個人不敢。你陪不陪？
秦末：對了，我是讓一股暗流沖出來的。那底下通到哪裡，我到現在都說不清。
-> ask
# told
秦末：鯰魚灣那條大鯰魚，上回喝酒跟你講過吧？就是牠把我吞了，害我從冰窟裡爬出來。
秦末：那條魚還在。我想回去宰了牠——一個人不敢。你陪不陪？
# ask
? 「走，替你報仇。」（去鯰魚灣打大鯰魚；打輸會被吞進去，死不了） -> yes
? 「一條魚而已，算了吧。」 -> no
# yes
秦末：好！天元河下游的鯰魚灣，河灣最渾的那一段就是牠的窩。
! flag P2Q09=接; quest P2Q09 start
-> end
# no
秦末：……也是。
! flag P2Q09=放棄
旁白：（秦末不會再提鯰魚灣的事了。）
`);
DB.dialog('d2_P2Q09魚',`
# start
旁白：河灣的水渾得像泥漿。水面忽然鼓起一個大包，一條比漁船還長的黑影慢慢浮了上來。
? 動手 -> fight
? 退回岸上（這件事就算了，以後不會再有機會） -> give
? 先離開 -> end
# give
! flag P2Q09=放棄; quest P2Q09 fail
-> end
# fight
! battle d2大鯰魚
@if flag:_勝=0 -> eaten
旁白：大鯰魚翻著白肚浮在水面上。秦末站在船頭大笑，笑著笑著眼眶就紅了。
系統：你在魚腹附近摸到一股往下吸的暗流——水底下有一條通往深處的水道。
! flag P2Q09=擊殺; flag 鯰魚灣後門=1; fav 秦末 +40; call dLv 3; quest P2Q09 done
-> end
# eaten
旁白：黑暗。腥臭。你被一股巨力拖著往下沉，再往下……然後被一道冰冷的暗流狠狠吐了出去。
@if d2洞日:1-9 -> door
旁白：暗流把你沖回鯰魚灣的淺灘，渾身是黏液。秦末跳下船把你拖上岸，手還在抖。
秦末：活著就好……活著就好。
旁白：可你記得清清楚楚：那條魚肚子後面，連著一條往深處去的水道。
! flag P2Q09=被吞; flag 鯰魚灣後門=1; quest P2Q09 done
-> end
# door
旁白：暗流盡頭透著一點藍光——是水麒麟洞的冰。這條魚的窩，就是洞的後門。
系統：鯰魚灣的後門現在你知道了。要偷渡入洞，回鯰魚灣潛下去（六品之身入洞會驚醒水麒麟）。
! flag P2Q09=被吞; flag 鯰魚灣後門=1; quest P2Q09 done
`);

/* ── P2Q10 雲紋省府礦洞的礦蟲（人到雲紋省府起；不限期）：委託「礦蟲清剿」二層、三層，三層要殺母巢 ── */
const bugKills=()=>{const K=G.stats.kills||{};let s=0;for(const k in K){const e=DB.T.enemy[k];const n=(e&&e.name)||(typeof EN!='undefined'&&EN[k]?EN[k].n:k);if(/礦蟲/.test(n)&&!/母巢|蟲王|蟲后/.test(n))s+=K[k]}return s};
DB.hook('d2BugBase',()=>{S('_d2蟲基',bugKills())});
const bugGot=()=>Math.max(0,bugKills()-(+F('_d2蟲基')||0));
DB.dialog('d2_母巢',`
# start
旁白：礦洞三層的盡頭，岩壁上糊滿了半透明的蟲卵，正中間一團東西一鼓一鼓地蠕動——母巢。
? 燒了它 -> fight
? 先退 -> end
# fight
! battle d2母巢
@if flag:_勝=0 -> end
旁白：母巢炸開一灘黃水，四周的蟲卵一個接一個癟了下去。
! flag _d2母巢; exp 1h
`);

/* ── P2Q11 曹俊雄：替漕幫押船到蘇洋渡口（P2E03 名額消息傳開後）。原本台詞說「辦三件事換漕幫名額」，程式沒有發名額，照使用者 2026-12-07 拿掉這個說法 ── */
DB.dialog('d2_P2Q11',`
# start
曹俊雄：幫裡缺能打的押船人。押一船貨去蘇洋渡口，從雲紋港口發船，順天元河南下，經亭江城，水路兩天。往後委託板上有漕幫的押運單，多跑幾趟，幫裡會記得你。
曹俊雄：天元河上最近不太平，有個叫「水鬼」祁三的，專劫漕船。三百兩，你接不接？
? 「接。」（三百兩；路上要過兩天，可能遇到水匪） -> go
? 「改天吧。」 -> end
# go
旁白：船出了雲紋港口，順流而下。第二天傍晚，過了亭江城，河面上的蘆葦盪裡忽然撐出三條快船。
祁三：（站在船頭，濕淋淋的頭髮貼在臉上）留下貨，人可以游回去。
? 拔刀（打一場；打輸貨被劫，只拿一百兩） -> fight
? 「貨分你一半，大家都好交代。」（不用打，照拿三百兩；善惡 −50） -> split
# split
祁三：（咧嘴一笑）懂事。
旁白：一半的貨上了祁三的船。你在帳上寫「遇匪，損失過半」，曹俊雄看了很久，什麼也沒說。
! flag P2Q11=分贓; karma -50; money +300000; call d2Arrive
-> end
# fight
! battle d2祁三
@if flag:_勝=0 -> lose
祁三：（捂著肩膀退到船舷）好身手……
? 讓他滾（漕幫好感 +10） -> drive
? 綁了送官（漕幫好感 +15；他是黑榜通緝犯，之後可以交給府衙或鐵衣司領賞金，2600 兩起） -> catch
# drive
旁白：祁三翻身跳進河裡，轉眼就沒了影子。
! flag P2Q11=擊退; fav 曹俊雄 +10; call d2Fac 漕幫 10; money +300000; call d2Arrive
-> end
# catch
旁白：你把祁三捆在桅桿上，一路押到蘇洋渡口。
! flag P2Q11=擒獲; fav 曹俊雄 +15; call d2Fac 漕幫 15; money +300000; call d2CatchDirect P2W04; call d2Arrive
-> end
# lose
旁白：你被一篙挑進河裡。等你爬上船，三箱貨沒了。船好歹是到了。
! flag P2Q11=擊退; money +100000; call d2Arrive
`);
DB.hook('d2Arrive',async()=>{World.set('漕幫委託數',(+F('漕幫委託數')||0)+1);S('P2Q11結',1);Quest.act('P2Q11','done');Clock.skipTo(G.cal.day+2,9);
 /* 押到就停在蘇洋（巡查 2026-12-08：原本寫搭船回出發的碼頭，人卻還站在原地，天數也對不上） */
 await UI.sys('貨交到了蘇洋渡口，已經是兩天後的早上。你人在蘇洋州府，要回雲紋可以坐驛車或船。');if(MAP['蘇洋主街'])await Fx.run('call e5go 蘇洋主街 900')});

/* ── P2Q12 何洋（主線 C 的 X9 直接演；這裡只接出洞後的客卿獎勵，見檔尾 sync）── */

/* ── P2Q13 綿正東：老礦洞的麒麟鐵（洞日 3；主線 C 還沒寫 麒麟鐵 時才出現）── */
DB.dialog('d2_P2Q13',`
# start
旁白：老礦洞第三層，幾個礦幫弟子圍著一道泛青光的礦脈。綿正東看見你，鬆了口氣。
綿正東：來得正好。這道脈是麒麟鐵，八十年才見一次天日。可這洞裡住著一頭海獅，鎬子聲一響，牠就會從冰縫裡鑽出來。
綿正東：你幫我們引開牠、一起挖，挖出來的對半分。
? 「一起挖，對半分。」（麒麟鐵二十五兩，升兩級） -> share
? 「這道脈，我自己挖。」（麒麟鐵五十兩，升四級；綿正東和礦幫會恨你） -> take
? 「你們挖，我去斷後。」（要打海獅；只分到十兩麒麟鐵，不升級，但綿正東欠你一條命） -> rear
? 「我還有事。」 -> end
# share
旁白：你們輪流下鎬，一邊挖一邊盯著冰縫。海獅冒頭兩次，都被你一鎬敲了回去。
! flag P2Q13=分成; flag 麒麟鐵=分; item ore4 +25; fav 綿正東 +15; call dLv 2; quest P2Q13 start; quest P2Q13 done
-> end
# take
綿正東：（臉色鐵青）……好，好。礦幫記住你了。
旁白：你一個人把整道脈挖空了，海獅被鎬子聲驚出來，你邊打邊挖，好不容易才把牠逼回冰縫。
! flag P2Q13=獨吞; flag 麒麟鐵=玩家; item ore4 +50; fav 綿正東 -30; call d2Fac 礦幫 -20; call dLv 4; quest P2Q13 start; quest P2Q13 done
-> end
# rear
旁白：你故意弄出最大的聲響，把海獅引進了另一條岔道。
! battle d2斷後
旁白：等你甩掉海獅回來，礦脈已經挖空了。綿正東把一小包麒麟鐵塞進你手裡。
綿正東：這條命，礦幫欠你的。這包麒麟鐵你收著，算是一點心意。
! flag P2Q13=斷後; flag 綿正東欠命; flag 麒麟鐵持有者=綿正東; flag 麒麟鐵=綿正東; item ore4 +10; fav 綿正東 +40; call d2Fac 礦幫 20; quest P2Q13 start; quest P2Q13 done
`);

/* ── P2Q14 崔鶯（洞日 8 留了活口；出洞前）── */
DB.event({id:'P2Q14-崔鶯',kind:'visit',pre:'P2E10',gap:9,req:'flag:崔鶯=生,!flag:P2Q14,!node:P2E11',start:'d2_P2Q14'});
DB.dialog('d2_P2Q14',`
# start
@if flag:P2Q14 -> end
旁白：營地角落，被捆著手的崔鶯一直不說話。等四下沒人，她才開口，聲音很低。
崔鶯：出了洞，他們會把我送回崔家。在崔家，我跟那些獸沒兩樣——用得上就養著，用不上就宰了。
崔鶯：帶我出去。別讓任何人知道。我會記得這份情。
? 「好。出洞以後，你就是自由的。」（崔鶯好感 +20） -> keep
? 「你是戎族的人。我得把你交給鐵衣司。」（鐵衣司的人記貢獻 100） -> iron
? 「天狼衛的人，還給天狼衛。」（戎族那邊會記住你） -> rong
# keep
旁白：出洞那天，你把她裹在自己的斗篷裡，混在傷員中間上了船。
崔鶯：（看著你很久）……你跟他們不一樣。
! flag P2Q14=帶出; flag 崔鶯夥伴; fav 崔鶯 +20; mem 崔鶯 帶她出洞，沒交給任何人; quest P2Q14 start; quest P2Q14 done
-> end
# iron
崔鶯：（閉上眼睛）……我就知道。
! flag P2Q14=交官; flag 崔鶯=下獄; call facContrib 鐵衣司 +100 押解崔鶯; quest P2Q14 start; quest P2Q14 done
旁白：鐵衣司的人當天就把崔鶯帶走了。（她關進了鐵衣司大牢，你不會再見到她。）
-> end
# rong
旁白：你趁夜把她送到戎營外。崔鶯走進火光裡時，回頭看了你一眼，眼神比冰還冷。
! flag P2Q14=交還; flag 崔鶯=回崔家; camp 戎 +20; quest P2Q14 start; quest P2Q14 done
旁白：（崔鶯回了崔家，你不會再見到她了。）
`);

/* ── P2Q15 李狩：要不要真去當臥底（P2E11 完成後；第 3 期第一個節點前）── */
DB.event({id:'P2Q15-李狩',kind:'visit',pre:'P2E11',gap:1,hour:19,req:'!flag:P2Q15,!flag:李狩死',start:'d2_P2Q15'});
DB.dialog('d2_P2Q15',`
# start
@if flag:P2Q15 -> end
旁白：李狩拎著兩壺酒找上門，一屁股坐下，半天才開口。
@if flag:李狩=臥底 -> said_spy
@if flag:李狩=勸 -> said_stop
李狩：洞裡銅九倒數那會兒，我膝蓋軟了一下，差點就站起來。不知道是誰看見了，現在戎族那邊竟有人遞話給我。
-> ask
# said_spy
李狩：照你說的，洞裡我站起來了。那一套，我裝得太像了，連我自己都快信了。現在戎族那邊還有人遞話給我。
-> ask
# said_stop
李狩：洞裡要不是你按住我，我就站起來了。可那一下膝蓋動了，還是有人看見了。現在戎族那邊竟有人遞話給我。
# ask
李狩：你說，我是老老實實回去當捕快挖礦，還是……乾脆真去當這個臥底？
? 「回鐵衣司當捕快，挖礦升級，別再碰那條線。」（李狩好感 +10） -> safe
? 「我替你牽線鐵衣司，讓你名正言順當反間。」（李狩好感 +15，朝廷那邊記你一筆） -> double
? 「戎族給得起的，趙國給不起。」（戎族那邊記你一筆；壞事） -> rong
# safe
李狩：（長出一口氣）也對。命要緊。
! flag P2Q15=勸; fav 李狩 +10; quest P2Q15 start; quest P2Q15 done
-> end
# double
李狩：（盯著你）你是說真的？……好。這條命，就押在你身上了。
! flag P2Q15=反間; flag 李狩=反間; fav 李狩 +15; camp 朝廷 +5; quest P2Q15 start; quest P2Q15 done
-> end
# rong
李狩：（愣了很久，把酒壺放下）……這話，我當沒聽過。
! flag P2Q15=投戎; camp 戎 +10; karma -20; quest P2Q15 start; quest P2Q15 done
`);

/* ── P2Q16 死人谷秦長老（P2E13 第 2 天回到雲紋起；不限期）── */
DB.dialog('d2_P2Q16',`
# start
秦長老：（眯著眼打量你的包袱）洞裡出來的？奇花異草我收，價錢公道。
秦長老：另外，我聽說你們這種人看得見東西的底細。幫我鑑寶，一件一百兩。要是有修羅蛙的毒腺……那我拿一張好丹方跟你換。
? 賣奇花異草 [?has:奇花異草] {call d2SellHerb} -> start
? 替他鑑寶（一天一次） [?!flag:_d2鑑寶日] {call d2Appraise} -> start
? 拿修羅蛙毒腺換丹方 [?has:修羅蛙毒腺,!flag:純陽花配方] -> gland
? 離開 -> end
# gland
秦長老：（雙手捧過毒腺，聞了又聞）好東西！三百年純陽花的丹方，拿去。這方子，死人谷外沒幾個人見過。
! item 修羅蛙毒腺 -1; item 純陽花配方; flag 純陽花配方; flag P2Q16=毒腺; call d2Fac 死人谷 20; item yunling +2; quest P2Q16 done
-> start
`);
/* 簽了藥幫收購約還把奇花異草賣（或換）給死人谷＝違約：照「一株都沒交」結算（罰 5 萬兩、黑名單）。P2E13 返程的秦長老估價（ev2_c c2Herbs）也走這裡。回傳 false＝玩家不賣了 */
DB.hook('d2HerbBreach',async()=>{if(F('P2Q05')!='簽')return true;const con=G.p2&&G.p2.con&&G.p2.con.P2Q05,got=con&&con.got||0;
 const c=await UI.ask('收購約',`<p>你和藥幫簽了收購約。把奇花異草賣給死人谷就是違約：藥幫照「一株都沒交」算，${got?'已經交的 '+got+' 株不算數也不退，':''}罰 5 萬兩，列入黑名單（還清欠款前不跟你做生意）。</p>`,[['照樣賣（違約）',1],['算了',0]]);if(!c)return false;
 S('P2Q05','違約');if(con){con.got=0;await Fx.run('contract settle P2Q05')}return true});
/* 秦長老的收價：一株 2000 兩，搭過收貨棚、套出他底價的多一成（跟 P2E13 返程估價同價） */
const herbPrice=()=>Math.round(2000000*(World.flag('收貨棚')?1.1:1));
DB.hook('d2SellHerb',async()=>{const n=Inv.count('奇花異草');if(!n)return;
 if(!(await DB.T.hook.d2HerbBreach()))return;
 const c=await UI.ask('賣奇花異草',`<p>你有 ${n} 株。秦長老一株給 ${fmt(herbPrice())}${World.flag('收貨棚')?'（你知道他的底價，多一成）':''}。</p>`,[['全賣',n],['賣一株',1],['不賣了',0]]);if(!c)return;
 Inv.take('奇花異草',c);Pl.money(herbPrice()*c);S('P2Q16',F('P2Q16')||'賣');if(!G.quests.P2Q16)Quest.act('P2Q16','start');UI.toast('賣了 '+c+' 株','gold')});
DB.hook('d2Appraise',async()=>{S('_d2鑑寶日',G.cal.day);Clock.advance(60,'鑑寶');const lv=10+Math.floor(Math.random()*60);
 if(Pl.st('spi')>=lv){Pl.money(100000);S('P2Q16',F('P2Q16')||'鑑寶');if(!G.quests.P2Q16)Quest.act('P2Q16','start');await say2('秦長老',`（看你說得頭頭是道）年份、產地都對。一百兩，拿去。`)}
 else await say2('旁白',`這株藥的面板一片模糊——你的精神不夠（要 ${lv}）。秦長老擺擺手：「看不出就算了，不收你錢。」`)});

/* ── P2Q17 李懷義來算帳（拉他去取水菩提的人；P2E11 完成後）── */
DB.event({id:'P2Q17-李懷義',kind:'visit',pre:'P2E11',gap:1,hour:10,req:'flag:拉李懷義=1,!flag:P2Q17',start:'d2_P2Q17'});
DB.dialog('d2_P2Q17',`
# start
@if flag:P2Q17 -> end
旁白：你剛出門，就被李懷義堵在巷子裡。他一條胳膊還吊著繃帶。
李懷義：寒潭那天，你拉我去搶水菩提，差點把我這條命搭進去。這筆帳，今天得算。
? 「上擂台，打完就兩清。」（打贏李懷義好感 +20，打輸 +5） -> fight
? 「是我對不住你。」（送三顆蘊靈丹，李懷義好感 +10） [has:yunling>=3] -> sorry
? 不理他，繞路走（李懷義好感 −10） -> ignore
# fight
! battle d2李懷義
@if flag:_勝=0 -> lose
李懷義：（躺在地上喘了半天，忽然笑了）服了。你這個朋友，我交了。
! flag P2Q17=擂台; flag 李懷義部下伏筆; flag 李懷義=和; fav 李懷義 +20; quest P2Q17 start; quest P2Q17 done
-> end
# lose
李懷義：（收拳）一半的帳，算你還了。
! flag P2Q17=擂台; flag 李懷義=和; fav 李懷義 +5; quest P2Q17 start; quest P2Q17 done
-> end
# sorry
李懷義：（掂了掂丹藥）……算你有良心。
! item yunling -3; flag P2Q17=道歉; flag 李懷義=和; fav 李懷義 +10; quest P2Q17 start; quest P2Q17 done
-> end
# ignore
李懷義：（在你背後喊）沒種！
! flag P2Q17=不理; flag 李懷義=敵; fav 李懷義 -10; quest P2Q17 start; quest P2Q17 done
`);

/* ── P2Q20 了因：深夜往寺外送信的人（羅漢寺掛單期間）── */
DB.dialog('d2_P2Q20',`
# start
了因：（壓低聲音）施主……不，師兄。這幾夜我挑水時，總看見有人從後牆翻出去，懷裡揣著信。
了因：我一個火工僧，說了也沒人信。你……能不能替我看看？
? 「今晚我跟去看看。」（要熬半夜，有經驗） -> follow
? 「這事該報戒律院。」（寺裡更信任你） -> report
? 「寺裡的事，少管。」 -> no
# follow
旁白：子時，一道灰影翻過後牆。你遠遠跟著，一路跟到城南的當鋪後門。開門的人低聲叫了一句「金六爺」。你把當鋪的位置報給了羅漢寺，這件事就交給寺裡去查了。
! time +120; flag P2Q20=跟蹤; flag 金六線索; call d2Fac 羅漢寺 20; exp 1h; quest P2Q20 start; quest P2Q20 done
-> end
# report
旁白：戒律院的首座聽完，只點了點頭：「知道了。」第二天，後牆多了兩個值夜的武僧。
! flag P2Q20=戒律院; call d2Fac 羅漢寺 30; quest P2Q20 start; quest P2Q20 done
-> end
# no
了因：……是，是我多嘴了。
! flag P2Q20=不管
`);

/* ═══════════════ 委託（2.6.2）═══════════════
   board 寫區名；本期新區的區名由地圖代理決定，這裡先寫設計書的名字，地圖產生後（TDGEN.after）再把名字含「雲紋／蘇洋／羅漢城／文昌」的真正區名補進去。 */
const RG={雲紋:['雲紋省府'],蘇洋:['蘇洋州府'],羅漢:['羅漢城'],文昌:['文昌鎮'],營地:['罹難谷口營地'],長河:['長河州府內城'],亭江:['亭江城']};
const C=o=>DB.bounty(Object.assign({kind:'委託',auto:1,repeat:1,level:'八品'},o));
const BD={};const bd=(id,...k)=>{BD[id]=k};
C({id:'P2委-名冊',name:'名冊抓捕',giver:'長河鐵衣司',board:RG.長河.slice(),level:'九品～下八品',cond:'node:P2E04e,!node:P2E13,!flag:_d2名冊完',
 desc:'何秋白名冊上的巨靈門奸細，一人一張單。接下才告訴你名字和出沒地點。活捉賞二十兩，格殺賞十兩；收錢放人，有三成機會被查到，鐵衣司的人會被革職。',
 need:{cond:'flag:_d2名冊結',get text(){return G&&F('_d2名冊')?`目標：${F('_d2名冊')}${F('_d2名冊結')?'（已處理）':''}`:''}},reward:{text:'活捉二十兩、格殺十兩（當場入帳）；鐵衣司的人另記貢獻'},onTake:'call d2RosterPick'});
bd('P2委-名冊','長河');
if(DB.T.contract&&!DB.T.contract['P2委約-死人谷'])DB.contract({id:'P2委約-死人谷',name:'奇花異草收購約（死人谷）',who:'死人谷',adv:{yunling:3},give:{cat:'奇花異草',items:['奇花異草'],n:2,price:2000000},due:{pre:'P2E11',gap:20},black:30,
 ok:'call d2Fac 死人谷 10',fail:'call d2Fac 死人谷 -20'});
C({id:'P2委-收購死人谷',name:'收購約・死人谷',giver:'死人谷秦長老',board:RG.雲紋.slice(),repeat:0,cond:'flag:第1期結束,!node:P2E11',
 desc:'死人谷預支三顆蘊靈丹，出洞後二十天內交奇花異草兩株，交貨後另給四百兩謝禮。少一株照市價每株兩千兩補；一株都沒交，要賠預支丹藥市價的兩倍，三十天內死人谷不跟你做生意。',
 need:{cond:'contract:P2委約-死人谷=履約',text:'出洞後到公告牆或秦長老處交貨（任務面板・收購約）'},reward:{money:400000,text:'交貨後的謝禮'},onTake:'contract sign P2委約-死人谷'});
bd('P2委-收購死人谷','雲紋');
C({id:'P2委-傳訊',name:'傳訊',giver:'營地上司',board:RG.營地.slice(),cond:'d2在洞',days:1,
 desc:'今天之內把密信送到雪谷暗河的神宗營地。路上可能有伏兵。',need:{cond:'flag:_d2傳訊到',text:'送到神宗營地'},reward:{exp:'1h'},onTake:'call d2MsgTake'});
bd('P2委-傳訊','營地');
C({id:'P2委-尋人',name:'尋人',giver:'各宗營地',board:RG.營地.slice(),cond:'d2在洞',days:2,
 desc:'有弟子在洞裡走散了，兩天內把人找回來。活要見人、死要見屍。',need:{cond:'flag:_d2尋人到',get text(){return G&&F('_d2尋人地')?'最後見到的地方：'+((MAP[F('_d2尋人地')]||{}).n||F('_d2尋人地')):''}},reward:{fx:'item yunling +1',text:'蘊靈丹 1 顆'},onTake:'call d2SeekTake'});
bd('P2委-尋人','營地');
C({id:'P2委-賭鬥',name:'賭鬥',giver:'擂台莊家',board:RG.雲紋.concat(RG.營地),level:'不限',cond:'flag:第1期結束',
 desc:'押注切磋：押多少，打贏就贏多少，打輸就賠多少。接下就上台，打完當場結清，不用回公告牆。',need:{cond:'flag:_d2賭鬥完',text:'上台打一場'},reward:{text:'押注的錢'},onTake:'call d2Bet'});
bd('P2委-賭鬥','雲紋','營地');
C({id:'P2委-鑑寶',name:'鑑寶',giver:'藥行、神兵閣、黑市',board:RG.雲紋.concat(RG.蘇洋,['藥行街']),level:'不限',cond:'flag:第1期結束',
 desc:'用看面板的本事鑑定真偽與年份（精神要夠）。每件五十到五百兩；鑑錯了要賠同樣的數目（例：這件值一百兩，鑑錯就賠一百兩）。鑑完當場結清，不用回公告牆。',need:{cond:'flag:_d2鑑完',text:'鑑一件'},reward:{text:'照物品等級'},onTake:'call d2Jianbao'});
bd('P2委-鑑寶','雲紋','蘇洋');
C({id:'P2委-押運漕幫',name:'押運・漕幫貨船',giver:'漕幫',board:RG.長河.concat(RG.亭江),cond:'flag:第1期結束',
 desc:'替漕幫押一船貨到下游，一趟一百兩，要走兩個時辰。路上可能遇到劫匪，打退另加五十兩。常替漕幫跑船的人，總舵會記得。',need:{cond:'flag:_d2押運到',text:'押到'},reward:{money:100000,fx:'call dAdd 漕幫委託數 1'},onTake:'call d2Escort 漕幫'});
bd('P2委-押運漕幫','長河','亭江');
C({id:'P2委-押運神兵閣',name:'押運・神兵閣兵器車',giver:'神兵閣',board:RG.蘇洋.slice(),cond:'flag:第1期結束',
 desc:'押一車兵器走官道，一趟一百五十兩，要走兩個時辰。路上可能遇到劫匪，打退另加五十兩。',need:{cond:'flag:_d2押運到',text:'押到'},reward:{money:150000,fx:'call d2Fac 神兵閣 3'},onTake:'call d2Escort 神兵閣'});
bd('P2委-押運神兵閣','蘇洋');
C({id:'P2委-礦蟲二層',name:'礦蟲清剿・省府礦洞二層',giver:'雲紋省府鐵衣司',board:RG.雲紋.slice(),repeat:0,cond:'flag:第1期結束',
 desc:'清掉省府礦洞二層的礦蟲三十隻。鐵衣司的人另記貢獻 40。',need:{cond:()=>bugGot()>=30,get text(){return G?`礦蟲 ${Math.min(30,bugGot())}／30`:''}},
 reward:{money:150000,exp:'1h',fx:'call facContrib 鐵衣司 +40 礦蟲清剿; flag P2Q10=二層; quest P2Q10 stage 1'},onTake:'call d2BugBase; quest P2Q10 start'});
C({id:'P2委-礦蟲三層',name:'礦蟲清剿・省府礦洞三層與母巢',giver:'雲紋省府鐵衣司',board:RG.雲紋.slice(),repeat:0,cond:'flag:P2Q10=二層',
 desc:'清掉三層礦蟲二十隻，燒了母巢。另給蟲蛹十個、省府通行令，運氣好再開一個白箱；鐵衣司的人另記貢獻 60。',need:{cond:()=>bugGot()>=20&&!!F('_d2母巢'),get text(){return G?`礦蟲 ${Math.min(20,bugGot())}／20；母巢${F('_d2母巢')?'已除':'未除'}`:''}},
 reward:{money:350000,exp:'2h',fx:'call facContrib 鐵衣司 +60 礦蟲全清; item 蟲蛹 +10; item 省府通行令; flag P2Q10=全清; call d2WhiteChest; quest P2Q10 done'},onTake:'call d2BugBase'});
bd('P2委-礦蟲二層','雲紋');bd('P2委-礦蟲三層','雲紋');
C({id:'P2委-礦幫清剿',name:'礦蟲清剿・礦幫',giver:'礦幫會館',board:['會館街','赤金礦'],level:'九品',cond:'flag:第1期結束',
 desc:'礦洞裡的礦蟲又多了，殺三十隻，在哪裡殺都算。',need:{kill:['scorp',30]},reward:{money:250000,exp:'1.5h',fac:['礦幫',5]}});

DB.hook('d2WhiteChest',async()=>{if(Math.random()<.3&&DB.T.chest&&DB.T.chest['白箱']&&DB.T.hook.openChest)await DB.T.hook.openChest('白箱')});
DB.hook('d2MsgTake',()=>{S('_d2傳訊到',undefined);S('_d2傳訊起',G.t);Inv.give('密信',1,true)});
DB.hook('d2Msg',async()=>{if(!Inv.count('密信'))return;if(Math.random()<.3){await say2('旁白','冰稜後面閃出兩個人影，直衝你懷裡的信來！');const r=await Fight.start('d2伏路');if(!r.win)Clock.advance(60,'伏擊')}
 Inv.take('密信',1);const h=Math.floor((G.t-(+F('_d2傳訊起')||G.t))/60);const ev=Math.max(0,6-h);S('_d2傳訊到',1);World.set('護衛評價',(+F('護衛評價')||0)+ev);
 await say2('神宗弟子',`（拆開信看了一眼）收到了。${ev?`比預定早了 ${ev} 個時辰，辛苦。`:'晚是晚了點，總算送到。'}`)});
const SEEK=['雪原東南','雪原北','雪原東','老礦洞二層','雪谷','冰天雪原'];
DB.hook('d2SeekTake',()=>{const L=SEEK.filter(mapOk);S('_d2尋人到',undefined);S('_d2尋人地',L.length?L[Math.floor(Math.random()*L.length)]:undefined);if(!L.length)S('_d2尋人到',1)});
DB.hook('d2Seek',async()=>{S('_d2尋人地',undefined);S('_d2尋人到',1);
 if(Math.random()<.7)await say2('旁白','冰縫底下縮著一個凍得發紫的年輕弟子。你把他拉上來，揹回了營地。');
 else{await say2('旁白','雪堆裡露出一截衣角。人已經沒氣了，你取下他的腰牌，帶回營地。');Pl.karma(2)}});
DB.hook('d2Bet',async()=>{S('_d2賭鬥完',undefined);const st=await UI.ask('押注','<p>莊家：「押多少？贏了照數拿，輸了照數賠。」</p>',[['十兩',10000],['五十兩',50000],['一百兩',100000],['不押了',0]]);
 if(!st||G.p.money<st){if(st)UI.toast('錢不夠');S('_d2賭鬥完',1);return}
 const r=await Fight.start({id:'d2賭鬥',title:'賭鬥',enemies:[G.p.lv>=40?'劉武':'巨靈門外圍武者'],lethal:false,flee:false,loseText:'你被打下擂台，押的錢歸了對方。'});
 Pl.money(r.win?st:-st);S('_d2賭鬥完',1);UI.toast(r.win?'贏了 '+fmt(st):'輸了 '+fmt(st),r.win?'gold':'');/* 錢當場結清，委託直接算完成，不用再回公告牆（測試總表 163） */if(Bounty.state('P2委-賭鬥')=='接下')await Bounty.finish('P2委-賭鬥')});
DB.hook('d2Jianbao',async()=>{S('_d2鑑完',undefined);const lv=10+Math.floor(Math.random()*80),pay=Math.round((50+lv*5.5)/10)*10*1000;Clock.advance(60,'鑑寶');
 const c=await UI.ask('鑑寶',`<p>櫃上擺著一件東西，看不出年份。鑑對了給 ${fmt(pay)}；鑑錯了要賠一樣多（${fmt(pay)}）。</p><p class="mut">你的精神 ${Pl.st('spi')}；這件東西的面板要精神約 ${lv} 才看得清。</p>`,[['鑑定',1],['推掉（不賠）',0]]);
 S('_d2鑑完',1);if(!c)return;const ok=Pl.st('spi')>=lv||Math.random()<.35;if(ok){Pl.money(pay);UI.toast('鑑定正確：'+fmt(pay),'gold')}else{Pl.money(-Math.min(G.p.money,pay));UI.toast('鑑錯了，賠 '+fmt(pay))}if(Bounty.state('P2委-鑑寶')=='接下')await Bounty.finish('P2委-鑑寶')});
DB.hook('d2Escort',async who=>{S('_d2押運到',undefined);Clock.advance(240,'押運');
 if(Math.random()<.4){await say2('旁白','半路殺出一夥賊人！');const r=await Fight.start('d2伏路');if(r.win){Pl.money(50000);UI.toast('擊退賊人，另加 50 兩','gold')}}
 S('_d2押運到',1);UI.toast((who=='漕幫'?'貨船':'兵器車')+'押到了，'+Bounty.backTxt(who=='漕幫'?'P2委-押運漕幫':'P2委-押運神兵閣'),'gold')});

/* ═══════════════ 黑榜通緝（2.6.3）═══════════════
   接下後到出沒地的「通緝犯」互動點（地圖產生後登記；地圖不存在就換候選地圖）。賞金鐵衣司發，交活人加三成（bounty.js：交鐵衣司全額＋功勞，交府衙多兩成）。 */
/* money＝交活人的賞金（設計書的賞金加三成）；首級減半 */
const W=o=>DB.bounty(Object.assign({kind:'通緝',list:'鐵衣司黑榜',auto:1},o));
const WANT={P2W01:'賀翔',P2W02:'劉武',P2W03:'曾權',P2W04:'祁三',P2W05:'銅十',P2W06:'銅十三',P2W07:'柳十七',P2W08:'覺嗔',P2W09:'禹春春'};
const gotF=id=>WANT[id]+'落網',deadF=id=>WANT[id]+'死';
const notGone=id=>`!flag:${gotF(id)},!flag:${deadF(id)}`;
W({id:'P2W01',name:'賀翔（黑榜第 98）',rank:'九品',crime:'巨靈門餘孽、降龍幫主賀東風之子；案發前逃走',where:'長河州府西郊→北上官道（往戎族）；巨靈門案結案後第 6 天離開本省',money:1040000,city:'長河州府',
 cond:'node:P2E04d,!d後:P2E04e+6,'+notGone('P2W01'),enemy:['賀翔'],meet:'賀翔扯下斗笠，臉上全是風霜：「我爹的事，跟我沒關係……你真要趕盡殺絕？」',
 give:{鐵衣司:'call dAdd 巨靈門功勞 30; sys 鐵衣司從賀翔嘴裡又問出兩個暗樁，當天就把人拿了。'}});
/* 結案以後寫實際是開服第幾天離開（測試總表 148） */{const b=DB.T.bounty.P2W01,w0=b.where;Object.defineProperty(b,'where',{get(){const e=G&&G.ev&&G.ev.P2E04e;return e&&e.day!=null&&Ev.isDone('P2E04e')?w0.replace('巨靈門案結案後第 6 天','開服第 '+(e.day+6)+' 天'):w0},configurable:true})}
W({id:'P2W02',name:'「狂刀」劉武（黑榜第 99）',rank:'九品',crime:'巨靈門武者，崔濤的結拜兄弟',where:'長河貧民巷（爛泥巷）、蛇幫舊址',money:650000,city:'長河州府',
 cond:'node:P2E04e,!flag:巨靈門=生擒,'+notGone('P2W02'),battle:{id:'bounty_P2W02',title:'通緝犯：劉武',enemies:['劉武','巨靈門外圍武者'],flee:true,lethal:false},meet:'劉武把刀往地上一插：「崔大哥的仇，正愁沒處報！」'});
W({id:'P2W03',name:'曾權（黑榜第 91）',rank:'八品',crime:'收受崔濤私運的火油；西山伏擊主使之一',where:'長河南郊倉庫（州府碼頭貨棧）、亭江城碼頭',money:1950000,city:'長河州府',
 cond:'node:P2E04e,'+notGone('P2W03')+'｜flag:P2Q06=交官,'+notGone('P2W03'),battle:{id:'bounty_P2W03',title:'通緝犯：曾權',enemies:['曾權','曾權打手','曾權打手'],flee:true,lethal:false},meet:'曾權慢慢放下算盤：「帳本是你交出去的吧？我就知道。」'});
W({id:'P2W04',name:'「水鬼」祁三（黑榜第 82）',rank:'下七品',crime:'天元河水匪，劫漕船、溺殺船工',where:'天元河下游蘆葦盪、鯰魚灣',money:2600000,city:'長河州府',
 cond:'node:P2E03,'+notGone('P2W04')+'｜d後:P1E11+3,'+notGone('P2W04'),battle:{id:'bounty_P2W04',title:'通緝犯：祁三',enemies:['祁三','祁三水匪'],flee:true,lethal:false},meet:'蘆葦裡冒出一顆濕淋淋的腦袋：「官府的狗，也敢下水？」',
 give:{鐵衣司:'fav 曹俊雄 +10'}});
W({id:'P2W05',name:'銅十（黑榜第 75）',rank:'七品',crime:'天狼衛，潛伏神宗多年，在罹難谷口倒戈',where:'出洞後潛回雲紋省府；返程清算一結束，他就往北逃了',money:3900000,merit:150,city:'雲紋省府',
 cond:'node:P2E11,!node:P2E13,'+notGone('P2W05'),enemy:['銅十'],meet:'那個挑擔的貨郎抬起頭，眼裡一點笑意都沒有：「銅十。你記住這個名字，下輩子別惹天狼衛。」',
 give:{鐵衣司:'item peiyuan +2',府衙:'item peiyuan +2'}});
W({id:'P2W06',name:'銅十三（黑榜第 60）',rank:'上七品',crime:'天狼衛在水麒麟洞的真正指揮，劫二品人仙主謀',where:'天元河上游戎族接應點（第 3 期出沒邊城）',money:10400000,merit:300,city:'雲紋省府',
 cond:'node:P2E11,'+notGone('P2W06'),enemy:['銅十三'],meet:'銅十三站在接應船的船頭，連刀都沒拔：「一個人來？趙國的人，膽子總是比本事大。」',
 give:{鐵衣司:'item peiyuan +5',府衙:'item peiyuan +5'}});
W({id:'P2W07',name:'柳十七',rank:'中七品',crime:'大衍劍宗叛徒，盜走劍冢名劍「寒蟬」',where:'蘇洋州府鐵匠巷、聽雨軒黑市',money:3250000,city:'蘇洋州府',
 cond:'node:P2E08,'+notGone('P2W07'),enemy:['柳十七'],meet:'柳十七把一柄薄得透光的劍橫在膝上：「寒蟬不是我偷的，是它自己選的主人。」',
 extra:[{t:'交給大衍劍宗（劍功 2000，或 1000 兩）',fx:'call d2HanChan'}]});
W({id:'P2W08',name:'惡僧覺嗔',rank:'八品',crime:'苦覺寺破戒武僧，在羅漢城外劫香客',where:'羅漢城南門外官道',money:1300000,city:'羅漢城',
 cond:'flag:第1期結束,'+notGone('P2W08'),enemy:['覺嗔'],meet:'覺嗔把一袋香油錢往肩上一甩：「苦覺寺的規矩管不到這兒，羅漢寺的也管不到。」',
 extra:[{t:'交給羅漢寺（不領賞金，記功德 300）',cond:'fac:羅漢寺',fx:'call d2Fac 羅漢寺 300; flag 覺嗔交羅漢寺'}]});
W({id:'P2W09',name:'禹春春',rank:'Lv27（邪教徒）',crime:'神仙教爆破手，洞內炸冰助敵',where:'青山城、亭江城（第 3 期）',money:3900000,city:'亭江城',
 cond:'flag:禹春春=生,flag:第2期結束,'+notGone('P2W09'),enemy:['禹春春'],meet:'禹春春從袖子裡摸出一個冒煙的小陶罐，笑得很甜：「又見面啦。」'});
const WANT_AT={P2W01:['西郊山谷','西郊山道','長河北官道'],P2W02:['爛泥巷','爛泥巷口'],P2W03:['州府碼頭貨棧','亭江城碼頭'],P2W04:['天元河蘆葦盪','鯰魚灣','天元河下游','亭江城碼頭'],
 P2W05:['@雲紋'],P2W06:['天元河上游','天元河三十里外'],P2W07:['@蘇洋'],P2W08:['羅漢城南門外官道'],P2W09:['亭江城碼頭','亭江城街','青山城街']};
DB.hook('d2Catch',async id=>{await DB.T.hook.bountyMeet(id);const s=Bounty.state(id);if(s!='已擒'&&s!='已殺')return;
 S(gotF(id),1);if(s=='已殺'){S(deadF(id),1);if(DB.T.npc[WANT[id]])World.npcSet(WANT[id],'dead')}
 if(id=='P2W07'){Inv.give('寒蟬',1,true);S('寒蟬劍','玩家')}Ex.dirty()});
/* 押船時當場擒下（P2Q11）：直接記成已擒，交人照樣去公告牆 */
DB.hook('d2CatchDirect',id=>{if(!Bounty.state(id))Bounty.post(id);const b=G.bounty.b[id];if(b){b.s='已擒';b.day=G.cal.day}if(!G.quests[id])Quest.act(id,'start');Quest.act(id,'stage',1);S(gotF(id),1)});
DB.hook('d2HanChan',async()=>{S('柳十七落網',1);if(Inv.count('寒蟬'))Inv.take('寒蟬',1);S('寒蟬劍','歸還');
 if(member('大衍劍宗'))Fac.addC('大衍劍宗',2000,'追回寒蟬');else Pl.money(1000000);await UI.sys('大衍劍宗的執事接過寒蟬，對著光看了很久，朝你深深一揖。')});
const failBounty=id=>{const b=G.bounty&&G.bounty.b[id];if(!b||['完成','失敗','已擒','已殺','放走'].includes(b.s))return;b.s='失敗';b.day=G.cal.day;const q=G.quests[id];if(q&&q.s=='進行中')Quest.act(id,'fail')};

/* ═══════════════ 機緣（2.7.2）與被搶後的替代發展（2.7.3）═══════════════
   機緣怎麼搶，在各主線（B：行宮彩頭、七寸劍；C：洞內各項；A／系統：天意神刀功勞）。這裡登記 kind:'chance'（任務日誌・機緣分頁看得到），
   pre 寫一個不存在的節點，日期由下面 chanceSync 自己開：開始的節點完成就「開放」；主線寫了玩家拿到的旗標就「完成」；
   決定時點過了玩家還沒拿到，就是被楊凌拿走（taken；楊凌死了改雲若等人），並寫替代發展的旗標與傳聞。
   寫：<機緣>持有者（別人沒寫過才寫）、楊凌缺:<機緣>=1（玩家搶走時）、楊凌飛刀=流星飛刀、楊凌內功、楊凌水菩提手段。 */
const NOPRE='_d2機緣排程';
const isMe=v=>v=='玩家';
const flagsHas=(rx,v)=>Object.keys(G.flags).some(k=>rx.test(k)&&G.flags[k]==v);
const yl=()=>yangDead()?'雲若':'楊凌';
const CH=[
 {id:'P2C天意神刀',key:'天意神刀',name:'天意神刀（二流飛刀術）',area:'長河州府鐵衣司（巨靈門案頭功）',need:'巨靈門案功勞第一',
  until:'巨靈門案結案的隔天',open:()=>done('P2E04e'),mine:()=>!!G.p.arts['天意神刀']||isMe(F('天意神刀持有者')),
  lost:()=>done('P2E06')||(dday('P2E04e')!=null&&G.cal.day>=dday('P2E04e')+1),alt:()=>{S('楊凌飛刀','流星飛刀');return`${yl()}沒拿到天意神刀，改領了三流飛刀術「流星飛刀」。`}},
 {id:'P2C行宮彩頭',key:'行宮彩頭',name:'行宮彩頭（金剛菩提、神魂大還丹、蘊靈丹與培元丹、極焰窟名額）',area:'雲紋省府・行宮',need:'行宮比武擊敗對應宗門',
  until:'行宮比武結束',open:()=>done('P2E04e'),mine:()=>flagsHas(/^行宮彩頭:/,'玩家'),lost:()=>done('P2E08'),alt:()=>`${yl()}在行宮少拿了幾樣彩頭，精神卡在六、七十之間。`},
 {id:'P2C七寸劍',key:'七寸劍',name:'七寸劍',area:'雲紋省府・行宮',need:'行宮挑戰鐵衣司席，或替鐵衣司拿下',
  until:'行宮比武結束',open:()=>done('P2E04e'),mine:()=>isMe(F('七寸劍持有者'))||Inv.count('七寸劍')>0,lost:()=>done('P2E08')},
 {id:'P2C冰刀',key:'冰刀',name:'冰刀（天意神刀「冰」層）',area:'水麒麟洞・冰天雪原',need:'先有天意神刀，在洞內冰原修到融會貫通',
  cave:1,until:'進洞第 2 天開始',open:()=>done('P2E10'),mine:()=>isMe(F('冰刀'))||(!!G.p.arts['天意神刀']&&Arts.realm('天意神刀')>=2&&cday()>=1&&inCave()),lost:()=>cday()>=2||done('P2E11'),
  alt:()=>`${yl()}在冰原沒能把飛刀練出冰意，洞日 2 改用手弩和鶴嘴鋤迎敵。`},
 {id:'P2C冰霜靈芝',key:'冰霜靈芝',name:'冰霜靈芝（299 年）',area:'水麒麟洞・冰山冰室',need:'進洞第 2 天，殺敵數不少於楊凌',
  cave:1,until:'進洞第 3 天開始（只有進洞第 2 天這一天）',open:()=>done('P2E10'),mine:()=>isMe(F('冰霜靈芝')),lost:()=>(!!F('冰霜靈芝')&&!isMe(F('冰霜靈芝')))||cday()>=3||done('P2E11'),alt:()=>`${yl()}沒吃到冰霜靈芝，等級停在三十八。`},
 {id:'P2C麒麟靴',key:'麒麟靴',name:'七品麒麟靴（首位 40 級金箱）',area:'全服',need:'先到 40 級',
  until:'有人先開出首位 40 級金箱、或出洞',open:()=>done('P2E10'),mine:()=>isMe(F('麒麟靴')),lost:()=>(!!F('首位40')&&!isMe(F('首位40')))||done('P2E11'),alt:()=>`首位四十級的金箱不是${yl()}開的。他沒拿到那雙加二十點敏捷的麒麟靴。`},
 {id:'P2C火龍魚',key:'火龍魚',name:'火龍魚 30 條',area:'水麒麟洞・雪谷暗河',need:'先到雪谷，或和何洋分',
  cave:1,until:'進洞第 4 天開始',open:()=>done('P2E10'),mine:()=>/分|吞/.test(String(F('火龍魚')||'')),lost:()=>cday()>=4||done('P2E11'),alt:()=>`${yl()}沒吃到火龍魚，內功的進度慢了一截。`},
 {id:'P2C地圖',key:'地圖',name:'水麒麟洞地圖 1/3',area:'水麒麟洞・雪谷暗河',need:'先找到持圖的人',
  cave:1,until:'進洞第 4 天開始',open:()=>done('P2E10'),mine:()=>(!!F('地圖')&&!/楊凌|無|雲若/.test(F('地圖')))||Inv.count('水麒麟洞地圖')>0,lost:()=>cday()>=4||done('P2E11'),alt:()=>'冰霧山改由池清瑤帶路，大隊晚到了半個時辰。'},
 {id:'P2C麒麟鐵',key:'麒麟鐵',name:'麒麟鐵約 5 斤',area:'水麒麟洞・老礦洞三層',need:'先到老礦洞第 3 層',
  cave:1,until:'進洞第 4 天開始',open:()=>done('P2E10'),mine:()=>/玩家|分/.test(String(F('麒麟鐵')||'')),lost:()=>(!!F('麒麟鐵')&&!/玩家|分/.test(F('麒麟鐵')))||cday()>=4||done('P2E11'),alt:()=>`${yl()}沒挖到麒麟鐵，第 3 期他想打麒麟鶴嘴鋤，得來找你買。`},
 {id:'P2C破甲飛刀',key:'破甲飛刀',name:'淬金破甲飛刀 ×10',area:'水麒麟洞・罹難谷口營地',need:'先和南宮越賭手弩並贏',
  cave:1,until:'進洞第 8 天開始',open:()=>done('P2E10'),mine:()=>Inv.count('淬金破甲飛刀')>0||isMe(F('破甲飛刀')),lost:()=>cday()>=8||done('P2E11')},
 {id:'P2C天意真經',key:'天意真經',name:'天意真經（一流精神內功）',area:'水麒麟洞・罹難谷',need:'罹難谷開谷後，搶先找到它',
  cave:1,until:'進洞第 9 天開始',open:()=>done('P2E10'),mine:()=>isMe(F('天意真經'))||!!G.p.arts['天意真經']||Inv.count('天意真經秘笈')>0,lost:()=>cday()>=9||done('P2E11'),
  alt:()=>{S('天意門追查',1);return`${yl()}的精神卡在一百二左右。經書的事，總算沒再傳開。`}},
 {id:'P2C水菩提',key:'水菩提',name:'水菩提',area:'水麒麟洞・水菩提寒潭',need:'隱身符、硬搶，或趁寒潭結冰先一步取走',
  cave:1,until:'出洞',open:()=>done('P2E10'),mine:()=>/玩家|上交|硬搶/.test(String(F('水菩提')||'')),lost:()=>done('P2E11'),alt:()=>`${yl()}沒吃到水菩提，精神沒能破一百六。`},
 {id:'P2C觀星贓物',key:'觀星贓物',name:'觀星書院三袋贓物',area:'返程巨艦',need:'在船上撐過一場風波，事後去舉報',
  until:'出洞後第 2 天',open:()=>done('P2E11'),mine:()=>Inv.count('觀星贓物')>0||!!F('揭發觀星'),lost:()=>dday('P2E11')!=null&&G.cal.day>=dday('P2E11')+2}];
for(const o of CH)DB.event({id:o.id,kind:'chance',name:o.name,pre:NOPRE,days:[0,0],tries:[{}],where:{area:o.area},need:o.need,untilText:o.until,get takenBy(){return G?yl():'楊凌'}});
function chanceSync(){if(!G||!G.chance||!F('第1期結束'))return;
 for(const o of CH){const c=Ev.cs(o.id);if(c.s=='完成'||c.s=='沒機會')continue;let mine=false,lost=false;try{mine=o.mine();lost=!mine&&o.lost()}catch(e){continue}
  /* 洞裡的機緣：沒進洞的人不出現，也不會在出洞時一口氣跳一串失敗（測試總表 82） */
  if(c.s=='未開'&&o.cave&&!F('_入洞'))continue;
  if(c.s=='未開'&&(mine||lost||o.open())){c.s='開放';c.from=G.cal.day;c.to=G.cal.day+9999;c.seen=1}
  if(c.s!='開放'&&c.s!='進行中')continue;
  if(mine){Ev.cact(o.id,'done');if(!F(o.key+'持有者'))S(o.key+'持有者','玩家');if(!yangDead()){S('楊凌缺:'+o.key,1);const t=o.alt&&o.alt();if(t)Ev.news(t,'傳聞')}}
  else if(lost){c.to=G.cal.day;Ev.cact(o.id,'taken');if(!F(o.key+'持有者'))S(o.key+'持有者',yl())}}
 /* 2.7.3 金剛明王功、隱身符（第 1 期就沒拿到）：寫給主線讀的楊凌狀態 */
 if(!F('楊凌內功'))S('楊凌內功',(F('金剛明王功持有者')||'楊凌')=='楊凌'?'金剛明王功':'鐵衣心法');
 if(!F('楊凌水菩提手段'))S('楊凌水菩提手段',F('隱身符持有者')=='楊凌'?'隱身符':'硬搶')}

/* ═══════════════ 感情線（2.10）═══════════════
   接第 1 期 ev_c 的系統：P1C.ROM[角色]={like 喜歡的禮物, gate 第 n 段的條件}；劇情 c_戀_<角色>_1～4（好感 20／40／60／80）。
   設計書寫「本期最多到 N」的，用 gate 擋（池清瑤 79、姜天愛 59、崔鶯 79；段小蠻遇到剃度的玩家 39）。全部點到為止，過夜一律 fade。 */
const ROM2={
 池清瑤:{like:['xuyuan','yangqi'],gate:{1:'d2洞日:4-10｜node:P2E11',2:'d2洞日:4-10｜node:P2E11',3:'node:P2E11',4:()=>false}},
 方芸:{like:['ore2','yunling'],gate:{2:'d2洞日:1-10｜node:P2E11',4:'node:P2E13'}},
 葉霜遲:{like:['百鍊赤金','ore2'],gate:{}},
 沈青梧:{like:['xuyuan','jcy'],gate:{2:'flag:港口=證鐵衣',3:'flag:揭發觀星｜flag:觀星封口=拒'}},
 何書硯:{like:['bing','noodle'],gate:{3:'node:P2E10'}},
 段小蠻:{like:['jcy','bing'],gate:{2:()=>!monkRH()}},
 薑天愛:{like:['ore2','ore'],gate:{2:'flag:救張薑=1',3:()=>false}},
 崔鶯:{like:['熊皮','魚肉'],gate:{1:'flag:P2Q14=帶出',2:'flag:P2Q14=帶出',3:'flag:P2Q14=帶出',4:()=>false}}};
if(typeof P1C!='undefined'&&P1C.ROM){for(const id in ROM2){if(!P1C.ROM[id])P1C.ROM[id]=ROM2[id];if(DB.T.npc[id])DB.npc({id,romance:true})}
 const y=P1C.ROM.雲若;if(y){y.gate[3]=(y.gate[3]?y.gate[3]+'｜':'')+'flag:背雲若=1｜flag:讓功雲若';y.gate[4]=(y.gate[4]?y.gate[4]+'｜':'')+'flag:雲若港邊'}}
const RS=(id,n,t)=>{if(!DB.T.dialog[`c_戀_${id}_${n}`])DB.dialog(`c_戀_${id}_${n}`,t)};
/* 池清瑤（本期最多到 79） */
RS('池清瑤',1,`
旁白：罹難谷口的切磋場上，池清瑤收劍入鞘，難得沒有立刻走開。
池清瑤：你出手前會先看對方的腳。誰教你的？
我：礦洞裡。腳下踩不穩的人，鎬子也揮不準。
池清瑤：（愣了一下，嘴角微微動了）……挖礦挖出來的劍理。九仙道宮的長老要是聽見，大概會氣死。
`);
RS('池清瑤',2,`
旁白：營火快熄了。池清瑤坐到你身邊，聲音壓得很低。
池清瑤：洞裡要接回去的那位「前輩」……你是不是知道些什麼？
? 「知道一點。可這話出了口，對你沒好處。」 -> keep
? 把聽到的全告訴她 -> tell
# keep
池清瑤：（看了你很久）你倒是比我們宮裡的人懂分寸。……謝了。
! flag 池清瑤守密; mem 池清瑤 替她守住了人仙的秘密
-> end
# tell
池清瑤：（臉色一點一點白下去）……果然。別跟任何人說你告訴過我。
! mem 池清瑤 告訴她人仙的真相
`);
RS('池清瑤',3,`
旁白：冰窟崩塌的那一刻，你們誰也沒多想，一個往左擋落石，一個往右劈開冰稜。
旁白：等煙塵散了，池清瑤靠在冰壁上喘氣，肩膀抵著你的肩膀。
池清瑤：……這次算你欠我。下次換我欠你。
旁白：她說完就別過臉去。你看不見她的表情，只看見耳根紅了。
`);
/* 方芸 */
RS('方芸',1,`
旁白：劍冢的名額被人頂掉那天，方芸一個人在演劍坪練到天黑。你替她去執事那裡把話說清楚了。
方芸：（收劍，不看你）我沒求你幫忙。
我：我知道。
方芸：……謝謝。下次我自己來。
`);
RS('方芸',2,`
旁白：冰原上的絆馬索把你們兩個同時絆倒，雪坡一路滑到底。你拉住了她，她拽住了你的腰帶。
方芸：（趴在雪裡喘氣，忽然笑出聲）兩個榜上有名的人，被一根繩子撂倒。說出去誰信？
? 「那就別說出去。」 -> a
? 「我信。因為是你拉住了我。」 -> b
# a
方芸：成交。
-> end
# b
方芸：（臉一熱，把你推開）少來。起來，趕路。
`);
RS('方芸',3,`
方芸：我在現實裡是做帳的。每天加班到十一點，回家我媽總給我留一碗湯。
方芸：進來這麼久了……那碗湯應該早就涼了吧。
? 「會出去的。湯再熱一次就好。」 -> a
? 默默陪她坐著 -> b
# a
方芸：（吸了吸鼻子）你這人，說話怎麼跟我媽一樣。
-> end
# b
旁白：她沒再說話，只是把頭靠在了劍鞘上。你們一直坐到劍爐的火熄了。
`);
RS('方芸',4,`
旁白：返程回到大衍山的那天夜裡，劍爐還燒著。方芸站在爐邊，火光把她的側臉映得很亮。
方芸：洞裡好幾次，我以為回不來了。每次都在想同一件事：還有句話沒跟你說。
方芸：……現在說了。
! fade 爐火劈啪作響，兩個影子慢慢靠在了一起。
`);
/* 葉霜遲 */
RS('葉霜遲',1,`
葉霜遲：（看你走完一遍木人陣，沉默片刻）手腕還是太硬。不過——這一劍，像樣了。
旁白：這是她第一次沒罵你。旁邊的外門弟子們面面相覷。
`);
RS('葉霜遲',2,`
葉霜遲：（把你叫到後山，四下看了看）鑄劍堂這半年報損的鐵料，比往年多了三成。可劍爐的火，沒比往年多燒一天。
葉霜遲：我信不過別人。你嘴緊。
! flag 葉霜遲疑鐵料; mem 葉霜遲 告訴你鑄劍堂鐵料的事
`);
RS('葉霜遲',3,`
旁白：你們在寒鐵坑的帳房翻了一整夜舊冊，天快亮時，她把一頁撕下來收進懷裡。
葉霜遲：找到了。……你累了就靠著睡一會兒，我守著。
旁白：你醒來時，身上蓋著她的外袍。她坐在門口，劍橫在膝上，一夜沒閤眼。
`);
RS('葉霜遲',4,`
旁白：後山瀑布的水聲很大，大到說什麼都像在吼。葉霜遲背對著你站了很久。
葉霜遲：我管了你這麼久，罵了你這麼久……往後，換個身分管你，行不行？
! fade 水霧裡，她回過頭來，第一次笑得像個二十五歲的姑娘。
`);
/* 沈青梧 */
RS('沈青梧',1,`
旁白：藏書樓三層，夜裡只剩一盞燈。沈青梧從書架後面探出頭，手裡也抱著一摞書。
沈青梧：原來半夜偷燈油的是你。（把燈往中間推了推）一起吧。讀書人不搶燈。
`);
RS('沈青梧',2,`
沈青梧：港口那天，你照實說了。很多人勸過我，說書院的人要學會「懂事」。
沈青梧：可我教學生的，從來不是懂事，是明理。……謝謝你，替我證明了這兩個字還有人信。
`);
RS('沈青梧',3,`
旁白：書院的人來勸你改口，說了一大串利害。沈青梧推門進來，把他們請了出去。
沈青梧：（關上門，靠在門板上）這件事，我站你這邊。丟了講郎的位子，我也站。
`);
RS('沈青梧',4,`
旁白：觀星台上，滿天星斗。沈青梧指給你看紫微垣，指著指著，手就停在了你的手背上。
沈青梧：星宿千年不動。我原以為人也該這樣……現在不想了。
! fade 夜風很涼，她的手很暖。
`);
/* 何書硯（第 4 段可選戀人或摯友） */
RS('何書硯',1,`
何書硯：（神神秘秘地湊過來）想知道顧講郎昨晚去了哪？不要錢，你請我吃頓飯就行。
旁白：一頓飯吃完，你知道了書院一半的秘密，和他三個月的伙食費。
`);
RS('何書硯',2,`
旁白：半夜，何書硯拉著你溜進先生居所，從廢紙簍裡撿出一封燒了一半的信。
何書硯：（手在抖）經世派……他們是真的在跟皇子搭線。完了完了，我是不是知道得太多了？
我：現在才怕？
何書硯：（苦笑）怕。可我更怕你一個人來。
`);
RS('何書硯',3,`
何書硯：張寧死了。我們社裡的人，就那樣倒在街上。
何書硯：我想退學。讀什麼書？考什麼試？命都不是自己的。
? 「你走了，星社那群人誰護著？」 -> a
? 「我陪你，想走就走，想留就留。」 -> b
# a
何書硯：（愣住，然後揉了揉眼睛）……你這人，真會挑痛處說。好，我留。
-> end
# b
何書硯：（低頭笑了）那我留。反正有你在，總不至於更糟。
`);
RS('何書硯',4,`
旁白：星社的燈都熄了，只剩你們兩個坐在齋舍的台階上。
何書硯：我這人嘴貧、怕事，可有件事想問清楚。你把我當什麼？
? 「當我想一直走下去的人。」 -> love
? 「當我這輩子最好的兄弟。」 -> friend
# love
何書硯：（耳朵一下子紅透）……我就知道。
! fade 月光照著台階，兩個影子挨在一起。
-> end
# friend
何書硯：（大笑，一拳捶在你肩上）好！這輩子的摯友，說定了！
! flag 摯友:何書硯
`);
/* 段小蠻（剃度的玩家停在 39） */
RS('段小蠻',1,`
段小蠻：（擦著桌子，眼皮都不抬）又來了？喝茶十文，聽閒話另算。
段小蠻：……告訴你吧，戒律院那幾個，每逢初一十五夜裡就下山，從我這兒後巷過。別說是我說的。
`);
RS('段小蠻',2,`
旁白：你帶著一身傷倒在茶寮門口時，段小蠻罵了一句，還是把你拖進了後屋。
段小蠻：（一邊替你上藥一邊數落）在羅漢城打架打成這樣，丟不丟人？躺著，不准動。
`);
RS('段小蠻',3,`
旁白：茶寮打烊了。你幫她把凳子一張張疊起來。
段小蠻：我十六歲來羅漢城，那時候這條街上還沒幾家鋪子。見過的和尚比見過的男人多。
段小蠻：（笑）你是頭一個陪我收攤的。
`);
RS('段小蠻',4,`
旁白：最後一盞燈籠吹熄前，段小蠻把門閂插上了。
段小蠻：今晚，別走了。
! fade 茶香還沒散，窗外的鐘聲響了一下，又一下。
`);
/* 姜天愛（本期最多到 59） */
RS('薑天愛',1,`
姜天愛：（拎著一把嶄新的鎬子）說好了，今天比誰挖得多！輸的人請吃飯！
旁白：一個時辰後，她看著你身後那堆礦石，鎬子差點掉在地上。
姜天愛：……再比一次！這次不算！
`);
RS('薑天愛',2,`
旁白：黑暗水段那次之後，姜天愛一直沒提你救她的事。
旁白：可今天礦洞裡最好的那個礦點，她早早就站在旁邊，看見你來，扭頭就走。
姜天愛：（頭也不回）我、我挖累了！那裡讓給你，別想多！
`);
/* 崔鶯（要先帶她出洞；本期最多到 79） */
RS('崔鶯',1,`
旁白：崔鶯盯著你看了很久。你讓她自己決定去哪、吃什麼，從沒叫她做過一件事。
崔鶯：……你不使喚我？
我：你又不是我養的。
崔鶯：（低下頭，很久才說）以前沒人這樣說過。
`);
RS('崔鶯',2,`
崔鶯：（把一支骨笛放在你手心）這是我在崔家唯一自己的東西。你收著。
崔鶯：要是哪天我不見了……吹它，我聽得見。
! mem 崔鶯 把骨笛交給了你
`);
RS('崔鶯',3,`
旁白：她教你怎麼用銀針安撫一頭受驚的山貓，手指搭在你的手背上，很涼。
旁白：夜裡，她坐在屋簷下吹骨笛。曲子很短，吹完以後，她回頭看你——然後笑了。那是你第一次看見她笑。
`);
/* 雲若：出洞後雲紋港邊的夜（第 2 期的戀人段；第 1 期已經是戀人的不再演） */
DB.event({id:'P2雲若港邊',kind:'visit',pre:'P2E11',gap:1,hour:20,req:()=>!!G&&World.fav('雲若')>=70&&(+F('戀:雲若')||0)>=3&&!F('戀人:雲若')&&!F('雲若死')&&F('雲若')!='死'&&F('雲若')!='棄',start:'d2_雲若港邊'});
DB.dialog('d2_雲若港邊',`
# start
@if flag:雲若港邊 -> end
旁白：雲紋港的燈火一盞一盞亮起來。雲若沒穿官服，一個人站在棧橋盡頭，腳踝上還纏著藥布。
雲若：（沒回頭）洞裡你丟下護衛跑去救人，我氣了一路。
雲若：……下次別再那樣了。要救，也帶上我。
? 「好。下次帶上你。」 -> yes
? 握住她的手，什麼也不說 -> yes
# yes
旁白：她轉過身來。港口的風很大，把她的頭髮吹亂了，她也沒去理。
! flag 雲若港邊; flag 戀:雲若=4; call d2Lover 雲若; fav 雲若 +10; mem 雲若 雲紋港邊的夜
! fade 潮聲裡，她踮起了腳。
`);
DB.hook('d2Lover',id=>{S('戀人:'+id,G.cal.day);World.mem(id,'和你在一起了');UI.toast(World.npcName(id)+'：戀人','gold')});
/* 慧空結義（夥伴線）：洞日 4～7 營地篝火邊（跟慧空說話），或 P2E13 第 1 天返程船上（訪客） */
DB.event({id:'P2慧空結義',kind:'visit',pre:'P2E11',gap:0,hour:18,req:'fav:慧空>=60,!flag:慧空結義',start:'d2_慧空結義'});
DB.dialog('d2_慧空結義',`
# start
@if flag:慧空結義 -> end
慧空：（端著一碗冰水走過來）洞裡那一回，羅漢寺欠你一條命。我慧空，欠你一輩子。
慧空：出家人不喝酒。以水代酒，你我結為兄弟，可好？
? 接過碗：「好兄弟。」 -> yes
? 「欠就欠著，用不著結拜。」 -> no
# yes
旁白：冰水下肚，涼得人牙根發酸。慧空大笑三聲，把碗摔在甲板上。
! flag 慧空結義; fav 慧空 +10; mem 慧空 和你以冰水結義
-> end
# no
慧空：（點點頭）也好。這份情，我記著。
! flag 慧空結義=婉拒
`);
/* 慧石陪練（夥伴線）：外功熟練度 +300，一天一次，花一個時辰（120 分鐘） */
DB.hook('d2Spar',async()=>{if(+F('_d2陪練日')===G.cal.day){UI.toast('今天已經練過了');return}
 const L=Arts.list().filter(a=>a.d.type=='外功'||a.d.type=='武技');if(!L.length){await say2('慧石','你連一門外功都沒有，挨打有什麼用？先去學一門！');return}
 S('_d2陪練日',G.cal.day);Clock.advance(120,'陪練');const a=L.find(x=>x.d.type=='外功')||L[0];const n=300;Arts.gain(a.id||a.d.id,n);
 await say2('慧石',`（被你打得齜牙咧嘴，卻一臉享受）再來！再重一點！……舒服！`);UI.toast(`${a.d.name} 熟練度 +${n}（慧石陪練一個時辰）`,'gold')});

/* ═══════════════ 結局資料（2.11；id 照設計書）═══════════════
   觸發點（本檔只寫資料；P2S03 由本檔 P2Q04 觸發）：
     P2S01 老礦工、P2S07 漕上人家、P2S08 國之功臣、P2S10 青山歸隱 → 主線 C 的 P2E13 第 4 天期末小結局選單（讀 挖礦天數、漕幫委託數、人仙、四皇子好感、雲若好感）
     P2S02 北去 → 主線 A 的 P2E04d（巨靈門眼線=1 且幫賀東風逃脫）　P2S03 降龍幫的大牢 → 本檔 P2Q04-下獄（P2E04d 完成當天）
     P2S04 書院廩生 → 新勢力 ev2_e 觀星書院（或主線 C 期末選單：廩生、放棄名額、文功≥3000）　P2S05 劍冢守劍人 → 新勢力 ev2_e 大衍劍宗劇情線 5
     P2S06 天狼新銅 → 系統 2.8.4 雙面人暴露逃戎（已接）、主線 C 投敵後出洞　P2S09 塔林永鎮 → 新勢力 ev2_e 羅漢寺（判定盜經同黨／叛寺且沒逃）
     D-西郊 P2E04b（主線 A）　D-賀府 P2E04d（主線 A）　D-拒捕 P2E10a（主線 B）　D-行宮 P2E08（主線 B／系統擂台）
     D-溺水 D-泥鰍 D-冰封 D-罹難 D-觸手 D-修羅蛙 D-天狼衛 D-私藏 D-驚醒 D-麒麟醒 → P2E11（主線 C／系統秘境）　D-雙面暴露 → 系統 2.8.4 */
const END=o=>{if(!DB.T.ending[o.id])DB.ending(o)};
END({id:'P2S01',kind:'小結局',name:'老礦工',text:'你成了赤金礦最資深的礦工。新來的玩家都管你叫「師傅」，你教他們握鎬、聽岩紋、看哪裡會塌。外面的風雲一陣一陣地刮，礦洞裡的鎬子聲從來沒停過。',cont:'你在赤金礦繼續挖了下去。'});
END({id:'P2S02',kind:'小結局',name:'北去',text:'你跟著賀東風騎馬越過邊關。身後的趙國貼滿了你的畫像，身前是戎族的草原和看不見盡頭的風。',cont:'你在戎族的營帳裡替巨靈門辦事。'});
END({id:'P2S03',kind:'小結局',name:'降龍幫的大牢',text:'你被當成巨靈門同黨，判了三年。鐵衣司大牢的牆很厚，厚到聽不見外面的消息。等你出來的時候，榜單上已經沒有人記得你的名字。'});
END({id:'P2S04',kind:'小結局',name:'書院廩生',text:'你把名額讓了出去，留在觀星書院讀書。藏書樓的燈每晚都亮到三更，你在等明年的省試。',cont:'你在書院裡繼續苦讀。'});
END({id:'P2S05',kind:'小結局',name:'劍冢守劍人',text:'聞人折把劍冢的鑰匙交給你。從此你守著那些不再出鞘的名劍，山下的事，再也與你無關。'});
END({id:'P2S06',kind:'小結局',name:'天狼新銅',text:'銅一親手替你戴上銅牌，上面刻著「十四」。從今天起，你是天狼衛的銅十四。',cont:'你以銅十四的身分回到了趙國。'});
END({id:'P2S07',kind:'小結局',name:'漕上人家',text:'你上了曹俊雄的船，當起護衛。天元河上的日出日落看了一遍又一遍，水匪見了漕幫的旗，遠遠就繞開了。',cont:'你跟著漕幫的船跑天元河。'});
END({id:'P2S08',kind:'小結局',name:'國之功臣',text:'一頂沒有標記的轎子，在夜裡把你抬進了京都。四皇子在燈下等你：「人仙的事，朝廷記你一功。往後，你就在這裡替我做事。」',cont:'你在京都鐵衣司的中樞裡步步高升。'});
END({id:'P2S09',kind:'小結局',name:'塔林永鎮',text:'羅漢寺的戒律院判了你。後山塔林多了一間石室，一盞青燈，一部經。鐘聲一天響兩次，你再也沒走出過那扇門。'});
END({id:'P2S10',kind:'小結局',name:'青山歸隱',text:'你辭了官，和雲若回到青山城，在街角開了一家小鐵匠鋪。她打鐵比你還狠，客人都怕她。日子很慢，慢得剛剛好。'});
END({id:'D-西郊',kind:'死亡',name:'西山',text:'火油燒完的時候，西山的山道上只剩焦黑的車架。'});
END({id:'D-賀府',kind:'死亡',name:'賀府',text:'賀東風收回拳頭，連看都沒再看你一眼。'});
END({id:'D-拒捕',kind:'死亡',name:'拒捕',text:'夜市的長街上，捕快的刀一把接一把落下。和張寧一樣。'});
END({id:'D-行宮',kind:'死亡',name:'行宮',text:'擂台上殺了人。四皇子只說了兩個字：「處置。」'});
END({id:'D-溺水',kind:'死亡',name:'溺水',text:'避水丹的藥力散了。天元河的水，比想像中冷得多。'});
END({id:'D-泥鰍',kind:'死亡',name:'泥鰍',text:'黑暗裡有東西張開了嘴。你連它長什麼樣都沒看清。'});
END({id:'D-冰封',kind:'死亡',name:'冰封',text:'你最後的感覺，是冷終於不冷了。'});
END({id:'D-罹難',kind:'死亡',name:'罹難',text:'罹難谷又多了一具冰雕，和那些宗師並排站著。'});
END({id:'D-觸手',kind:'死亡',name:'觸手',text:'寒潭底下伸出的東西纏住你的腳踝，水面上的光越來越遠。'});
END({id:'D-修羅蛙',kind:'死亡',name:'修羅蛙',text:'修羅蛙咂了咂嘴，又趴回了冰上。'});
END({id:'D-天狼衛',kind:'死亡',name:'天狼衛',text:'四面八方都是狼頭面具。最後一刀不知道是誰砍的。'});
END({id:'D-雙面暴露',kind:'死亡',name:'雙面暴露',text:'你在供狀上按了手印。秋後問斬，罪名是「通戎」。'});
END({id:'D-私藏',kind:'死亡',name:'私藏',text:'麒麟鱗甲被搜了出來。抄家的公文上，你的名字排在第一個。'});
END({id:'D-驚醒',kind:'死亡',name:'驚醒',text:'六品的氣息驚醒了水麒麟。整座洞穴在一聲長吟裡化成冰，所有人一起陪葬。'});
END({id:'D-麒麟醒',kind:'死亡',name:'麒麟醒',text:'第十天，水麒麟睜開了眼睛。你還在洞裡。'});

/* ═══════════════ 本期才出現的支線 NPC（地圖代理沒登記才補）═══════════════ */
const NPC2=(id,name,look,sched,talk,panel)=>{if(DB.T.npc[id]||typeof P1NPC=='undefined')return;P1NPC(id,name,look,sched,'',{talk,panel:panel||{native:0,str:8,agi:8,spi:6}});ADDED.push(id)};
const ADDED=[];
const AT2=(map,x,h,c)=>Object.assign({h:h||[0,24],map,x},c?{cond:c}:{});
DB.dialog('d2_張妍',`
# start
@if flag:P2Q01 -> after
張妍：……你也在這裡？
? 「好久不見。」 [?!flag:P2Q01,qlv:P2Q01] {dialog d2_P2Q01} -> end
? 洞察 [?skill:洞察] {call insight 張妍} -> start
? 偷看面板 {call view 張妍} -> start
? 離開 -> end
# after
@if flag:張妍看清 -> seen
@if flag:P2Q01=輕活 -> easy
@if flag:P2Q01=揭穿 -> exposed
張妍：今天又挖了十斤，手都麻了。可是升了一級！
-> menu
# exposed
張妍：李俊走了。我一個人挖礦，反倒踏實些。……那天，謝謝你。
-> menu
# easy
張妍：帳房的活不累，就是太悶了。
-> menu
# seen
張妍：我從木屋搬出來了。一個人住，反倒睡得安穩。……那天，謝謝你跟我說實話。
# menu
? 「妳最近好像有心事？」 [?!flag:P2Q01=揭穿,!flag:張妍看清,fav:張妍>=30] -> worry
? 閒聊 {call chat 張妍} -> end
? 洞察 [?skill:洞察] {call insight 張妍} -> menu
? 偷看面板 {call view 張妍} -> menu
? 離開 -> end
# worry
旁白：張妍把你拉到收礦廣場的角落，壓低了聲音。
@if flag:P2Q01=輕活 -> ledger
旁白：她攤開手掌，掌心全是新磨的繭。
張妍：我每天挖的礦，有一半記在阿俊名下。他說兩個人一起升比較快。可是他自己……很少下洞。
張妍：晚上他也常常不見人影，回來身上一股硝石味。
-> ask
# ledger
張妍：我在帳房記帳，翻到阿俊交礦的紀錄。每天都有交，可是我從來沒在礦洞裡看過他。
張妍：晚上他也常常不見人影，回來身上一股硝石味。
# ask
張妍：你看人一向比我準。你老實說，阿俊他……到底是什麼人？
? 「他的手不是礦工的手。他有事瞞著妳，妳自己要小心。」（張妍會跟他分開；李俊會記恨你） -> tell
? 「這是你們兩個人的事，我不好說。」（之後她還會再問） -> skip
# tell
張妍：（沉默了很久）……我早該發現的。只是一直不想承認。
旁白：隔天，礦上的人說，張妍搬出了和李俊合住的木屋。
! flag 張妍看清; flag 李俊=結怨; mem 張妍 你提醒她看清李俊; mem 李俊 你在張妍面前說破了他的事
旁白：（李俊記恨上你了。）
-> end
# skip
張妍：……嗯。是我不該問你的。
-> end
`);
DB.dialog('d2_曹俊雄',`
# start
曹俊雄：漕幫的船，天元河上跑了三十年。有事？
? 押船去蘇洋 [?d後:P1E11+3,!flag:P2Q11結,qlv:P2Q11] {dialog d2_P2Q11} -> end
? 離開 -> end
`);
/* 跟方青陽錯開，原本站同一點很難點到（測試總表 163） */NPC2('張妍','張妍','張妍',[AT2('赤金礦',1350,[7,19],'flag:第1期結束'),{h:[0,24],hide:1}],'d2_張妍');
NPC2('李俊','李俊','李俊',[AT2('赤金礦',1260,[7,19],'flag:第1期結束'),{h:[0,24],hide:1}],'d2_李俊');
NPC2('曹俊雄','曹俊雄','曹俊雄',[AT2('漕幫分舵',760,[8,20],'flag:第1期結束'),{h:[0,24],hide:1}],'d2_曹俊雄',{native:1,str:30,agi:20,spi:10});

/* ═══════════════ 每月、每天、每時辰同步 ═══════════════ */
DB.on('month',()=>{if(!G||!G.flags)return;
 if(/民團|幫派/.test(String(F('P2Q02')||''))){Inv.give('ore2',300,true);UI.toast('互助會送來這個月的赤金：30 斤','gold')}
 if(F('P2Q03')=='接受'&&F('溫遊')!='死'){Inv.give('yunling',3,true);UI.toast('溫遊派人送來三顆蘊靈丹','gold')}
 if(F('P2Q04')=='接受'&&!F('P2Q04結')&&!F('賀東風落網')){Inv.give('yunling',1,true);UI.toast('降龍幫送來這個月的蘊靈丹','gold')}});
let lastMine=null;
function tickDay(day){
 /* 挖礦天數（P2S01）：這一天挖滿約一個時辰（60 鎬）算一天。開服到本檔第一次執行之前的，照累計鎬數粗估 */
 const m=(G.stats&&G.stats.mine)||0;if(F('挖礦天數')==null){S('挖礦天數',Math.min(day,Math.floor(m/300)));S('_d2鎬',m)}
 else{const b=+F('_d2鎬')||0;if(m-b>=60)S('挖礦天數',(+F('挖礦天數')||0)+1);S('_d2鎬',m)}
 /* 藥幫欠款沒還清：黑名單一直延長 */
 if((+F('欠款:藥幫')||0)>0&&G.p2){(G.p2.black||(G.p2.black={}))['藥幫']=day+2}}
function sync(){if(!G||!G.flags)return;
 chanceSync();
 /* P2Q04 內應：巨靈門收網後記功勞 200 */
 if(F('P2Q04')=='內應'&&!F('_d2內應賞')&&done('P2E04d')){S('_d2內應賞',1);Fx.run('call dAdd 巨靈門功勞 200; call facContrib 鐵衣司 +200 降龍幫內應; flag P2Q04結; quest P2Q04 done').catch(e=>console.error(e));
  if(typeof Sys2!='undefined'&&Sys2.Merit)Fx.run('merit 巨靈門案 +4h 降龍幫內應').catch(()=>{});UI.sysQueue('降龍幫內應','你把降龍幫的底細全交給了鐵衣司。巨靈門案記你一功（功勞 200）。')}
 /* P2Q06 過期 */
 if(F('P2Q06')=='查'&&done('P2E04e')){S('P2Q06','過期');Quest.act('P2Q06','fail')}
 /* P2Q12 何洋：主線 C 寫了 P2Q12 */
 const hy=F('P2Q12');if(hy&&!F('_d2P2Q12')){S('_d2P2Q12',1);if(hy=='不救')Quest.act('P2Q12','fail');else{S('天星門客卿',1);Fx.run(`call d2Fac 天星門 ${hy=='作證'?50:20}; fav 何洋 +${hy=='作證'?50:20}; quest P2Q12 done`).catch(e=>console.error(e));UI.sysQueue('天星門客卿','何洋讓人送來一塊天星門的客卿牌，算是天星門認了你這份人情。')}}
 /* 黑榜過期 */
 if(G.bounty){if(Cond.ok('d後:P2E04e+6'))failBounty('P2W01');if(done('P2E13'))failBounty('P2W05')}
 /* 摯友：何書硯第 4 段選了摯友，不算戀人 */
 if(F('摯友:何書硯')&&F('戀人:何書硯'))S('戀人:何書硯',undefined)}
DB.on('day',day=>{if(!G||!G.flags)return;try{tickDay(day)}catch(e){console.error('ev2_d 每日',e)}sync()});
DB.on('hour',()=>sync());
DB.on('enter',()=>sync());

/* ═══════════════ 地圖產生後：互動點、公告牆、新區名 ═══════════════ */
const regs=rx=>typeof TDGEN!='undefined'?TDGEN.regions().filter(n=>rx.test(n)&&!/官道/.test(n)):[];
const regMaps=n=>{const R=TDGEN.rows(n)||[];const o=[];R.forEach(r=>(r||[]).forEach(c=>{if(c&&c[0]&&mapOk(c[0]))o.push(c[0])}));return o};
const center=n=>{const R=TDGEN.rows(n)||[];const j=Math.floor(R.length/2),r=R[j]||[];const c=r[Math.floor(r.length/2)];return c&&mapOk(c[0])?c[0]:regMaps(n)[0]||null};
const RX={雲紋:/雲紋/,蘇洋:/蘇洋/,營地:/罹難谷口/,羅漢:/^羅漢城/,文昌:/文昌/,長河:/^長河州府/,亭江:/亭江/};
const pt=(m,o)=>{if(m&&mapOk(m))DB.map({id:m,points:[o]})};
const hasBoard=m=>((DB.T.map[m]||{}).points||[]).some(p=>/call board/.test(p.act||''));
if(typeof TDGEN!='undefined')TDGEN.after(()=>{
 /* 委託板：把新區真正的區名補進 board；沒有公告牆的新區在中央格加一面 */
 for(const id in BD){const o=DB.T.bounty[id];if(!o)continue;for(const k of BD[id])for(const n of regs(RX[k]))if(!o.board.includes(n))o.board.push(n)}
 for(const k of['雲紋','蘇洋','營地','羅漢','文昌'])for(const n of regs(RX[k])){if(regMaps(n).some(hasBoard))continue;const c=center(n);if(c)pt(c,{id:'d2告示:'+c,x:520,label:'公告牆',prop:'board',act:'call board'})}
 /* 支線互動點 */
 pt('州府碼頭貨棧',{id:'d2曾記倉',x:1500,label:'曾記倉庫',prop:'crate',cond:'flag:P2Q06=查,!flag:曾權倉庫',act:'dialog d2_P2Q06倉'});
 for(const m of ROSTER_MAPS)pt(m,{id:'d2名冊:'+m,x:1350,label:'名冊上的人',look:'np',cond:`bounty:P2委-名冊=接下,flag:_d2名冊地=${m},!flag:_d2名冊結`,act:'dialog d2_名冊'});
 pt('鯰魚灣',{id:'d2鯰魚窩',x:1250,label:'河灣最渾的那一段',prop:'reed',cond:DB.T.npc.秦末?'flag:P2Q09=接':'flag:P2Q09=接｜flag:第1期結束,!flag:P2Q09,qlv:P2Q09',act:'dialog d2_P2Q09魚'});
 pt('老礦洞三層',{id:'d2綿正東',x:900,label:'綿正東和礦幫弟子',look:'綿正東',cond:'d2洞日:3-4,!flag:麒麟鐵,!flag:P2Q13',act:'dialog d2_P2Q13'});
 pt('神宗營地',{id:'d2傳訊',x:1100,label:'神宗營地的守衛',look:'城衛',cond:'bounty:P2委-傳訊=接下,!flag:_d2傳訊到,has:密信',act:'call d2Msg'});
 for(const m of SEEK)pt(m,{id:'d2尋人:'+m,x:1500,label:'雪地裡的腳印',prop:'rubble',cond:`bounty:P2委-尋人=接下,flag:_d2尋人地=${m},!flag:_d2尋人到`,act:'call d2Seek'});
 const yw=regs(RX.雲紋);const ywc=yw.length?center(yw[0]):null;
 const mine3=yw.flatMap(regMaps).concat(Object.keys(MAP).filter(k=>/雲紋|省府/.test(k)&&/礦/.test(k))).find(k=>/礦/.test(k+(MAP[k].n||''))&&/三/.test(k+(MAP[k].n||'')))||ywc;
 pt(mine3,{id:'d2母巢',x:1600,label:'礦洞三層的母巢',prop:'rubble',cond:'bounty:P2委-礦蟲三層=接下,!flag:_d2母巢',act:'dialog d2_母巢'});
 if(!DB.T.npc.秦長老)pt(ywc,{id:'d2秦長老',x:1300,label:'死人谷的收藥攤',prop:'stall',cond:'d後:P2E11+1,qlv:P2Q16',act:'dialog d2_P2Q16'});
 /* 通緝犯出沒點 */
 for(const id in WANT_AT){let m=null;for(const c of WANT_AT[id]){if(c[0]=='@'){const L=regs(RX[c.slice(1)]).flatMap(regMaps);m=L.find(k=>/鐵匠|黑市|聽雨|貧民|港/.test(k+(MAP[k].n||'')))||L[0]||null}else if(mapOk(c))m=c;if(m)break}
  if(m)pt(m,{id:'d2犯:'+id,x:1700,label:'通緝犯：'+WANT[id],look:'thug',cond:`bounty:${id}=追緝`,act:'call d2Catch '+id})}});

/* ═══════════════ 開機：在別人的 NPC 對話裡插選項（不改原檔）═══════════════ */
Cond.add(/^d2今天未:(.+)$/,m=>+World.flag(m[1])!==G.cal.day);
const INJ={};
const opt=(id,...L)=>{(INJ[id]=INJ[id]||[]).push(...L)};
/* 附和溫遊打羅宇的人，羅宇不會來找你辦互助會（使用者 2026-12-09：前後矛盾） */opt('羅宇','? 互助會的事 [?node:P2E02,!flag:P2Q02,qlv:P2Q02,!flag:P2E02羅宇=被打｜d後:P1E11+3,!flag:P2Q02,qlv:P2Q02,!flag:P2E02羅宇=被打] {dialog d2_P2Q02} -> end','? 護場 [?flag:P2Q02=護場,d2今天未:_d2護場日] {dialog d2_P2Q02護場} -> end');
opt('溫遊','? 溫遊好像有話要說 [?flag:溫遊結交,!node:P2E04a,!flag:P2Q03,qlv:P2Q03] {dialog d2_P2Q03} -> end','? 替世子幫出頭 [?flag:P2Q03=接受,!flag:P2Q03出頭>=3,d2今天未:_d2出頭日] {dialog d2_P2Q03出頭} -> end');
opt('賀翔','? 賀翔請你進屋談 [?flag:第1期結束,!flag:P2Q04,!node:P2E04d,!flag:賀東風落網,qlv:P2Q04] {dialog d2_P2Q04} -> end');
opt('溫空懸','? 藥幫的收購約 [?node:P2E04a,!node:P2E11,!flag:P2Q05,qlv:P2Q05] {dialog d2_P2Q05} -> end','? 交收購約的貨 [?flag:P2Q05=簽] {contract deliver P2Q05} -> start','? 還藥幫的欠款 [?flag:欠款:藥幫] {call d2還藥幫} -> start');
opt('黃四海','? 交收購約的貨 [?flag:P2Q05=簽] {contract deliver P2Q05} -> start','? 還藥幫的欠款 [?flag:欠款:藥幫] {call d2還藥幫} -> start');
opt('鐵牛','? 訂製飛刀 [?flag:第1期結束,!flag:P2Q08=訂] {call d2Knife} -> start','? 取飛刀 [?flag:P2Q08=訂] {call d2KnifeGet} -> start');
opt('秦末','? 秦末說起鯰魚灣 [?!flag:P2Q09,qlv:P2Q09] {dialog d2_P2Q09} -> end');
opt('曹俊雄','? 押船去蘇洋 [?d後:P1E11+3,!flag:P2Q11結,qlv:P2Q11] {dialog d2_P2Q11} -> end');
opt('綿正東','? 老礦洞的麒麟鐵 [?d2洞日:3-4,!flag:麒麟鐵,!flag:P2Q13] {dialog d2_P2Q13} -> end');
opt('秦長老','? 收藥、鑑寶的事 [?d後:P2E11+1,qlv:P2Q16] {dialog d2_P2Q16} -> end','? 交收購約的貨（死人谷） [?contract:P2委約-死人谷=簽約] {contract deliver P2委約-死人谷} -> start');
opt('了因','? 了因欲言又止 [?d2掛單,!flag:P2Q20,qlv:P2Q20] {dialog d2_P2Q20} -> end');
opt('慧空','? 篝火邊，以冰水代酒 [?fav:慧空>=60,!flag:慧空結義] {dialog d2_慧空結義} -> end');
opt('慧石','? 請慧石陪練 [?d2今天未:_d2陪練日] {call d2Spar} -> start');
for(const id in WANT)if(WANT[id]!='賀翔')opt(WANT[id],`? 亮出通緝令：「${WANT[id]}，跟我走一趟。」 [?bounty:${id}=追緝] {call d2Catch ${id}} -> end`);
opt('賀翔','? 亮出通緝令：「賀翔，跟我走一趟。」 [?bounty:P2W01=追緝] {call d2Catch P2W01} -> end');
addEventListener('DOMContentLoaded',()=>{try{
 for(const id in INJ){if(!need(id))continue;const n=DB.T.npc[id];const d=n.talk&&DB.T.dialog[n.talk];if(!d||typeof d.text!='string'){MISS.add(id+'（沒有對話）');continue}
  const L=d.text.split('\n');const si=L.findIndex(l=>l.trim()=='# start');let k=0;
  for(let i=L.length-1;i>si;i--)if(/^\?\s*離開/.test(L[i].trim())){L.splice(i,0,...INJ[id]);k++}
  if(!k){MISS.add(id+'（對話沒有「離開」選項）');continue}d.text=L.join('\n');d._p=null}
 for(const id of Object.keys(ROM2).concat(['雲若']))need(id);
 for(const id in WANT)MISS.delete(WANT[id]);
 /* 感情線：ev_c 在 DOMContentLoaded 已經替 P1C.ROM 的角色插了 cScene／送禮／過夜；本期角色要是晚登記、沒插到，這裡補插 */
 for(const id in ROM2){const n=DB.T.npc[id];if(!n||!n.talk)continue;if(!n.romance)DB.npc({id,romance:true});const d=DB.T.dialog[n.talk];if(!d||d._c||typeof d.text!='string')continue;
  const L=d.text.split('\n');const si=L.findIndex(l=>l.trim()=='# start');if(si<0)continue;L.splice(si+1,0,'! call cScene '+id);
  const x=L.findIndex((l,i)=>i>si&&/^\?\s*離開/.test(l.trim()));if(x>0)L.splice(x,0,`? 送禮 {call cGift ${id}} -> start`,`? 留下來過夜 [?flag:戀人:${id},hour:17-5] {call cNight ${id}} -> end`);
  d.text=L.join('\n');d._p=null;d._c=1}
 /* 何書硯選了「摯友」：第 4 段演完不算戀人 */
 const cr=DB.T.hook.cRom;if(cr)DB.T.hook.cRom=async(id,...a)=>{const r=await cr(id,...a);if(r&&World.flag('摯友:'+id)&&World.flag('戀人:'+id)){World.set('戀人:'+id,undefined);UI.toast(World.npcName(id)+'：摯友','gold')}return r};
 if(MISS.size)console.info('ev2_d：這些 NPC 還沒登記（地圖代理做好後重新整理即可），支線選項暫時插不進去：'+[...MISS].join('、'));
}catch(e){console.error('ev2_d：開機插入失敗',e)}});

/* 測試、整合用 */
window.ev2d={missing:()=>[...MISS],added:()=>ADDED.slice(),chances:()=>CH.map(o=>[o.id,G?Ev.cs(o.id).s:'']),sync,ROSTER,WANT};
})();
