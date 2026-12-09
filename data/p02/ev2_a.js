'use strict';
/* ═══ 第 2 期主線 A：P2E01～P2E07 ═══
   設計書 c03：2.2.0 節點表、2.2.1 事件總表、2.5 P2E01～P2E07、2.7.1 楊凌時程、2.11 結局。
   這個檔案登記的事件：
     P2E01            公告（不跳窗）：慧悟夜襲的結算（P1E11 完成後第 1 天）→ 寫 慧悟＝
     P2E01-再勒索     訪客：慧悟＝勒索得逞 時，P2E04d 完成當晚慧悟再來勒索
     P2E02            支線 big：溫遊來訪、羅宇舉報（P1E11 後第 2 天，人在赤金礦或青山城，只有當天）
     P2E03            公告：水麒麟洞名額消息（P1E11 後第 3 天）；各地酒樓、茶館可打聽名額（a2_名額）
     P2E04a           世界主線節點（2 天）：降龍幫綁人 → 第 2 天午西山伏擊 → 第 2 天夜溫府宴（節點在 04c 結束時完成）
     P2E04a-溫遊      訪客：和溫遊結交的人，P2E04a 第 1 天早上溫遊派人來接
     P2E04a-殺手      訪客：勒索崔濤的人，隔天夜裡兩名八品殺手滅口
     P2E04d           世界主線節點（限期 3 天）：三日限期、夜探賀府
     P2E04e           世界主線節點（5 天）：名冊大抓捕、山河宗交人、第 5 天結案（功勞經驗入帳）
     P2E05            支線 big：覺明尋仇（P2E04e 後第 1 天）；P2E05-勒索 訪客（覺明＝賠錢 後再遇一次勒索）
     P2E06            公告：京都獎賞、七品鐵衣考核（P2E04e 後第 2 天）；P2E06-領賞 訪客（有功勞的人來領賞）
     P2E07            支線 big：赴雲紋（P2E04e 後動身，與雲若騎馬，瞬間到（使用者 2026-12-07）；半路青石驛）
     P2E07-抵雲紋     支線 big：到雲紋省府鐵衣司（陸雲琛、秦末、李懷義），最晚 P2E08 前
   用到的系統效果（sys_p02.js）：merit 巨靈門案 …、quota give 鐵衣司、ending（結局資料由支線代理寫，沒有時這裡補一筆保底）。
   寫的旗標：慧悟＝玩家殺｜放走｜說服｜勒索得逞｜楊凌殺、目擊楊凌殺人、P2E02羅宇＝求情｜民團｜被打、溫遊結交、聽說水麒麟洞、
     劉武身分、巨靈門眼線、溫空懸＝死、溫府邀請、崔濤火油、崔濤＝勒索、戴懷瑾＝生、戴懷瑾投資、賀東風露臉、巨靈門協查、
     賀東風身分、賀東風殺戴、偷聽賀府、巨靈門＝生擒｜追擊｜擊殺、賀東風＝生擒｜死｜逃、幫賀東風逃脫、名冊＝全｜半｜無、抓捕人數、
     巨靈門功勞第一＝玩家｜楊凌｜雲若、何秋白落網、眼線被供出、崔濤供出玩家、覺明＝下獄｜理虧｜賠錢｜死、頂罪楊凌、苦覺寺通緝、
     天意神刀持有者＝玩家｜楊凌｜京都、七品考核資格、雲若青石驛、秦末＝隨從、知曉後門、追問現實、李懷義＝敵｜和、赴雲紋、
     賀東風落網、讓功雲若、溫府可進（地圖 A 的溫府門廳鎖）、巨靈門案功勞（數字，時辰）、巨靈門功勞排名（1 頭功｜2 前五｜3 協查｜0）、舉薦九品。
   降龍幫供奉在賀東風落網後下獄（P2S03）由支線 ev2_d 的 P2Q04-下獄 處理，這裡不重做。
   自己用的暫存旗標一律 _a2 開頭。 */
(()=>{
/* ═══ 小工具 ═══ */
const F=k=>World.flag(k);
const SF=(k,v)=>{if(v)G.flags[k]=v===true?1:v;else delete G.flags[k]};
const ylDead=()=>F('楊凌')=='死'||!!F('楊凌死');
const news=(t,ch='傳聞')=>Ev.news(Txt.fill(t),ch);
const M=(...c)=>{for(const k of c)if(k&&typeof MAP!='undefined'&&MAP[k])return k;return null};
const rgOf=k=>{for(let i=0;i<6&&k&&typeof MAP!='undefined'&&MAP[k];i++){if(MAP[k].rg)return MAP[k].rg;k=MAP[k].par}return null};
const inRg=(...R)=>!!(G&&R.includes(rgOf(G.map)));
const free=()=>G&&App.mode=='game'&&!UI.modal()&&!Ev.running&&!Ex.busy&&!(typeof BV!='undefined'&&BV.active)&&!Dlg.depth;
const day=()=>G.cal.day,hr=()=>Clock.hour();
const stg=id=>F('_a2段:'+id)||'';
const t0=id=>+F('_a2起:'+id)||0;
const ylLv=()=>Ev.curve('楊凌')||33;
/* 抓捕期的第 1 天＝P2E04e 預定開始那天（照世界時程，不照玩家幾時被找到） */
/* 上山河宗拿人的日子（台詞照實際期限寫，使用者 2026-12-08） */
DB.hook('a2ShDays',()=>{const a=e4a();World.set('_a2山河起',a+1);World.set('_a2山河末',a+2)});
const e4a=()=>{const e=DB.T.event['P2E04e'],u=e&&Ev.due(e);return u!=null?Math.min(u,t0('P2E04e')||u):t0('P2E04e')};
const tieyi=()=>typeof Fac!='undefined'&&Fac.member('鐵衣司');
/* 節點撐住（下一段再開始）：狀態改回待發生 */
function hold(id){const s=Ev.st(id);s.s='待發生';s.since=day();Ex.dirty();UI.hud()}
/* 直接記完成（自動推進用），完成日照劇情日 */
function finish(id,d){const s=Ev.st(id);s.s='完成';s.day=d;Ex.dirty();UI.hud();Ev.check(false)}
/* 地圖（地圖代理照設計書地名做；還沒有時退回第 1 期現成的地方） */
const m04a=()=>M('降龍幫總舵','降龍幫大堂','降龍幫總舵大堂');
const m04b=()=>M('西郊山道','西郊伏擊點')||'西郊山谷';
const wenOk=()=>{const L=(DB.T.map['溫府門廳']||{}).lock;return!!F('溫府可進')||!L||!L.cond||Cond.ok(L.cond)};
const m04c=()=>wenOk()&&M('溫府宴廳','溫府門廳')||'州府官宅區';
const invited=()=>!!(F('溫府邀請')||F('溫遊結交')||F('_a2陪溫遊')||F('鐵衣派系差事')=='雲若'||tieyi());
const mHe=()=>M('賀府屋頂','賀府','賀府前院')||'賀東風別院';
const mYun=()=>M('鐵衣司省衙大堂','雲紋鐵衣司','鐵衣司省衙','雲紋省衙大堂','雲紋省府鐵衣司');
const mYunAny=()=>mYun()||M('雲紋主街','雲紋省府','雲紋省府主街','臨江樓');
const mName=id=>(DB.T.map[id]&&DB.T.map[id].name)||(typeof MAP!='undefined'&&MAP[id]&&MAP[id].n)||id;
/* 傳送到某張地圖（劇情用：坐馬車、跟著人走） */
async function go(id,x){if(!id||typeof MAP=='undefined'||!MAP[id])return;await Ex.fadeOut();Ex.enter(id,x||600);Ex.fadeIn()}
/* 之後再開始某個節點（現在還在別的事件裡時） */
function later(id,n=0){setTimeout(()=>{if(!G)return;if(Ev.st(id).s!='待發生')return;if(Ev.running||!free()){if(n<40)later(id,n+1);return}Ev.startBig(id)},1200)}
/* 案子的叫法（測試總表 128，使用者 2026-12-08）：夜探賀府（P2E04d）以前一律叫「溫府風波」，以後才叫「巨靈門案」 */
window.JLM=()=>typeof Ev!='undefined'&&Ev.isDone('P2E04d')?'巨靈門案':'溫府風波';
/* 巨靈門案功勞：記進系統的功勞簿（時辰當量，結案時發放）；鐵衣司成員同時加功勞（貢獻） */
function gong(h,why){h=+h||0;if(!h)return;World.set('巨靈門案功勞',(+F('巨靈門案功勞')||0)+h);Fx.run(`merit 巨靈門案 +${h}h ${why||JLM()}`);if(tieyi())DB.T.hook.facContrib('鐵衣司',Math.round(h*10),'巨靈門案')}

/* ═══ 物品、功法、敵人、戰鬥 ═══ */
DB.item({id:'巨靈門名冊',name:'巨靈門名冊',price:0,desc:'崔濤招供後抄出的名冊：一千多個名字，礦幫、捕頭、山河宗、商人都有。'});
DB.item({id:'賀府密信',name:'賀府的密信',price:0,desc:'從賀府書房牆裡摸出來的戎文信，蓋著狼頭印。拿到時已經記了一筆功勞。'});
DB.item({id:'天意神刀秘笈',name:'《天意神刀》',price:50000,desc:'京都賞下來的二流飛刀術。精神要 60 才參悟得了。',use:{fx:'call a2Book'}});
S2('k_tianyi','天意神刀',{t:'暗',knife:1,pw:1.9,rg:[2,5],cd:2,fx:'thrust',d:'飛刀出手，快得只剩一道白光。要身上有飛刀，每次用掉一把，攻擊照飛刀算。'});
S2('k_liuxing','流星飛刀',{t:'暗',knife:1,pw:1.45,rg:[2,4],cd:1,fx:'thrust',d:'三流飛刀術，一刀接一刀。要身上有飛刀，每次用掉一把，攻擊照飛刀算。'});
S2('e_jlfd','飛刀連射',{t:'暗',pw:1.6,rg:[2,5],cd:2,fx:'thrust',d:'一抬手三把飛刀。'});
function S2(id,n,o){if(typeof SK!='undefined'&&SK[id])return;S(id,n,o)}
if(!DB.T.art['天意神刀'])DB.art({id:'天意神刀',name:'天意神刀',tier:'二流',type:'武技',sub:'飛刀',req:'spi>=60',boost:{agi:[8,16,24,32,70]},skill:'k_tianyi',desc:'二流飛刀術。巨靈門案頭功的賞賜。要在冰、火、雷的環境才練得上去（融會：冰刀；爐火：火刀；登堂：雷刀）。'});
if(!DB.T.art['流星飛刀'])DB.art({id:'流星飛刀',name:'流星飛刀',tier:'三流',type:'武技',sub:'飛刀',req:'agi>=10',boost:{agi:[3,6,9,12,20]},skill:'k_liuxing',desc:'三流飛刀術。精神不夠參悟天意神刀的人改領這一門。'});

DB.enemy({id:'劉武',name:'「狂刀」劉武',look:'劉武',str:37,agi:19,spi:17,hp:420,exp:900,skills:['e_cut','e_charge','e_roar'],elite:1});
DB.enemy({id:'賀翔',name:'賀翔',look:'賀翔',str:31,agi:13,spi:14,hp:340,exp:600,skills:['e_hit','e_cut']});
DB.enemy({id:'降龍幫打手',name:'降龍幫打手',look:'thug',str:24,agi:14,hp:240,exp:200,skills:['e_hit','e_cut']});
DB.enemy({id:'西郊弩手',name:'伏擊的弩手',look:'手弩盜匪',str:22,agi:14,hp:220,exp:300,skills:['e_arrow','e_cut']});
DB.enemy({id:'伏擊頭目',name:'伏擊頭目',look:'盜匪頭領',str:38,agi:24,hp:450,exp:900,skills:['e_cut','e_charge','e_roar'],elite:1});
DB.enemy({id:'溫空懸重傷',name:'溫空懸（帶傷）',look:'溫空懸',str:36,agi:22,spi:14,hp:380,exp:800,skills:['e_cut','e_stab']});
DB.enemy({id:'斗笠漢子',name:'戴斗笠的漢子',look:'賀東風',str:124,agi:60,spi:18,hp:2400,exp:3000,skills:['e_hit','e_charge','e_roar'],boss:1});
DB.enemy({id:'滅口殺手',name:'滅口的殺手',look:'thug',str:42,agi:28,hp:480,exp:800,skills:['e_cut','e_stab'],elite:1});
DB.enemy({id:'崔濤',name:'崔濤',look:'崔濤',str:41,agi:26,spi:12,hp:480,exp:1000,skills:['e_cut','e_stab'],elite:1});
DB.enemy({id:'賀府手下',name:'賀府護院（八品）',look:'thug',str:40,agi:26,spi:12,hp:460,exp:900,skills:['e_cut','e_stab'],elite:1});
DB.enemy({id:'賀東風',name:'賀東風',look:'賀東風',str:81,agi:53,spi:18,hp:1600,exp:4000,skills:['e_jlfd','e_hit','e_charge'],boss:1});
DB.enemy({id:'覺明',name:'覺明',look:'覺明',str:78,agi:44,spi:19,hp:1400,exp:3000,skills:['e_hit','e_charge','e_roar'],boss:1});
DB.enemy({id:'八品武僧',name:'苦覺寺武僧（八品）',look:'hn',str:34,agi:18,hp:400,exp:600,skills:['e_hit','e_charge']});
DB.enemy({id:'勒索的玩家',name:'來勒索的玩家',look:'m2',str:26,agi:16,hp:260,exp:200,skills:['e_hit','e_cut']});
DB.enemy({id:'官道山賊',name:'官道山賊',look:'盜匪頭領',str:20,agi:14,hp:220,exp:250,skills:['e_cut','e_stab']});
DB.enemy({id:'巨靈門殘黨',name:'巨靈門殘黨（八品）',look:'thug',str:40,agi:26,hp:460,exp:800,skills:['e_cut','e_jlfd'],elite:1});

DB.battle({id:'a2_劉武',title:'降龍幫大堂：狂刀劉武',enemies:['劉武'],lethal:false,loseText:'劉武的刀背拍在你肩上，你單膝跪了下去。'});
DB.battle({id:'a2_降龍幫',title:'降龍幫大堂：群毆',enemies:['降龍幫打手','降龍幫打手','劉武'],lethal:false,loseText:'你被降龍幫的人按在地上。'});
DB.battle({id:'a2_西郊',title:'西山伏擊：火油與手弩',enemies:['西郊弩手','西郊弩手','西郊弩手','西郊弩手','伏擊頭目'],lethal:false,flee:true,fleeFx:'flag _a2逃=1',lose:'call a2Noop',loseText:'火油和弩箭從四面八方罩了下來。'});
DB.battle({id:'a2_西郊側',title:'西山伏擊：從山坡上殺下去',enemies:['西郊弩手','西郊弩手','伏擊頭目'],mod:.9,lethal:false,flee:true,fleeFx:'flag _a2逃=1',lose:'call a2Noop',loseText:'弩箭從背後射來。'});
DB.battle({id:'a2_溫空懸',title:'西山：補刀',enemies:['溫空懸重傷'],lethal:false,loseText:'溫空懸帶傷一刀劈來，你被逼退了。'});
DB.battle({id:'a2_街尾',title:'溫府街尾：撐住，別讓他碰到戴懷瑾',enemies:['斗笠漢子'],mod:.7,survive:30,lethal:false,flee:false,loseText:'那人一拳打在你胸口，像被一頭牛撞上。'});
DB.battle({id:'a2_殺手',title:'夜裡的殺手',enemies:['滅口殺手','滅口殺手'],lethal:false,loseText:'你被砍倒在地，殺手以為你死了，揚長而去。'});
DB.battle({id:'a2_賀府全',title:'賀府正廳：崔濤與護院',enemies:['崔濤','賀府手下','賀府手下'],lethal:false,lose:'call a2Noop',loseText:'你寡不敵眾。'});
DB.battle({id:'a2_賀府手下',title:'賀府：兩名護院',enemies:['賀府手下','賀府手下'],lethal:false,lose:'call a2Noop',loseText:'護院的刀架在了你脖子上。'});
DB.battle({id:'a2_覺明',title:'覺明尋仇：單打獨鬥',enemies:['覺明'],lethal:false,loseText:'覺明一棍掃中你的腰，你飛出去撞翻了一排籮筐。'});
DB.battle({id:'a2_武僧',title:'攔下兩名武僧',enemies:['八品武僧','八品武僧'],lethal:false,loseText:'武僧把你按倒在地。'});
DB.battle({id:'a2_勒索',title:'找上門的勒索',enemies:['勒索的玩家','勒索的玩家','勒索的玩家'],lethal:false,loseText:'三個人把你身上的錢掏走了一些。'});
DB.battle({id:'a2_山賊',title:'官道：山賊攔路',enemies:['官道山賊','官道山賊','官道山賊'],lethal:false,flee:true,loseText:'山賊搶了一包行李就跑。'});
DB.battle({id:'a2_殘黨',title:'官道：巨靈門殘黨',enemies:['巨靈門殘黨','巨靈門殘黨'],lethal:false,flee:true,loseText:'殘黨丟下一句「賀爺的仇沒完」，消失在林子裡。'});
DB.hook('a2Noop',()=>{});
/* 夜探賀府的護院戰：雲若同行時她擋掉一半的人 */
DB.hook('a2Guards',async id=>{const b=DB.T.battle[id];const yun=F('_a2夥伴')=='雲若';const r=await Fight.start(yun?Object.assign({},b,{mod:(b.mod||1)*.6,title:b.title+'（雲若同行）'}):id);World.set('_勝',r&&r.win?1:0)});
/* 夜探賀府的首領戰：雲若擋正面時賀東風弱三成多；手弩射中膝蓋時移動力幾乎歸零 */
DB.hook('a2Boss',async mode=>{const d=Object.assign({},DB.T.enemy['賀東風']);let mod=1;
 if(mode=='yun')mod=.62;else if(mode=='chase')mod=.85;if(F('_a2膝'))(d.mov0=-2,mod*=.9);if(F('鐵衣派系差事')=='史信')mod*=.95;
 const r=await Fight.start({id:'a2_賀東風',title:mode=='yun'?'夜探賀府：雲若擋正面，你牽制':'夜探賀府：賀東風',enemies:[d],mod,lethal:false,flee:mode!='solo',fleeFx:'flag _a2逃=1',lose:'call a2Noop',loseText:'賀東風的飛刀釘穿了你的肩膀。'});
 World.set('_勝',r.win?1:0)});
/* 戰鬥輸了接死亡結局：結局資料是支線代理寫的，沒有時用這裡的保底文字 */
const ENDS={'D-西郊':['死亡','西山','火油燒了半座山坡。你的名字沒有出現在任何一份公文上。'],'D-賀府':['死亡','賀府','賀府的屋頂上少了一片瓦，地上多了一具沒人認領的屍體。'],
 'P2S02':['小結局','北去','你跟著賀東風北上戎族，從此是趙國的通緝犯。']};
window.addEventListener('load',()=>{for(const k in ENDS)if(!DB.T.ending||!DB.T.ending[k]){const[kind,name,text]=ENDS[k];DB.ending({id:k,kind,name,text})}});

/* ═══ NPC 作息補充（合併登記，這裡的優先）═══ */
const e02on=()=>{const s=(G.ev['P2E02']||{}).s;return s=='待發生'||s=='進行中'};
DB.npc({id:'溫遊',sched:[{h:[8,19],map:'赤金礦村',x:900,cond:e02on}]});
DB.npc({id:'白之行',sched:[{h:[8,19],map:'赤金礦村',x:1000,cond:e02on}]});
DB.npc({id:'羅宇',sched:[{h:[8,19],map:'赤金礦村',x:760,cond:e02on}]});
DB.npc({id:'賀東風',sched:[AT('州府大牢',1100,[0,24],'flag:賀東風=生擒'),{h:[0,24],hide:1,cond:'flag:賀東風=死｜flag:賀東風=逃'}]});
DB.npc({id:'賀翔',sched:[{h:[0,24],hide:1,cond:'node:P2E04d'}]});
DB.npc({id:'何秋白',sched:[AT('州府大牢',1300,[0,24],'flag:何秋白落網')]});
DB.npc({id:'覺明',sched:[AT('州府大牢',900,[0,24],'flag:覺明=下獄')]});

/* ═══ 每段對話開頭重算的暫存旗標 ═══ */
DB.hook('a2Sync',()=>{
 SF('_a2楊凌',!ylDead());SF('_a2鐵衣',tieyi());
 SF('_a2可看劉武',Pl.canView(17));SF('_a2可看賀',Pl.canView(18));
 SF('_a2邀請',invited());
 SF('_a2真線索',!!(F('劉武身分')||F('賀東風身分')||F('賀東風殺戴')||F('崔濤火油')||F('戴懷瑾驗屍')=='報官'||F('賀東風露臉')||F('偷聽賀府')));
 SF('_a2有線索',!!(F('劉武身分')||F('賀東風身分')||F('賀東風殺戴')||F('崔濤火油')||F('戴懷瑾驗屍')=='報官'||F('賀東風露臉')||F('偷聽賀府')||tieyi()||World.fav('雲若')>=20));
 const q=String(F('P2Q04')||'');SF('_a2供奉',/接受|供奉/.test(q)||!!F('降龍幫供奉'));
 let me=false;try{me=typeof P1C!='undefined'&&P1C.target()=='玩家'}catch(e){}SF('_a2榜首',me);
 SF('_a2投資',G.p.lv>=30||me);
 SF('_a2名額',Cond.ok('quota'));
 SF('_a2天意可',Pl.st('spi')>=60)});

/* ═══ P2E01 慧悟夜襲的後續（P1E11 完成後第 1 天結算）═══
   P1E11 的旗標換成本期的 慧悟＝。慧悟活著、又沒和你交手的情形（你是目標但沒應戰、楊凌已死時夜襲吳嘯塵、測試跳期），
   一律記「放走」（他回了寺）；P2E05 只有 P1E11＝饒 時才會帶慧悟上門討說法。 */
const hwText=()=>{const v=F('慧悟');return v=='楊凌殺'?'榜上慧悟的名字不見了。有人說，四個和尚夜裡摸進了楊凌的住處，就再也沒出來；屍體被丟進了赤金礦 36 號礦洞深處。楊凌之後閉關，吃起了培元丹。':
 v=='玩家殺'?'榜上慧悟的名字不見了。玩家之間傳得很兇：有人殺了他。':v=='說服'?'聽說苦覺寺的慧悟回寺後，真的天天跑去寺裡的礦場挖礦。':v=='勒索得逞'?'慧悟從夜襲裡撈到了好處，這幾天在苦覺寺裡走路都有風。':'慧悟一夥夜襲沒討到便宜，灰溜溜地回了苦覺寺。'};
DB.hook('a2E01',()=>{const p=F('P1E11'),dead=!!F('慧悟死');let v=F('慧悟');
 if(!v){if(p=='殺')v='玩家殺';else if(p=='饒')v='放走';else if(p=='說')v='說服';else if(p=='勒索')v='勒索得逞';
  else if(p=='目擊'){v=dead?'楊凌殺':'放走';if(dead)World.set('目擊楊凌殺人',1)}
  else if(p=='告密'||p=='同夥'){v=dead||!ylDead()?'楊凌殺':'放走';if(v=='楊凌殺'&&!dead){World.set('慧悟死',1);World.npcSet('慧悟','dead');World.npcSet('慧悟同伴','dead')}}
  else v=dead?'楊凌殺':'放走';World.set('慧悟',v)}
 if(v=='玩家殺')Pl.karma(-20);else if(v=='說服')Pl.karma(5)});
DB.event({id:'P2E01',kind:'notice',pre:'P1E11',gap:1,popup:false,ch:'傳聞',get text(){return G&&!['自動','放棄'].includes(Ev.st('P1E11').s)?hwText():''}/* 沒參加、錯過的，P1E11 當下已經發過一則結果傳聞，這裡不再重複（測試總表 163） */,fx:'call a2E01'});
/* 慧悟＝勒索得逞：P2E04d 完成當晚再來勒索，可以再選一次 P1E11 的立場 */
DB.event({id:'P2E01-再勒索',kind:'visit',pre:'P2E04d',gap:0,hour:21,req:'flag:慧悟=勒索得逞,!flag:慧悟死',start:'a2_再勒索'});
DB.dialog('a2_再勒索',`
# start
旁白：夜深了，門外響起三下敲門聲。開門一看，又是慧悟，身後跟著三個師弟。
慧悟：施主，上回那本秘笈貧僧看完了。好東西不嫌多……這回，再借貧僧一樣吧？
? 這次不給了，動手吧（打輸會被搜走身上一半的銀子） -> fight
? 說出「秘密」：挖礦就能升級（這回他會信，事情了結；善惡 +5） -> tell
? 塞他五百兩銀票打發走（只此一次，之後他不會再來） [money>=500000] -> pay
# tell
我：沒什麼秘密。挖礦，一鎬一鎬地挖，就能升級。
慧悟：（盯著你看了好一會兒）……你上回也不是這樣說的。罷了，貧僧去試試。
! flag 慧悟=說服; karma +5
旁白：（慧悟信了你的話。苦覺寺那邊，這件事算是了結了。）
-> end
# pay
! money -500000
慧悟：阿彌陀佛，施主果然是明白人。
旁白：四個和尚揚長而去。
-> end
# fight
! call cDeathFight P1E11_慧悟
@if flag:_勝=1 -> win
旁白：你倒在地上。慧悟搜走了你身上一半的銀子，搖搖頭走了。
! call a2HalfMoney
-> end
# win
慧悟：（跪在地上，滿嘴是血）饒……饒命！
? 了結他（善惡 −20，覺明好感 −30；苦覺寺的覺明會來尋仇） -> kill
? 放他們走（善惡 +10；他回寺裡一說，覺明遲早會來討說法） -> spare
# kill
旁白：這一次，你沒有給他第三次機會。
! flag 慧悟=玩家殺; call cHuiwuDie; call cHuiwuLoot 殺; karma -20; fav 覺明 -30
旁白：（苦覺寺的慧悟死在你手上。這筆血債，寺裡的人記下了。）
-> end
# spare
! flag 慧悟=放走; flag _a2饒過慧悟; karma +10; mem 慧悟 又饒了他一次
慧悟：這條命……貧僧記下了。
旁白：（慧悟帶著傷回了苦覺寺。你打傷他和三個師弟的事，寺裡的長輩不會不知道。）
`);
DB.hook('a2HalfMoney',()=>{Pl.money(-Math.floor(G.p.money*.5))});

/* ═══ P2E02 溫遊來訪、羅宇舉報（P1E11 後第 2 天；人在赤金礦或青山城；只有當天）═══ */
DB.event({id:'P2E02',kind:'big',line:'支線',name:'溫遊來訪・羅宇舉報',pre:'P1E11',gap:2,wait:1,req:()=>inRg('赤金礦','青山城','青山礦區'),
 where:{map:'赤金礦村',npc:'溫遊',x:900,area:'赤金礦礦工村・伙房門口'},when:'hour:8-19',whenText:'白天（辰時到酉時）',
 join:'當天人在赤金礦或青山城',stances:['替羅宇求情','幫羅宇登記鐵衣司民團','附和杖責','不吭聲'],
 start:'a2_E02',def:'',get defText(){return ylDead()?'世子幫的溫遊帶人到赤金礦找人，撲了個空。玩家羅宇想拉世子幫當靠山不成，當眾舉報別人「流民出身」，被溫遊下令杖責三十。':'世子幫的溫遊帶白之行、楚華天到赤金礦找楊凌。玩家羅宇想拉世子幫當靠山不成，當眾舉報楊凌「流民出身」，被溫遊下令杖責三十。楊凌出關後婉拒了「太上長老」的位子，溫遊把父親的五顆培元丹送給了他。'}});
DB.dialog('a2_E02',`
# start
! call a2Sync
旁白：赤金礦礦工村的空地上拴著三匹好馬。錦衣少年溫遊翹著腿坐在伙房門口的條凳上，白之行和楚華天一左一右站在他身後。
溫遊：人呢？我大老遠跑來，不是來聞礦渣味的。
@if flag:_a2榜首 -> forme
@if flag:_a2楊凌 -> foryl
旁白：溫遊要找的人不在了。他嘖了一聲，正要上馬。
-> luoyu
# forme
楚華天：（朝你一指）就是他，榜上第一的那位。
溫遊：（上下打量你）喲，比我想的年輕。本少爺溫遊，世子幫的。坐，有事跟你談。
-> luoyu
# foryl
白之行：楊凌還在洞裡閉關，礦上的人說要到午後才出來。
溫遊：那就等。本少爺有的是時間。
# luoyu
旁白：一個穿綢衫的玩家擠過人群，滿臉堆笑地湊到溫遊面前——是羅宇。
羅宇：溫少爺！久仰久仰。我想在青山城辦個玩家互助會，只要世子幫肯點個頭——
溫遊：你誰啊？
羅宇：（臉色一沉，壓低聲音）溫少爺，您要找的那位，可是流民出身，連戶籍都是後來才補的。這種人，配跟世子幫坐一張桌子？
旁白：溫遊的臉一下子冷了。
溫遊：當著本少爺的面嚼舌根？來人，拖下去，杖責三十！
旁白：兩個世子幫的少年架起羅宇就往外拖。羅宇一邊掙扎一邊回頭看人群，像在找誰替他說話。
? 站出來替羅宇求情（善惡 +15；溫遊好感 −10，羅宇好感 +15） -> plead
? 拉住溫遊：與其打他，不如讓他去鐵衣司登記民團（朝廷名聲 +5，羅宇好感 +20） [fac:鐵衣司｜fav:雲若>=20｜fav:林言>=20] -> militia
? 附和：這種小人，打得好（溫遊把你當朋友，好感 +10；羅宇好感 −20，善惡 −5） -> beat
? 不吭聲，看著 -> silent
# plead
我：溫少爺，流民告官，罪不至此。他嘴賤，教訓兩下就是了。
溫遊：（瞇起眼睛看你）……行，給你個面子。打十杖！
旁白：十杖打完，羅宇被人扶起來，一瘸一拐地走到你面前，低聲說了句「這份情，我記下了」。
! flag P2E02羅宇=求情; karma +15; fav 溫遊 -10; fav 羅宇 +15; mem 羅宇 你在溫遊面前替他求情; exp 2h 支線
-> news
# militia
我：溫少爺，他想辦互助會，就讓他去鐵衣司登記個民團。以後礦上玩家鬧事，有人管著，也省得您費心。
溫遊：（想了想，撇撇嘴）算你會說話。滾吧，別讓我再看見你。
旁白：羅宇揉著胳膊站起來，看你的眼神變了。他低聲說，民團的事他會好好想一想。
! flag P2E02羅宇=民團; camp 朝廷 +5; fav 羅宇 +20; mem 羅宇 你替他牽線登記民團; exp 2h 支線
-> news
# beat
我：打得好。這種人就是欠教訓。
溫遊：（哈哈大笑）痛快！你這朋友本少爺交了！往後州府有熱鬧，本少爺派車來接你；我爹府上設宴，你直接進門。
旁白：三十杖打完，羅宇被人抬了出去。他被抬過你身邊時，眼睛裡全是恨。
! flag P2E02羅宇=被打; fav 溫遊 +10; karma -5; fav 羅宇 -20; flag 溫遊結交; mem 羅宇 你附和溫遊打他; exp 1h 支線
-> news
# silent
旁白：你沒有吭聲。三十杖結結實實地打完，羅宇被人抬了出去。
-> news
# news
溫遊：（坐回條凳，翹起腿）說正事。兩個消息：孫彪那傢伙終於申請到鐵衣心法了，往後治安處又多一個硬手。
溫遊：第二個——天元河底下那個水麒麟洞，八十年開一次，聽說快開了。七品以下才能進，朝廷管名額。到時候整個雲紋省都會瘋掉。
! flag 聽說水麒麟洞
@if flag:_a2榜首 -> offer
@if flag:_a2楊凌 -> ylout
-> befriend
# ylout
旁白：過了午時，楊凌從礦洞裡出來了，滿身礦灰。溫遊請他當世子幫的「太上長老」，他只說了句「沒空」。
旁白：溫遊愣了一下，倒也不惱，把父親給的五顆培元丹塞進他手裡：「那就交個朋友。」
-> befriend
# offer
溫遊：還有一件事。世子幫缺個鎮場子的「太上長老」，每月三顆蘊靈丹，條件是幫裡有事你得出頭三回。趁早到州府武市找我——州府要是出了什麼大亂子，這事就擱下了。
溫遊：往後州府有熱鬧，本少爺派車來接你；我爹府上設宴，你直接進門。
! flag 溫遊結交; fav 溫遊 +5
-> end
# befriend
? 跟溫遊喝兩杯，交個朋友 [?!flag:溫遊結交] -> drink
? 告辭 -> end
# drink
旁白：溫遊叫人從馬上解下一罈酒。幾碗下肚，他拍著你的肩說：「你這個朋友，我溫遊交了。往後州府有熱鬧，本少爺派車來接你；我爹府上設宴，你直接進門。」
! flag 溫遊結交; fav 溫遊 +10; call eatMeal 15
`);

/* ═══ P2E03 水麒麟洞名額消息傳開（P1E11 後第 3 天）═══ */
DB.event({id:'P2E03',kind:'notice',pre:'P1E11',gap:3,wait:1,ch:'傳聞',
 text:'各地的酒樓、茶館都在傳：天元河底的水麒麟洞八十年開一次，再過不久就要開了。只准七品以下進去，名額由朝廷分給鐵衣司、各宗門、各幫。到酒樓茶館打聽，就知道名額怎麼拿。',
 fx:'flag 聽說水麒麟洞; flag 名額消息'});
/* 楊凌三天挖赤金換錢（預設行為，傳聞） */
/* 楊凌出關隔天傳開（使用者 2026-12-07：照楊凌目前的進度） */
DB.event({id:'P2E03-楊凌',kind:'notice',pre:'P2T楊凌出關',gap:3,wait:1,req:'!flag:楊凌死',popup:false,ch:'傳聞',text:'赤金礦的人說，楊凌出關沒幾天就挖了兩百七十多斤赤金，換了五百多兩銀子，礦上的老礦工都看傻了。'});
const quotaOk=()=>Ev.isDone('P2E03')&&!Ev.isDone('P2E11');
for(const[m,x]of[['青山城茶樓',700],['青山城酒樓',900],['槐陰茶棚',700],['礦工客棧',800],['柳樹鎮客棧',700]])DB.map({id:m,points:[{x,label:'打聽水麒麟洞名額',prop:'board',act:'a2_名額',cond:quotaOk}]});
DB.dialog('a2_名額',`
# start
旁白：幾張桌子的人都在說同一件事。你湊過去聽了一會兒。
茶客：水麒麟洞！八十年一開，裡頭全是寶貝。可六品以上的人氣息太重，會把水麒麟吵醒，所以只准七品以下的進。
茶客：名額？鐵衣司那三十個，看最近州府那樁大案的功勞：功勞排進前五的鐵衣，要嘛已經是八品，要嘛有主事替你說話，京都的賞賜下來那天就發。
茶客：四大一流各有三十來個，那是人家自己的。大衍劍宗、觀星書院各十二個，苦覺寺、死人谷各十個；漕幫十個、礦幫八個、藥幫八個。
茶客：三流小宗門加起來有百來個，入門就給——天星門的何洋還在收客卿呢。
茶客：（壓低聲音）黑市也有人賣，兩萬到五萬兩一張。上船驗牒時被看穿，牒當場收走，人倒是不抓。
茶客：還有更邪門的：天元河鯰魚灣有條大鯰魚，聽說有人被吞下去，竟從洞的後門出來了……當笑話聽就好。
! flag 聽說水麒麟洞; flag 聽說名額
`);

/* ═══ P2E04a 巨靈門案爆發（世界主線節點，2 天）═══
   段落（旗標 _a2段:P2E04a）：（空）＝第 1 天降龍幫綁人 → 04b＝第 2 天午時西山伏擊 → 04c＝第 2 天夜溫府宴。
   第 1 段開始那天記 _a2起:P2E04a；04b、04c 照這一天算。錯過時段就照預設往下推（見最下面的自動推進）。 */
DB.event({id:'P2E04a',kind:'big',/* 做完以後也要等夜探賀府才寫出巨靈門（測試總表 128） */get name(){return JLM()=='巨靈門案'?'巨靈門案爆發':'溫府宴後的風波'},pre:'P1E11',gap:6,wait:1,len:2,
 get where(){const k=stg('P2E04a');if(k=='04b')return{map:m04b(),x:900,label:'柴道上的伏擊點',area:'長河州府西山山道'};
  if(k=='04c')return{map:m04c(),x:800,label:'溫府宴席',area:'長河州府・溫府'};
  const m=m04a();return m?{map:m,x:800,label:'降龍幫大堂',area:'長河州府・降龍幫總舵'}:{map:'武市街',npc:'溫遊',x:1300,area:'長河州府北城武市（找溫遊）'}},
 get when(){const k=stg('P2E04a'),a=t0('P2E04a');if(k=='04b')return G=>day()==a+1&&hr()>=11&&hr()<15;if(k=='04c')return G=>day()==a+1&&hr()>=18;return'hour:9-18'},
 get whenText(){const k=stg('P2E04a'),a=t0('P2E04a');return k=='04b'?`只有開服第 ${a+1} 天，${Clock.at(11)}～${Clock.at(15)}`:k=='04c'?`只有開服第 ${a+1} 天晚上，${Clock.at(18)} 以後`:'白天'},
 join:'人在長河州府；或與溫遊結交（溫遊會派人來接）',stances:['陪溫遊要人','西山救溫空懸','溫府宴上識破崔濤','保戴懷瑾','當巨靈門眼線','勒索崔濤','不參與'],
 start:'a2_04',after:'call a2After P2E04a',def:'call a2Def04a',
 get defText(){return ylDead()?'降龍幫綁了世子幫的老五，溫遊鬧了一場才把人要回來。隔天溫空懸在西山遇伏，中箭受傷，被趕到的雲若救下。當晚溫府設宴，死人谷的戴懷瑾離開溫府不到一刻鐘，就在街尾被人一拳打死。':
  '楊凌陪溫遊到降龍幫要人，兩根手指夾碎了「狂刀」劉武的刀。隔天他在西山救下遇伏的溫空懸，當晚的溫府宴上又聞出捕頭崔濤身上的火油味。死人谷的戴懷瑾送了他十顆培元丹，離開溫府不到一刻鐘，就在街尾被人一拳打死。'}});
DB.hook('a2Def04a',()=>{World.npcSet('戴懷瑾','dead')});
DB.hook('a2Begin',id=>{if(!F('_a2起:'+id))World.set('_a2起:'+id,day())});
DB.hook('a2Next',(id,k)=>{if(!F('_a2起:'+id))World.set('_a2起:'+id,day());World.set('_a2段:'+id,k);if(k=='04c'&&invited())World.set('溫府可進',1);hold(id)});
/* 節點結束後：完成日照劇情日（多天的節點不提前、也不拖延），補發節點經驗 */
DB.hook('a2After',id=>{const s=Ev.st(id);if(s.s!='完成')return;const a=t0(id);
 if(id=='P2E04a'&&a){s.day=Math.min(s.day,a+1);if(!F('_a2經驗04a')){World.set('_a2經驗04a',1);Fx.run('exp 6h 主線')}}
 if(id=='P2E04d'){if(a)s.day=Math.max(a,Math.min(s.day-(hr()<5&&s.day>a?1:0),a+2));World.set('_a2落網日',s.day)}
 if(id=='P2E04e'&&a)s.day=e4a()+4;Ev.check(false)});
DB.dialog('a2_04',`
# start
! call a2Sync
@if flag:_a2段:P2E04a=04b -> b
@if flag:_a2段:P2E04a=04c -> c
! call a2Begin P2E04a
旁白：降龍幫總舵的大堂裡擠滿了人。左邊是溫遊和十幾個世子幫的少年，右邊是一排抱著胳膊的降龍幫打手。
溫遊：賀翔！我的老五昨晚在你們地盤上被拖走，今天不交人，本少爺把你這塊匾拆了當柴燒！
賀翔：（翹著腳坐在太師椅上）溫少爺，降龍幫只抓手腳不乾淨的賊。你的人偷了東西，我替你管教管教，有什麼不對？
旁白：賀翔身後站著一個抱刀的漢子，左臉一道疤，眼神像刀鋒。旁邊有人小聲說，那是降龍幫新請的供奉，「狂刀」劉武。
@if flag:_a2楊凌 -> ylhere
-> menu
# ylhere
旁白：溫遊身後還站著一個人，滿身礦灰，抄著手一句話也不說——楊凌。
# menu
? 盯著劉武，看他的面板 [?flag:_a2可看劉武,!flag:劉武身分] -> peek
? 站到溫遊身邊 -> side
? 我是降龍幫的供奉，站到賀翔那邊 [?flag:_a2供奉] -> hx
? 在一旁看著 -> watch
# peek
旁白：你盯著劉武看了兩息。一行字浮在他頭頂：「劉武　九品　刀客　勢力：巨靈門」。
旁白：巨靈門？那是什麼門派？你把這三個字記在了心裡。
! flag 劉武身分=巨靈門
-> menu
# side
! flag _a2陪溫遊; flag 溫遊結交
溫遊：好！夠意思！
劉武：（往前一步，刀出鞘半寸）想要人？先問問我這把刀。
? 接他的刀 -> duel
? 讓楊凌出手 [?flag:_a2楊凌] -> ylfight
# duel
! battle a2_劉武
@if flag:_勝=1 -> duelwin
@if flag:_a2楊凌 -> ylfight
旁白：你被劉武逼退了幾步。溫遊的臉色很難看，最後還是掏出一百兩銀票，才把老五贖了回來。
! fav 溫遊 -5
-> bribe
# duelwin
旁白：劉武的刀被你震脫了手，插在大堂的柱子上嗡嗡作響。降龍幫的人一時都不敢動。
賀翔：（臉色發青）……把那小子放了。
旁白：老五被人從地牢裡拖出來，鼻青臉腫，一見溫遊就哭了。
! fav 溫遊 +15; rep 長河州府 +5; call a2Gong 1 降龍幫要人; flag _a2勝劉武
-> bribe
# ylfight
旁白：楊凌走上前，劉武一刀劈下。楊凌只伸出兩根手指，夾住刀身一扭——「喀」的一聲，刀斷成了兩截。
旁白：大堂裡鴉雀無聲。賀翔愣了半晌，揮揮手叫人放了老五。
-> bribe
# hx
旁白：你走到賀翔身邊，抱著胳膊看著溫遊。溫遊的眼睛瞪得像要噴火。
溫遊：好，好得很！你給我記住！
@if flag:_a2楊凌 -> hxyl
旁白：雙方僵了半天。最後溫遊丟下一百兩贖金，帶走了老五。
! fav 溫遊 -20; fav 賀翔 +10
-> bribe
# hxyl
旁白：楊凌走上前，夾斷了劉武的刀。賀翔的臉色變了又變，只好放人。你站在賀翔身後，臉上火辣辣的。
! fav 溫遊 -20; fav 賀翔 +5
-> bribe
# watch
@if flag:_a2楊凌 -> watchyl
旁白：吵了半個時辰，溫遊丟下一百兩贖金，才把老五帶回去。
-> bribe
# watchyl
旁白：劉武拔刀，楊凌兩根手指夾住刀身一扭，刀斷了。賀翔只好放人。
# bribe
旁白：散場的時候，劉武在門口的巷子裡攔住了你。
@if flag:_a2勝劉武 -> bribe_w
劉武：閣下也是明白人。先收這兩百兩，明天有場熱鬧，你到時候就知道該做什麼。幹不幹？
-> bribe_o
# bribe_w
劉武：（揉著發麻的手腕）刀上輸給你，我認。有這種身手的人，更該是明白人。先收這兩百兩，明天有場熱鬧，你到時候就知道該做什麼。幹不幹？
# bribe_o
? 收下兩百兩（來路不明的錢，收了就是替他們辦事：善惡 −100，朝廷名聲 −20） -> spy
? 不幹 -> nospy
# spy
劉武：爽快。明天午時，西山山道有一場熱鬧。主事大人的馬車會經過——要是他還活著，你就幫兄弟們補一刀。
旁白：劉武塞給你一張兩百兩的銀票，轉身走了。你在原地站了很久。
! flag 巨靈門眼線=1; money +200000; camp 戎族 +20; camp 朝廷 -20; karma -100
旁白：（收了這張銀票，你就是巨靈門的眼線了。巨靈門的人要是被活捉，有一半機會把你供出來，你會上鐵衣司黑榜。）
-> next
# nospy
劉武：（冷笑）不識抬舉。
旁白：當天夜裡，治安處的雲若派人捎來一句話：「有人看見一夥生面孔在西山山道一帶踩點。明天午時，你若得空，去看看。」
# next
旁白：明天午時，西山山道。這件事，好像還沒完。
! call a2Next P2E04a 04b; quest P2E04查案 start
-> end
# b
旁白：西山山道的柴道上，一輛馬車翻倒在路邊。兩側山坡上弓弦聲響個不停，路中間的四個火油桶燒得劈啪作響。
旁白：火圈中央，一個中年官員捂著肩上的箭傷，背靠著馬車——是緝盜處三處主事溫空懸。
@if flag:巨靈門眼線=1 -> bspy
-> bmenu
# bmenu
系統：火圈裡打輸、又沒逃出來，會死。戰鬥中可以逃跑。
? 衝進火圈救人（正面對上五個人） -> bsave
? 先繞上山坡，從背後拔掉弩手（只要對付三個人） [agi>=40] -> bflank
? 回城找鐵衣司求援（救人輪不到你，但報信記一筆小功勞） -> bhelp
? 躲遠一點（救人的事就輪不到你了） -> bleave
# bspy
旁白：你想起劉武那句話：「要是他還活著，你就幫兄弟們補一刀。」
? 趁亂殺了溫空懸 -> bkill
? 不，還是救人 -> bmenu
# bkill
! battle a2_溫空懸
@if flag:_勝=1 -> bkillwin
旁白：溫空懸帶傷劈開一條路，滾進了山溝。遠處傳來馬蹄聲，有人來了。你只好先走。
-> bdef
# bkillwin
旁白：溫空懸倒在馬車邊，眼睛還睜著。山坡上的弩手吹了聲口哨，四散而去。
! flag 溫空懸=死; npc 溫空懸 dead; karma -100; camp 戎族 +10
-> bnext
# bsave
! battle a2_西郊
-> bres
# bflank
! battle a2_西郊側
-> bres
# bres
@if flag:_勝=1 -> bwin
@if flag:_a2逃=1 -> bfled
旁白：火油潑到了你身上。最後一眼，你看見滿天的弩箭。
! ending D-西郊
-> end
# bfled
! unflag _a2逃
旁白：你衝出了火圈，回頭時，溫空懸還困在裡面。
-> bdef
# bwin
旁白：最後一個弩手滾下山坡。你把溫空懸從馬車邊扶起來，他肩上的箭還插著。
溫空懸：多謝……你叫什麼名字？……今晚寒舍設宴，你一定要來。
@if flag:_a2楊凌 -> bwinyl
-> bwin2
# bwinyl
旁白：楊凌晚一步趕到，看了看滿地的人，對你點了點頭。
# bwin2
! flag 溫府邀請; fav 溫空懸 +30; flag 巨靈門協查; call a2Gong 2 西山救人; rep 長河州府 +10
-> bnext
# bhelp
旁白：你往城裡跑，半路就撞上了趕來的人。你把劫車的位置、人數一口氣說清楚，捕快們直接抄近路包了過去。
! call a2Gong 1 西山報信; fav 溫空懸 +5
-> bdef
# bleave
旁白：你退到遠處的林子裡。弓弦聲和慘叫聲響了好一陣子。
# bdef
@if flag:_a2楊凌 -> bdefyl
旁白：等你再回頭時，雲若已經帶著捕快趕到。溫空懸中了兩箭，被抬上了擔架，還有氣。
-> bnext
# bdefyl
旁白：楊凌不知從哪裡衝進了火圈，一刀一個，斬斷了幾個匪徒的手臂，把溫空懸拖了出來。
# bnext
! call a2Next P2E04a 04c
-> end
# c
! call a2Sync
@if flag:_a2邀請 -> cin
旁白：溫府門口車水馬龍，門房一個一個對著請帖放人。你沒有請帖。
? 塞給門房五兩銀子 [money>=5000] {money -5000; flag 溫府可進} -> cin
? 繞到後院翻牆進去 [agi>=30] -> cin
? 算了 -> cskip
# cskip
旁白：你在溫府外頭站了一會兒，轉身走了。
-> cdef
# cin
@if flag:溫空懸=死 -> cwake
旁白：溫府的宴廳擺了三桌。溫空懸肩上纏著繃帶，坐在主位，正和藥幫的幾位管事說話；另一桌是緝盜處的人，捕頭崔濤坐在中間；最角落那桌，一個年輕的死人谷弟子正挨個給客人扎銀針。
-> cmenu
# cwake
旁白：溫府掛起了白燈籠。原本的接風宴改成了靈前的答謝席，溫遊一身孝服，眼睛紅腫，一句話也不說。
旁白：緝盜處的人坐了一桌，捕頭崔濤坐在中間；最角落那桌，一個年輕的死人谷弟子正挨個給客人扎銀針。
-> cmenu
# cmenu
? 聽第一桌：溫空懸替藥幫談條件 [?!flag:_a2聽1,!flag:溫空懸=死] -> t1
? 湊近第二桌：捕頭崔濤 [?!flag:_a2聽2] -> t2
? 去第三桌：那個死人谷弟子在扎銀針 [?!flag:_a2聽3] -> t3
? 私下找崔濤談談「火油」的事（勒索他一千兩封口費，善惡 −30） [?flag:崔濤火油,!flag:崔濤=勒索] -> black
? 宴席散了，送戴懷瑾一程 [?flag:_a2聽3] -> escort
? 吃完就走 -> cleave
# t1
! flag _a2聽1; flag 溫府宴聽藥幫; call eatMeal 20
溫空懸：水麒麟洞裡的奇花異草，藥幫要收。誰肯簽約，藥幫先預支培元丹，出洞再拿貨來抵。
藥幫管事：溫大人肯作保，藥幫自然放心。
旁白：看來想簽收購約的話，可以來找溫空懸。
-> cmenu
# t2
! flag _a2聽2
@if spi>=60 -> t2smell
旁白：崔濤和幾個捕快喝得面紅耳赤，說的都是升官發財的話。你看不出什麼。
-> cmenu
# t2smell
旁白：崔濤舉杯的時候，你聞到一股淡淡的味道——火油。和今天西山山道上燒的那幾桶，是同一種。
旁白：他是緝盜處的捕頭，溫空懸的手下。今天主事遇伏，他卻一身火油味坐在這裡喝酒。
! flag 崔濤火油; flag 巨靈門協查
-> cmenu
# t3
! flag _a2聽3
旁白：戴懷瑾捏著一根銀針，在客人手腕上輕輕一扎，看看針尖，點點頭或搖搖頭。輪到你了。
@if flag:_a2投資 -> t3yes
戴懷瑾：……嗯，底子不錯，還差點火候。
-> cmenu
# t3yes
戴懷瑾：（盯著針尖看了很久，笑了）好。這是死人谷的規矩，看中的人，先投資。
旁白：他從藥箱裡數出十顆培元丹，推到你面前：「不用還。哪天你成了氣候，記得死人谷就行。」
! item peiyuan +10; flag 戴懷瑾投資=玩家; fav 戴懷瑾 +20
-> cmenu
# black
旁白：你在迴廊上攔住崔濤，湊到他耳邊說了一句：「崔捕頭，你袖子上的火油味，西山那邊也有。」
崔濤：（臉色變了一瞬，又笑了）兄弟說笑了。……多少？
旁白：一千兩銀票塞進了你袖子裡。崔濤拍拍你的肩走了，那眼神讓你背後發涼。
! flag 崔濤=勒索; money +1000000; karma -30
旁白：（這一千兩是封口費。崔濤不會讓拿了錢的人活太久；案子破了，他也會把你供出來，鐵衣司上下都會知道。）
-> cmenu
# escort
旁白：宴席散了。戴懷瑾提著藥箱走出溫府，往街尾走去。你跟了上去。
戴懷瑾：怎麼，捨不得我的培元丹？
旁白：巷子裡的燈籠一盞盞滅了。黑暗裡，一個戴斗笠的高大漢子迎面走來，一句話也不說，一拳就朝戴懷瑾胸口打去。
! battle a2_街尾
@if flag:_勝=1 -> escwin
旁白：你被一拳打飛，撞在牆上。等你爬起來，戴懷瑾已經倒在地上，胸口塌了下去。
! npc 戴懷瑾 dead
-> cend
# escwin
旁白：那漢子連出十幾拳，都被你擋了下來。巷口傳來巡夜捕快的梆子聲，他冷哼一聲，轉身沒入夜色。
旁白：那拳路剛猛得嚇人，你記住了。還有他袖口一閃而過的飛刀。
戴懷瑾：（臉色慘白）……這份情，死人谷記下了。
! flag 戴懷瑾=生; flag 賀東風露臉; fav 戴懷瑾 +40; karma +30; call a2Yao 40; flag 巨靈門協查
-> cend
# cleave
旁白：你吃完就離開了。不到一刻鐘，身後的街尾傳來一聲悶響，接著有人尖叫起來。
旁白：死人谷的戴懷瑾倒在街尾，胸口被一拳打塌了。
! npc 戴懷瑾 dead
-> cend
# cdef
@if flag:_a2楊凌 -> cdefyl
旁白：那一夜，死人谷的戴懷瑾離開溫府不到一刻鐘，就在街尾被人一拳打死。
! npc 戴懷瑾 dead
-> cend
# cdefyl
旁白：那一夜，楊凌在溫府宴上聞出捕頭崔濤身上的火油味；死人谷的戴懷瑾送了他十顆培元丹，離開溫府不到一刻鐘，就在街尾被人一拳打死。
! npc 戴懷瑾 dead
# cend
! quest P2E04查案 stage 1
`);
/* 藥幫好感（成員加份例，其他人記陣營） */
DB.hook('a2Yao',n=>{n=+n||0;if(typeof Fac!='undefined'&&Fac.member('藥幫'))DB.T.hook.facContrib('藥幫',n,'保住戴懷瑾');else Pl.camp('藥幫',n)});
DB.hook('a2Gong',(h,...w)=>{gong(+h,w.filter(x=>typeof x=='string').join(' '))});
DB.quest({id:'P2E04查案',get name(){return JLM()},tab:'主線',giver:'溫遊、溫空懸',/* 抓捕、結案寫實際是開服第幾天（測試總表 148） */get stages(){return['降龍幫綁人、西山伏擊……長河州府不太平。案發隔天晚上（酉時正 PM 06:00 以後）溫府設宴。','溫府宴散後，死人谷的戴懷瑾在街尾遇襲。到長河州府治安處找雲若（或孫彪），三日限期內破案。','夜探賀府。',(()=>{const a=Ev.isDone('P2E04d')?e4a():null;return a!=null&&a>0?`名冊大抓捕：開服第 ${a}～${a+2} 天抓捕，第 ${a+4} 天結案。`:'名冊大抓捕：抓捕期三天，抓捕開始後第 5 天結案。'})(),'巨靈門案結案了。']},reward:'看功勞排名：頭功拿《天意神刀》和培元丹 5 顆；前五拿培元丹 3 顆；有協查的拿培元丹 1 顆或一千兩。鐵衣司的人功勞夠高，還有機會拿到水麒麟洞名額'});
/* 和溫遊結交的人：P2E04a 第 1 天早上溫遊派人來接 */
DB.event({id:'P2E04a-溫遊',kind:'visit',pre:'P1E11',gap:6,wait:1,hour:9,late:0,req:()=>!!F('溫遊結交')&&Ev.st('P2E04a').s=='待發生'&&!stg('P2E04a'),start:'a2_溫遊請'});
DB.dialog('a2_溫遊請',`
# start
旁白：一個世子幫的少年騎馬狂奔而來，在你面前勒住韁繩。
世子幫少年：溫少爺請您去州府！降龍幫把老五綁了，少爺要去要人，點名請您壓陣。車在外頭等著！
? 上車 -> go
? 改天吧 -> end
# go
! call a2Go P2E04a
`);
DB.hook('a2Go',async id=>{const w=(DB.T.event[id]||{}).where||{};if(w.map){await go(w.map,w.x);later(id)}});
/* 勒索崔濤：隔天夜裡兩名八品殺手滅口 */
DB.event({id:'P2E04a-殺手',kind:'visit',pre:'P2E04a',gap:1,hour:22,req:'flag:崔濤=勒索',start:'a2_殺手'});
DB.dialog('a2_殺手',`
# start
旁白：夜裡，窗紙上映出兩道人影。門閂「喀」地一聲被刀尖挑開。
殺手：崔爺說，拿了錢的嘴，最好永遠閉上。
! battle a2_殺手
@if flag:_勝=1 -> win
-> end
# win
旁白：兩個殺手倒在地上。你從他們身上搜出一塊緝盜處的腰牌——崔濤連藏都懶得藏。
! flag 崔濤殺手=擒; flag 崔濤火油
`);

/* ═══ P2E04d 三日限期、夜探賀府（世界主線節點，P2E04a 後第 1 天，限期 3 天）═══
   段落（_a2段:P2E04d）：（空）＝治安處報案 → raid（夜探，夥伴 _a2夥伴＝雲若｜獨自）／chase（找史信報案，追擊戰）／warn（巨靈門眼線去通風報信）。
   開始後 3 天內沒去夜探，就照預設（楊凌和雲若，或楊凌缺席版）結案。 */
DB.event({id:'P2E04d',kind:'big',name:'三日限期・夜探賀府',pre:'P2E04a',gap:1,len:3,
 get where(){const k=stg('P2E04d');if(k)return{map:mHe(),x:900,label:'賀府後牆',area:'長河州府會館街・賀府'};return{map:'治安處值房',npc:'雲若',x:700,area:'長河州府鐵衣司・治安處值房'}},
 get when(){return stg('P2E04d')?G=>hr()>=20||hr()<4:'hour:7-21'},
 get whenText(){return stg('P2E04d')?`夜裡，${Clock.at(20)}～${Clock.at(4)}`:'白天'},
 join:'鐵衣司成員；或主動到治安處向雲若、孫彪報案',stances:['找雲若夜探（生擒）','找史信報案（追擊）','獨自夜探','當場擊殺賀東風','幫賀東風逃脫（巨靈門眼線）','不參與'],
 start:'a2_04d',after:'call a2After P2E04d',def:'call a2Def04d',
 get defText(){return ylDead()?'雲若和孫彪自己夜探賀府。賀東風重傷突圍，死在追擊路上。名冊只找回一半。':'楊凌單獨找雲若夜探賀府，在屋頂聽見賀東風和崔濤密談。他用赤金手弩射穿賀東風的膝蓋，雲若近戰，生擒了巨靈門門主賀東風。賀翔提前逃走了。'}});
DB.hook('a2Def04d',()=>{if(F('賀東風'))return;if(ylDead()){World.set('賀東風','死');World.set('名冊','半');World.set('抓捕人數',600);World.set('巨靈門功勞第一','雲若')}
 else{World.set('巨靈門','生擒');World.set('賀東風','生擒');World.set('賀東風落網',1);World.set('名冊','全');World.set('抓捕人數',1324);World.set('巨靈門功勞第一','楊凌')}});
/* 技能洞察（巡查 2026-12-07）：賀東風原本永遠「看不透」；崔濤、劉武洞察到的跟對話裡看到的一樣，也算線索 */
DB.npc({id:'賀東風',crime:G=>{if(!Ev.isDone('P2E04a')||Ev.isDone('P2E04d'))return'看不透。你的目光像撞上一堵牆。';return F('戴懷瑾')=='生'?'近三日：深夜在溫府街尾攔下一個提藥箱的年輕人，下了重手，被人攪了局。':'近三日：深夜在溫府街尾，一拳打死了一個提藥箱的年輕人。'}});
DB.on('insight',id=>{const on=Ev.st('P2E04a').s!='待發生';if(id=='賀東風'&&Ev.isDone('P2E04a')&&!Ev.isDone('P2E04d')&&F('戴懷瑾')!='生')World.set('賀東風殺戴','知');if(id=='崔濤'&&on)World.set('崔濤火油',1);if(id=='劉武'&&on)World.set('劉武身分','巨靈門')});
DB.hook('a2Insight',()=>{if(typeof Fac=='undefined'||!Fac.hasSkill('洞察')){UI.toast('你不會洞察');World.set('_勝',0);return}World.set('_勝',Fac.useSkill('洞察')?1:0)});
DB.hook('a2Knee',()=>{const a=Pl.st('agi');const p=Math.max(.2,Math.min(.9,a/(a+53)));World.set('_a2膝',Math.random()<p?1:0)});
DB.hook('a2Quit',id=>{setTimeout(()=>{if(!Ev.isDone(id))Ev.skip(id)},300)});
DB.dialog('a2_04d',`
# start
! call a2Sync
@if flag:_a2段:P2E04d=raid -> raid
@if flag:_a2段:P2E04d=chase -> chase
@if flag:_a2段:P2E04d=warn -> warn
! call a2Begin P2E04d; quest P2E04查案 stage 1
旁白：治安處值房裡的氣氛很僵。巡查處的張鐵把一紙公文拍在孫彪桌上。
@if flag:戴懷瑾=生 -> zalive
張鐵：戴懷瑾死在溫府街尾，溫主事前一天才在西山遇伏。孫主事，三天。三天內給我一個交代，不然這頂帽子你自己摘。
-> zgone
# zalive
張鐵：死人谷的人在溫府門口差點被當街打死，溫主事前一天才在西山遇伏。孫主事，三天。三天內給我一個交代，不然這頂帽子你自己摘。
# zgone
旁白：張鐵走後，孫彪一拳砸在桌上。門口卻進來一個高大的中年人，笑呵呵地拱手——礦幫長老賀東風。
賀東風：孫主事，礦幫的人聽說溫府街尾出了事，特地來問問，有沒有幫得上忙的地方。
-> dmenu
# dmenu
? 偷看賀東風的面板 [?flag:_a2可看賀,!flag:賀東風身分] -> peek
? 用洞察看他 [?skill:洞察,!flag:賀東風殺戴] -> insight
? 拿戴懷瑾的驗屍結果當面對質 [?flag:戴懷瑾驗屍=報官,!flag:_a2對質] -> confront
? 不動聲色，等他走 -> after
# peek
旁白：你看了賀東風一眼。字浮了出來：「賀東風　上七品（造冊八品）　勢力：巨靈門」。
旁白：造冊八品，實際上七品。還有那三個字——巨靈門。和劉武一樣。
! flag 賀東風身分=巨靈門
-> dmenu
# insight
! call a2Insight
@if flag:_勝=1 -> insight2
-> dmenu
# insight2
旁白：洞察。賀東風這三天做過的事攤在你眼前：深夜的溫府街尾，一個提藥箱的年輕人，一拳。
旁白：戴懷瑾是他殺的。
! flag 賀東風殺戴=知
-> dmenu
# confront
! flag _a2對質
我：賀長老，戴懷瑾少了一根銀針，胸口是剛猛的硬功拳印。州府裡練這種拳的人，不多吧？
賀東風：（笑容不變）練拳的人多得是。小兄弟，查案要講證據。
-> dmenu
# after
賀東風：那就不打擾了。孫主事，保重。
旁白：賀東風走了。孫彪臉色發灰。雲若從內堂走出來，看了你一眼。
雲若：有話就說。
? 單獨跟雲若說：今晚一起夜探賀府（她擋正面，最穩；打輸她會把你拖走） [?flag:_a2有線索] -> yun
? 照規矩，把線索報給司主史信（跟著鐵衣司行動，安全，但可能走漏風聲） -> shixin
? 什麼都不說，今晚自己一個人去賀府（打輸會死） [?flag:_a2真線索] -> solo
? 私下勒索崔濤 [?flag:崔濤火油,!flag:崔濤=勒索] -> black
? 悄悄去賀府通風報信 [?flag:巨靈門眼線=1] -> towarn
? 這案子我不管了（功勞歸別人） -> quit
# yun
@if flag:_a2真線索 -> yun1
我：我說不上證據，可我總覺得這案子跟礦幫的賀東風脫不了關係。
-> yun2
# yun1
我：我手上有幾條線索，都指向礦幫的賀東風。
# yun2
雲若：（沉默了一會兒）……衙門裡有鬼，這話不能報上去。三天內，入夜以後到賀府後牆找我，亥時最好。三天一過，案子就照司裡的辦法收尾，沒你的份。別告訴任何人。
旁白：雲若從抽屜裡拿出一把小手弩，丟給你：「我擋正面。你瞄他的膝蓋。」
! flag _a2夥伴=雲若; flag 巨靈門協查; fav 雲若 +5; call a2Next P2E04d raid; quest P2E04查案 stage 2
-> end
# shixin
旁白：你去緝盜處找史信，把知道的都說了。史信聽完，只點了點頭：「我會安排。今晚你跟著行動。」
! flag _a2報史信; flag 巨靈門協查; fav 史信 +5; call a2Next P2E04d chase; quest P2E04查案 stage 2
-> end
# solo
旁白：你沒有說話。雲若看了你一眼，轉身回了內堂。你打算自己去賀府看看——三天內入夜以後都行；三天一過，案子就照司裡的辦法收尾了。
! flag _a2夥伴=獨自; flag 巨靈門協查; call a2Next P2E04d raid; quest P2E04查案 stage 2
-> end
# black
旁白：你找到崔濤，在他耳邊說了一句「西山的火油」。崔濤臉上的肉跳了一下，塞給你一千兩銀票。
! flag 崔濤=勒索; money +1000000; karma -30
旁白：（這一千兩是封口費。崔濤不會讓拿了錢的人活太久；案子破了，他也會把你供出來，鐵衣司上下都會知道。）
-> after
# towarn
旁白：你點點頭，什麼都沒說就出了治安處。今晚，你得在鐵衣司之前趕到賀府。
! call a2Next P2E04d warn
-> end
# quit
旁白：你搖搖頭，走出了治安處。
! call a2Quit P2E04d
-> end
# raid
旁白：亥時過後，賀府一片漆黑，只有正廳還亮著一盞燈。
@if flag:_a2夥伴=雲若 -> raidyun
-> roof
# raidyun
雲若：（貼在牆根，壓低聲音）我先上。你跟在後面，別出聲。
# roof
旁白：你翻上屋頂，伏在瓦片上。正廳裡兩個人影對坐。
@if spi>=60 -> hearfull
旁白：你只聽到斷斷續續幾個字：「……孫彪……背鍋……名冊……北邊……」
? 現在就跳下去，把廳裡兩個人一起拿下 -> strike
? 等那個客人走了再動手 -> wait
# hearfull
賀東風：戴懷瑾那小子的銀針扎到我身上了，留不得。孫彪背這口鍋，正好。
崔濤：溫空懸命大，下回我親自動手。賀爺，名冊——
賀東風：名冊在我腦子裡，也在書房那面牆裡。等風聲過了，我就帶翔兒回北邊。
! flag 偷聽賀府=全
# rchoose
? 現在就跳下去，連崔濤一起拿下 -> strike
? 等崔濤走了再動手 -> wait
? 先摸進書房翻那面牆 [agi>=50] -> study
# study
旁白：你從屋簷翻進書房，在書架後面的牆上摸到一塊鬆動的磚。磚後面是一疊蓋著狼頭印的戎文信。
! item 賀府密信; call a2Gong 1 賀府密信
旁白：正廳裡傳來一聲：「誰？」——被發現了。
-> strike
# strike
! call a2Guards a2_賀府全
@if flag:_勝=1 -> boss0s
-> rlose
# wait
旁白：過了一炷香，那個客人——捕頭崔濤——從後門走了。正廳裡只剩賀東風和兩個護院。
! flag _a2崔濤走
! call a2Guards a2_賀府手下
@if flag:_勝=1 -> boss0
-> rlose
# boss0s
! flag _a2崔濤擒
# boss0
旁白：賀東風從正廳裡走了出來，隨手拍了拍衣襬。
賀東風：好身手。可惜，來錯了地方。
@if flag:_a2夥伴=雲若 -> bossyun
! call a2Boss solo
@if flag:_勝=1 -> rwin
-> rlose
# bossyun
雲若：（拔刀迎了上去）你瞄準！
? 舉起手弩，射他的膝蓋（敏捷對抗） -> knee
? 直接衝上去 -> bossyun2
# knee
! call a2Knee
@if flag:_a2膝=1 -> kneehit
旁白：弩箭擦著賀東風的腿飛了過去。他回頭看了你一眼。
-> bossyun2
# kneehit
旁白：弩箭「噗」地一聲釘進賀東風的膝蓋。他悶哼一聲，單膝跪了下去。
# bossyun2
! call a2Boss yun
@if flag:_勝=1 -> rwin
-> rlose
# rlose
@if flag:_a2逃=1 -> rfled
@if flag:_a2夥伴=雲若 -> rloseyun
旁白：飛刀從三個方向同時飛來。你最後看見的，是賀府屋簷上的一角夜空。
! ending D-賀府
-> end
# rfled
! unflag _a2逃
@if flag:_a2夥伴=雲若 -> rloseyun
旁白：你從後牆翻了出去。賀府裡人聲大作，燈火一盞盞亮起來。
-> rlost
# rloseyun
旁白：雲若一把拽住你的衣領，拖著你翻出了後牆。賀東風沒有追。
# rlost
旁白：天亮前，鐵衣司圍了賀府。賀東風重傷突圍，死在追擊的路上。書房的名冊燒了一半。
! flag 賀東風=死; flag 名冊=半; flag 抓捕人數=600; flag 巨靈門功勞第一=雲若; call a2Gong 2 夜探賀府
-> rend
# rwin
@if flag:_a2膝=1 -> rwink
旁白：賀東風跪在地上，喘著粗氣，嘴角掛著血。
-> rwin2
# rwink
旁白：賀東風跪在地上，喘著粗氣，膝蓋下全是血。
# rwin2
賀東風：……要殺就殺。
? 留活口，押回治安處審（逼他交出名冊） -> take
? 當場殺了他（名冊就沒了） -> kill
# take
@if flag:_a2夥伴=雲若 -> takeyun
旁白：你一個人生擒了巨靈門門主。
! flag 巨靈門功勞第一=玩家
-> taken
# takeyun
? 自己補上最後一擊，親手把他制住 {flag 巨靈門功勞第一=玩家} -> taken
? 退後一步，讓雲若上鐐銬（頭功和京都賞的《天意神刀》歸她，你只算前五；雲若好感 +15） {flag 巨靈門功勞第一=雲若; flag 讓功雲若=巨靈門; fav 雲若 +15} -> taken
# taken
@if flag:_a2崔濤走 -> takenc
旁白：連夜審問。賀東風一個字都不肯說，崔濤卻撐不到天亮就全招了。
-> taken2
# takenc
旁白：連夜審問。賀東風一個字都不肯說。天亮前，鐵衣司在城門口截住了想出城的崔濤，他撐不到一個時辰就全招了。
# taken2
旁白：一份一千多人的名冊攤在了治安處的桌上。
! flag 巨靈門=生擒; flag 賀東風=生擒; flag 賀東風落網; flag 名冊=全; flag 抓捕人數=1324; item 巨靈門名冊
! camp 朝廷 +20; camp 戎族 -20; rep 長河州府 +30; karma +50; call a2Gong 6 生擒賀東風; exp 4h 主線
-> rend
# kill
旁白：你沒有給他開口的機會。巨靈門門主賀東風，死在了自己的正廳裡。
旁白：沒有了賀東風，名冊就沒了著落。好在崔濤還活著，供出了一串名字。
! flag 巨靈門=擊殺; flag 賀東風=死; flag 名冊=無; flag 抓捕人數=400; flag 巨靈門功勞第一=玩家
! camp 朝廷 +10; camp 戎族 -15; karma +20; call a2Gong 3 擊殺賀東風; exp 6h 主線
-> rend
# chase
旁白：子時，你跟著史信的人摸到賀府——人去樓空。後門的車轍還很新，一路往城門去了。
旁白：消息走漏了。你騎上馬追了出去，在城門口追上了賀東風的馬車。
! battle a2_賀府手下
@if flag:_勝=1 -> chase2
旁白：你被護院纏住了。等史信的人趕到，賀東風已經被城門守軍截了下來。
@if flag:_a2楊凌 -> chaseyl
-> chaseend
# chase2
! call a2Boss chase
@if flag:_勝=1 -> chasewin
! unflag _a2逃
旁白：你被賀東風甩開了。好在史信的人在城門口截住了他。
@if flag:_a2楊凌 -> chaseyl
-> chaseend
# chasewin
旁白：賀東風從翻倒的馬車裡爬出來，被你一腳踩住。
! flag 巨靈門功勞第一=玩家; exp 3h 主線
# chaseend
旁白：賀東風落網，崔濤招了。可是賀翔和「狂刀」劉武，在消息走漏的那一夜就逃出了城。
! flag 巨靈門=追擊; flag 賀東風=生擒; flag 賀東風落網; flag 名冊=全; flag 抓捕人數=800; camp 朝廷 +10; camp 戎族 -10; call a2Gong 4 追擊賀東風
-> rend
# chaseyl
! flag 巨靈門功勞第一=楊凌
-> chaseend
# warn
旁白：你趁夜摸進賀府，把鐵衣司要動手的消息告訴了賀東風。
賀東風：（沉默了一會兒，笑了）好孩子。今晚他們就會來？
? 帶他從密室的暗道走，一起北上（跟著賀東風投奔戎族；這一輪遊戲到此結束） -> flee
? 報了信就走，讓他自己逃 -> tip
? 改變主意，轉身離開 -> back
# flee
旁白：暗道通到城外的亂葬崗。天亮的時候，你們已經在往北的官道上了。
! flag 幫賀東風逃脫=1; flag 賀東風=逃; flag 名冊=無; flag 抓捕人數=400; camp 戎族 +20; camp 朝廷 -20
! ending P2S02
-> end
# tip
旁白：賀東風帶著兒子從暗道走了。等鐵衣司的人撞開賀府大門，只剩一屋子燒成灰的紙。
! flag 賀東風=逃; flag 名冊=無; flag 抓捕人數=400; camp 戎族 +10
-> rend
# back
旁白：你一句話都沒說，又從原路退了出去。身後的賀府，過不了多久就會被火把圍住。
! call a2Def04d
-> rend
# rend
! quest P2E04查案 stage 3
`);
/* 賀東風落網之後的後果（崔濤供出勒索、眼線被供出；降龍幫供奉下獄 P2S03 由支線 ev2_d 的 P2Q04-下獄 處理）：P2E04d 完成那天跑一次 */
DB.hook('a2Fallout',async()=>{if(F('_a2落網處理'))return;World.set('_a2落網處理',1);const caught=F('賀東風')=='生擒';
 if(F('崔濤=勒索')||F('崔濤')=='勒索'){World.set('崔濤供出玩家',1);World.addFav('史信',-30);World.addFav('雲若',-15);World.addFav('孫彪',-15);UI.sysQueue('巨靈門案','崔濤在偵訊室裡供出：你早就知道火油的事，還收了他一千兩。鐵衣司上下看你的眼神都變了。')}
 if(F('巨靈門眼線')==1&&caught&&!F('幫賀東風逃脫')&&Math.random()<.5){World.set('眼線被供出',1);wanted('替巨靈門跑腿的眼線')}
});
function wanted(why){const B=G.bounty||(G.bounty={b:{},me:{lives:0,kinds:{},on:0}});const me=B.me;if(me.on)return;me.on=1;me.day=day();me.hunt=0;me.pend=0;me.amount=me.amount||100000;World.set('上黑榜',1);
 const t=`鐵衣司黑榜新增：${G.p.sur+G.p.name}，${why}，賞金 ${Pl.fmtMoney(me.amount)}。`;news(t,'傳聞');UI.sysQueue('黑榜',t+'\n賀東風在偵訊室裡供出了你。鐵衣司每 10 天會派一次追捕隊。')}

/* ═══ P2E04e 名冊大抓捕、山河宗交人、結案（世界主線節點，P2E04d 完成當天開始，共 5 天）═══
   段落（_a2段:P2E04e）：（空）＝鐵衣司找上你（在哪裡都會被找到）→ shanhe（第 2～3 天上山河宗）→ close（第 5 天結案，自動）。 */
DB.event({id:'P2E04e',kind:'big',name:'名冊大抓捕・結案',pre:'P2E04d',gap:0,len:5,
 elig:G=>tieyi()||!!F('巨靈門協查'),
 get where(){const k=stg('P2E04e');if(k=='shanhe')return{map:'山河宗宗主殿',npc:'梁嶽',x:700,area:'山河宗宗主殿'};if(k=='close')return{map:'治安處值房',npc:'雲若',x:700,area:'長河州府治安處（結案）'};return{area:'長河州府鐵衣司（鐵衣司的人會來找你）'}},
 get when(){const k=stg('P2E04e'),a=e4a();if(k=='shanhe')return G=>day()>=a+1&&day()<=a+2&&hr()>=7&&hr()<20;if(k=='close')return G=>day()>=a+4;return'hour:6-22'},
 get whenText(){const k=stg('P2E04e'),a=e4a();return k=='shanhe'?`開服第 ${a+1}～${a+2} 天的白天，${Clock.at(7)}～${Clock.at(20)}`:k=='close'?`開服第 ${a+4} 天起，什麼時辰都行`:'白天'},
 join:'鐵衣司成員，或參與過巨靈門案的協查者',stances:['上山河宗拿何秋白','留在州府照名冊抓人（委託板名冊單）'],
 start:'a2_04e',after:'call a2After P2E04e',def:'call a2Def04e',
 get defText(){return`鐵衣司照名冊大抓捕，三天抓了 ${F('抓捕人數')||1324} 人。${ylDead()?'雲若帶人上山河宗，':'楊凌獨上山河宗，'}宗主梁嶽交出了長老何秋白，何秋白又供出楊志文和三十多個名字。巨靈門案結案。`}});
DB.hook('a2Def04e',async()=>{World.set('何秋白落網',1);await DB.T.hook.a2Close()});
DB.dialog('a2_04e',`
# start
! call a2Sync
@if flag:_a2段:P2E04e=shanhe -> sh
@if flag:_a2段:P2E04e=close -> close
! call a2Begin P2E04e; quest P2E04查案 stage 3
旁白：天剛亮，鐵衣司的人就找到了你。
@if flag:名冊=無 -> nolist
@if flag:名冊=半 -> halflist
雲若：名冊到手了，一千多個名字。抓捕令已經發下去，三天，一個都別放過。結案以後，漏網的會貼成名冊單掛在委託板上，一人一張。
-> who
# halflist
雲若：書房的名冊燒了一半，搶回來的還有六百來個名字。抓捕令已經發下去，三天，一個都別放過。結案以後，漏網的會貼成名冊單掛在委託板上。
-> who
# nolist
雲若：名冊沒能搶回來。好在崔濤供了幾百個名字，夠我們忙三天。
# who
雲若：名冊上有山河宗的長老何秋白。山河宗不是好啃的骨頭，得有人上山要人。
@if fac:山河宗 -> shmember
? 我去山河宗拿何秋白（記進功勞簿） -> goshan
? 我留在州府（州府人手夠，這三天沒有你的差事；結案後才有名冊單） -> stay
# shmember
雲若：你是山河宗的人，這件事你避嫌。留在州府幫忙抓人吧。
-> stay
# goshan
! call a2ShDays
雲若：好。開服第 {flag:_a2山河起} 天到第 {flag:_a2山河末} 天的白天，到山河宗宗主殿拿人；第 {flag:_a2山河末} 天天黑前沒到，就換別人去，這份功勞也就不是你的了。
! call a2Next P2E04e shanhe
-> end
# stay
雲若：州府這邊人手夠。第五天結案，功勞照簿子算；結案以後委託板上會貼漏網的名冊單，到時候抓一個算一個。
! call a2Next P2E04e close
-> end
# sh
旁白：山河宗宗主殿裡，梁嶽端坐在上首，紅英、徐青分站兩旁。
梁嶽：鐵衣司要拿我宗門的長老？憑一份名冊？
? 拿出名冊，一條一條念給他聽 [has:巨靈門名冊] -> shlist
? 跟他講道理：交人，宗門才保得住 [spi>=30｜fav:梁嶽>=30] -> shtalk
? 拍桌子：今天人一定要帶走（力量 60，或在鐵衣司當到八品鐵衣以上） [str>=60｜facr:鐵衣司>=2] -> shforce
? 等他自己想清楚 -> shwait
# shlist
旁白：你念到第三個名字，梁嶽就抬手止住了你。
-> shgive
# shtalk
我：宗主，交出何秋白，山河宗是大義滅親；不交，山河宗就是窩藏奸細。
梁嶽：（沉默良久）……來人，把何秋白帶上來。
-> shgive
# shforce
旁白：你一掌拍在案上，案角應聲而碎。殿裡的弟子全都握住了刀柄。紅英卻先開了口：「宗主，交人吧。」
-> shgive
# shwait
旁白：梁嶽讓你在偏殿等了兩個時辰，才派人來說：「人可以交。」
! time +120
# shgive
旁白：何秋白被押上殿來，看見你，苦笑了一聲。當晚在山河宗的柴房裡，他就供出了楊志文，還有三十多個名字。
! flag 何秋白落網; flag 何秋白供詞=玩家; call a2Gong 3 山河宗拿何秋白; fav 梁嶽 -5; fav 紅英 +5
! call a2Next P2E04e close
-> end
# close
! call a2Close
`);
/* 結案：功勞經驗入帳（系統功勞簿），名聲、天意神刀歸屬；P2E06 公告時再發京都的賞 */
DB.hook('a2Close',async()=>{if(F('_a2結案'))return;World.set('_a2結案',1);const n=F('抓捕人數')||1324;
 const first=F('巨靈門功勞第一')=='玩家',h=+F('巨靈門案功勞')||0;
 let rank=first?1:(h>=5||(+F('巨靈門功勞')||0)>=60)?2:h>0||F('巨靈門協查')?3:0;World.set('巨靈門功勞排名',rank);
 if(rank)await UI.sys(`巨靈門案結案。\n名冊大抓捕三天，共抓 ${n} 人${F('名冊')=='全'&&n>=1324?'，其中戎族奸細 384 名':''}。${F('何秋白落網')?'山河宗長老何秋白落網，供出楊志文和三十多個名字。':''}`);
 if(rank){await Fx.run(`merit 巨靈門案 +${rank==1?6:rank==2?4:2}h 結案`);await Fx.run('delayexp 巨靈門案 '+(1+Math.floor(Math.random()*3)));/* 使用者 2026-12-07：功勞結案後 1～3 天入帳 */await UI.sys(rank==1?'功勞簿上，你排第一。京都的賞賜過兩天就到。':rank==2?'功勞簿上，你排在前五。京都的賞賜過兩天就到。':'功勞簿上記了你一筆協查。')}
 World.set('何秋白落網',1);await Fx.run('call a2Fallout');await Fx.run('quest P2E04查案 stage 4; quest P2E04查案 done')});

/* ═══ P2E05 苦覺寺覺明尋仇（P2E04e 完成後第 1 天）═══
   殺慧悟的是你（或你替楊凌頂罪）：在哪裡都會找上門；P1E11 饒過慧悟：覺明帶慧悟上門討說法；
   楊凌殺的：覺明到赤金礦，你在場（或你就是帶路的苦覺寺弟子）才能介入。 */
const e05me=()=>F('慧悟')=='玩家殺'||!!F('頂罪楊凌')||(F('慧悟')=='放走'&&(F('P1E11')=='饒'||!!F('_a2饒過慧悟')));
const e05yl=()=>F('慧悟')=='楊凌殺'&&!ylDead();
const e05with=()=>F('慧悟失蹤')=='告覺明';
DB.event({id:'P2E05',kind:'big',line:'支線',name:'覺明尋仇',pre:'P2E04e',gap:1,
 req:()=>e05me()||e05yl()&&(e05with()||inRg('赤金礦')),
 get where(){if(e05me()||e05with())return{area:'你在的地方（覺明會找上門）'};return{map:'赤金礦',npc:'陳旭',x:1300,area:'赤金礦・收礦廣場'}},
 when:'hour:7-20',whenText:'白天',
 join:'殺了慧悟的人；或當天在赤金礦',stances:['擊敗並押送（鐵衣司）','拿出證據','賠血錢','擊殺覺明','替楊凌頂罪'],
 start:'a2_E05',def:'call a2Def05',get defText(){return e05yl()?'苦覺寺的覺明帶著四名武僧闖進赤金礦要人，打傷了礦村管事陳旭。楊凌用速度碾壓了力大無窮的覺明，把他揍得鼻青臉腫，再以奸細嫌疑押到州府，連同武僧一起下了大獄。':'覺明下山找了一圈，沒找到人，悻悻地回寺去了。'}});
DB.hook('a2Def05',()=>{if(e05yl()&&!F('覺明'))World.set('覺明','下獄')});
DB.dialog('a2_E05',`
# start
! call a2Sync
@if flag:頂罪楊凌 -> me
@if flag:慧悟=玩家殺 -> me
@if flag:慧悟=放走 -> talk
@if flag:慧悟失蹤=告覺明 -> with
旁白：赤金礦忽然一陣騷動。一個魁梧的和尚帶著四名武僧闖進收礦廣場，一掌就把上前阻攔的陳旭推飛出去。
覺明：慧悟到這裡找一個叫楊凌的人，之後就再沒回寺！楊凌在哪裡？今天不給個交代，貧僧拆了這座礦！
-> ylmenu
# with
旁白：你跟在覺明身後下了山。線索一路指到赤金礦——覺明帶著四名武僧闖進收礦廣場，一掌推飛了上前阻攔的陳旭。
覺明：楊凌在哪裡？今天不給個交代，貧僧拆了這座礦！
? 拿出你查到的線索：慧悟是先去夜襲殺人的 -> proof
? 什麼都不做，跟著覺明（他要是鬧事，你也會被一起抓進大牢） -> withdef
# withdef
@if flag:_a2楊凌 -> withdef2
-> end
# withdef2
旁白：楊凌從礦洞裡走出來。不到一盞茶的工夫，覺明被打得鼻青臉腫，連同你們幾個武僧，一起以「奸細嫌疑」押進了州府大牢。
旁白：關了三天，苦覺寺才派人把「帶路的弟子」保了出來。
! flag 覺明=下獄; call facContrib 苦覺寺 -30 被保出來; call a2Jail 3
-> end
# ylmenu
? 站出來作證：慧悟是夜裡摸去殺人的，楊凌是自衛 [?flag:目擊楊凌殺人] -> testify
? 替楊凌隱瞞：說沒見過慧悟 [?flag:目擊楊凌殺人] -> hide
? 替楊凌頂罪：說慧悟是你殺的（楊凌好感 +30；覺明會改找你算帳） -> scape
? 幫楊凌攔下武僧（要打一場；打贏楊凌好感 +15、苦覺寺陣營 −10） -> help
? 在一旁看著 -> watch
# testify
我：慧悟帶著三個師弟，半夜摸進楊凌的住處要殺人奪寶。我親眼看見的。
覺明：（臉色鐵青）……你敢對佛祖發誓？
旁白：你發了誓。覺明盯著你看了很久，最後狠狠一跺腳，帶著武僧走了。過了幾天，苦覺寺派人送來兩百兩賠罪銀子。
! flag 覺明=理虧; karma +20; camp 苦覺寺 -5; money +200000; call cYL -20; exp 3h 支線
-> end
# hide
我：慧悟？沒見過。
! call cYL 20
-> watch
# scape
我：別找楊凌了。慧悟是我殺的。
旁白：覺明慢慢轉過頭來看著你。遠處，剛走出礦洞的楊凌停下了腳步。
! flag 頂罪楊凌=1; call cYL 30; mem 楊凌 你替他頂了殺慧悟的罪
-> mefight
# help
! battle a2_武僧
@if !flag:_勝=1 -> helplose
旁白：你纏住了兩個武僧。另一邊，楊凌已經和覺明交上了手。
/* 打贏才有結果（使用者 2026-12-09 D12） */
! call cYL 15; camp 苦覺寺 -10; mem 楊凌 覺明找上門那天，你替他攔下了武僧
-> watch2
# helplose
旁白：兩個武僧把你按在地上。另一邊，楊凌已經和覺明交上了手。
-> watch2
# watch
旁白：楊凌從礦洞裡走出來，拍了拍身上的礦灰。
# watch2
旁白：覺明的力氣大得嚇人，一棍下去，地上的石板都裂了。可他的棍子一次也沒碰到楊凌。
旁白：不到一盞茶的工夫，覺明被揍得鼻青臉腫。楊凌以「戎族奸細嫌疑」把他和四個武僧一起押去了州府。
! flag 覺明=下獄
-> end
# talk
旁白：覺明帶著四名武僧找上門來。慧悟跟在後面，眼睛不敢看你。
覺明：慧悟說，那天夜裡你打傷了他和三個師弟。苦覺寺要個說法。
? 讓慧悟自己說：那晚是誰先動的手（說得清楚，苦覺寺反過來賠你兩百兩，善惡 +20） -> proof
? 賠一千兩，了結這件事（傳出去，別人會覺得你好欺負） [money>=1000000] -> pay
? 要說法？拳頭底下給你說法（打輸會被搜走最多一千兩） -> fight
# me
旁白：一個魁梧的和尚帶著四名武僧找上門來，一棍杵在地上，石板裂開一道縫。
覺明：慧悟死前最後找的人，就是你。他人在哪裡？說！
-> mefight
# mefight
? 亮出鐵衣司的身分，打倒他押去州府 [fac:鐵衣司] -> arrest
? 拿出證據講道理（說得清楚，苦覺寺反過來賠你兩百兩，善惡 +20） [has:武僧長棍｜flag:慧悟失蹤=告覺明｜flag:目擊楊凌殺人｜flag:頂罪楊凌] -> proof
? 賠血錢一千兩（傳出去，別人會覺得你好欺負） [money>=1000000] -> pay
? 動手（打輸會被搜走最多一千兩） -> fight
# arrest
旁白：你亮出鐵衣司的腰牌：「苦覺寺武僧聚眾鬧事，打傷礦村管事，有戎族奸細的嫌疑。拿下！」
! battle a2_覺明
@if flag:_勝=1 -> arrestwin
-> lose
# arrestwin
旁白：覺明跪在地上，棍子斷成兩截。你給他戴上鐐銬，連同四個武僧一起押去了州府大牢。
! flag 覺明=下獄; camp 朝廷 +5; camp 苦覺寺 -30; exp 4h 支線
旁白：（苦覺寺武僧堂的覺明被鐵衣司當成奸細關進大牢，這件事在佛門裡傳開了。）
-> end
# proof
@if flag:慧悟=放走 -> proof2
旁白：你把那天夜裡的事一五一十說了，又拿出慧悟留下的東西。覺明的臉色越來越難看。
-> proof3
# proof2
旁白：慧悟低著頭，半天才擠出一句：「……是弟子先動的手。」
# proof3
覺明：（沉默良久，雙手合十）……是苦覺寺教徒無方。
旁白：覺明帶著人走了。過了幾天，苦覺寺派人送來兩百兩賠罪銀子。
! flag 覺明=理虧; karma +20; camp 苦覺寺 -5; money +200000; exp 3h 支線
-> end
# pay
! money -1000000
旁白：你把一千兩銀票放在覺明面前。他收下了，一句話也沒說，帶著人走了。
旁白：這件事很快傳開：那個人，給錢就能打發。
! flag 覺明=賠錢; camp 苦覺寺 +10; rep 青山城 -10
-> end
# fight
! battle a2_覺明
@if flag:_勝=1 -> win
-> lose
# lose
旁白：你被打倒在地。覺明搜走了你身上一千兩，把你像破布一樣丟在路邊。
! call a2PayMax 1000000; flag 覺明=賠錢
旁白：（你被苦覺寺搜走一千兩的事，很快就傳開了。有人開始覺得，你好欺負。）
-> end
# win
旁白：覺明拄著半截棍子跪在地上，嘴角全是血，眼睛還是死死瞪著你。
? 押他去州府 [fac:鐵衣司] -> arrestwin
? 了結他 -> kill
? 放他走 -> spare
# spare
旁白：你收起拳頭。覺明搖搖晃晃地站起來，帶著武僧走了，一步也沒有回頭。
! flag 覺明=理虧; exp 3h 支線
-> end
# kill
旁白：你沒有手下留情。苦覺寺武僧堂的覺明，死在了這裡。
! flag 覺明=死; npc 覺明 dead; karma -80; camp 苦覺寺 -60; camp 羅漢寺 -30; exp 6h 支線; call a2KillJM
旁白：（苦覺寺從此把你當成仇人。寺裡的事，再也不會讓你插手。）
`);
DB.hook('a2Jail',n=>{n=+n||3;Clock.skipTo(day()+n,8);G.p.hp=Math.max(1,Math.round(Pl.hpMax()*.5));UI.hud()});
DB.hook('a2PayMax',n=>{Pl.money(-Math.min(G.p.money,+n||0))});
DB.hook('a2KillJM',()=>{World.set('苦覺寺通緝',1);news('苦覺寺為武僧堂覺明辦了三天法事。寺裡的僧人說起殺他的兇手，個個咬牙切齒。','傳聞');if(typeof Fac!='undefined'&&Fac.member('苦覺寺'))Fac.betray('苦覺寺','殺了覺明')});
/* 賠血錢的人：P2E04e 後第 4 天，三個玩家找上門勒索（其他玩家覺得你好欺負） */
DB.event({id:'P2E05-勒索',kind:'visit',pre:'P2E04e',gap:4,wait:1,hour:15,req:'flag:覺明=賠錢',start:'a2_勒索'});
DB.dialog('a2_勒索',`
# start
旁白：三個玩家晃到你面前，嘻嘻哈哈地把你圍住。
勒索的玩家：聽說你給苦覺寺賠了一千兩？出手真大方。我們兄弟最近手頭緊，也借兩百兩花花？
? 給 [money>=200000] {money -200000} -> end
? 滾 -> fight
# fight
! battle a2_勒索
@if flag:_勝=1 -> win
-> end
# win
旁白：三個人連滾帶爬地跑了。這下，應該沒人敢再來了。
`);

/* ═══ P2E06 京都獎賞與七品鐵衣考核（P2E04e 完成後第 2 天）═══ */
DB.event({id:'P2E06',kind:'notice',pre:'P2E04e',gap:2,wait:1,ch:'傳聞',fx:'call a2E06',
 text:'鐵衣司公告：巨靈門案結案，京都嘉獎有功人員，一律按最高規格。治安處一處主事孫彪下月調任京都，由司主史信暫代。七品鐵衣考核同日公布：考核任務是護衛四皇子入天元河水麒麟洞，看五件事——護衛四皇子、揪出內奸、替殿下傳訊、救援各宗、取得水菩提，六十分及格。'});
DB.hook('a2E06',()=>{const r=+F('巨靈門功勞排名')||0;if(r==1)return;if(!F('天意神刀持有者'))World.set('天意神刀持有者',ylDead()?'京都':'楊凌');
 news(ylDead()?'天意神刀賞給了治安處的雲若。她用不了飛刀，原封不動地上繳了京都。':'聽說巨靈門案的頭功是楊凌，京都賞了他一門二流飛刀術「天意神刀」。')});
DB.event({id:'P2E06-領賞',kind:'visit',pre:'P2E04e',gap:2,wait:1,hour:9,req:G=>(+World.flag('巨靈門功勞排名')||0)>0,start:'a2_E06'});
DB.hook('a2Book',async()=>{if(Pl.st('spi')<60){UI.toast('精神要 60 才參悟得了《天意神刀》');Inv.give('天意神刀秘笈',1);return}Arts.learnNow('天意神刀');World.set('天意神刀持有者','玩家');UI.toast('參悟了天意神刀','gold')});
DB.hook('a2Sync06',()=>{const r=+F('巨靈門功勞排名')||0;SF('_a2第一',r==1);SF('_a2前五',r==1||r==2);SF('_a2八品',typeof Fac!='undefined'&&Fac.member('鐵衣司')&&Fac.rank('鐵衣司')>=2);
 SF('_a2舉薦',World.fav('史信')>=60||World.fav('雲若')>=60);SF('_a2可入司',typeof Fac!='undefined'&&!Fac.member('鐵衣司')&&Fac.canJoin('鐵衣司').ok);SF('_a2有門派',typeof Fac!='undefined'&&Fac.list().length>0)});
DB.dialog('a2_E06',`
# start
! call a2Sync; call a2Sync06
旁白：鐵衣司的差役捧著一個漆盒找到你：「京都的賞賜到了，請您點收。」
@if flag:_a2第一 -> first
@if flag:_a2前五 -> top5
旁白：盒子裡是一封嘉獎文書，另附一張單子：培元丹一顆，或銀子五千兩，任選其一。
? 培元丹一顆（服下靜坐三天，內功修為大進） {item peiyuan +1} -> outsider
? 五千兩（培元丹的市價） {money +5000000} -> outsider
# first
旁白：巨靈門案頭功。漆盒裡是五顆培元丹，還有一本薄薄的冊子，封皮上寫著四個字：天意神刀。
! item peiyuan +5; flag 天意神刀持有者=玩家
@if flag:_a2天意可 -> learn
旁白：你翻開冊子，上面的字一個個在眼前打轉——精神不夠，參悟不了。
? 先收著《天意神刀》（二流飛刀術，精神 60 才學得會） {item 天意神刀秘笈} -> exam
? 放棄天意神刀，改領三流的飛刀術「流星飛刀」（現在就能學；天意神刀繳回京都，以後拿不到） {art 流星飛刀; flag 天意神刀持有者=京都} -> exam
# learn
旁白：你翻了幾頁，字句清清楚楚，以你現在的精神參悟得了。你把冊子收進行囊，等找個清靜的時候再學。
! item 天意神刀秘笈
-> exam
# top5
旁白：漆盒裡是三顆培元丹和一封嘉獎文書。
! item peiyuan +3
-> exam
# exam
@if fac:鐵衣司 -> exam2
-> outsider
# exam2
旁白：文書最後一行寫著：准予參加七品鐵衣考核。七品鐵衣的考核，考的就是進水麒麟洞。
@if flag:_a2名額 -> exam3q
@if flag:_a2第一 -> quota1
@if flag:_a2八品 -> quota
@if flag:_a2舉薦 -> quota2
旁白：可是這回水麒麟洞的鐵衣司名額，要頭功、八品鐵衣、或有主事舉薦才排得上，已經發完了，考核只能等下一回。想進洞，只能另找門路：別的勢力的名額、黑市的牒，或聽說天元河鯰魚灣有條野路。
-> end
# quota1
旁白：你是巨靈門案的頭功，水麒麟洞的鐵衣司名額有你一個。
! quota give 鐵衣司
-> exam3q
# quota
旁白：你是八品鐵衣，功勞又在前五，水麒麟洞的鐵衣司名額有你一個。
! quota give 鐵衣司
-> exam3q
# quota2
旁白：差役壓低聲音：「主事替您說了話，名額有您一個。」
! quota give 鐵衣司
# exam3q
! flag 七品考核資格=1
# exam3
旁白：雲若讓人傳話：名額持有者今天就到治安處集合，一起騎馬去雲紋省府。
-> end
# outsider
@if fac:鐵衣司 -> end
旁白：差役又遞上一張銀票：「司裡另外謝您兩千兩。……還有，司主說了，您要是願意，可以直接進鐵衣司，任九品鐵衣。」
! money +2000000
? 進鐵衣司（算並列職業，原本的門派照舊；大衍劍宗的規矩：有官身算外務，月錢減半、每月回山一趟） [?flag:_a2可入司,fac:大衍劍宗] -> join
? 進鐵衣司（算並列職業，原本的門派照舊） [?flag:_a2可入司,flag:_a2有門派,!fac:大衍劍宗] -> join
? 進鐵衣司 [?flag:_a2可入司,!flag:_a2有門派] -> join
? 不必了 -> end
# join
! call facJoin 鐵衣司; call facRank 鐵衣司 1; flag 舉薦九品
@if fac:鐵衣司 -> joined
-> end
# joined
旁白：你成了鐵衣司的九品鐵衣。
@if flag:_a2第一 -> quota1
`);

/* ═══ P2E07 赴雲紋省府（P2E04e 後動身；騎馬跟搭馬車一樣瞬間到（使用者 2026-12-07，原本騎馬 7 日），最晚 P2E08 前到）═══ */
const e07ok=()=>(Cond.ok('quota')||!!F('七品考核資格'))&&!Cond.ok('node:P2E08');/* 行宮比武已經結束就不再叫你去 */
/* 雲若只帶鐵衣司的名額（使用者 2026-12-08：大衍弟子也被叫回長河找雲若）；別家的名額自己去雲紋，到了照樣有「初到雲紋省府」 */
DB.event({id:'P2E07',kind:'big',line:'支線',name:'赴雲紋省府',pre:'P2E04e',gap:2,wait:1,req:()=>e07ok()&&(Cond.ok('quota=鐵衣司')||!!F('七品考核資格')),
 where:{map:'治安處值房',npc:'雲若',x:700,area:'長河州府治安處（和雲若會合）'},when:'hour:6-20',whenText:'白天',
 join:'有鐵衣司發的水麒麟洞名額（或七品鐵衣考核資格）的人',stances:['與雲若騎馬走官道','自己搭馬車去（錯過青石驛）','不去'],
 start:'a2_E07',def:'',get defText(){return ylDead()?'雲若帶著鐵衣司的名額持有者，騎馬往雲紋省府去了。':'楊凌和雲若帶著鐵衣司的名額持有者，騎馬往雲紋省府去了。'}});
DB.dialog('a2_E07',`
# start
! call a2Sync
旁白：治安處門口拴著一排馬。雲若一身短打，正在綁行李。
雲若：去雲紋省府，走官道。半路在青石驛歇腳。要一起走，就趁早。
@if flag:_a2楊凌 -> yl
-> ask
# yl
旁白：楊凌也在，牽著一匹瘦馬，馬鞍旁掛著一把鶴嘴鋤。
# ask
? 跟雲若一起騎馬走官道（現在出發，半路在青石驛歇一晚，直接到雲紋省府） -> ride
? 我自己搭馬車去，雲紋見（青石驛館、雲紋車馬行都有驛車） -> self
? 先不去（行宮比武前自己到雲紋省府就好） -> no
# self
雲若：隨你。別遲到。
! flag 赴雲紋=自行
-> end
# no
雲若：……好。
-> end
# ride
! flag 赴雲紋=同行; call a2Ride
`);
/* 官道（使用者 2026-12-07：跟搭馬車一樣瞬間到，不跳天）：路上整趟擲一次 30% 遇事；半路青石驛夜談；到了雲紋直接接「抵雲紋」 */
DB.hook('a2Ride',async()=>{const yl=!ylDead();
 await Fx.run('fade 官道・往雲紋省府');if(!G||App.mode!='game')return;
 if(Math.random()<.3){const L=['bandit','refugee'];if(F('巨靈門協查'))L.push('remnant');const k=L[Math.floor(Math.random()*L.length)];
  if(k=='bandit'){await Dlg.line('旁白','山道拐彎處跳出幾個山賊，舉著刀嚷嚷著要買路錢。');const r=await Fight.start('a2_山賊');if(r.dead)return}
  else if(k=='remnant'){await Dlg.line('旁白','林子裡飛出兩把飛刀，釘在你的馬鞍上。是巨靈門的殘黨！');const r=await Fight.start('a2_殘黨');if(r.dead)return}
  else await Dlg.run('a2_流民')}
 if(!G||App.mode!='game')return;if(!F('雲若青石驛'))await Dlg.run('a2_青石驛');
 if(!G||App.mode!='game')return;const m=mYunAny();if(m)await go(m,700);await Dlg.line('旁白',`雲紋省府到了。城牆比長河州府高出一截，${yl?'楊凌':'雲若'}抬頭看了一眼，說了句「真大」。`);
 if(Ev.st('P2E07-抵雲紋').s!='完成'){await Dlg.run('a2_抵雲紋');const s=Ev.st('P2E07-抵雲紋');s.s='完成';s.day=day()}Save.auto()});
DB.dialog('a2_流民',`
# start
旁白：路邊坐著一家逃荒的流民，孩子餓得哭不出聲。
? 分他們一些乾糧和銅錢 [money>=200] {money -200; karma +5} -> give
? 策馬走過 -> end
# give
旁白：婦人跪在路邊磕頭，你已經走遠了。
`);
DB.dialog('a2_青石驛',`
# start
旁白：半路上，你們在青石驛歇了一晚。驛站的燈油用完了，夥計說明天才有人送來。
旁白：夜裡，你看見雲若一個人坐在院子裡，身邊點著三根蠟燭。
? 過去坐坐 -> sit
? 回房睡覺 -> end
# sit
雲若：（看了你一眼，沒有趕你走）……笑吧。治安處的二處主事，怕黑。
雲若：小時候在九仙道宮，師父罰我在後山的石洞裡面壁。洞口被雪封了三天，我一個人在裡面數自己的心跳。
雲若：出來以後，就再也不敢一個人待在黑的地方。……這件事，你別說出去。
? 我陪你坐到天亮 {fav 雲若 +10} -> stay
? 拍拍她的肩，說了句「我不會說」 {fav 雲若 +10} -> pat
# stay
旁白：三根蠟燭燒完的時候，天剛好亮了。雲若站起來，什麼都沒說，嘴角卻好像彎了一下。
! flag 雲若青石驛=1
-> end
# pat
雲若：……嗯。
! flag 雲若青石驛=1
`);
/* 抵雲紋：陸雲琛、秦末、李懷義（騎馬同行的人在路上接著跑；自己來的人走進雲紋鐵衣司就開始） */
DB.event({id:'P2E07-抵雲紋',kind:'big',line:'支線',name:'初到雲紋省府',pre:'P2E04e',gap:2,wait:1,req:()=>e07ok()||!!F('赴雲紋'),
 get where(){const m=mYun();return m?{map:m,x:800,area:'雲紋省府鐵衣司省衙'}:{map:'_a2無此圖',area:'雲紋省府鐵衣司省衙'}},when:'hour:7-21',whenText:'白天',
 join:'到雲紋省府的人',stances:['和秦末交朋友','問出鯰魚後門','追問退出方法','回嗆李懷義','和李懷義和解'],
 start:'a2_抵雲紋',def:'',defText:'楊凌在雲紋省府結識了玩家秦末，也被死人谷的李懷義當眾質疑沒資格去水麒麟洞。'});
DB.dialog('a2_抵雲紋',`
# start
! call a2Sync
旁白：雲紋省府鐵衣司省衙。治安處一處主事陸雲琛親自出來迎接，下六品的氣勢壓得院子裡的人都不敢大聲說話。
陸雲琛：長河來的？一路辛苦。行宮那邊的規矩，過兩天再說。先安頓下來。
旁白：院子角落擺著一張桌子，一個瘦高的年輕玩家坐在後面，跟幾個人低聲說話，不時收下別人遞來的銀子。
秦末：新來的？我叫秦末，排行榜上也有我一號。要打聽什麼找我，孝敬隨意。
-> qmenu
# qmenu
? 孝敬秦末一百兩，交個朋友 [?!flag:_a2孝敬,money>=100000] {money -100000; fav 秦末 +20; flag _a2孝敬} -> q1
? 請秦末喝酒 [?!flag:知曉後門] -> drink
? 問他：在神域死了，會怎樣？ [?!flag:_a2問死] -> die
? 再問：那要怎麼離開神域？ [?flag:_a2問死,!flag:追問現實] -> out
? 跟秦末說，往後就是朋友了 [?fav:秦末>=40,!flag:秦末=隨從] -> follow
? 夠了 -> li
# q1
秦末：（把銀子收進袖子）爽快！你想問什麼？
-> qmenu
# drink
旁白：三杯下肚，秦末的話就多了起來。
秦末：我跟你說，天元河鯰魚灣有條大鯰魚，比船還大。我被牠一口吞了下去——醒來的時候，人在一片冰雪地裡。
秦末：後來我才知道，那裡就是水麒麟洞的後門。鯰魚灣往下游三里，有個冰窟。出口在一個寒潭……我是從那裡爬出來的。
! flag 知曉後門=1; fav 秦末 +15
-> qmenu
# die
! flag _a2問死
秦末：（笑容收了）死了就是真死。我親眼看過。別信那些「死了就能回去」的鬼話。
-> qmenu
# out
秦末：（苦笑）怎麼出去？我比你更想知道。誰告訴你死了能回去，你就離他遠一點。
! flag 追問現實=1; fav 秦末 +5
-> qmenu
# follow
秦末：跟你交朋友？……行啊，榜一的朋友，說出去也有面子。不過那個洞我是不進的，爬出來過一次，夠了。
! flag 秦末=隨從; fav 秦末 +10
-> qmenu
# li
@if flag:戴懷瑾=生 -> lifine
@if flag:戴懷瑾驗屍=死人谷 -> lifine
旁白：院子另一頭，一個穿灰袍的死人谷弟子冷冷地開了口。
李懷義：鐵衣司這次塞進來的新人，八品都沒滿吧？水麒麟洞是去送死的地方，不是讓人鍍金的。
旁白：好幾個人的目光都落到了你身上。
? 回嗆：你行你上 -> lifight
? 送他一盒藥材（五十兩），賠個笑臉 [money>=50000] {money -50000} -> lipeace
? 不理他 -> end
# lifight
我：死人谷這麼會說話，怎麼戴懷瑾死的時候，一個人都沒去溫府街尾？
李懷義：（臉色一下子白了）……你給我記住。
! flag 李懷義=敵; fav 李懷義 -20
-> end
# lipeace
旁白：你讓人送了一盒上好的藥材到李懷義房裡。第二天他見了你，點了點頭，算是打過招呼。行宮比武時，他不會找你的麻煩。
! flag 李懷義=和; fav 李懷義 +20
-> end
# lifine
旁白：死人谷的李懷義也在院子裡。他看了你一眼，朝你拱了拱手。
李懷義：戴師兄的事，死人谷記著。洞裡要是遇上麻煩，可以來找我。
! fav 李懷義 +10
`);

/* ═══ 自動推進：錯過的段落照預設、限期、結案、結局（畫面空下來時才跑）═══ */
let busy=0;
async function tick(){if(!G||!G.flags||busy||!free())return;busy=1;try{
 const d=day(),h=hr();
 /* P2E04a：錯過午時的西郊 → 預設，接溫府宴；錯過晚上的溫府宴 → 預設，節點完成 */
 if(Ev.st('P2E04a').s=='待發生'){const k=stg('P2E04a'),a=t0('P2E04a');
  if(k=='04b'&&(d>a+1||d==a+1&&h>=15)){news(ylDead()?'溫空懸在西山山道遇伏，中了兩箭，被趕到的雲若救下。':'溫空懸在西山山道遇伏。楊凌衝進火圈，斬斷了幾個匪徒的手臂，把他救了出來。');World.set('_a2段:P2E04a','04c');if(invited())World.set('溫府可進',1);hold('P2E04a')}
  else if(k=='04c'&&d>a+1){news(ylDead()?'溫府宴後，死人谷的戴懷瑾在街尾被人一拳打死。':'溫府宴上，楊凌聞出捕頭崔濤身上的火油味。宴後不到一刻鐘，死人谷的戴懷瑾就在街尾被人一拳打死。');World.npcSet('戴懷瑾','dead');Fx.run('quest P2E04查案 stage 1');finish('P2E04a',a+1);if(!F('_a2經驗04a')){World.set('_a2經驗04a',1);Fx.run('exp 4h 主線')}}
  /* 陪溫遊要過人的：第 2 天午時溫遊派人來求救 */
  else if(k=='04b'&&d==a+1&&h>=11&&h<15&&F('_a2陪溫遊')&&!F('_a2求救')&&G.map!=m04b()){World.set('_a2求救',1);
   const c=await UI.ask('西山求救','<p>一個世子幫的少年滿身是血地衝過來：「溫主事……溫主事在西山山道遇伏了！少爺叫我來找您，求您快去！」</p>',[['馬上趕去',1],['來不及了',0]]);if(c){await go(m04b(),900);later('P2E04a')}}}
 /* P2E04d：開始後 3 天內沒夜探 → 照預設 */
 if(Ev.st('P2E04d').s=='待發生'&&stg('P2E04d')&&d>t0('P2E04d')+2&&h>=5){await Ev.skip('P2E04d');const s=Ev.st('P2E04d');s.day=Math.max(t0('P2E04d')+2,Ev.due(DB.T.event['P2E04d'])||0);Ev.check(false)}
 /* 落網後的後果 */
 if(Ev.isDone('P2E04d')&&!F('_a2落網處理')&&Ev.st('P2E04d').day<=d)await DB.T.hook.a2Fallout();
 /* P2E04e：第 3 天沒上山 → 楊凌／雲若上山；第 5 天結案 */
 const se=Ev.st('P2E04e');if(se.s=='待發生'){const k=stg('P2E04e'),a=e4a();
  if(k=='shanhe'&&d>a+2){news(ylDead()?'雲若帶人上了山河宗，梁嶽交出了何秋白。':'楊凌一個人上了山河宗，梁嶽交出了何秋白。');World.set('何秋白落網',1);World.set('_a2段:P2E04e','close');hold('P2E04e')}
  else if(k&&d>=a+4&&h>=8){await DB.T.hook.a2Close();finish('P2E04e',a+4)}
  else if(!k){const du=Ev.due(DB.T.event['P2E04e']);if(du!=null&&d>=du+4&&h>=8)await Ev.skip('P2E04e')}}
}catch(e){console.error('ev2_a 自動推進',e)}finally{busy=0}}
setInterval(tick,1500);
/* 只有當天的支線（P2E02、P2E05 楊凌版）：過了當天就照預設 */
DB.on('day',d=>{if(!G)return;for(const[id,span]of[['P2E02',0],['P2E05',1],['P2E07',1]]){const e=DB.T.event[id];if(!e||Ev.isDone(id))continue;const s=Ev.st(id).s;if(s=='進行中')continue;const du=Ev.due(e);if(du==null||d<=du+span)continue;Ev.skip(id,'過期')}
 const a=DB.T.event['P2E07-抵雲紋'];if(a&&!Ev.isDone('P2E07-抵雲紋')&&Ev.isDone('P2E08')&&Ev.st('P2E07-抵雲紋').s!='進行中')Ev.skip('P2E07-抵雲紋','錯過')});
/* 限時（使用者 2026-12-06 任務改法）：這三件過了期限就照預設發展，列在「限時」；抵雲紋沒有日期，等主線「行宮比武」結束就沒了 */
for(const[id,span]of[['P2E02',0],['P2E05',1],['P2E07',1]]){const e=DB.T.event[id];if(e)e.stale=span}
if(DB.T.event['P2E07-抵雲紋'])DB.T.event['P2E07-抵雲紋'].note='主線「行宮比武」結束後就沒了';
/* 走進地圖時立刻檢查一次（不用等整點）：P2E02、P2E05 這種「人在那裡才開始」的支線 */
DB.on('enter',()=>{if(!G)return;for(const id of['P2E02','P2E05']){const e=DB.T.event[id];if(e&&Ev.st(id).s=='未到'&&Ev.due(e)!=null&&day()>=Ev.due(e)){Ev.check(false);break}}});
window.EvA2={gong,ylDead,stg,t0};
})();
