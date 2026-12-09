'use strict';
/* ═══ 第 2 期主線 C：P2E11 天元河水麒麟洞、P2E13 返程清算（本期收尾） ═══
   設計書：_work/c03_第2期.md 的 2.2、P2E11（每日流程、X0～X10、預設結果、關鍵戰鬥、獎勵總表）、P2E13、2.3.8～2.3.9、2.7.1～2.7.3、2.8.3、2.11。

   【寫法】
   - P2E11 是一個 kind:'big'、len:12 的節點（洞日 0 兩天＋洞日 1～10），內部分成「段」（旗標 _C2段）：
       X0 出航與品級檢測（雲紋港）→ X0b 七寸劍競價、連船（巨艦）→ X1 下潛、黑暗水段 → X2 食肉蟲、冰室、內奸、南宮越伏擊（含 X3）
       → X4 傳訊、火龍魚、神宗 → X5 麒麟鐵、羅漢寺 → X6a 罹難谷口會合 → X6b 銅一招降（之後洞日 5～7 營地自由活動：賭鬥、密會）
       → X7 罹難谷一個時辰 → X8 冰霧山（南宮越投誠、崩塌、炸冰、水菩提）→ X9 劫殺、修羅蛙、人仙、出洞 → X10 水麒麟甦醒（節點完成）
     每段有「開始的洞日／時辰」和「最晚的那一天」。秘境不等人：過了那一天還沒參加，就照預設結果（楊凌版／楊凌已死版）寫旗標，跳到下一段。
     每段跑完把節點改回「待發生」（同 ev_c 的 cHold 寫法），下一段時間、地點到了再開始；能接著跑的段會在同一次事件裡連著跑。
   - 洞日：d0＝P2E11 的到期日（P2E10 完成日）。洞日 0＝d0、d0+1；洞日 n（n≥1）＝d0+1+n；洞日 10＝d0+11＝節點完成日。
   - 隨隊（旗標 _C2隨隊）＝登船或偷渡進洞的人；在洞裡（_C2在洞）＝出水到冰天雪原以後、從出口寒潭出來以前。洞日 10 還在洞裡＝D-麒麟醒。
   - 沒上船的人：可以到天元河鯰魚灣偷渡（洞日 1～9，被大鯰魚吞進後門冰窟）；什麼都不做，洞日 10 過後節點自動照預設結果結束（放棄）。
   - 地圖 id 照設計書地點名，地圖代理還沒做好或名字不同時用候選清單（C2.MC）找第一個存在的；都沒有就不限地點觸發、不傳送。
     洞裡每張圖都會自動加一個「循著冰稜追上大隊」的互動點（大隊不在這張圖時出現），避免地圖沒連通時卡在洞裡。
   - P2E13（len:4）：第 1 天船上清算 → 第 2～3 天雲紋（七寸劍交割、死人谷估價）→ 第 4 天本期結束（期末字卡、主結局傾向、call phaseFloor 2、
     flag 第2期結束、小結局選擇、自動存檔；同第 1 期 ev_c.js 的 phaseEnd）。沒出洞的人照預設結果自動完成，一樣進入期末。

   【給其他代理接的旗標／介面】
   - 主線 B（P2E09 神仙教）：
     ・洞日 8～9 炸冰（P2E09b）：X8 第 4 步會先設 flag P2E09b=開始、_C2見炸藥=1，然後依序找對話 b_P2E09b、P2E09b、d_P2E09b，
       有就 dialog 它（目前主線 B 寫的是 d_P2E09b，裡面寫 flag 禹春春=死／生、P2E09b=1）；都沒有就跑本檔的備用版 c2_禹春春。跑完設 P2E09b=結束。
       主線 B 的後備訪客（洞日 9 申時、沒有 禹春春／P2E09b 旗標）因此不會在跑過 X8 後重複出現。
       有 flag 知曉人仙傳聞=1 時，進對話前已經跳過提示，並設 _C2早一回合=1（擊殺禹春春多 1 回合）。
     ・P2E13 第 3 天（P2E09c 清剿令）：P2E13 第 1 天玩家選上報時，有 hook B2上報神仙教 就 call 它（主線 B 已提供），沒有才自己設
       上報神仙教=1、神仙教上報=玩家；沒上報時照預設設 神仙教上報=楊凌（楊凌已死＝秦末）。P2E13 第 1 天同時預設 贓物判歸=楊凌（楊凌已死＝何洋）。
     ・P2E13 只有 出洞=1（從出口寒潭正常出來）的人能參加；其他人（沒上船、投敵出洞=戎）照預設結果自動完成，一樣進期末。
       清剿令公告可寫 {kind:'notice',pre:'P2E11',gap:2,req:'flag:神仙教上報'}（P2E13 第 1 天＝P2E11 完成當天）。
       另外 P2E13 進行中每段都會更新 _C2P2E13天＝1～4。
   - 支線（ev2_d）：P2Q12 何洋 在 X9 劫殺場景裡直接處理（flag P2Q12=作證｜只救｜不救、何洋=背）；崔鶯留活口設 崔鶯=生（P2Q14 接）；
     麒麟鐵設 麒麟鐵=玩家｜分｜楊凌｜綿正東（P2Q13 接）；偷渡用的大鯰魚戰（P2Q09 可共用敵人 id 大鯰魚）。2.11 的 DB.ending 由支線寫，本檔只觸發：
     D-泥鰍 D-溺水 D-罹難 D-觸手 D-修羅蛙 D-天狼衛 D-私藏 D-驚醒 D-麒麟醒 P2S06 P2S01 P2S07 P2S08 P2S10。
   - 系統（sys_p02）：讀 _C2在洞（在秘境裡）、_C2段、洞日（C2.cday()）；本檔給的物品 避水丹（每人 2 顆，X1、X9 各吞一顆）、鯰魚血、熊心。
     冰霜靈芝讓玩家升 2 級、麒麟鐵 3～5 級、水菩提 3 級，P2E12 首位 40 級由系統自己偵測。
   - 世界旗標（本檔寫）：P2E11登船 偷渡 出洞(1｜戎) 七寸劍 救張薑 蕭晨 射熊 動搖 天狼衛 冰霜靈芝 傳訊 火龍魚 銅四 東方浩劫 地圖 地圖片 麒麟鐵
     救羅漢 掩飾投降 揭發投降 李狩 招降 賭鬥 天意真經 老祖 熊王 崔鶯 拉李懷義 南宮越 背雲若 雲若(棄) 雲若死 水菩提 人仙 劫殺 P2Q12 銅一 銅九 銅十三
     薑天愛死 張神道重傷 四皇子重傷 上繳鱗甲 私藏鱗甲 讓功雲若 揭發觀星 觀星封口 趙洵脈 上報神仙教 神仙教上報 贓物判歸
     七品考核(通過｜未過) 六品除名 冒名被識破 南宮越殺心 南宮越誓殺 賭鬥(勝N) 雲若=棄 鐵衣司好感（計數） 第2期結束；傾向:E01…（同第 1 期 cTend）。
   - 讀別人的旗標：楊凌死、名額（物品 通行牒／水麒麟洞通行牒，或旗標 名額、水麒麟洞名額）、七寸劍（物品 七寸劍 或旗標 七寸劍持有者=玩家）、
     天意神刀（功法，或旗標 天意神刀持有者=玩家、巨靈門功勞第一=玩家）、隱身符持有者、知曉人仙傳聞、綿正東舊圖、首位40、張寧、港口、巨靈門眼線、
     神仙教、反間、鯰魚灣後門（沒有時 X0 由秦末告訴你）。
   自己用的暫存旗標一律以 _C2 開頭。 */

/* ─────────────── 共用小工具 ─────────────── */
const C2=(()=>{
 const F=k=>World.flag(k),S=(k,v)=>World.set(k,v);
 const ylDead=()=>F('楊凌')=='死'||!!F('楊凌死');
 /* 地圖候選：設計書地點名優先 */
 const MC={港:['港口棧橋','雲紋港','雲紋省府港口'],艦:['巨艦連環陣','巨艦甲板','巨艦'],鯰:['鯰魚灣'],
  雪原:['雪原冰窟','冰天雪原'],冰室:['冰山冰室二','冰山冰室'],雪谷:['雪谷暗河','雪谷'],神宗:['神宗營地','雪谷暗河'],
  礦洞:['老礦洞一層','老礦洞三層'],岔路:['地下岔路網二','地下岔路網'],營地:['罹難谷口營地'],谷:['罹難谷中','罹難谷'],
  霧山:['冰霧山腳','冰霧山'],菩提:['水菩提寒潭'],出口:['出口寒潭'],後門:['後門冰窟'],雲紋:['雲紋省府港口','港口棧橋','雲紋省府街']};
 const AREA={港:'雲紋港',艦:'天元河・漕幫巨艦',鯰:'天元河・鯰魚灣（偷渡）',雪原:'水麒麟洞・冰天雪原',冰室:'水麒麟洞・冰山冰室',雪谷:'水麒麟洞・雪谷暗河',礦洞:'水麒麟洞・礦幫老礦洞',
  營地:'水麒麟洞・罹難谷口營地',谷:'水麒麟洞・罹難谷',霧山:'水麒麟洞・冰霧山',菩提:'水麒麟洞・水菩提寒潭',神宗:'水麒麟洞・神宗營地',岔路:'水麒麟洞・地下岔路網',出口:'出口寒潭',後門:'後門冰窟',雲紋:'雲紋省府'};
 const CAVE=['雪原','冰室','雪谷','神宗','礦洞','岔路','營地','谷','霧山','菩提','出口','後門'];
 function mp(k){if(typeof MAP=='undefined')return null;for(const id of MC[k]||[k])if(MAP[id]&&MAP[id].td)return id;return null}
 /* 洞裡的地圖：候選清單裡的，加上所屬區是水麒麟洞的 */
 function caveMap(id){id=id||(G&&G.map);if(!id)return false;try{if(typeof Sys2!='undefined'&&Sys2.Cave)return!!Sys2.Cave.zone(id)}catch(e){}
  for(const k of CAVE)if((MC[k]||[]).includes(id))return true;return/^水下通道|入口寒潭/.test(id)}
 /* 洞日 */
 const d0=()=>{const s=G.ev.P2E11;if(s&&s.due!=null)return s.due;const e=DB.T.event.P2E11;return e?Ev.due(e):null};
 const off=()=>{const d=d0();return d==null?null:G.cal.day-d};
 const cday=()=>{const o=off();if(o==null)return null;return o<=1?0:o-1};
 const aboard=()=>!!F('_C2隨隊'),inCave=()=>!!F('_C2在洞');
 const yl=()=>!ylDead();
 /* 南宮越要的人頭：玩家功勞第一（拿到天意神刀）就是玩家；不然是楊凌；楊凌已死改雲若 */
 const tdBlade=()=>!!(G.p.arts['天意神刀']||F('天意神刀持有者')=='玩家'||F('巨靈門功勞第一')=='玩家');
 const target=()=>tdBlade()?'玩家':yl()?'楊凌':'雲若';
 /* 楊凌手上有沒有天意神刀（玩家拿走或交京都就沒有） */
 const ylBlade=()=>yl()&&!tdBlade()&&(F('天意神刀持有者')||'楊凌')=='楊凌';
 const hasPass=()=>Inv.count('通行牒')>0||Inv.count('水麒麟洞通行牒')>0||!!F('名額')||!!F('水麒麟洞名額')||!!F('名額:水麒麟洞');
 const hasSword=()=>Inv.count('七寸劍')>0||F('七寸劍持有者')=='玩家';
 /* 六品氣息（2.8.3）：基礎力≥100 且敏≥70，或同時運轉兩門內功（精神類不算） */
 const sixth=()=>{const p=G.p;if(p.str>=100&&p.agi>=70)return true;return Arts.list().filter(a=>a.d.type=='內功'&&!a.d.spirit).length>=2};
 const iron=()=>typeof Fac!='undefined'&&Fac.member('鐵衣司');
 return{F,S,ylDead,yl,ylBlade,MC,AREA,CAVE,mp,caveMap,d0,off,cday,aboard,inCave,tdBlade,target,hasPass,hasSword,sixth,iron}})();

/* ─────────────── 物品、功法（已經有人登記過就不重登） ─────────────── */
const c2Item=o=>{if(!DB.T.item[o.id])DB.item(o)};
c2Item({id:'避水丹',name:'避水丹',unit:'顆',price:0,desc:'司禮監發的蠟封丹丸。吞下後一個時辰（60 分鐘）內能在水下呼吸、抗住水壓。水麒麟洞每人兩顆：去一顆、回一顆。'});
c2Item({id:'鯰魚血',name:'鯰魚血',unit:'份',price:0,desc:'大鯰魚的血。喝下後 30 分鐘內不累積寒冷；沒有避水丹時，運功硬撐也能憋著游一段。',use:{fx:'cold blood'}});
c2Item({id:'鯰魚肉',name:'鯰魚肉',unit:'塊',price:0,desc:'大鯰魚的肉，又腥又韌。每吃一塊力量 +1，最多三次。',use:{fx:'call c2Catfish'}});
c2Item({id:'熊心',name:'冰霜力熊心臟',unit:'顆',price:0,desc:'成年冰霜力熊的心臟。生吃之後，寒冷累積永久減半。',use:{fx:'cold heart;flag 熊心=1'}});
c2Item({id:'ore4',name:'麒麟鐵',unit:'兩',price:20000,desc:'八十年才見天日一次的礦。十兩一斤；可以打百鍊麒麟鶴嘴鋤（第 3 期）。'});
c2Item({id:'奇花異草',name:'奇花異草',unit:'株',price:2000000,cat:'奇花異草',desc:'罹難谷裡摘的，品質比外面同年份的高上幾成。一袋十五、六株，約值三萬兩。'});
c2Item({id:'水麒麟洞地圖',name:'水麒麟洞地圖（殘缺，三分之一）',unit:'片',price:0,desc:'羊皮殘片，冰稜以黑點標示，紅圈是目的地。三片合一，會顯示麒麟蛻甲處。'});
c2Item({id:'麒麟鱗甲',name:'麒麟鱗甲',unit:'片',price:0,desc:'水麒麟蛻下的鱗甲。依規矩必須上繳；私藏被查到，抄家滅族。'});
c2Item({id:'淬金破甲飛刀',name:'淬金破甲飛刀',unit:'把',price:0,knife:110,pierce:.3,desc:'淬了赤金的破甲飛刀，攻擊 110、破甲（無視對方三成防禦），重量是普通飛刀的三倍。南宮越賭輸的彩頭。學了飛刀術（流星飛刀、天意神刀）才用得上：不用裝備，身上有就能出手，每次用掉一把，先用攻擊最高的那種。'});
c2Item({id:'觀星贓物',name:'觀星書院的贓物',unit:'袋',price:0,desc:'從劫殺組身上搜出的收穫袋，裡面是別人的奇花異草和兵器。是揭發觀星書院的證物。'});
c2Item({id:'骨笛',name:'骨笛',unit:'支',price:0,desc:'崔鶯的役獸骨笛。'});
c2Item({id:'奸細名單',name:'天狼衛奸細名單',unit:'份',price:0,desc:'南宮越投誠時口述、你記下的名單。'});
c2Item({id:'天意真經秘笈',name:'天意真經',unit:'卷',price:0,desc:'天意門老祖懷裡的一流精神內功。精神 30 才能參悟。',use:{fx:'call c2LearnTY'}});
if(!DB.T.art['天意真經'])DB.art({id:'天意真經',name:'天意真經',tier:'一流',type:'內功',sub:'精神類',spirit:1,multi:1,req:'spi>=30',perm:{spi:[10,20,40,80]},
 onRealm:['','','','flag 絕對專注=1;toast 領悟「絕對專注」',''],desc:'天意門老祖的一流精神內功。精神 +10／20／40／80，登堂入室領悟「絕對專注」。精神類內功能提高精神上限。'});

/* ─────────────── 敵人與戰鬥（2.3.8、2.3.9、P2E11 關鍵戰鬥） ─────────────── */
const c2Enemy=o=>{if(!DB.T.enemy[o.id])DB.enemy(o)};
c2Enemy({id:'巨型泥鰍（小）',name:'巨型泥鰍',look:'巨型泥鰍',lv:40,str:90,agi:60,spi:4,hp:3000,xh:1,skills:['e_bite','e_web'],kind:'beast'});
c2Enemy({id:'雪原食肉蟲',name:'雪原食肉蟲',look:'scorp',lv:25,str:22,agi:25,spi:2,hp:250,xh:.1,skills:['e_bite','e_ice'],kind:'beast',drop:[['寒蟲甲殼',1,.5],['寒毒囊',1,.2]]});
c2Enemy({id:'冰霜力熊（幼體）',name:'冰霜力熊（幼體）',look:'冰霜力熊',lv:38,str:80,agi:48,spi:6,hp:1500,xh:.5,skills:['e_claw','e_sweep'],kind:'beast'});
c2Enemy({id:'冰霜力熊（成年）',name:'冰霜力熊（成年）',look:'冰霜力熊',lv:58,str:120,agi:78,spi:8,hp:4000,xh:1.5,skills:['e_claw','e_sweep','e_roar'],kind:'beast',drop:[['熊心',1,1]]});
c2Enemy({id:'天狼衛',name:'天狼衛',look:'天狼衛',lv:36,str:48,agi:34,spi:12,hp:520,xh:.3,skills:['e_arrow','e_stab','e_poison']});
c2Enemy({id:'南宮越',name:'南宮越（銅五）',look:'天狼衛',lv:45,str:77,agi:68,spi:40,hp:2200,boss:1,skills:['e_cut','e_arrow','e_charge']});
c2Enemy({id:'銅四',name:'銅四',look:'天狼衛',lv:44,str:70,agi:66,spi:30,hp:1800,boss:1,skills:['e_cut','e_stab']});
c2Enemy({id:'銅九',name:'銅九',look:'天狼衛',lv:43,str:72,agi:58,spi:22,hp:1800,boss:1,skills:['e_arrow','e_stab']});
c2Enemy({id:'銅一',name:'銅一',look:'天狼衛',lv:46,str:82,agi:72,spi:35,hp:2400,boss:1,skills:['e_arrow','e_roar']});
c2Enemy({id:'銅十三',name:'銅十三',look:'天狼衛',lv:47,str:85,agi:75,spi:45,hp:2600,boss:1,skills:['e_cut','e_poison','e_roar']});
c2Enemy({id:'崔鶯',name:'崔鶯',look:'np2',lv:30,str:38,agi:45,spi:40,hp:600,xh:.5,skills:['e_stab','e_web']});
c2Enemy({id:'修羅蛙',name:'修羅蛙',look:'巨型泥鰍',lv:65,str:120,agi:110,spi:10,hp:5000,xh:2,skills:['e_web','e_bite','e_charge'],kind:'beast',drop:[['修羅蛙毒腺',1,1]]});
c2Enemy({id:'觸手',name:'觸手怪的觸手',look:'巨型泥鰍',lv:50,str:70,agi:40,spi:1,hp:1000,xh:.3,skills:['e_web','e_sweep'],kind:'beast'});
c2Enemy({id:'大鯰魚',name:'大鯰魚',look:'巨型泥鰍',lv:45,str:120,agi:60,spi:5,hp:6000,boss:1,skills:['e_bite','e_charge'],kind:'beast'});
c2Enemy({id:'觀星劫殺伏擊',name:'觀星書院弟子',look:'m2',lv:40,str:62,agi:45,spi:20,hp:1200,xh:.4,skills:['e_web','e_stab']});
c2Enemy({id:'觀星劫殺看守',name:'觀星書院弟子',look:'m2',lv:43,str:72,agi:58,spi:22,hp:1500,xh:.5,skills:['e_web','e_stab','e_cut']});
c2Enemy({id:'戎營拳手',name:'戎營拳手',look:'天狼衛',lv:40,str:55,agi:40,spi:10,hp:1000,xh:.3,skills:['e_hit','e_charge']});
c2Item({id:'寒蟲甲殼',name:'寒蟲甲殼',unit:'片',price:20,desc:'雪原食肉蟲的甲殼。'});
c2Item({id:'寒毒囊',name:'寒毒囊',unit:'個',price:2000,desc:'雪原食肉蟲的毒囊，藥行收兩兩一個。'});
c2Item({id:'修羅蛙毒腺',name:'修羅蛙毒腺',unit:'個',price:0,desc:'修羅蛙的毒腺，死人谷高價收。'});
const C2B=(id,o)=>DB.battle(Object.assign({id,lethal:false,lose:'call c2Noop'},o));
C2B('P2E11_泥鰍',{title:'黑暗水段・巨型泥鰍',enemies:['巨型泥鰍（小）'],flee:false});
C2B('P2E11_食肉蟲',{title:'雪原食肉蟲群',enemies:['雪原食肉蟲','雪原食肉蟲','雪原食肉蟲','雪原食肉蟲','雪原食肉蟲']});
C2B('P2E11_雪谷',{title:'雪谷・假扮搶魚的天狼衛',enemies:['天狼衛','天狼衛','天狼衛']});
C2B('P2E11_銅四',{title:'神宗營地・銅四',enemies:['銅四'],flee:false});
C2B('P2E11_銅九',{title:'地下岔路・銅九',enemies:['銅九','天狼衛','天狼衛'],flee:false});
C2B('P2E11_崔鶯',{title:'罹難谷・崔鶯的熊群',enemies:['崔鶯','冰霜力熊（幼體）'],mod:.8});
C2B('P2E11_修羅蛙',{title:'出口寒潭・修羅蛙',enemies:['修羅蛙'],flee:false});
C2B('P2E11_觸手',{title:'水菩提寒潭・觸手怪',enemies:['觸手','觸手'],flee:false});
C2B('P2E11_銅十三',{title:'寒潭邊・銅十三',enemies:['銅十三','天狼衛','天狼衛'],flee:false});
C2B('P2E11_劫殺伏擊',{title:'絆馬索・觀星書院伏擊組',enemies:['觀星劫殺伏擊','觀星劫殺伏擊','觀星劫殺伏擊','觀星劫殺伏擊','觀星劫殺伏擊']});
C2B('P2E11_劫殺看守',{title:'觀星書院看守組',enemies:['觀星劫殺看守','觀星劫殺看守']});
C2B('P2E11_大鯰魚',{title:'鯰魚灣・大鯰魚',enemies:['大鯰魚'],flee:false});
C2B('P2E11_夜襲',{title:'營地夜襲',enemies:['天狼衛','天狼衛']});
C2B('P2E11_密會被擒',{title:'戎營・被發現',enemies:['天狼衛','天狼衛','天狼衛'],flee:false});

/* ─────────────── 通用掛勾 ─────────────── */
DB.hook('c2Noop',()=>{});
/* 四皇子好感：主線 B 有 B2皇（順便同步 四皇子好感 旗標）就用它 */
DB.hook('c2皇',n=>{n=+n||0;if(DB.T.hook.B2皇)return DB.T.hook.B2皇(n);const id=['趙征','四皇子趙征','四皇子'].find(k=>DB.T.npc[k])||'趙征';World.addFav(id,n);World.set('四皇子好感',World.fav(id))});
/* 宗門好感：同主線 B 的 宗門好感:<宗門> */
DB.hook('c2宗',(k,n)=>{if(DB.T.hook.B2宗)return DB.T.hook.B2宗(k,n);const key='宗門好感:'+k;World.set(key,(+World.flag(key)||0)+(+n||0));UI.toast(`${k} 好感 ${+n>0?'+':''}${n}`)});
/* 打一場不跳「昏迷」視窗的戰鬥（結果寫 _勝），輸了的後果由對話決定 */
DB.hook('c2Fight',async id=>{const oa=UI.ask;UI.ask=function(t,...a){return t=='昏迷'?Promise.resolve(1):oa.call(this,t,...a)};
 try{const r=await Fight.start(id);World.set('_勝',r.win?1:0)}finally{UI.ask=oa}});
DB.hook('c2Roll',(p,k)=>{World.set(k,Math.random()*100<+p?1:0)});
DB.hook('c2Add',(k,n)=>{World.set(k,(+World.flag(k)||0)+(+n||0))});
DB.hook('c2Lv',n=>{n=+n||1;const p=G.p;let s=Math.max(0,Pl.need(p.lv)-p.exp);for(let i=1;i<n;i++)s+=Pl.need(p.lv+i);Pl.gainExp(s,'任務')});
DB.hook('c2Catfish',()=>{const n=+World.flag('鯰魚肉次數')||0;if(n>=3){UI.toast('再吃也沒有用了');return}World.set('鯰魚肉次數',n+1);G.p.str++;UI.toast('力量 +1（第 '+(n+1)+' 次）','gold');UI.hud()});
/* 四宗玩家好感一起加 */
DB.hook('c2Four',n=>{for(const id of['林彩衣','薑天愛','張神道','李狩'])World.addFav(id,+n||0)});
/* 每段對話開頭重算給條件用的暫存旗標 */
DB.hook('c2Sync',()=>{const S=(k,v)=>{if(v)G.flags[k]=v===true?1:v;else delete G.flags[k]};
 S('_C2楊凌',C2.yl());S('_C2目標',C2.target());S('_C2是目標',C2.target()=='玩家');S('_C2名額',C2.hasPass());S('_C2六品',C2.sixth());
 S('_C2七寸劍',C2.hasSword());S('_C2鐵衣',C2.iron());S('_C2神刀',C2.tdBlade());S('_C2鯰魚灣',!!C2.mp('鯰'));S('_C2營地圖',!!C2.mp('營地'));
 const t=C2.target();S('_C2目標名',t=='玩家'?'就站在殿下身邊的那位':t);
 S('_C2可拖',Inv.count('避水丹')>0&&(Pl.st('str')>=120||C2.yl()||(!World.flag('雲若受傷')&&!World.flag('雲若死')&&World.fav('雲若')>=40)));
 S('_C2合力',C2.yl()||(!World.flag('雲若受傷')&&!World.flag('雲若死')&&World.fav('雲若')>=40));
 S('_C2可借丹',['雲若','薑天愛','張神道','林彩衣','李狩','東方浩劫','慧空','何洋','綿正東'].some(id=>World.fav(id)>=60&&!World.flag(id+'死')))});

/* ─────────────── 分段引擎（P2E11、P2E13 共用） ───────────────
   段：{k 代號, o 從到期日算第幾天開始, h 幾點開始, e 最晚第幾天（過了照預設）, late 最晚那天幾點以後算錯過, m 地點（C2.MC 的鍵）}；
   段跑完用 call c2Go 下一段；call c2Next＝跟著大隊等到下一段（跳時間、傳送）。 */
function C2Engine(o){const F=k=>World.flag(k);
 const seg=()=>{const k=F(o.key)||o.segs[0].k;return o.segs.find(s=>s.k==k)||null};
 const off=()=>{const b=o.base();return b==null?null:G.cal.day-b};
 const started=s=>{const x=off();return x!=null&&(x>s.o||x==s.o&&Clock.hour()>=s.h)};
 const go=k=>{World.set(o.key,k);Ex.dirty()};
 const next=s=>{const i=o.segs.indexOf(s);return o.segs[i+1]?o.segs[i+1].k:'DONE'};
 const late=s=>{const x=off();if(x==null||s.e==null)return false;return x>s.e||x==s.e&&s.late!=null&&Clock.hour()>=s.late};
 function catchUp(){let n=0;for(;n<30;n++){const s=seg();if(!s||!late(s))break;if(o.defs[s.k])o.defs[s.k]();go(next(s))}return n}
 function hold(){const st=Ev.st(o.id);if(st.s=='進行中'){st.s='待發生';st.since=G.cal.day}Ex.dirty();UI.hud()}
 async function run(){const g0=G;for(let i=0;i<24;i++){const n=catchUp();if(n&&o.missed)o.missed(n);
   if(G!==g0||!G||App.mode!='game'||Ev.st(o.id).s!='進行中')return;const s=seg();if(!s)return;if(!o.ready(s,started(s))){hold();return}
   const k0=F(o.key)||o.segs[0].k,a0=o.mark?o.mark():'';await Dlg.run(o.dlg(s),null,{ev:o.id});
   if(G!==g0||!G||App.mode!='game'||Ev.st(o.id).s!='進行中')return;if(!seg())return;
   if((F(o.key)||o.segs[0].k)==k0&&(o.mark?o.mark():'')==a0){hold();return}}hold()}
 function skipAll(){for(let n=0;n<30;n++){const s=seg();if(!s)return;if(o.defs[s.k])o.defs[s.k]();go(next(s))}}
 const ok=()=>{const s=seg();return!!s&&o.ready(s,started(s))};
 return{seg,off,started,go,next,late,catchUp,hold,run,skipAll,ok,o}}

/* P2E11 的段。o＝從 P2E10 完成日算第幾天：洞日 0＝o0～1，洞日 n＝o(n+1)。 */
const C2SEG=[
 {k:'X0',o:0,h:0,e:1,m:'港'},{k:'X0b',o:1,h:8,e:1,m:'艦'},{k:'X1',o:2,h:6,e:2,m:'艦'},
 {k:'X2',o:3,h:6,e:3,m:'雪原'},{k:'X4',o:4,h:6,e:4,m:'雪原'},{k:'X5',o:4,h:13,e:4,m:'礦洞'},
 {k:'X6a',o:5,h:8,e:5,m:'營地'},{k:'X6b',o:6,h:10,e:6,m:'營地'},{k:'X7',o:9,h:8,e:9,late:10,m:'營地'},
 {k:'X8',o:9,h:9,e:10,m:'霧山'},{k:'X9',o:10,h:6,e:11,late:12,m:'出口'},{k:'X10',o:11,h:12,e:null,m:null}];
const C2onShip=()=>{if(!G)return false;if(C2.MC.艦.includes(G.map))return true;const m=typeof MAP!='undefined'&&MAP[G.map];return!!(m&&/巨艦/.test(String(m.n||'')))};

/* 錯過某段時的預設結果（照小說；楊凌已死照 2.7.3）。只寫還沒寫過的旗標。 */
const C2DEF=(()=>{const F=k=>World.flag(k),S=(k,v)=>{if(F(k)==null)World.set(k,v)},yl=()=>C2.yl(),R=p=>Math.random()<p;
 return{
 X0(){World.set('_C2X0看過',1)},
 X0b(){},
 X1(){if(F('救張薑')!=null||F('張薑獲救'))return;if(yl())World.set('張薑獲救','楊凌');else{S('薑天愛死',1);S('張神道重傷',1);World.npcSet('薑天愛','dead')}},
 X2(){S('蕭晨',yl()?'斬':'放');if(F('蕭晨')=='斬')World.npcSet('蕭晨','dead');S('冰霜靈芝',yl()?'楊凌':'無');if(!yl())S('四皇子重傷',1)},
 X4(){S('傳訊',yl()?'楊凌':'雲若');S('火龍魚',yl()?'楊凌':'何洋');
  if(!F('銅四')&&!F('東方浩劫')){if(yl()){if(F('首位40')=='玩家'){World.set('銅四','逃');if(R(.2))World.set('東方浩劫','降')}else World.set('銅四','死')}else World.set('東方浩劫',R(.4)?'降':'拒降')}},
 X5(){S('麒麟鐵',yl()?'楊凌':'綿正東');S('銅九',yl()?'死':'逃')},
 X6a(){},X6b(){},
 X7(){S('天意真經',yl()?'楊凌':'留');S('老祖',F('天意真經')=='楊凌'?'斬':'留');S('崔鶯','死');if(yl()&&!F('_C2熊'))S('熊王','解')},
 X8(){S('南宮越','死');if(yl())S('禹春春','死');
  if(!F('水菩提')){const h=F('隱身符持有者');if(yl()&&(h=='楊凌'||!h&&R(.5)||h&&h!='楊凌'&&R(.7)))World.set('水菩提','楊凌');else World.set('水菩提','四宗')}},
 X9(){S('劫殺',yl()?'楊凌':'無');S('銅一',yl()?'死':'逃');S('人仙',yl()||R(.5)?'回封':'戎得')},
 X10(){}}})();

const C2E=C2Engine({id:'P2E11',key:'_C2段',segs:C2SEG,defs:C2DEF,base:()=>C2.d0(),mark:()=>C2.aboard()?'1':'',
 ready(s,st){const F=k=>World.flag(k);const o=C2.off();if(o==null)return false;
  if(!C2.aboard()){if(!F('_C2X0看過')){if(o>1)return false;const m=C2.mp('港');return!m||G.map==m}
   if(F('_C2偷渡暫緩')||o<2||o>10||(o==10&&Clock.hour()>=20))return false;const m=C2.mp('鯰')||C2.mp('港');return!!m&&G.map==m}
  if(!st)return false;if(!s.m)return true;if(s.m=='艦')return C2onShip()||!C2.mp('艦');const m=C2.mp(s.m);return!m||G.map==m},
 dlg(s){if(!C2.aboard())return!World.flag('_C2X0看過')?'c2_X0':'c2_偷渡';return'c2_'+s.k},
 missed(n){if(C2.aboard())UI.toast('秘境不等人：你錯過了大隊的一段行程，事情照原本的樣子發展了。','gold')}});

/* 節點的地點、時段（給事件系統讀） */
C2.where=()=>{if(!G)return{area:'雲紋港'};const F=k=>World.flag(k);const s=C2E.seg();if(!s)return{area:'天元河・巨艦'};
 if(!C2.aboard()){if(!F('_C2X0看過')){const m=C2.mp('港');return m?{map:m,x:760,label:'出航的巨艦',area:'雲紋港（出航）'}:{area:'雲紋港（出航）'}}
  const k=C2.mp('鯰')?'鯰':'港',m=C2.mp(k);return m?{map:m,x:760,label:k=='鯰'?'渾濁的河灣':'僱船去鯰魚灣',area:'天元河鯰魚灣（偷渡，洞日 1～9）'}:{area:'天元河鯰魚灣（偷渡，洞日 1～9）'}}
 if(!s.m)return{area:C2.inCave()?'水麒麟洞（快從出口寒潭出去！）':'天元河・巨艦（等水麒麟甦醒）'};
 if(s.m=='艦'&&C2onShip())return{map:G.map,area:C2.AREA.艦};
 const m=C2.mp(s.m);return m?{map:m,x:760,label:'大隊',area:C2.AREA[s.m]}:{area:C2.AREA[s.m]}};
/* 使用者 2026-12-06：時段要寫成開服第幾天、時辰加 AM/PM 時:分（洞日 0＝P2E11 開始那兩天，洞日 n＝開始後第 n+1 天） */
C2.whenText=()=>{const s=C2E.seg();if(!s||!G)return'';const d=C2.d0(),D=(a,b)=>d==null?'':b==null||b==a?`（開服第 ${d+a} 天）`:`（開服第 ${d+a}～${d+b} 天）`;if(!C2.aboard())return!World.flag('_C2X0看過')?'出航那兩天（洞日 0）'+D(0,1):'洞日 1～9'+D(2,10);
 const n=s.o<=1?0:s.o-1;return`洞日 ${n}${D(s.o)}${s.h?'，'+Clock.at(s.h)+' 以後':''}`};

/* 系統的洞日跟本節點對齊（P2E10 放棄、自動時也一樣） */
function c2SyncSys(){try{const d=C2.d0();if(d!=null&&typeof Sys2!='undefined'&&Sys2.Cave){const c=Sys2.Cave.C();if(c.d0==null)c.d0=d}}catch(e){}}
/* 跳時間時當作跟著大隊在篝火邊休息：寒冷不累積 */
function c2Rest(){try{if(typeof Sys2!='undefined'&&Sys2.Cave){const c=Sys2.Cave.C();c.lastT=G.t;c.pillT=G.t;c.cold=Math.max(0,c.cold-30)}}catch(e){}}

/* 段的跳轉、傳送 */
DB.hook('c2Go',k=>C2E.go(k));
DB.hook('c2Tp',async(k,x)=>{const m=C2.mp(k);if(!m||G.map==m)return;await Ex.fadeOut();Ex.enter(m,+x||520,true);await Ex.reveal()});
DB.hook('c2Skip',async(o,h)=>{const d=C2.d0();if(d==null)return;Clock.skipTo(d+(+o),+h||0);c2Rest()});
/* 跟著大隊等到下一段開始，並到那一段的地點 */
DB.hook('c2Next',async()=>{const s=C2E.seg();if(!s)return;const d=C2.d0();if(d!=null&&!C2E.started(s)){Clock.skipTo(d+s.o,s.h);c2Rest()}
 if(s.m&&s.m!='艦'){await DB.T.hook.c2Tp(s.m)}else if(s.m=='艦'&&!C2onShip())await DB.T.hook.c2Tp('艦')});
/* 機率：call c2Roll 百分比 旗標；屬性判定：call c2Chk agi 門檻 旗標（門檻時約 55%，每高 10 點 +6%） */
DB.hook('c2Chk',(k,th,f)=>{const v=Pl.st(k)||0;const p=Math.max(.1,Math.min(.95,.55+(v-(+th))*.006));World.set(f,Math.random()<p?1:0)});
/* 內功、武技加經驗：call c2Arts 內功數 內功經驗 武技數 武技經驗 */
DB.hook('c2Arts',(ni,nx,mi,mx)=>{const L=Arts.list();let a=0,b=0;for(const x of L){if(x.d.type=='內功'){if(a<+ni&&+nx){Arts.gain(x.id,+nx);a++}}else if(b<+mi&&+mx){Arts.gain(x.id,+mx);b++}}
 if(a||b)UI.toast(`功法經驗：內功 ${a} 門 +${nx}${+mi?`、武技 ${b} 門 +${mx}`:''}`,'gold')});
DB.hook('c2TYNow',()=>{if(Pl.st('spi')<30){UI.toast('精神要 30 才參悟得了《天意真經》，先收著');return}if(Inv.take('天意真經秘笈',1))Arts.learnNow('天意真經')});
DB.hook('c2LearnTY',()=>{Inv.give('天意真經秘笈',1,true);World.set('天意真經','玩家');UI.toast(Pl.st('spi')<30?'精神要 30 才參悟得了《天意真經》，先收在行囊':'《天意真經》收進行囊了，到行囊使用就能參悟')});/* 使用者 2026-12-06：武學一律先拿到秘笈 */

/* ─────────────── P2E11 用的掛勾 ─────────────── */
DB.hook('c2DefSeg',k=>{if(C2DEF[k])C2DEF[k]()});
/* X0 品級檢測：系統的 quota check；用別的旗標拿到名額的人照基礎屬性判 */
DB.hook('c2Check',async()=>{await Fx.run('quota check');const r=World.flag('_檢測');if((!r||r=='無名額')&&C2.hasPass())World.set('_檢測',C2.sixth()?'六品':'過')});
DB.hook('c2Board',async()=>{World.set('_C2隨隊',1);World.set('P2E11登船',1);await Fx.run('cave team');C2E.go('X0b');await DB.T.hook.c2Tp('艦')});
/* 出水進洞（名額＝主隊；偷渡另見 c2Stow） */
DB.hook('c2Enter',async kind=>{kind=typeof kind=='string'?kind:'';await Fx.run('cave enter'+(kind?' '+kind:''));World.set('_C2在洞',1);await Fx.run('pill clear');C2E.go('X2');await DB.T.hook.c2Tp('雪原')});
/* 偷渡：從後門冰窟進洞，前面錯過的段照預設 */
DB.hook('c2Stow',async()=>{World.set('_C2隨隊',1);World.set('偷渡',1);World.set('_C2在洞',1);World.set('_C2偷渡暫緩',undefined);World.set('_C2X0看過',1);
 C2E.catchUp();let s=C2E.seg();while(s&&['X0','X0b','X1'].includes(s.k)){C2DEF[s.k]();C2E.go(C2E.next(s));s=C2E.seg()}
 await Fx.run('cave enter 偷渡');await DB.T.hook.c2Tp('後門');
 await Dlg.line('系統',`你從後門冰窟鑽進了水麒麟洞（洞日 ${C2.cday()}）。大隊現在在「${s&&s.m?C2.AREA[s.m]:'洞裡'}」。洞裡每張地圖都能「循著冰稜追上大隊」。沒有避水丹，回程只能向人借、喝鯰魚血硬撐，或另想辦法。`)});
/* 七寸劍競價（X0） */
DB.hook('c2Sword',async w=>{const has=Inv.count('七寸劍')>0;
 if(w=='學'){if(has){Inv.take('七寸劍',1);if(DB.T.art['七寸劍'])Arts.learnNow('七寸劍')}World.set('七寸劍','學');World.set('七寸劍持有者','玩家');await DB.T.hook.c2皇(5);return}
 if(!has){UI.toast('身上沒有《七寸劍》');return}Inv.take('七寸劍',1);
 if(w=='陸'){Inv.give('peiyuan',100,true);World.addFav('陸雲琛',20);World.set('七寸劍','陸');World.set('七寸劍持有者','鐵衣司')}
 else{Inv.give('peiyuan',150,true);World.set('七寸劍',w=='私賣'?'私賣':'漕');World.set('七寸劍持有者','漕幫');if(w=='私賣')await DB.T.hook.c2皇(-20);else World.addFav('曹俊雄',20)}});
/* 南宮越伏擊的混戰：最多三波，每波 5 人（有天意神刀的冰刀 ×2）；蕭晨反用敵方少、放過敵方多 */
C2B('P2E11_伏擊',{title:'冰山下・南宮越的伏兵',enemies:['天狼衛','天狼衛','天狼衛','天狼衛','天狼衛']});
C2B('P2E11_伏擊弱',{title:'冰山下・南宮越的伏兵（中了假消息，人少了）',enemies:['天狼衛','天狼衛','天狼衛','天狼衛','天狼衛'],mod:.8});
C2B('P2E11_伏擊強',{title:'冰山下・南宮越的伏兵（循著追蹤散，人更多）',enemies:['天狼衛','天狼衛','天狼衛','天狼衛','天狼衛'],mod:1.2});
DB.hook('c2Waves',async()=>{const f=World.flag('蕭晨'),id=f=='反用'?'P2E11_伏擊弱':f=='放'?'P2E11_伏擊強':'P2E11_伏擊';const per=C2.tdBlade()?10:5;let k=+World.flag('_C2殺敵')||0;
 for(let w=1;w<=3;w++){await DB.T.hook.c2Fight(id);if(!G)return;if(!World.flag('_勝')){await Dlg.line('旁白','你被天狼衛的刀網逼退，退回陣中喘氣。');break}k+=per;World.set('_C2殺敵',k);
  if(w<3){const c=await UI.ask('混戰',`<p>這一波你殺了 ${per} 人（共 ${k} 人）。熊吼聲和刀光還沒停。</p><p class="mut">殺敵最多的人得冰霜靈芝（升 2 級）；再殺進去要再打一場，打輸就退回陣中。</p>`,[['再殺進去',1],['退回四皇子身邊（不再殺敵）',0]]);if(!c)break}}});
/* 冰霜靈芝：殺敵不少於楊凌就歸玩家（楊凌有天意神刀 30 人；沒有 15 人；已死 0）。平手算你贏（使用者 2026-12-09：原本平手算楊凌，有一種情況怎麼打都拿不到） */
DB.hook('c2Lingzhi',async()=>{const k=+World.flag('_C2殺敵')||0,y=C2.ylBlade()?30:C2.yl()?15:0;
 if(!C2.yl()){World.set('四皇子重傷',1);await Dlg.line('旁白','混戰中一支冷箭射穿了四皇子的肩甲。他咬著牙沒倒下，臉色卻白得嚇人。')}
 if(k>=y&&k>0){World.set('冰霜靈芝','玩家');await Dlg.line('四皇子',`今天殺敵最多的是${G.p.sur+G.p.name}。冰霜靈芝，賞你。`);
  await DB.T.hook.c2Arts(2,500,4,500);G.p.qimax=(G.p.qimax||0)+200;UI.toast('氣血上限 +200','gold');await DB.T.hook.c2Lv(2)}
 else if(C2.yl()){World.set('冰霜靈芝','楊凌');await Dlg.line('旁白',C2.ylBlade()?'楊凌的冰刀在雪原上劃出一道道白線，倒在他刀下的七品數也數不清。四皇子把冰霜靈芝賞給了他。':'楊凌用手弩和鶴嘴鋤殺出一條血路。四皇子把冰霜靈芝賞給了他。')}
 else World.set('冰霜靈芝','無')});
/* 麒麟鐵升級：40 級以下約 5 級、43 級以下 4 級、再高 3 級；分成減半 */
DB.hook('c2Iron',async r=>{const lv=G.p.lv,n=lv<=40?5:lv<=43?4:3;await DB.T.hook.c2Lv(Math.max(1,Math.round(n*(+r||1))))});
/* 投敵（X3）：跟著天狼衛出洞，P2S06 */
DB.hook('c2Defect',async()=>{World.set('天狼衛','投');Pl.camp('戎族',30);Pl.camp('朝廷',-50);await DB.T.hook.c2皇(-100);
 await Dlg.line('旁白','你一步一步走過雪地，站到了南宮越身邊。身後，四皇子的弩對準了你的背，卻沒有扣下去。');
 await Dlg.line('南宮越','識時務。從今天起，你的命是衛主的。');
 C2E.skipAll();World.set('_C2隨隊',undefined);World.set('_C2在洞',undefined);World.set('出洞','戎');await Fx.run('cave leave');
 const d=C2.d0();if(d!=null)Clock.skipTo(d+10,18);c2Rest();
 await Dlg.line('旁白','之後幾天，你跟著天狼衛在冰原上東躲西藏。洞日 9 的夜裡，他們從三十里外那條水道把你帶出了水麒麟洞。');
 await DB.T.hook.c2Tp('鯰');return await Fx.run('ending P2S06')});

/* ─────────────── X0 出航與品級檢測（洞日 0，雲紋港） ─────────────── */
DB.dialog('c2_X0',`
# start
! call c2Sync; flag _C2X0看過=1
/* 港口只驗身、登船一次（測試總表 163）：前一段觀星書院那場到「排隊驗身」為止，登船在這裡 */
旁白：雲紋港泊滿了漕幫的巨艦，桅杆密得像一片林子。四皇子的旗號掛在最高那艘船上，各宗隊伍排在跳板前，等著驗身上船。
! call c2Check
@if flag:_檢測=無名額 -> nopass
旁白：跳板前擺著一張長桌。司禮監的徐無忌坐在後面，白面無鬚，眼皮都不抬。
徐無忌：通行牒。……手伸過來，咱家搭一搭。
旁白：他兩根手指搭上你的腕脈，一股陰涼的氣順著經脈探了進來。
@if flag:_檢測=六品 -> six
@if flag:_檢測=識破 -> fake
徐無忌：氣息還在七品以內。過。
旁白：他從袖子裡摸出兩顆蠟封的丹丸，放在你掌心。
! item 避水丹 2
徐無忌：避水丹，一顆去、一顆回，每顆撐一個時辰。丟了回程那顆，就自己在河底挑個好地方躺著。
徐無忌：洞裡的東西誰搶到歸誰，有主的不許再奪；麒麟鱗甲一律上繳，私藏的，抄家。第十日午時以前不出來，就永遠別出來了。
@if flag:_C2鐵衣 -> iron
旁白：你跟著各宗的隊伍上了船。入洞以後，各宗都跟著四皇子的主隊行動。
-> board
# iron
雲若：（在船舷邊朝你招手）{名}，這邊。鐵衣司這回編進四皇子的護衛隊，李懷義帶隊。
李懷義：站好自己的位置。殿下要是少了一根頭髮，你們誰都別想活著回長河。
# board
! call c2Board
旁白：巨艦起錨，順著天元河往河心駛去。
? 在船艙歇到明早（洞日 0 第 2 天） {call c2Next} -> end
? 先在船上走走 -> end
# six
徐無忌：（手指一頓，終於抬起眼皮）六品的氣息。水麒麟睡得淺，你這樣的人進去，所有人都得陪葬。
徐無忌：除名。下一個。
旁白：兩名鐵衣把你架下了跳板。
! flag 六品除名=1
-> nopass2
# fake
徐無忌：（把通行牒翻過來看了看）這上頭的名字、品級，跟你這個人對不上。
徐無忌：冒名頂替。收了。念在大喜的日子，不抓你。滾。
! quota lose; flag 冒名被識破=1
-> nopass2
# nopass
旁白：跳板前的鐵衣把你攔了下來：沒有通行牒，上不了船。
# nopass2
@if flag:知曉後門 -> knows
@if met:秦末 -> nopass3
旁白：一個年輕人從人群裡鑽出來，朝你擠了擠眼。
秦末：我叫秦末，排行榜上也有我一號。
! mem 秦末 見過
-> nopass4
# nopass3
旁白：秦末從人群裡鑽了出來。
# nopass4
秦末：（壓低聲音）上不了船？我知道一條不用名額的路——下游的鯰魚灣。當年我被那裡的大鯰魚吞進肚子，後來是從洞裡的一處冰窟爬出來的。
秦末：要等開洞以後才通。那條魚還在不在，我可不敢保證。
! flag 知曉後門=1
-> np2
# knows
旁白：你想起秦末說過的那條路：天元河下游的鯰魚灣，大鯰魚的肚子通著洞裡的冰窟。
# np2
系統：「洞日」是水麒麟洞的日子：洞日 0 是出航、競價那兩天，洞日 1 是進洞第 1 天，依此類推，洞日 10 冰封。
系統：沒有名額的人，可以在洞日 1～9 到天元河鯰魚灣偷渡進洞（比主隊晚半天）。不去也沒關係，事情會照原本的樣子發展。
? 知道了 -> end
? 不去了（放棄水麒麟洞） {event P2E11 skip} -> end
`);

/* ─────────────── X0b 七寸劍競價、連船（洞日 0 第 2 天，巨艦） ─────────────── */
DB.dialog('c2_X0b',`
# start
! call c2Sync
系統：「洞日」是水麒麟洞的日子：洞日 0 是出航、競價那兩天，洞日 1 是進洞第 1 天，依此類推，洞日 10 冰封。
旁白：洞日 0 第 2 天。船隊在河心下錨，等夜裡燈光蟲浮上水面。
@if flag:_C2七寸劍 -> sword
@if art:七寸劍 -> learned
旁白：甲板上有人在喊價——漕幫的曹俊雄和鐵衣司的陸雲琛，為了一本《七寸劍》秘笈，一路喊到一百五十顆培元丹。
-> night
# learned
! flag 七寸劍=學
-> night
# sword
陸雲琛：（走到你跟前，先朝四皇子那邊拱了拱手）殿下點過頭了。你手上那本《七寸劍》，鐵衣司出一百顆培元丹。
曹俊雄：一百五十。漕幫的船跑遍天元河，這點家底還拿得出來。
? 賣給陸雲琛（100 顆培元丹） {call c2Sword 陸} -> sold
? 賣給漕幫曹俊雄（150 顆培元丹） {call c2Sword 漕} -> sold
? 不賣，自己參悟（二流劍技，精神 30 才學得會；四皇子好感 +5） {call c2Sword 學} -> keep
? 不經殿下點頭，私下賣給漕幫（150 顆；殿下會不高興，七品考核扣分） {call c2Sword 私賣} -> secret
? 再說吧 -> night
# sold
旁白：一手交書，一手交丹。
-> night
# keep
四皇子：（遠遠點了點頭）好劍，配得上人。
-> night
# secret
旁白：你趁夜把秘笈塞給了曹俊雄的人。第二天，四皇子看你的眼神淡了幾分。
# night
旁白：入夜，十幾艘巨艦用鐵鏈連成一圈。子時前後，河面下亮起點點藍光——燈光蟲浮上來了。
四皇子：明早卯時下潛。各自歇著。
? 歇到天亮 {call c2Go X1; call c2Next} -> end
? 先不睡 {call c2Go X1} -> end
`);

/* ─────────────── X1 下潛與黑暗水段（洞日 1） ─────────────── */
DB.dialog('c2_X1',`
# start
! call c2Sync
旁白：洞日 1，卯時。四皇子第一個躍進河裡。各隊跟著吞下避水丹，一個接一個沉下去。
! pill take
旁白：水下百丈。頭一段通道泛著幽藍的光，看得見彼此的影子；再往下，光一點一點熄了。
@if spi>=60 -> sense
旁白：黑暗段伸手不見五指。你只能貼著前面那人的腳蹼游。
-> lost
# sense
旁白：黑暗段伸手不見五指，可你閉上眼，水流的走向、前後每個人的位置，都清清楚楚浮在腦子裡。（精神 60）
# lost
旁白：游到一半，身後的水忽然亂了一下。張神道和姜天愛不見了——黑暗裡有東西纏住了他們。
? 折返救人（離開護衛位置；要和水裡的東西打一場，打輸可能就上不來了） [?quota=鐵衣司] -> back
? 折返救人（脫離隊伍；要和水裡的東西打一場，打輸可能就上不來了） [?!quota=鐵衣司] -> back
? 守在四皇子身邊 [?quota=鐵衣司] -> guard
? 跟著隊伍往前游 [?!quota=鐵衣司] -> guard
? 打手勢通知雲若 [?!flag:雲若死] -> tell
# back
! pill -10
! call c2Fight P2E11_泥鰍
@if flag:_勝 -> backwin
@if flag:_C2楊凌 -> backyl
旁白：泥鰍把你也捲了進去。黑暗裡，一張滑膩的大嘴朝你合了下來……
! ending D-泥鰍
-> end
# backyl
旁白：泥鰍把你也纏住了。就在你快憋不住的時候，一道人影從黑暗裡撲過來，一鎬鑿進泥鰍的腦袋——是楊凌。他拖著你們三個往前游，一句話也沒說。
! flag 救張薑=0; flag 張薑獲救=楊凌; call c2皇 -5
-> ice
# backwin
旁白：泥鰍在黑暗裡翻了個身，不動了。你一手拖一個，把張神道和姜天愛帶回了隊伍。
! flag 救張薑=1; call c2Four 30; call c2皇 -5; exp 2h 黑暗水段救人
旁白：（張神道和姜天愛都欠了你一條命，四宗的人把這份情記下了。）
@if !quota=鐵衣司 -> backwin2
李懷義：（出水以後）殿下，護衛擅離職守——
-> backwin3
# backwin2
李懷義：（出水以後）殿下，這人擅自離隊——
# backwin3
雲若：他不回去，那兩個人就死在河底了。一流宗門的弟子死在殿下的隊伍裡，傳出去好聽嗎？
! fav 雲若 +10
-> ice
# guard
! flag 救張薑=0; call c2皇 5
@if flag:_C2楊凌 -> guardyl
旁白：沒有人回頭。等隊伍游出黑暗段，姜天愛再也沒有跟上來；張神道被人拖出來時，半邊身子都是齒痕。
! flag 薑天愛死=1; flag 張神道重傷=1; npc 薑天愛 dead
-> ice
# guardyl
旁白：你守在四皇子身側。身後一道人影逆著隊伍游回黑暗裡——是楊凌。過了好一陣，他拖著兩個人追了上來。
! flag 張薑獲救=楊凌
-> ice
# tell
! call c2Roll 70 _C2通知
@if flag:_C2通知 -> tellok
旁白：雲若折返進黑暗裡。很久以後她才追上來，肩上一道血口，身邊沒有人——她沒找到他們，自己反倒被泥鰍纏傷了。
! flag 救張薑=0; flag 雲若受傷=1
@if flag:_C2楊凌 -> tellyl
! flag 薑天愛死=1; flag 張神道重傷=1; npc 薑天愛 dead
-> ice
# tellyl
旁白：楊凌看了雲若一眼，轉身游回黑暗。片刻之後，他拖著張神道和姜天愛出來了。
! flag 張薑獲救=楊凌
-> ice
# tellok
旁白：雲若點點頭，折返進黑暗。不多時，她拖著張神道和姜天愛追了上來。
! flag 救張薑=雲若; call c2Four 10; fav 雲若 +5
# ice
旁白：通道越來越窄，水裡開始夾著冰碴，冷意一路鑽進骨頭。盡頭是一處水下石窟，頭頂垂著反光的冰柱——入口寒潭。
旁白：你們破水而出。眼前是一望無際的雪原，一根根冰稜插在雪裡，像墓碑。
! call c2Enter
旁白：四皇子下令在冰窟紮營。這一天就這麼過去了。
? 跟著大隊歇到明早（洞日 2） {call c2Next} -> end
? 自己先在附近看看 -> end
`);

/* ─────────────── 偷渡（洞日 1～9，天元河鯰魚灣） ─────────────── */
DB.dialog('c2_偷渡',`
# start
! call c2Sync
@if flag:鯰魚灣後門 -> door
旁白：鯰魚灣的水是渾的。秦末說過，那條大鯰魚就盤在灣底；被牠吞下去的東西，有時會從水麒麟洞的冰窟裡吐出來。
? 下水找那條大鯰魚 -> fight
? 乾脆讓牠吞下去 -> swallow
? 算了 {flag _C2偷渡暫緩=1} -> end
# fight
! call c2Fight P2E11_大鯰魚
@if flag:_勝 -> win
旁白：大鯰魚一甩尾，把你連人帶水捲進嘴裡。天旋地轉之後，你被吐在一處冰窟裡，渾身腥臭。
! flag 鯰魚灣後門=1
-> in
# win
旁白：大鯰魚翻起了白肚。你剖開牠，取了血和肉——灣底深處露出一條往下的暗道，冷風從裡面倒灌出來。
! item 鯰魚血 3; item 鯰魚肉 5; flag 鯰魚灣後門=1; exp 3h 大鯰魚
-> door2
# swallow
旁白：你在灣心踩水等著。水底一暗，一張比門還大的嘴把你整個吞了進去。天旋地轉之後，你被吐在一處冰窟裡，渾身腥臭。
! hp -30%; flag 鯰魚灣後門=1
-> in
# door
旁白：灣底那條暗道還在，冷風一陣一陣從裡面倒灌出來。
# door2
? 潛進去 -> in
? 先不去 {flag _C2偷渡暫緩=1} -> end
# in
! call c2Stow
`);

/* ─────────────── X2、X3 食肉蟲、冰室、內奸、南宮越伏擊（洞日 2，冰天雪原） ─────────────── */
DB.dialog('c2_X2',`
# start
! call c2Sync
旁白：洞日 2。天剛亮，冰窟外的雪底下傳來沙沙聲，像有無數隻腳在爬。
@if spi>=60 -> warn
旁白：沙沙聲轉眼到了跟前——雪原食肉蟲，黑壓壓一片，數也數不清。
-> bugs
# warn
旁白：你比別人早一刻聽出那聲音：數不清的腳，正從四面八方的雪底下朝冰窟爬過來。（精神 60）
? 提醒四皇子立刻突圍 {call c2皇 5; flag _C2預警=1} -> early
? 不出聲，等蟲群上來再打 -> bugs
# early
四皇子：（看了你一眼）走，往冰山那邊撤。
旁白：主隊搶在蟲群合圍前衝了出去，只有斷後的幾個人被追上。這一回沒有人死。
-> room
# bugs
! call c2Fight P2E11_食肉蟲
@if flag:_勝 -> bugw
旁白：你被蟲群淹沒，咬了一身傷，被同伴拖了出來。
# bugw
旁白：蟲群退去時，一名鐵衣七品倒在雪裡，嘴唇烏紫——中了寒毒，人已經凍硬了。
# room
! call c2Tp 冰室
旁白：冰山腳下有一處冰室。裡面趴著一群冰霜力熊，熊群中間的冰縫裡長著一株通體霜白的靈芝——二百九十九年的冰霜靈芝。
四皇子：先別驚動牠們。
旁白：紮營的時候，你覺得隊伍裡有什麼地方不對勁。
@if spi>=60 -> spy
@if skill:洞察 -> spy
@if flag:_C2楊凌 -> spyyl
旁白：你說不上哪裡不對，只覺得天狼衛總能找到你們的行蹤。
! flag 蕭晨=放
-> ambush
# spyyl
旁白：楊凌忽然走到鐵衣蕭晨面前，抓起他的袖口聞了聞，轉頭對四皇子說了三個字：「追蹤散。」四皇子一劍斬了蕭晨。
! flag 蕭晨=斬; npc 蕭晨 dead
-> ambush
# spy
旁白：鐵衣蕭晨的袖口有一股極淡的甜腥味——追蹤散。你想起在長河州府翻過的帳：三個月前，他收過五萬兩銀子、三顆培元丹。
? 當眾揭發 -> s1
? 私下逼他說出接頭方式 -> s2
? 裝作不知道 -> s3
# s1
旁白：你當著眾人指出蕭晨。四皇子聽完，一劍斬下。
! flag 蕭晨=斬; flag _C2揭發蕭晨=1; npc 蕭晨 dead; call c2皇 10; camp 朝廷 +5; exp 1h
-> ambush
# s2
旁白：你把蕭晨拖到冰窟後面。他撐了一炷香就全招了：天狼衛分三批下水，接頭的暗號、潛入的路線……你讓他照常留記號，只是把方向改了。
旁白：事後你向四皇子回報。他沉默了很久，點了點頭。
! flag 蕭晨=反用; flag _C2揭發蕭晨=1; call c2皇 15; exp 1h
-> ambush
# s3
! flag 蕭晨=放
# ambush
旁白：午後，雪原上冒出上百條人影，把冰山團團圍住。為首的是鐵衣七品南宮越——可他身上那股氣息，根本不是鐵衣司的。
南宮越：殿下，咱們做筆買賣。把破了巨靈門案的人交出來——{flag:_C2目標名}——其他人都能活著走出去。
四皇子：（冷笑一聲，從背後取下一張烏沉沉的弩）射醒冰室裡的熊。
? 照令用神機弩射熊（殿下的命令；四皇子好感 +10） {flag 射熊=玩家; call c2皇 10} -> fight
? 附和南宮越：交人換命 [?!flag:_C2是目標] -> waver
? 投向南宮越那邊 -> defect
? 拔刀迎敵 -> fight
# waver
旁白：你開口附和。四皇子轉過頭看你，那眼神比雪原還冷。
四皇子：本宮的人，輪不到戎狗來點名。
! flag 動搖=1; call c2皇 -30; spy start 動搖
旁白：（南宮越朝你多看了一眼。從此天狼衛把你當成拉得動的人，你和戎族之間多了一條「暗線」，在角色分頁看得到。）
-> fight
# defect
? 確定投敵（跟著天狼衛走；這一輪遊戲到此結束） -> defect2
? 算了 -> fight
# defect2
! call c2Defect
-> end
# fight
四皇子：（弩口指著冰室）今天殺天狼衛最多的人，冰室裡那株冰霜靈芝就賞誰。
旁白：熊吼聲裡，雪原成了屠場。
! call c2Waves
旁白：南宮越見勢不妙，帶著十幾個人退進了暴風雪。
! call c2Lingzhi
! call c2Tp 雪原
旁白：入夜，冰窟裡一片沉默。有人在包紮，有人在數死去的同伴。
! call c2Go X4
? 跟著大隊歇到明早（洞日 3） {call c2Next} -> end
? 自己先在附近看看 -> end
`);

/* ─────────────── X4 單人傳訊、雪谷火龍魚、神宗遇襲（洞日 3） ─────────────── */
DB.dialog('c2_X4',`
# start
! call c2Sync; unflag 雲若受傷
旁白：洞日 3。活口咬毒自盡之前，吐出了一句話：天狼衛分三批潛入，第二、第三批還沒露面。
四皇子：得有人去通知各宗。一個人去，走得快。
? 自薦（一個人替殿下傳訊；七品考核加分） {flag 傳訊=玩家; call c2皇 5} -> solo
? 不出聲 -> stay
# solo
旁白：你一個人穿過雪原，往各宗紮營的雪谷趕去。
-> fish
# stay
@if flag:_C2楊凌 -> stayyl
旁白：雲若站了出來。主隊隨後也往雪谷移動。
! flag 傳訊=雲若
-> fish
# stayyl
旁白：楊凌站了出來，一個人往雪谷去了。主隊隨後也往雪谷移動。
! flag 傳訊=楊凌
# fish
! call c2Tp 雪谷
旁白：雪谷的暗河口熱鬧得像市集。天星門的何洋帶著幾個三流宗門的老七品在冰窟窿邊撈火龍魚，一頭冰霜力熊在旁邊轉來轉去。
何洋：小兄弟，搭把手？火龍魚的毒囊在鰓邊，挖掉生吃，一條頂兩門內功各一百的修為。一共六十條，人多好辦事。
旁白：撈魚的人裡混著三十幾張生面孔，手總往腰間摸。
@if spi>=60 -> fishspi
-> fishask
# fishspi
旁白：你注意到其中一人的步子太穩，不像撈魚的——是天狼衛。（精神 60）
# fishask
? 先下手，揭穿那些生面孔 -> ff
? 不管閒事 -> fishno
# ff
! call c2Fight P2E11_雪谷
@if flag:_勝 -> ffw
旁白：你被圍攻得退了回來。何洋那群老七品一擁而上，才把那些人打散。
-> fishshare
# ffw
旁白：最後一個人倒下時，你察覺不對——擊殺的感覺沒有來。他在裝死。你補了一刀。
! exp 1h 識破假死
# fishshare
何洋：好身手！這些魚，你說怎麼分？
? 跟何洋他們平分（你拿 30 條） -> share
? 全部歸我（60 條） -> eat
? 不要了 -> fishno
# share
! flag 火龍魚=分; call c2Arts 2 3000 0 0; karma +20; fav 何洋 +30; call c2宗 天星門 30
何洋：痛快！以後到了天星門的地頭，報我何洋的名字。
-> god
# eat
! flag 火龍魚=吞; call c2Arts 2 6000 0 0; karma -30; fav 何洋 -30
何洋：（盯著你看了很久）……好，好得很。
旁白：（何洋把這筆帳記下了，往後別指望他替你說話。）
-> god
# fishno
@if flag:_C2楊凌 -> fishyl
旁白：何洋他們跟天狼衛打成一團，最後魚被分得七零八落。
! flag 火龍魚=何洋
-> god
# fishyl
旁白：楊凌後來也到了暗河口。他揭穿了天狼衛，跟何洋他們分了魚。
! flag 火龍魚=楊凌
# god
! call c2Tp 神宗
旁白：雪谷深處是神宗的營地。營地裡靜得出奇——一個披白狐裘的女人站在東方浩劫面前，手裡捏著一張紙。
銅四：一顆水菩提，一件麒麟甲。按個手印，神宗就是自己人。
旁白：她背對著你。
? 從背後襲殺銅四 -> kill4
? 不插手 -> no4
# kill4
! call c2Fight P2E11_銅四
@if flag:_勝 -> k4w
@if flag:_C2楊凌 -> k4yl
旁白：銅四回身兩刀把你逼退。
-> no4
# k4yl
旁白：銅四回身兩刀把你逼退。下一刻，一把飛刀從她背後釘了進去——楊凌來了。
! flag 銅四=死; fav 東方浩劫 +10
-> x4end
# k4w
旁白：銅四倒在雪地上，懷裡掉出一卷羊皮。東方浩劫愣了好一會兒，才把那張紙撕成兩半。
! flag 銅四=死; flag _C2救神宗=1; fav 東方浩劫 +30; call c2宗 神宗 30; exp 2h 襲殺銅四
! cavemap get 銅四
東方浩劫：這條命，我東方浩劫欠你的。……那卷地圖，能不能交給神宗保管？
? 交給他保管（圖已經記在面板上了） {flag 地圖=明交暗用; call c2宗 神宗 10; call c2Map} -> x4end
? 自己留著 {flag 地圖=自留; call c2宗 神宗 -10} -> x4end
# no4
! call c2DefSeg X4
@if flag:東方浩劫=降 -> r1
@if flag:東方浩劫=拒降 -> r2
@if flag:銅四=逃 -> r3
旁白：楊凌從營地另一頭摸了過去，一刀結果了銅四。神宗上下都記住了他。
-> x4end
# r1
旁白：東方浩劫在那張紙上按下了手印。從這一刻起，神宗營地不再是趙國的營地了。
-> x4end
# r2
旁白：東方浩劫一掌拍碎了那張紙。營地裡殺聲四起，神宗死了八個七品，東方浩劫重傷突圍。銅四帶著那片地圖撤回了戎營。
-> x4end
# r3
旁白：楊凌從背後出手，卻只砍傷了銅四；她帶著地圖逃進了風雪。
# x4end
! call c2Go X5
旁白：午後，礦幫長老綿正東在雪原西南找上了大隊。
? 跟著去老礦洞 {call c2Next} -> end
? 自己先在附近看看 -> end
`);
DB.hook('c2Map',()=>{Inv.take('水麒麟洞地圖',1)});

/* ─────────────── X5 老礦洞麒麟鐵、羅漢寺被挾持（洞日 3） ─────────────── */
DB.dialog('c2_X5',`
# start
! call c2Sync
@if flag:麒麟鐵 -> monks0
綿正東：（白鬍子上結著冰碴）八十年前，這礦洞出過麒麟鐵的礦精。老夫找了三天，總算摸到礦脈。一起挖？挖出來分。
旁白：話沒說完，雪原上傳來一聲咆哮——一頭小山似的巨型海獅，後面跟著雪白的巨蜥，正朝這邊衝過來。
綿正東：進洞！往下挖，挖出一條生路！
! call c2Tp 礦洞
旁白：你們一路挖到第三層。鎬頭敲下去，迸出的火星是青色的——麒麟鐵，大約五十兩。
綿正東：這礦精挖下去，修為會一口氣往上竄。
? 自己挖完（花兩個時辰；五十兩麒麟鐵全歸你，修為大進） -> iron1
? 跟綿正東對半分（花一個半時辰；收穫和修為減半，他記你人情） -> iron2
? 讓給別人（綿正東好感 +10） -> iron3
# iron1
! time +240; item ore4 50; flag 麒麟鐵=玩家; call c2Iron 1
綿正東：……年輕人，好大的胃口。
-> monks
# iron2
! time +180; item ore4 25; flag 麒麟鐵=分; fav 綿正東 +30; call c2Iron 0.5
綿正東：好！老夫記你這份情。
-> monks
# iron3
@if flag:_C2楊凌 -> iron3y
! flag 麒麟鐵=綿正東; fav 綿正東 +10
-> monks
# iron3y
旁白：楊凌接過鎬頭，一言不發地挖了起來。
! flag 麒麟鐵=楊凌
-> monks
# monks0
旁白：大隊在礦洞裡躲過了海獅和巨蜥。
# monks
旁白：挖出生路以後，地下岔路深處傳來誦經聲。
! call c2Tp 岔路
旁白：幾十個羅漢寺弟子跪在地上，四周站著十幾個天狼衛，弩箭頂著他們的後腦。為首的銅九正在倒數。
銅九：三。願意歸順的，站起來。
旁白：三個和尚站了起來。李狩在你身後，膝蓋也跟著動了一下。
李狩：（壓低聲音）我站起來混進去當臥底，是不是……
? 勸住他 {flag 李狩=勸; fav 李狩 +15} -> m1
? 鼓勵他假投靠 {flag 李狩=臥底} -> m1
? 不理他 -> m1
# m1
? 一刀殺了銅九 -> kill9
? 不出手 -> no9
# kill9
! call c2Fight P2E11_銅九
@if flag:_勝 -> k9w
旁白：銅九的弩箭擦過你的肩膀。混亂中，他挾著那三個站起來的和尚退進了岔路深處。
! flag 銅九=逃
-> three
# k9w
旁白：銅九倒下了。羅漢寺弟子們撲上去，把剩下的天狼衛按在地上。
! flag 銅九=死; flag 救羅漢=1; call c2宗 羅漢寺 30; fav 慧空 +10; exp 2h 救羅漢寺
旁白：（你沒讓羅漢寺的弟子跪下去，這份情，羅漢寺記著。）
-> three
# no9
! call c2DefSeg X5
@if flag:銅九=死 -> no9y
旁白：沒有人出手。銅九挾著那三個站起來的和尚，退進了岔路深處。
-> three
# no9y
旁白：楊凌從岔路另一頭殺了出來，一刀殺了銅九。
# three
旁白：事後，羅漢寺的慧空走過來，低聲說：「那三個師弟……」
? 幫他們掩飾成腿麻 {flag 掩飾投降=1; fav 慧空 +20} -> hide3
? 揭發那三個人 {flag 揭發投降=1; call c2宗 羅漢寺 10; fav 慧空 -10} -> tell3
? 不插嘴 -> x5end
# hide3
旁白：你說那三個人跪久了腿麻，才會站起來。慧空看了你一眼，雙手合十，沒有再說什麼。
旁白：（你替那三個弟子遮掩了過去，慧空記下了這份情。）
-> x5end
# tell3
旁白：你把那三個人站起來投降的事，原原本本說給了慧空。慧空的臉沉了下去。
旁白：（羅漢寺記下了你揭發的事；慧空對你冷淡了幾分。）
-> x5end
# x5end
! call c2Go X6a
旁白：岔路網的北岔通往罹難谷口。四皇子下令往那邊走，各宗會在谷口會合。
? 跟著大隊到罹難谷口（洞日 4） {call c2Next} -> end
? 自己先四處看看 -> end
`);

/* ─────────────── X6 罹難谷口對峙（洞日 4～7） ─────────────── */
DB.dialog('c2_X6a',`
# start
! call c2Sync
旁白：洞日 4。罹難谷口的營地大得能容下幾千人。九仙道宮和極焰劍府的五十八名七品已經先到了，各宗陸續趕來，入夜前聚了將近兩百名七品，其中至少十個是上七品。
四皇子：（站上一塊冰岩）都聽好。水麒麟十四天一個呼吸。開洞那天牠在呼氣，谷裡冷得能把骨頭凍成渣；第八天牠吸氣，谷裡由外往裡回暖，大約一個時辰。
四皇子：在那之前，誰也不許進谷。
旁白：對面也紮起了營。天狼衛的首領銅一帶著一百八十人到了；神宗的弟子銅十當場倒戈，走到了對面。一個崔家的少女吹著骨笛，幾頭冰霜力熊乖乖趴在她腳邊。
旁白：兩邊約定：進谷之前，井水不犯河水。
@if flag:_C2救神宗 -> tong
-> end6a
# tong
童宣：站住，這是神宗的營地。哪家的？混進來的天狼衛可不少。
旁白：你報了名號。
童宣：沒聽過。那邊去，跟苦覺寺的擠一擠。這堆火是給我們神宗傷員烤的。
旁白：東方浩劫掀開帳篷出來，一眼看見你，立刻抱拳。
東方浩劫：恩公！昨天要不是你，我的手印已經按在那女人的紙上了。
童宣：……師兄，他、他就是……
東方浩劫：就是他，從背後殺了銅四。你剛才說什麼來著？
童宣：（低下頭）是我有眼無珠。兄台，火堆隨你用，我這就去拿張熊皮給你墊著。
? 沒事，出門在外，小心是應該的 {fav 童宣 +15; call c2宗 神宗 5} -> end6a
? 記住，三流宗門的人也會救你們的命 {fav 童宣 +5; fav 東方浩劫 +5; rep 雲紋省府 +5} -> end6a
? 熊皮要兩張 {item 熊皮 2} -> tong2
# tong2
旁白：童宣苦笑著抱來兩張熊皮。
# end6a
! call c2Go X6b
? 在營地歇到明天（洞日 5） {call c2Next} -> end
? 在營地四處走走 -> end
`);
DB.dialog('c2_X6b',`
# start
! call c2Sync
旁白：洞日 5。銅一站在兩營中間那片空地上喊話，聲音大得兩邊都聽得見。
銅一：趙國的朋友們，有幾件事，你們的殿下不會說。天意神刀，本來是我們戎族天意門門主的武技；皇極玄天經練到第四層，得是皇儲或王爺才練得下去——四殿下，您練到第幾層了？
旁白：趙國營地一陣騷動。四皇子面無表情。
銅一：（目光落到你身上）還有你。
@if flag:_C2是目標 -> recruit
銅一：破巨靈門案的人我請不動，你總請得動吧？
# recruit
銅一：我就直說了。你在趙國，熬到頂也就是個省府主事，還得看皇子的臉色。跟我走，衛主親自收你為徒。一流內功、水菩提，隨你挑。
? 讓你們衛主來，我教他挖礦 -> a
? 條件不錯，可惜這裡人太多 -> b
? 我考慮考慮 -> c
# a
旁白：趙國營地爆出一陣哄笑。
! flag 招降=拒; call c2皇 10; camp 戎族 -10
-> x6end
# b
銅一：（點點頭，嘴唇幾乎沒動）今夜子時，第三根冰稜底下。
! flag 招降=曖昧; call c2皇 -10; flag _C2密會點=1
-> x6end
# c
李懷義：（在旁邊冷笑）考慮什麼？考慮怎麼賣國？
! flag 招降=曖昧; call c2皇 -10
# x6end
旁白：之後幾天，兩邊在谷口對峙，等第八天水麒麟吸氣。切磋場上有人賭鬥；夜裡得提防天狼衛摸營。
系統：洞日 5～7 可以在罹難谷口營地自由活動：切磋場的拳腳賭鬥、手弩對狙，營地篝火能烤火。洞日 8 辰時，大隊在營地集合入谷。
! call c2Go X7
? 閉目養神，直接等到洞日 8 {call c2Next} -> end
? 在營地自由活動 -> end
`);

/* 營地自由活動（洞日 5～7）：拳腳賭鬥（每天 1 場，連勝 3 場戎營就不接）、手弩對狙（只有一場）、密會、摸進戎營 */
const C2camp=()=>!!G&&C2.aboard()&&C2.inCave()&&World.flag('_C2段')=='X7'&&!C2E.started(C2SEG.find(s=>s.k=='X7'));
const C2night=()=>{const h=Clock.hour();return h>=23||h<3};
C2B('P2E11_拳腳',{title:'切磋場・拳腳（禁兵器）',enemies:['戎營拳手'],flee:false});
DB.map({id:'切磋場',points:[{x:700,label:'拳腳賭鬥（一場一顆培元丹）',act:'c2_拳腳',cond:()=>C2camp()},{x:1100,label:'手弩對狙（南宮越）',act:'c2_手弩',cond:()=>C2camp()&&!World.flag('_C2弩')&&World.flag('南宮越')!='死'}]});
DB.map({id:'罹難谷口營地',points:[{x:1400,label:'第三根冰稜',act:'c2_密會',cond:()=>C2camp()&&C2night()&&!!World.flag('_C2密會點')&&!World.flag('天狼衛')}]});
DB.map({id:'戎營',points:[{x:900,label:'摸進戎營的帳篷（被發現就是一場硬仗）',act:'c2_戎營',cond:()=>C2camp()&&C2night()&&!World.flag('_C2摸營'+G.cal.day)}]});
DB.hook('c2Take',(id,n)=>{Inv.take(id,+n||1)});
/* 記今天：c2Day _C2拳日 → 旗標值＝今天；c2Day _C2摸營 → 旗標 _C2摸營<今天>=1 */
DB.hook('c2Day',k=>{if(k=='_C2摸營')World.set(k+G.cal.day,1);else World.set(k,G.cal.day)});
DB.hook('c2Fist',()=>{const w=+World.flag('_C2拳勝')||0;World.set('_C2拳',w>=3?'滿':World.flag('_C2拳日')==G.cal.day?'今天':'可')});
DB.hook('c2Bet',k=>{const key=k=='弩'?'_C2弩勝':'_C2拳勝';World.set(key,(+World.flag(key)||0)+1);const n=(+World.flag('_C2拳勝')||0)+(+World.flag('_C2弩勝')||0);World.set('賭鬥','勝'+n)});
/* 手弩對狙：一人二十箭，命中看敏捷、精神 */
DB.hook('c2Duel',async()=>{const a=Pl.st('agi'),s=Pl.st('spi');const p=Math.max(.15,Math.min(.9,.4+(a-68)*.006+(s-40)*.002));let me=0,he=0;for(let i=0;i<20;i++){if(Math.random()<p)me++;if(Math.random()<.5)he++}
 World.set('_C2弩勝',undefined);const win=me>he;
 await UI.ask('手弩對狙',`<p>二十箭射完。</p><p>你中了 <b>${me}</b> 箭，南宮越中了 <b>${he}</b> 箭。</p><p>${win?'你贏了。':'你輸了。'}</p>`,[['……',1]]);World.set('_C2弩贏',win?1:0)});
DB.dialog('c2_拳腳',`
# start
! call c2Fist
@if flag:_C2拳=滿 -> full
@if flag:_C2拳=今天 -> today
旁白：切磋場上畫著一個圈。規矩是禁兵器，赤手空拳，一場賭一顆培元丹，贏了拿回兩顆。戎營那邊每次換一個人上，一天一場；你贏滿三場，就沒人肯接了。
? 下場（押 1 顆培元丹） [has:peiyuan] -> go
? 不打了 -> end
# go
! call c2Take peiyuan 1; call c2Day _C2拳日
! call c2Fight P2E11_拳腳
@if flag:_勝 -> win
旁白：你被對方一記膝撞頂出了圈子。那顆培元丹歸了戎營。
-> end
# win
旁白：對手倒在圈外，半天爬不起來。趙國營地一片喝采。
! item peiyuan 2; call c2Bet 拳; rep 雲紋省府 +10; flag 南宮越殺心=1
-> end
# full
旁白：戎營的人遠遠看見你就擺手：你已經贏過三場，沒人肯再跟你比拳腳了。
-> end
# today
旁白：今天已經打過一場了。戎營的人說，明天再換人上。
`);
DB.dialog('c2_手弩',`
# start
南宮越：（把一捆飛刀扔在雪地上）十把淬金破甲飛刀。手弩對狙，各站一個圈，相距五丈，一人二十箭。你押什麼？
? 押 5 顆培元丹（贏了拿回來，再拿他十把淬金破甲飛刀；輸了押的就沒了） [has:peiyuan>=5] -> go
? 不比 -> end
# go
! call c2Take peiyuan 5; flag _C2弩=1
! call c2Duel
@if flag:_C2弩贏 -> win
旁白：南宮越收起手弩，連看都沒看你一眼。
-> end
# win
南宮越：（盯著你看了很久，才把那捆飛刀踢過來）……好準頭。
! item 淬金破甲飛刀 10; item peiyuan 5; call c2Bet 弩; rep 雲紋省府 +10; flag 南宮越殺心=1
`);
DB.dialog('c2_密會',`
# start
旁白：子時，第三根冰稜底下。銅一已經在等了，身邊只帶了一個人。
銅一：我就知道你會來。簽了它，從此你是衛主的人；水菩提的事，自然有你一份。
? 簽字畫押（從此是戎族的人：七品考核不用想了；哪天露了餡就是死罪） -> sign
? 轉身離開 -> end
# sign
! flag 天狼衛=密約; camp 戎族 +20; spy start 密約
旁白：你在羊皮紙上按下手印。銅一把紙捲好收進懷裡，拍了拍你的肩。
銅一：回去吧。有事，會有人找你。
旁白：（從此你暗地裡是天狼衛的人，角色分頁多了「暗線」一欄。）
`);
DB.dialog('c2_戎營',`
# start
! call c2Day _C2摸營
旁白：你貓著腰，貼著冰牆摸進戎營。
系統：被抓到又打不過的話，不是簽字就是死。
! call c2Chk agi 60 _C2潛
@if flag:_C2潛 -> in
-> caught
# caught
旁白：一聲尖哨——你被發現了。
! call c2Fight P2E11_密會被擒
@if flag:_勝 -> esc
旁白：你被按在雪地上，刀架在脖子上。銅一蹲下來看著你。
銅一：簽字畫押，保你一命。不簽，就埋在這裡。
? 簽字畫押（從此是戎族的人：七品考核不用想了；哪天露了餡就是死罪） {flag 天狼衛=密約; camp 戎族 +20; spy start 被俘} -> freed
? 不簽（就埋在這裡） -> die
# die
! ending D-天狼衛
-> end
# freed
旁白：他們鬆開了你。回營的路上，你覺得每個人都在看你。
旁白：（從此你暗地裡是天狼衛的人，角色分頁多了「暗線」一欄。）
-> end
# esc
旁白：你殺出一條路，逃回了趙國營地。
-> end
# in
旁白：帳篷裡燈火昏暗，沒有人發現你。
? 偷銅四帳裡那片地圖 [?flag:東方浩劫=拒降,!cavemap:銅四,!flag:銅四=死] -> steal
? 找銅一談談 [?!flag:天狼衛] -> deal
? 悄悄退出去 -> end
# steal
! call c2Chk agi 70 _C2偷
@if flag:_C2偷 -> stealok
-> caught
# stealok
! cavemap get 銅四
旁白：你把羊皮捲進懷裡，原路退了出去。
-> end
# deal
銅一：（看見你，一點也不意外）想通了？簽了它，從此你是衛主的人。
? 簽字畫押（從此是戎族的人：七品考核不用想了；哪天露了餡就是死罪） {flag 天狼衛=密約; camp 戎族 +20; spy start 密約} -> dealsign
? 只是路過 -> end
# dealsign
旁白：你在羊皮紙上按下手印。銅一把紙捲好收進懷裡，拍了拍你的肩。
銅一：回去吧。有事，會有人找你。
旁白：（從此你暗地裡是天狼衛的人，角色分頁多了「暗線」一欄。）
`);
DB.dialog('c2_夜襲',`
# start
旁白：半夜，營地邊緣一陣騷動——天狼衛摸營了！
! call c2Fight P2E11_夜襲
@if flag:_勝 -> w
旁白：你挨了兩刀，摸營的人趁亂退走了。
-> end
# w
旁白：摸營的天狼衛被你截住，丟下兩具屍體退了回去。
! exp 1h
`);

/* ─────────────── X7 罹難谷一個時辰（洞日 8） ─────────────── */
DB.hook('c2Tick',()=>{const n=(+World.flag('_C2谷刻')||0)+1;World.set('_C2谷刻',n);World.set('_C2谷剩',Math.max(0,4-n));Clock.advance(30,'罹難谷')});
DB.hook('c2Herb',async()=>{const n=4+Math.floor(Math.random()*3);Inv.give('奇花異草',n,true);await DB.T.hook.c2Tick()});
DB.dialog('c2_X7',`
# start
! call c2Sync
旁白：洞日 8，辰時。谷口吹出來的風第一次不刺骨了——水麒麟在吸氣。
四皇子：一個時辰。奇花異草誰快歸誰，有主的不許搶。一個時辰後，不管手上有沒有東西，都給本宮出來。
旁白：他發給每人一隻特製的袋子。
! cave warm; flag _C2谷刻=0; flag _C2谷剩=4; call c2Tp 谷
旁白：谷裡到處是冰雕——人的、獸的，姿勢千奇百怪，像是一瞬間被凍住的。
# menu
@if flag:_C2谷刻>=4 -> over
旁白：（回暖的時間還能做 {flag:_C2谷剩} 件事，每件約兩刻鐘）
? 搶摘奇花異草（一次四到六株，每株值兩千兩上下） {call c2Herb} -> menu
? 去看那具剛被鑿出來的冰屍（好幾個人已經往那邊擠了，晚了就搶不到） [?!flag:_C2看過老祖] -> zu
? 循著熊吼去找雲若 [?!flag:_C2熊,!flag:雲若死] -> bear
? 撤出罹難谷 -> leave
# zu
! flag _C2看過老祖=1
旁白：幾個人從冰層裡鑿出一具屍首：道袍、白髮，面容跟睡著了一樣——一百六十年前失蹤的天意門老祖。
@if spi>=100 -> heart
-> zu2
# heart
旁白：你屏住呼吸——屍首的胸口深處，有極慢、極輕的一聲跳動。（精神 100）
# zu2
@if flag:_C2谷刻=0 -> grab
@if !flag:_C2楊凌 -> grab
旁白：等你擠進去，楊凌已經從屍首懷裡摸出一卷經書，收進了自己懷裡。
! flag 天意真經=楊凌; call c2Tick
-> menu
# grab
旁白：屍首懷裡揣著一卷經書，封皮上寫著《天意真經》。你搶先一步拿到了手。
! item 天意真經秘笈 1; flag 天意真經=玩家; call c2Tick; call c2TYNow
@if !flag:南宮越=死 -> eye
-> zuq
# eye
旁白：南宮越遠遠盯著你手裡的經書，臉色鐵青。
# zuq
? 斬下老祖的頭（要花一件事的時間） -> cut
? 不管他 {flag 老祖=留; camp 戎族 +5} -> menu
# cut
旁白：你一刀砍下去，像砍在鐵上。砍了幾十刀，那顆頭才滾進雪裡。他從頭到尾沒有抵抗——這種事，不會有任何經驗。
! flag 老祖=斬; call c2Tick
@if !flag:南宮越=死 -> curse
-> menu
# curse
南宮越：（遠遠看著，臉色鐵青，一句話也沒說。）
! flag 南宮越誓殺=1
-> menu
# bear
! flag _C2熊=1
旁白：谷西傳來熊吼。雲若被一群冰霜力熊困在冰雕中間，刀上全是血。熊群後面，崔鶯正吹著骨笛。
旁白：領頭的熊王眉心插著一根銀針，在雪光裡一閃一閃。
? 衝上去拔掉熊王的銀針 -> pin
? 先擊倒吹笛的崔鶯 -> cui
? 不管了 -> nobear
# pin
! call c2Chk agi 55 _C2拔
@if flag:_C2拔 -> pinok
旁白：熊王一掌把你拍飛。你只好轉頭去對付吹笛的人。
-> cui
# pinok
旁白：你翻上熊背，一把拔出那根銀針。熊王晃了晃腦袋，眼神清明過來——轉身就朝崔鶯撲了過去。
旁白：崔鶯被撲倒在雪裡。雲若一步上前，刀架上了她的脖子。
! flag 熊王=解; call c2Tick
-> ask
# cui
! call c2Fight P2E11_崔鶯
! call c2Tick
@if flag:_勝 -> cuiw
@if flag:_C2楊凌 -> cuiyl
旁白：熊群把你逼退了。等你再衝回去，雲若已經殺出一條血路，崔鶯倒在她刀下。
! flag 崔鶯=死
-> menu
# cuiyl
旁白：熊群把你逼退了。楊凌從另一邊翻上熊背，拔掉了熊王的銀針。雲若審完崔鶯，一刀殺了她。
! flag 熊王=解; flag 崔鶯=死
-> menu
# cuiw
旁白：崔鶯被你打翻在雪裡，骨笛脫了手。雲若一步上前，刀架上了她的脖子。
# ask
雲若：說。你們到底要什麼？
崔鶯：（咬著嘴唇）……銅一在入口寒潭埋伏了六品的役獸，你們原路回去全得死。還有——天狼衛真正要的不是水菩提，是冰封在這裡的那位人仙前輩。
! flag _C2崔鶯供詞=1
雲若：（刀又往前送了半分）問完了。
? 讓雲若動手 {flag 崔鶯=死} -> cuikill
? 擋下雲若的刀，留她一命 {flag 崔鶯=生; fav 雲若 -10; camp 戎族 +5; item 骨笛 1} -> spare
# spare
崔鶯：（愣了很久）……你們趙國人，都這麼奇怪嗎？
旁白：她把骨笛和一冊役獸心得塞進你手裡。
-> menu
# cuikill
旁白：你別過頭去。雲若手起刀落，崔鶯倒在雪地裡，那支骨笛滾到了一邊。
-> menu
# nobear
@if flag:_C2楊凌 -> nby
旁白：你沒有過去。後來聽說，雲若一個人砍翻兩頭熊才脫身，崔鶯死在了亂刀之下。
! flag 崔鶯=死
-> menu
# nby
旁白：楊凌趕了過去，拔掉熊王的銀針。雲若審完崔鶯，一刀殺了她。
! flag 熊王=解; flag 崔鶯=死
-> menu
# over
旁白：風又冷了起來，呼出的氣開始結霜——回暖的一個時辰到了。
? 立刻撤出去 -> leave
? 再搜一刻就走（回暖的時間已經過了，留在谷裡會凍死） -> greedy
# greedy
旁白：你多摘了幾株。抬頭時，四周的冰雕巨獸一頭接一頭睜開了眼睛；寒氣從谷底湧上來，你的腿已經不聽使喚……
! ending D-罹難
-> end
# leave
! call c2DefSeg X7
旁白：你跟著人潮退出罹難谷。四皇子清點人數，帶著主隊繞往谷深處的冰霧山——水麒麟就睡在那座山底下。
! call c2Go X8; call c2Tp 霧山
`);

/* ─────────────── X8 冰霧山：南宮越投誠、崩塌、炸冰（P2E09b）、水菩提（洞日 8～9） ─────────────── */
/* 炸冰交給主線 B 的對話（有知曉人仙傳聞時它自己會多給一回合）；沒有就用本檔的備用版 */
DB.hook('c2YuChun',async()=>{const g0=G;const id=['b_P2E09b','P2E09b','d_P2E09b'].find(k=>DB.T.dialog[k])||'c2_禹春春';await Dlg.run(id);if(G!==g0||!G||App.mode!='game')return'end'});
DB.dialog('c2_禹春春',`
# start
旁白：銅十三的隊伍裡，一個瘦小的漢子正把炸藥塞進冰縫，手腕上烙著一個古怪的印記。
? 阻止他 -> stop
? 不管 -> no
# stop
旁白：你撲上去，在引信燒到之前把他踹進了雪裡。他沒能再爬起來。
! flag 禹春春=死; exp 2h
-> end
# no
@if flag:_C2楊凌 -> yl
旁白：第二聲巨響。冰壁裂開，那漢子大笑著跟天狼衛一起往深處鑽了進去。
! flag 禹春春=生
-> end
# yl
旁白：一把飛刀釘進了那漢子的喉嚨——是楊凌。
! flag 禹春春=死
`);
/* 寒潭 QTE：每次結冰一息內前進 15 米，要 4 次；落水就得打觸手怪，打輸＝D-觸手，打贏也只能爬回岸邊（這次沒搶到） */
DB.hook('c2QTE',async()=>{World.set('_C2QTE','敗');let d=0;
 while(d<4){const c=await UI.ask('水菩提寒潭',`<p>潭面又結冰了——只有一息。</p><p>已前進 ${d*15} 米，離潭心還有 ${(4-d)*15} 米。</p>`,[['踏出去',1],['退回岸上',0]]);if(!G)return;
  Clock.advance(15,'寒潭');if(!c)return;const p=Math.max(.3,Math.min(.95,.55+(Pl.st('agi')-60)*.006));
  if(Math.random()<p){d++;continue}
  await Dlg.line('旁白','冰面在你腳下碎開，你一頭栽進潭裡。黑水深處，幾條滑膩的觸手纏了上來！');
  await DB.T.hook.c2Fight('P2E11_觸手');if(!G)return;if(!World.flag('_勝')){World.set('_C2QTE','死');return}
  await Dlg.line('旁白','你砍斷觸手，狼狽地爬回岸邊。渾身濕透，再也沒力氣踏上冰面了。');return}
 World.set('_C2QTE','成')});
/* 吃水菩提：三個時辰，結束時升 3 級、自由點 +30、各項約 +10800 */
DB.hook('c2Bodhi',async()=>{await Dlg.line('旁白','一股清涼從喉嚨一路沉到丹田。你盤膝坐下，三個時辰裡，修為像潮水一樣一波一波往上漲。');
 Clock.advance(180,'水菩提');for(const a of Arts.list())Arts.gain(a.id,10800);Pl.heal(9999);Pl.addQi(99999);G.p.pts+=30;UI.toast('水菩提：自由屬性點 +30、功法各 +10800','gold');await DB.T.hook.c2Lv(3)});
DB.dialog('c2_X8',`
# start
! call c2Sync
旁白：冰霧山腳下的洞穴像一張張張開的嘴。洞穴最深處有一口寒潭，潭心浮著一株發著微光的水菩提，離岸大約五十米。
旁白：潭面每隔一刻鐘結一次冰，只撐一息；潭底有東西在動。
四皇子：水菩提，本宮要。
李懷義：殿下，{名}身手好，讓他去。
? 接令，單獨去（四皇子好感 +10；七品考核加分） {call c2皇 10; flag _C2接令=1} -> s1
? 拉上推你出來的李懷義一起去（等於抗命，殿下看在眼裡；李懷義會記仇） {flag 拉李懷義=1; fav 李懷義 -20} -> lee
# lee
李懷義：（臉色一變，當著殿下的面又推辭不得）……走就走。
旁白：（李懷義被你當眾拉下水，這筆帳，他記下了。）
# s1
旁白：還沒動身，洞穴深處轟然一響——一條比先前大上好幾倍的巨型泥鰍撞破冰壁闖了進來。眾人四散。
@if flag:南宮越 -> s3
旁白：你在亂石間撞上了南宮越。雲若和一名鐵衣從另一邊包抄過來，三個人把他圍在中間。
南宮越：（扔下刀，舉起雙手）別動手！我投誠。天狼衛埋在趙國的奸細，我一個一個說給你們聽——
旁白：他身後那名鐵衣的手，悄悄摸向了袖子裡的手弩。
? 擋在南宮越身前 -> guard
? 自己動手殺了他 -> kill
? 不管 -> shot
# guard
! call c2Chk agi 65 _C2擋
@if flag:_C2擋 -> guardok
旁白：你慢了半步。弩箭從你耳邊擦過，釘進了南宮越的喉嚨。他倒下前死死抓住你的衣袖：「出去的路……有兩條……」
! flag 南宮越=死; flag _C2圍殺銅五=1
旁白：那名鐵衣早已不見蹤影。
-> s3
# guardok
旁白：你一把扣住那名鐵衣的手腕，弩箭射進了冰壁。雲若的刀跟著架上了他的脖子——又一個奸細。
旁白：南宮越喘著氣，把一份名單一個字一個字地念了出來。你全記下了。
! flag 南宮越=降; camp 朝廷 +20; item 奸細名單 1; exp 2h
南宮越：出去的路有兩條。入口寒潭那條，銅一早就埋伏好了。
-> s3
# kill
旁白：你沒有給他說完的機會。
! flag 南宮越=死; flag _C2親殺銅五=1; exp 2h 擊殺銅五
-> s3
# shot
旁白：弩箭破空，釘進了南宮越的喉嚨。他倒下前死死盯著你：「出去的路……有兩條……」那名鐵衣早已不見蹤影。
! flag 南宮越=死; flag _C2圍殺銅五=1
# s3
旁白：轟——炸藥在頭頂炸開，冰壁大塊大塊地塌下來。
@if flag:雲若死 -> s4
@if flag:雲若=棄 -> s4
旁白：雲若被一塊冰岩壓住了腳。等你把她拖出來，她的腳踝已經碎了。
雲若：（臉色慘白，卻還在笑）別管我，你先走。
? 背著她走 {flag 背雲若=1; fav 雲若 +30} -> carry
? 讓她吞下自己那顆回程的避水丹，從寒潭先走 {fav 雲若 +10} -> pill
? 丟下她 -> drop
# carry
旁白：你把她背了起來。她很輕，呼吸噴在你的頸側，一路上都沒有說話。
旁白：（這一路，雲若都記在心上。）
-> s4
# pill
雲若：（握住你的手，握了很久）……你也要出來。
旁白：她吞下自己留著的那顆避水丹，拖著碎了的腳踝滑進寒潭，先一步出洞去了。
-> s4
# drop
! flag 雲若=棄; karma -50; fav 雲若 -100; call c2Roll 60 雲若死
@if flag:雲若死 -> dropdead
旁白：你頭也不回地走了。身後的冰岩又塌了一片。後來你聽說，雲若是被四宗的人拖出來的；她再也沒有正眼看過你。
-> s4
# dropdead
旁白：你頭也不回地走了。身後的冰岩又塌了一片，雲若的聲音被埋在了底下。
! npc 雲若 dead
# s4
旁白：崩塌的煙塵還沒散，冰霧山深處又傳來悶響——有人在用炸藥炸冰。
! flag P2E09b=開始; flag _C2見炸藥=1
@if flag:知曉人仙傳聞 -> hint
-> yu
# hint
系統：他們要挖的，就是林彩衣說的那位「前輩」。你可以提早一回合出手。
! flag _C2早一回合=1
# yu
! call c2YuChun
! flag P2E09b=結束
旁白：泥鰍怪追著潭底的觸手怪一路撞過去，入口寒潭那條水道整個塌了。出去的路，只剩下出口寒潭。
# bodhi
! call c2Tp 菩提
旁白：寒潭邊，四宗的人已經到了。林彩衣、張神道、姜天愛、李狩站成一排，盯著潭心那株水菩提。
@if flag:水菩提 -> camp9
旁白：吃下水菩提，修為能一口氣漲好幾級；交給殿下，是大功一件。
? 用隱身符，趁四宗爭搶時取走，當場吃下（三成機會被四宗的人看見，他們會記恨你） [?flag:隱身符持有者=玩家] -> hide
? 和四宗一起取，交給四皇子（四皇子好感 +30，朝廷名聲 +20；七品考核加分） -> give
? 自己踩著冰面硬搶（踩空掉下去，潭底的東西會要你的命；打贏了也拿不到） -> qte
? 不爭了 -> nob
# hide
旁白：你捏碎隱身符，身形淡進了寒氣裡。四宗的人還在踩冰試探，你已經踏過結冰的那一息，摘下水菩提，當場吞了下去。
! flag 水菩提=玩家; call c2Roll 30 _C2被看見
@if flag:_C2被看見 -> seen
-> eat
# seen
林彩衣：（盯著你的嘴角）……原來是你。
! call c2Four -30
# eat
! call c2Bodhi
-> camp9
# give
旁白：你跟四宗的人一起，趁結冰的那一息輪流踏過潭面，把水菩提摘了回來，雙手捧給四皇子。
! flag 水菩提=上交; call c2皇 30; camp 朝廷 +20; exp 2h
-> camp9
# qte
! call c2QTE
@if flag:_C2QTE=死 -> qdead
@if flag:_C2QTE=成 -> qok
旁白：你退回了岸邊。等你再抬頭，水菩提已經被四宗的人摘走了。
! flag 水菩提=四宗
-> camp9
# qdead
旁白：觸手纏住你的腳踝，把你拖進了漆黑的潭底……
! ending D-觸手
-> end
# qok
旁白：第四次結冰的那一息，你的指尖碰到了水菩提。你把它塞進嘴裡，滾回了岸邊。
! flag 水菩提=硬搶; call c2Bodhi
-> camp9
# nob
! call c2DefSeg X8
@if flag:水菩提=楊凌 -> noby
旁白：四宗的人輪流踏過冰面，把水菩提摘了回去。
-> camp9
# noby
旁白：一道人影從寒氣裡淡淡浮現，又消失——等眾人回過神，潭心的水菩提已經不見了。角落裡，楊凌閉著眼睛，身上的氣息一刻比一刻強。
# camp9
! call c2DefSeg X8
旁白：入夜，主隊在寒潭邊紮營。明天，從出口寒潭出去。
! call c2Go X9
? 跟著大隊歇到明早（洞日 9） {call c2Next} -> end
? 自己先四處看看 -> end
`);

/* ─────────────── X9 觀星劫殺、修羅蛙、二品人仙、撤離（洞日 9） ─────────────── */
DB.hook('c2Rob',()=>{const n=Inv.count('奇花異草');if(n>1)Inv.take('奇花異草',Math.floor(n/2));Pl.heal(-Math.round(Pl.hpMax()*.2))});
DB.hook('c2Zhao',()=>{const p=Pl.st('str')>=120?.6:.4;World.set('_C2趙成',Math.random()<p?1:0);Fx.run('pill clear')});
DB.hook('c2Borrow',async()=>{const L=['雲若','薑天愛','張神道','林彩衣','李狩','東方浩劫','慧空','何洋','綿正東'];const id=L.find(k=>World.fav(k)>=60&&!World.flag(k+'死'));
 await Dlg.line('旁白',`${id?World.npcName(id):'一個相熟的人'}把自己留著的避水丹分了你一顆。`);Inv.give('避水丹',1,true);await Fx.run('pill take')});
DB.hook('c2Blood',async()=>{Inv.take('鯰魚血',1);await Fx.run('cold blood');World.set('_C2血',Pl.qiMax()>0&&(G.p.qi||0)>=50?1:0)});
/* 出洞：回到巨艦 */
DB.hook('c2Out',async()=>{World.set('_C2在洞',undefined);World.set('出洞',1);await Fx.run('cave leave');await Fx.run('pill clear');await DB.T.hook.c2Tp('艦')});
DB.dialog('c2_X9',`
# start
! call c2Sync
旁白：洞日 9。主隊收拾行裝，往出口寒潭撤。
@if flag:劫殺 -> frog
旁白：半路上，前面的冰道傳來一聲慘叫。你繞過一根冰柱，腳下忽然一緊——一根摻了赤金的絆馬索。
? 拔刀（打輸了，袋子裡的奇花異草會被搶走一半） -> rob
? 退回去繞路（保住收穫） -> frog
# rob
! call c2Fight P2E11_劫殺伏擊
@if flag:_勝 -> rob2
旁白：天羅索纏住了你的腿，幾個蒙面人搜走了你一半的收穫，揚長而去。
! call c2Rob; flag 劫殺=被劫
-> frog
# rob2
旁白：五個蒙面人倒在雪裡。扯下面巾——是觀星書院的弟子。往前走不遠，兩個人正舉刀要砍一個斷了腿的中年人。
! call c2Fight P2E11_劫殺看守
@if flag:_勝 -> rob3
旁白：那兩人把你逼退，丟下斷腿的人跑了。
-> heyang
# rob3
旁白：兩人倒地。你從他們身上搜出三隻鼓鼓的收穫袋，裝的全是別人的奇花異草和兵器。
! flag 劫殺=反殺; item 觀星贓物 3; exp 3h 反殺劫殺組
# heyang
何洋：（拖著兩條斷腿，滿臉是血）帶……帶我出去。觀星書院幹的好事，我要讓天下人都知道！
? 背他出洞，答應替他作證 [?!flag:火龍魚=吞] -> h1
? 背他出洞 -> h2
? 不救 -> h3
# h1
! flag P2Q12=作證; flag 何洋=背; fav 何洋 +20
-> frog
# h2
! flag P2Q12=只救; flag 何洋=背; fav 何洋 +10
@if !flag:火龍魚=吞 -> frog
何洋：（被你背起來時，在你耳邊冷冷地說）救命之恩我記著。作證的事你就別指望了——火龍魚那筆帳，我也記著。
-> frog
# h3
! flag P2Q12=不救
旁白：你轉身走了。身後的呻吟聲很快被風聲蓋了過去。
# frog
! call c2Tp 出口
@if flag:銅一 -> statue
旁白：出口寒潭邊，銅一帶著殘部攔住了去路。他吹響骨笛，潭水翻湧，三頭修羅蛙爬上了岸——每一頭的眉心，都插著一根銀針。
? 拔掉牠們眉心的銀針 -> pin
? 正面迎戰 -> ffrog
# pin
! call c2Chk agi 75 _C2拔針
@if flag:_C2拔針 -> pinok
旁白：你被修羅蛙的長舌捲了回來，只能硬打。
-> ffrog
# pinok
旁白：你在蛙背之間騰挪，三根銀針一根接一根拔了出來。銅一不明所以，又吹了一聲骨笛——
旁白：三頭修羅蛙同時轉過身。銅一的慘叫只響了一下。
! flag 銅一=死; exp 3h 銅一
! cavemap get 銅一
-> statue
# ffrog
! call c2Fight P2E11_修羅蛙
@if flag:_勝 -> frogw
@if flag:_C2楊凌 -> frogyl
旁白：修羅蛙的長舌捲住你的腰，把你拖向那張深淵似的嘴……
! ending D-修羅蛙
-> end
# frogyl
旁白：修羅蛙的長舌捲住了你的腰。千鈞一髮之際，楊凌踩著蛙背拔出了銀針——銅一再吹笛時，被自己的修羅蛙撕成了碎片。
! flag 銅一=死
-> statue
# frogw
旁白：修羅蛙倒下了。銅一見勢不妙，跳進寒潭逃了。
! flag 銅一=逃
# statue
@if flag:人仙 -> scale
旁白：一聲巨響，冰霧山的冰壁被炸開。天狼衛拖著一具人形冰雕往出口寒潭來——冰雕裡封著的人，眉眼間全是戎族的輪廓。那就是二品人仙。
旁白：帶隊的是上七品銅十三。
? 鑽出寒潭，把冰雕踢回岸上 -> kick
? 替趙國把冰雕拖出去（要用掉你的避水丹；力量 120，或楊凌在場、或雲若跟你夠熟肯幫忙） [flag:_C2可拖] -> zhao2
? 協助戎族帶走 -> rong
? 只顧自己逃 -> flee
# kick
! call c2Fight P2E11_銅十三
@if flag:_勝 -> kickw
旁白：銅十三把你打回了水裡。混亂中，冰雕卡在了寒潭口……
! call c2Roll 50 _C2卡
@if flag:_C2卡 -> stuck
! flag 人仙=戎得
旁白：……天狼衛還是把它拖走了。
-> scale
# stuck
! flag 人仙=回封
旁白：……天狼衛拖不動，只好丟下它逃了。
-> scale
# kickw
旁白：銅十三倒在潭邊。你從寒潭裡鑽出來，一腳把冰雕踹回了岸上。等水麒麟醒來，它會被重新封住。
! flag 人仙=回封; camp 朝廷 +10; exp 3h 銅十三
! cavemap get 銅十三
-> scale
# zhao2
! call c2Fight P2E11_銅十三
@if flag:_勝 -> zhao3
旁白：你被銅十三打回了岸上，天狼衛拖著冰雕下了水。
! flag 人仙=戎得
-> scale
# zhao3
! cavemap get 銅十三
! call c2Zhao
@if flag:_C2趙成 -> zhaook
旁白：你拖著冰雕游到一半，避水丹的藥力眼看就要耗盡，只能鬆手。冰雕卡在了水道裡。你憋著最後一口氣，獨自游出了水道。
! flag 人仙=回封; call c2Take 避水丹 1
-> out
# zhaook
旁白：你拖著冰雕，一寸一寸地從出口寒潭游了出去。河面上，鐵衣司的船已經在等了。
! flag 人仙=趙得; camp 朝廷 +50; fav 趙洵 +50; exp 3h; call c2Take 避水丹 1
-> scale
# rong
! flag 人仙=戎得; flag _C2助戎=1; camp 戎族 +50; camp 朝廷 -50
旁白：你替天狼衛擋住了追兵。冰雕沉進寒潭，往三十里外漂去。
-> scale
# flee
! call c2Roll 50 _C2卡
@if flag:_C2卡 -> fstuck
! flag 人仙=戎得
旁白：你頭也不回地往水道裡鑽。身後，天狼衛拖著冰雕下了水。
-> scale
# fstuck
! flag 人仙=回封
旁白：你頭也不回地往水道裡鑽。身後傳來咒罵聲——冰雕卡在潭口，天狼衛只好丟下它。
# scale
@if !cavemap>=3 -> exit
@if has:麒麟鱗甲 -> exit
旁白：三片地圖在面板上合成一張：出口寒潭旁邊有一個紅圈——麒麟蛻甲處。
? 去取麒麟鱗甲 {time +30; item 麒麟鱗甲 1} -> exit
? 不去了 -> exit
# exit
@if flag:人仙=趙得 -> out
旁白：該走了。出口寒潭的水黑得像墨。
? 吞下回程的避水丹 [has:避水丹] {pill take} -> out
? 向人借一顆避水丹 [?flag:_C2可借丹] {call c2Borrow} -> out
? 喝鯰魚血，運功硬撐（要練過內功，當下氣血至少 50，不然會溺死） [has:鯰魚血] {call c2Blood} -> out2
? 沒有避水丹，硬游出去（必死） -> drown
# out2
@if flag:_C2血 -> out
# drown
旁白：游到一半，胸口像被巨石壓住。你拚命往上划，頭頂的光卻越來越遠……
! ending D-溺水
-> end
# out
! call c2Out
旁白：你從鯰魚灣的水面冒出頭來。巨艦的燈火就在不遠處，鐵衣司的人正一個一個把出洞的人拉上船。
@if has:麒麟鱗甲 -> search
-> x9end
# search
旁白：上船前，鐵衣司要抽查隨身的東西。你懷裡揣著那片麒麟鱗甲。
? 主動上繳（朝廷名聲 +30，二十顆培元丹） {call c2Take 麒麟鱗甲 1; flag 上繳鱗甲=1; camp 朝廷 +30; item peiyuan 20} -> x9end
? 藏著，賭一把（被查到就是抄家死罪；藏到的鱗甲，日後能找鐵匠打成護甲） -> hide
# hide
! cave search
旁白：抽查的鐵衣翻了翻你的包袱，揮手讓你過去了。
# x9end
! call c2DefSeg X9
! call c2Go X10
旁白：洞日 9 的夜裡，巨艦停在河心。陸陸續續還有人從水裡冒出來，也有人再也沒有出來。
? 歇到明天午時（洞日 10） {call c2Next} -> end
? 先在船上走走 -> end
`);

/* ─────────────── X10 水麒麟甦醒（洞日 10 午時，節點完成） ─────────────── */
DB.dialog('c2_X10',`
# start
@if flag:_C2在洞 -> dead
旁白：洞日 10，午時。河心的水面忽然靜了下來，接著，整條天元河都在震。
旁白：寒潮從水底湧上來，河面結了一層薄冰。巨艦上的人都屏住了呼吸——波濤翻湧了很久很久，卻沒有一個人看見水麒麟的樣子。
旁白：水麒麟洞，又封上了八十年。
! unflag _C2隨隊; call c2Go DONE
-> end
# dead
! ending D-麒麟醒
`);

/* ─────────────── P2E11 節點登記 ─────────────── */
DB.hook('c2Def',async()=>{c2SyncSys();C2E.skipAll();const wasIn=C2.inCave();World.set('_C2隨隊',undefined);if(wasIn){World.set('_C2在洞',undefined);await Fx.run('cave leave')}});
DB.event({id:'P2E11',kind:'big',name:'天元河水麒麟洞',pre:'P2E10',gap:0,len:12,
 get where(){return C2.where()},
 /* 沒上船的人，P2E11 只剩「鯰魚灣偷渡」這條自選的路（沒有回程避水丹，設計書 2.8.3）；給自動測試看：不要硬拉進去 */
 get optional(){return!!G&&!C2.aboard()&&(!!World.flag('_C2X0看過')||(C2.off()||0)>1)},
 when:()=>C2E.ok(),
 get whenText(){return C2.whenText()},
 join:'有水麒麟洞名額的人到雲紋港登船（品級檢測：基礎力 100 且敏 70，或同時運轉兩門內功＝六品氣息，取消資格）；沒名額的人可以在洞日 1～9 到天元河鯰魚灣偷渡',
 stances:['登船隨隊','鯰魚灣偷渡','洞裡各段的立場（救人、揭發內奸、火龍魚、麒麟鐵、招降、天意真經、水菩提、二品人仙）見對話','不參加'],
 start:()=>C2E.run(),def:'call c2Def',
 get defText(){const F=k=>World.flag(k);if(C2.yl())return'水麒麟洞十日過去了。楊凌吃下冰霜靈芝，成了首位 40 級；麒麟鐵、天意真經、水菩提都落到他手上。南宮越、銅一、銅四、銅九、崔鶯、禹春春都死在洞裡，二品人仙被踢回岸上重新冰封。觀星書院的七品弟子只活著出來一個；鐵衣司入洞三十人，走到冰霧山時只剩二十二人。';
  return`水麒麟洞十日過去了。少了楊凌，鐵衣司在洞裡失去了主力：蕭晨沒被揭發，四皇子在南宮越的伏擊中重傷。${F('人仙')=='戎得'?'二品人仙的冰雕被戎族帶走了。':'二品人仙的冰雕卡在寒潭口，隨水麒麟甦醒重新冰封。'}`},
 get autoText(){return this.defText}});

/* 每個時辰：錯過的段照預設；沒上船的人洞日 10 午時節點照預設結束；營地夜襲 */
const C2CAMPMAP=['罹難谷口營地','切磋場','戎營'];
function c2Raid(){let n=0;const g0=G;const t=setInterval(()=>{n++;if(!G||G!==g0||n>60){clearInterval(t);return}
 if(App.mode!='game'||Ev.running||UI.modal()||Dlg.depth||BV.active||Ex.busy)return;clearInterval(t);if(!C2CAMPMAP.includes(G.map))return;
 Ev.running=true;Dlg.run('c2_夜襲').catch(e=>console.error('夜襲',e)).finally(()=>{Ev.running=false})},500)}
DB.on('hour',(day,hr)=>{try{if(!G||!G.ev||!G.flags)return;const s=G.ev.P2E11;
 if(s&&s.s=='待發生'){c2SyncSys();const n=C2E.catchUp();if(n&&C2.aboard())UI.toast('秘境不等人：你錯過了大隊的一段行程，事情照原本的樣子發展了。','gold');
  const o=C2.off(),h=Clock.hour();if(o!=null&&(!C2.aboard()&&(o>11||o==11&&h>=12)||o>=13))Ev.skip('P2E11')}
 const t=G.ev.P2E13;if(t&&t.s=='待發生'){C2P.catchUp();const o=C2P.off();if(o!=null&&o>=5)Ev.skip('P2E13')}
 if(hr==2&&!Dlg.depth&&C2camp()&&C2CAMPMAP.includes(G.map)&&!World.flag('_C2夜'+day)){World.set('_C2夜'+day,1);if(Math.random()<.2)c2Raid()}
}catch(e){console.error('P2E11 每時辰',e)}});

/* 進地圖：自己走出洞＝出洞；自己走進洞（後門冰窟、水下通道）＝偷渡 */
DB.on('enter',id=>{try{if(!G||!G.flags||!G.ev)return;const F=k=>World.flag(k);
 if(F('_C2偷渡暫緩')&&id!=C2.mp('鯰'))World.set('_C2偷渡暫緩',undefined);
 const st=(G.ev.P2E11||{}).s,live=!!st&&!/完成|放棄|自動|未到|預告/.test(st),cm=C2.caveMap(id);
 if(C2.inCave()&&!cm){World.set('_C2在洞',undefined);Fx.run('cave leave');if(!F('出洞'))World.set('出洞',1);return}
 if(!live||!cm||C2.inCave())return;
 if(C2.aboard()){World.set('_C2在洞',1);Fx.run('cave enter');return}
 const o=C2.off();if(o==null||o<1||o>11)return;
 World.set('_C2隨隊',1);World.set('偷渡',1);World.set('_C2在洞',1);World.set('_C2X0看過',1);
 C2E.catchUp();let s=C2E.seg();while(s&&['X0','X0b','X1'].includes(s.k)){C2DEF[s.k]();C2E.go(C2E.next(s));s=C2E.seg()}
 Fx.run('cave enter 偷渡');UI.sysQueue('水麒麟洞',`你偷渡進了水麒麟洞。大隊現在在「${s&&s.m?C2.AREA[s.m]:'洞裡'}」；洞裡每張地圖都能「循著冰稜追上大隊」。`);
}catch(e){console.error('P2E11 進圖',e)}});

/* 洞裡每張圖：循著冰稜追上大隊（大隊不在這張圖時才出現） */
const C2catchOk=()=>{if(!G||!C2.aboard()||!C2.inCave())return false;const st=(G.ev.P2E11||{}).s;if(st!='待發生')return false;const s=C2E.seg();
 if(!s||!s.m||!C2.CAVE.includes(s.m))return false;const m=C2.mp(s.m);return!!m&&G.map!=m};
DB.hook('c2Catch',async()=>{const s=C2E.seg();if(!s||!s.m)return;await Ex.fadeOut();Clock.advance(60,'趕路');const m=C2.mp(s.m);if(m)Ex.enter(m,520,true);await Ex.reveal();await Fx.run('cave team');UI.toast('你循著冰稜，追上了大隊（花了半個時辰）','gold');
 if(!C2E.started(s)){const c=await UI.ask('大隊',`<p>大隊在這裡紮營。下一段行程在${C2.whenText()}開始。</p>`,[['跟著大隊歇著等',1],['自己先走走',0]]);if(c)await DB.T.hook.c2Next()}});
/* 大隊紮營的地方有篝火（等下一段開始之前） */
const C2fireOk=()=>{if(!G||!C2.aboard()||!C2.inCave())return false;const s=C2E.seg();if(!s||!s.m||!C2.CAVE.includes(s.m)||C2E.started(s))return false;return C2.mp(s.m)==G.map};
for(const id of['雪原北','雪原冰山','雪原東北','雪原冰窟','冰天雪原','雪原東','雪原西南','雪原南','雪原東南','冰山冰室','冰山冰室二','雪谷','雪谷冰窟窿','雪谷暗河','神宗營地',
 '老礦洞一層','老礦洞二層','老礦洞三層','地下岔路網','地下岔路網二','地下岔路網三','罹難谷口營地','切磋場','戎營','冰霧山腳','冰霧山','冰霧山寒潭岸','冰霧山頂',
 '山腳洞穴一','山腳洞穴二','山腳洞穴三','水菩提寒潭','出口寒潭','後門冰窟','入口寒潭'])DB.map({id,points:[{x:320,label:'循著冰稜追上大隊',act:'call c2Catch',cond:()=>C2catchOk()}].concat(id=='罹難谷口營地'?[]:[{x:1200,label:'大隊的篝火（烤火一個時辰）',prop:'torch',act:'cold fire 1',cond:()=>C2fireOk()}])});

/* ═══════════════ P2E13 返程清算（本期收尾節點；P2E11 完成當天開始，共 4 天） ═══════════════
   第 1 天（o0）巨艦上清算 → 第 2 天（o1 辰時起）雲紋港：七寸劍、死人谷估價 → 第 4 天（o3）本期結束。 */
const C2PSEG=[{k:'D1',o:0,h:0,e:0,m:'艦'},{k:'D2',o:1,h:8,e:2,m:'雲紋'},{k:'D4',o:3,h:8,e:null,m:null}];
const C2PDEF={
 D1(){const F=k=>World.flag(k);if(!F('神仙教上報'))World.set('神仙教上報',F('上報神仙教')?'玩家':C2.yl()?'楊凌':'秦末');if(!F('贓物判歸'))World.set('贓物判歸',C2.yl()?'楊凌':'何洋')},
 D2(){},D4(){}};
const C2P=C2Engine({id:'P2E13',key:'_C2P段',segs:C2PSEG,defs:C2PDEF,
 base:()=>{const s=G.ev.P2E13;if(s&&s.due!=null)return s.due;const e=DB.T.event.P2E13;return e?Ev.due(e):null},
 ready(s,st){if(!st)return false;if(!s.m)return true;if(s.m=='艦')return C2onShip()||!C2.mp('艦');const m=C2.mp(s.m);return!m||G.map==m},
 dlg(s){return'c2_P2E13'+s.k}});
DB.hook('c2PGo',k=>{C2P.go(k);const s=C2P.seg();if(s)World.set('_C2P2E13天',s.o+1)});
DB.hook('c2PDef',k=>{if(C2PDEF[k])C2PDEF[k]()});
DB.hook('c2PNext',async()=>{const s=C2P.seg();if(!s)return;const b=C2P.o.base();if(b!=null&&!C2P.started(s))Clock.skipTo(b+s.o,s.h);if(s.m&&s.m!='艦')await DB.T.hook.c2Tp(s.m)});
DB.hook('c2PSync',()=>{const S=(k,v)=>{if(v)G.flags[k]=1;else delete G.flags[k]},F=k=>World.flag(k);const s=C2P.seg();if(s)World.set('_C2P2E13天',s.o+1);
 S('_C2考核',(typeof Fac!='undefined'&&Fac.member('鐵衣司'))||!!F('七品考核資格'));S('_C2何洋灰',F('火龍魚')=='吞'&&F('何洋')=='背')});
/* 贓物判歸舉報者 */
DB.hook('c2Loot',()=>{const n=Inv.count('觀星贓物');World.set('贓物判歸','玩家');if(!n)return;Inv.take('觀星贓物',n);Inv.give('奇花異草',15,true);UI.toast('三袋贓物判歸你：奇花異草 ×15','gold')});
DB.hook('c2Report',async()=>{if(DB.T.hook.B2上報神仙教)return DB.T.hook.B2上報神仙教();World.set('上報神仙教',1);World.set('神仙教上報','玩家');Pl.camp('朝廷',10)});
/* 七品鐵衣考核：護衛四皇子、揭發內奸、傳訊、救援各宗、取水菩提，60 分通過 */
DB.hook('c2Exam',async()=>{const F=k=>World.flag(k);const rows=[];
 const guard=/投|密約/.test(String(F('天狼衛')||''))?0:F('救張薑')==1?15:20;rows.push(['護衛四皇子',guard]);
 rows.push(['揭發內奸',F('_C2揭發蕭晨')?20:0]);rows.push(['傳訊',F('傳訊')=='玩家'?20:0]);
 const help=(F('救張薑')==1?10:0)+(F('救羅漢')==1?10:0)+(F('_C2救神宗')?10:0)+(F('劫殺')=='反殺'?10:0);rows.push(['救援各宗',Math.min(20,help)]);
 rows.push(['取水菩提',F('水菩提')=='上交'?20:F('_C2接令')?10:0]);if(F('七寸劍')=='私賣')rows.push(['私賣七寸劍',-10]);if(F('假賽被看穿'))rows.push(['行宮假賽被看穿',-10]);
 const tot=rows.reduce((a,r)=>a+r[1],0),ok=tot>=60;World.set('七品考核',ok?'通過':'未過');
 await UI.ask('七品鐵衣考核',`<table>${rows.map(r=>`<tr><td class="mut">${r[0]}</td><td>${r[1]>0?'+':''}${r[1]}</td></tr>`).join('')}</table><p>合計 <b>${tot}</b> 分：${ok?'通過。第 3 期初授七品鐵衣。':'未通過（60 分及格）。'}</p>`,[['知道了',1]])});
/* 死人谷估價 */
DB.hook('c2Herbs',async k=>{const n=Inv.count('奇花異草');if(!n)return;if(DB.T.hook.d2HerbBreach&&!(await DB.T.hook.d2HerbBreach()))return;
 if(k=='丹'){if(n<15)return;Inv.take('奇花異草',15);Inv.give('yunling',60,true);World.addFav('秦長老',10);return}
 /* 搭過收貨棚、套出秦長老底價的，多賣一成（ev2_f 收貨棚） */const up=World.flag('收貨棚')?1.1:1;Inv.take('奇花異草',n);Pl.money(Math.round(n*2000000*up));World.addFav('秦長老',10*Math.ceil(n/15));UI.toast(`賣了 ${n} 株奇花異草${up>1?'（知道底價，多賣一成）':''}`,'gold')});
DB.dialog('c2_P2E13D1',`
# start
! call c2Sync; call c2PSync
旁白：洞日 10 的午後，一隻金雕從天邊掠過，落在旗艦的桅杆上。一個穿五品鐵衣的人從雕背上躍下——趙洵，皇族旁支，鐵衣司在京都的人物。
趙洵：（向四皇子行過禮，掃了一眼甲板上的人）那位冰封的前輩，是戎族出身。鐵衣司早就查到了，原本打算悄悄挖出來，運回京都。情報走漏，才鬧成今天這樣。
旁白：一個鐵衣七品湊到他身邊低聲匯報——張虎，鐵衣司埋在隊伍裡的暗樁。
@if flag:人仙=趙得 -> zd
-> credit
# zd
趙洵：（看向你，難得露出笑意）冰雕已經在路上了。這份功勞，京都會記著。
# credit
@if flag:南宮越=降 -> c1
@if flag:_C2親殺銅五 -> c3
@if flag:_C2圍殺銅五 -> c2
旁白：南宮越死在冰霧山，功勞照例記在圍住他的人頭上。
-> rob
# c1
四皇子：銅五投誠，是誰的功勞？
-> cpick
# c2
四皇子：殺銅五，是誰的功勞？
# cpick
? 讓給雲若（她會記住這份情：好感 +20） [?!flag:雲若死] {flag 讓功雲若=1; fav 雲若 +20; call c2Add 鐵衣司好感 10} -> cg
? 自己領（功勞簿記你一筆，修為升一級） {call c2Lv 1} -> cs
# cg
雲若：（愣了一下，低聲）……你這個人。
旁白：（雲若記下了這份情；鐵衣司的同僚也都看在眼裡。）
@if flag:南宮越=降 -> c1b
-> rob
# cs
旁白：功勞簿上記下了你的名字。
@if flag:南宮越=降 -> c1b
-> rob
# c1b
旁白：南宮越被交給趙洵處置。
-> rob
# c3
旁白：南宮越死在你手上，功勞直接記在你名下。
! call c2Lv 1
# rob
@if flag:劫殺=反殺 -> r0
@if flag:何洋=背 -> r0
-> robdef
# r0
四皇子：觀星書院在洞裡幹的事，誰來說？揪出來的贓物，判給揭發的人。
旁白：顧濰州站在人群後面，臉色很難看。
# r00
? 帶何洋出來作證 [?flag:P2Q12=作證] -> r1
? 帶何洋出來作證（何洋不肯出面） [?flag:_C2何洋灰] -> rg
? 憑贓物揭發 [has:觀星贓物] -> r2
? 收顧濰州的封口費（一萬兩，善惡 −40；贓物就沒你的份） -> r3
? 不吭聲 -> robdef
# rg
何洋：（別過頭去）要作證，找別人。
-> r00
# r1
何洋：（被人扶著站起來）我這兩條腿，就是觀星書院的人打斷的！
旁白：四皇子和陸雲琛當場表態要徹查。顧濰州的臉白得像紙。
! flag 揭發觀星=1; camp 朝廷 +10; call c2宗 觀星書院 -40; call c2Loot
-> zhao
# r2
旁白：你把三袋贓物倒在甲板上。顧濰州一口咬定「死無對證」；四皇子還是下令追究，只是賠償減半。
! flag 揭發觀星=1; camp 朝廷 +5; call c2宗 觀星書院 -20; call c2Loot
-> zhao
# r3
旁白：當晚，顧濰州託人送來一張一萬兩的銀票。
! flag 觀星封口=1; money +10000000; karma -40
-> zhao
# robdef
@if flag:_C2楊凌 -> rdy
-> zhao
# rdy
旁白：楊凌把觀星書院劫殺的事報了上去，四皇子和陸雲琛都支持徹查。
# zhao
趙洵：（走到你面前）年輕人，鐵衣司在京都也得有自己人。你要不要跟著我？
? 接受，入趙洵一脈 {flag 趙洵脈=1; camp 朝廷 +10; fav 趙洵 +10} -> sx
? 婉拒，保持獨立 {flag 趙洵脈=0} -> sx
# sx
@if flag:上報神仙教 -> exam
@if !flag:_C2見炸藥 -> exam
? 把禹春春和炸藥的事報上去 {call c2Report} -> exam
? 不提 -> exam
# exam
@if !flag:_C2考核 -> d1end
! call c2Exam
# d1end
! call c2PDef D1; call c2PGo D2
旁白：巨艦調頭，往雲紋港駛去。
? 歇到明早靠岸（回雲紋） {call c2PNext} -> end
? 先在船上走走 -> end
`);
DB.dialog('c2_P2E13D2',`
# start
! call c2PSync
旁白：巨艦靠上雲紋港。港口擠滿了等貨的商人；死人谷的秦長老在碼頭邊搭了個棚子，正在收奇花異草。
@if has:七寸劍 -> sword
-> herb
# sword
曹俊雄：（攔住你）《七寸劍》還在你手上？漕幫的價碼還算數，一百五十顆培元丹。
? 賣給漕幫 {call c2Sword 漕} -> herb
? 不賣 -> herb
# herb
@if has:奇花異草 -> herb2
-> d2end
# herb2
秦長老：（拈起一株湊到鼻子底下）洞裡出來的，品相比外面同年份的好上幾成。一袋十五、六株，三萬兩上下；要換蘊靈丹，一袋六十顆。
? 全部換成銀兩（一株 2000 兩；搭過收貨棚、知道他底價的多一成） {call c2Herbs 錢} -> d2end
? 一袋換六十顆蘊靈丹 [has:奇花異草>=15] {call c2Herbs 丹} -> herb
? 先不賣 -> d2end
# d2end
! call c2PGo D4
旁白：接下來兩天，雲紋省府到處都在講水麒麟洞的事。
? 在雲紋歇兩天 {call c2PNext} -> end
? 四處走走 -> end
`);
DB.dialog('c2_P2E13D4',`
# start
! call c2Sync
旁白：開服第 {開服天數} 天。巨靈門、行宮、水麒麟洞……這一段日子，總算告一段落。
@if flag:_C2鐵衣 -> iron
-> fin
# iron
@if flag:七品考核=通過 -> iron2
旁白：鐵衣司的公文到了：回長河州府，照舊當差。
-> fin
# iron2
旁白：鐵衣司的公文到了：回長河州府，準備升任主事。
# fin
! call c2PGo DONE
`);
DB.event({id:'P2E13',kind:'big',name:'返程清算',pre:'P2E11',gap:0,len:4,
 elig:G=>World.flag('出洞')==1,
 get where(){const s=G&&C2P.seg();if(!s)return{area:'雲紋省府'};if(!s.m)return{area:'任何地方（本期收尾）'};if(s.m=='艦'&&C2onShip())return{map:G.map,area:C2.AREA.艦};const m=C2.mp(s.m);return m?{map:m,x:760,label:'返程清算',area:s.m=='艦'?C2.AREA.艦:'雲紋港'}:{area:C2.AREA[s.m]||'雲紋省府'}},
 when:()=>C2P.ok(),
 get whenText(){const s=G&&C2P.seg();if(!s)return'';const st=Ev.st('P2E13'),d0=st.due!=null?st.due:Ev.due(DB.T.event.P2E13);return(d0!=null?`開服第 ${d0+s.o} 天`:`第 ${s.o+1} 天`)+(s.h?'，'+Clock.at(s.h)+' 以後':'')},
 join:'從水麒麟洞活著出來的人',stances:['殺銅五的功勞：讓給雲若／自己領','觀星書院劫殺：帶何洋作證／憑贓物揭發／收封口費','趙洵表態：接受／婉拒','死人谷估價'],
 start:()=>C2P.run(),def:'call c2PDefAll',after:'call c2PhaseEnd',
 get defText(){return C2.yl()?'返程的船上，趙洵騎金雕到來，揭露二品人仙是戎族出身。楊凌把殺銅五的功勞讓給雲若，帶何洋揭發了觀星書院的劫殺，趙洵當眾表態楊凌是他這一脈；三袋贓物判給了楊凌。':'返程的船上，趙洵騎金雕到來，揭露二品人仙是戎族出身。殺銅五的功勞記在雲若頭上；觀星書院的劫殺由何洋自己揭發。'},
 get autoText(){return this.defText}});
DB.hook('c2PDefAll',()=>{C2P.skipAll();DB.T.hook.c2PhaseEnd()});

/* ═══════════════ 本期收尾（同第 1 期 ev_c.js 的 phaseEnd） ═══════════════
   P2E13 完成或放棄時寫 _c2期末；等畫面空下來再播字卡、結算主結局傾向（2.11.3）、call phaseFloor 2、flag 第2期結束、小結局選擇、自動存檔。 */
DB.hook('c2PhaseEnd',()=>{if(World.flag('第2期結束'))return;if(!World.flag('_c2期末'))World.set('_c2期末',G.t)});
function c2Tend(){const F=k=>World.flag(k),T=(k,n)=>{if(DB.T.hook.cTend)DB.T.hook.cTend(k,n);else World.set('傾向:'+k,(+F('傾向:'+k)||0)+(+n||0))};
 const prince=World.fav(['趙征','四皇子趙征','四皇子'].find(k=>DB.T.npc[k])||'趙征');
 /* E01 趙國擎天柱 */
 if(F('_C2揭發蕭晨'))T('E01',5);if(F('P2E11登船')&&F('救張薑')!=1&&!F('天狼衛'))T('E01',3);if(F('神仙教上報')=='玩家')T('E01',5);if(F('人仙')=='趙得')T('E01',15);
 if(F('趙洵脈')==1)T('E01',10);if(F('反間'))T('E01',10);if(F('天狼衛')=='投')T('E01',-20);if(F('天狼衛')=='密約'&&!F('反間'))T('E01',-5);
 /* E02 從龍功臣 */
 if(prince>=60)T('E02',5);if(F('水菩提')=='上交')T('E02',5);if(F('揭發觀星')==1)T('E02',5);if(F('七寸劍')&&F('七寸劍')!='私賣')T('E02',2);if(+F('行宮勝數')>0)T('E02',Math.min(5,+F('行宮勝數')));
 /* E04 戎國復國功臣 */
 if(F('巨靈門眼線')==1)T('E04',10);if(F('天狼衛')=='投')T('E04',20);if(F('天狼衛')=='密約')T('E04',10);if(F('_C2助戎'))T('E04',15);if(F('禹春春')=='生'&&/入教|臥底/.test(String(F('神仙教')||'')))T('E04',5);
 /* E07 神仙教主 */
 if(F('神仙教')=='入教')T('E07',10);if(F('禹春春')=='生'&&F('神仙教')=='入教')T('E07',5);
 /* E09 黑榜第一魔頭 */
 if(F('雲若=棄')||F('雲若')=='棄')T('E09',F('雲若死')?15:10);if(Cond.ok('wanted')||F('上黑榜'))T('E09',5);
 /* E10 開宗立派 */
 if(F('天意真經')=='玩家')T('E10',10);if(F('火龍魚')=='分')T('E10',5);if(F('何洋')=='背')T('E10',3);if(G.p.arts['金剛明王功'])T('E10',3);
 /* E11 古神 */
 if(F('天意真經')=='玩家')T('E11',5);if(/玩家|硬搶/.test(String(F('水菩提')||'')))T('E11',5);if(Pl.st('spi')>=160){World.set('精神早熟',1);T('E11',5)}
 /* E13 歸隱江湖 */
 if(World.fav('雲若')>=80&&!F('雲若死'))T('E13',10);if(F('招降')=='拒'&&!F('天狼衛'))T('E13',2);
 /* E14 回到現實 */
 if(F('追問現實')==1)T('E14',10);
 /* E15 星海霸主 */
 if(F('七寸劍')=='漕')T('E15',2);if((+F('漕幫委託數')||0)>=3)T('E15',3)}
DB.hook('c2EndChoices',()=>{const F=k=>World.flag(k),S=(k,v)=>{if(v)G.flags[k]=1;else delete G.flags[k]};const fac=typeof Fac!='undefined';
 const prince=World.fav(['趙征','四皇子趙征','四皇子'].find(k=>DB.T.npc[k])||'趙征');
 S('_c2S01',!G.p.job2&&fac&&!Fac.list().length&&(+F('挖礦天數')||0)>60);
 S('_c2S04',fac&&Fac.member('觀星書院')&&(!Cond.ok('quota')||!!F('名額轉讓'))&&Fac.contrib('觀星書院')>=3000);
 S('_c2S07',F('七寸劍')=='漕'&&(+F('漕幫委託數')||0)>=3);
 S('_c2S08',F('人仙')=='趙得'&&prince>=80);
 S('_c2S10',World.fav('雲若')>=80&&!F('雲若死'));
 S('_c2S',['_c2S01','_c2S04','_c2S07','_c2S08','_c2S10'].some(k=>G.flags[k]))});
DB.dialog('c2_期末',`
# start
! call c2EndChoices
@if flag:_c2S -> menu
-> go
# menu
旁白：開服第 {開服天數} 天。你停下腳步，想了想往後的日子。
旁白：（下面除了「繼續往前走」，選了都是小結局：這一輪的故事到此結束。）
? 回礦上去，一鎬一鎬挖下去（小結局） [?flag:_c2S01] -> s01
? 留在書院讀書，等著參加省試（小結局） [?flag:_c2S04] -> s04
? 上曹俊雄的船，跑天元河（小結局） [?flag:_c2S07] -> s07
? 應召進京（小結局） [?flag:_c2S08] -> s08
? 辭官，和雲若回青山城（小結局） [?flag:_c2S10] -> s10
? 繼續往前走 -> go
# s01
! ending P2S01
-> end
# s04
! ending P2S04
-> end
# s07
! ending P2S07
-> end
# s08
! ending P2S08
-> end
# s10
! call cTend E13 10
! ending P2S10
-> end
# go
旁白：你把這一段日子在心裡過了一遍，然後繼續往前走。
`);
let c2pePending=0;
async function c2PhaseEndRun(){World.set('第2期結束',1);World.set('_c2期末',undefined);
 await UI.card(['第二期　巨靈門與水麒麟洞','本期劇情到此','世界還在運轉，你可以繼續自由行動（第三期尚未開放）']);
 c2Tend();
 await Fx.run('call phaseFloor 2');
 await Dlg.run('c2_期末');UI.hud();Save.auto()}
setInterval(()=>{try{if(c2pePending||!G||!G.flags)return;const t=G.flags._c2期末;if(!t||G.flags.第2期結束)return;
 if(G.t-t<30&&G.t>=t)return;/* 等半個時辰，讓 P2E13 後的公告先跑完 */
 if(App.mode!='game'||UI.modal()||Ev.running||Ex.busy||BV.active||Dlg.depth||Idle.on)return;
 c2pePending=1;Ex.busy=true;c2PhaseEndRun().catch(e=>console.error('第2期收尾',e)).finally(()=>{c2pePending=0;Ex.busy=false})}catch(e){console.error(e)}},1500);
