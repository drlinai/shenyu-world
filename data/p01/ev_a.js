'use strict';
/* ═══ 第 1 期・主線 A：開服～吳缺攤牌（P1E01～P1E04） ═══
   設計書 c02：1.2.0 節點表、1.2.1 事件總表、1.4.1、1.6 P1E01／P1E02／P1E04、1.8.1、1.10 示例五、1.12.2。
   事件 id 照設計書（P1E01-a…）；階段結果另寫在 P1E01a、P1E01b、P1E01c、P1E01e 旗標，最新的立場寫在 P1E01（設計書的關鍵旗標）。

   這個檔案登記的事件：
     P1E01-a-王叔   訪客：第 7 天傍晚王叔提醒（取代舊範例 V王叔警告）
     P1E01-a        支線 big：五哥勒索（4 級出現，出現後最多等 3 天）
     P1E01-b        支線 big：張偉告密、五哥要打斷手臂（被看見加班的隔天、五哥上門之後；加班被看見才有）
     P1E01-c        小機緣：1 號礦洞伏擊（第 13 天，一天；楊凌當天拿走）
     P1E02-a        公告：張豪被吳監事打倒（第 14 天，人在礦區）
     P1E02-告示州府／P1E02-告示亭江／P1E02-慧能下山   其他出生地得知 P1E02
     P1E02-b        小機緣：5 號礦洞礦蟲群與經書（第 15～16 天；楊凌第 16 天拿走）
     P1E02          世界主線節點：經書失竊・慧能搜礦（7 級出現）
     P1E01-d        公告：王敬開挖 1 號礦洞（P1E02 後第 3 天）
     P1N-救援小組   公告：陳國慶等人入遊（P1E02 後第 9 天）
     P1E04          支線 big：林國梁搶礦（P1E02 後第 11 天上午，只有當天）
     P1E01-e-邀約   訪客：吳缺點名帶替死鬼進城（P1E02 後第 10 天）
     P1E01-e        世界主線節點：吳缺攤牌（P1E02 後第 12 天，只有替死鬼參加）
     P1E01-f        公告：李執事查帳（P1E01-e 後第 2 天）＋殺了吳缺的人會被叫去問話（P1E01-f-查問）
   不做（別人負責）：P1E03 首位 10 級、排行榜、楊凌曲線（系統）；P1Q02 張偉瀕死、P1Q01 王叔、P1Q19 楊家（支線）；
     苦覺寺隨行（勢力主線）；楊凌上榜公告（P1E01-e 後第 1 天，排行榜）。 */
(()=>{
/* ── 小工具 ── */
const F=()=>G.flags;
const yangDead=()=>{const f=F();return f['楊凌']=='死'||!!f['楊凌死']};
/* 這張圖（或它的父圖）屬於哪一區 */
const rgOf=k=>{for(let i=0;i<6&&k&&MAP[k];i++){if(MAP[k].rg)return MAP[k].rg;k=MAP[k].par}return null};
const inMine=k=>rgOf(k||(G&&G.map))=='青山礦區';
const p1eDay=()=>{const s=G.ev['P1E02'];return s&&Ev.isDone('P1E02')?s.day:null};
const news=(t,ch='傳聞')=>Ev.news(t,ch);

/* ═══ 物品、功法、敵人、戰鬥 ═══ */
DB.item({id:'jgjing',name:'《金剛明王功》經書',price:0,desc:'封皮發黃的經書，油布包著。苦覺寺正在找它。力量、精神都到 10 才參悟得了；參悟後書會化成光消失。',use:{fx:'call p1Book'}});
DB.item({id:'kuangjing',name:'火晶岩礦精',price:100000,desc:'拳頭大的火晶岩礦精，透著紅光。可以賣，也可以送人。'});
DB.item({id:'zhangce',name:'吳缺的帳冊',price:0,desc:'哪天、多少斤火晶岩、交給誰，一筆一筆記得清清楚楚。交給官府是大功一件。'});
DB.item({id:'huoba',name:'火把',price:10,desc:'浸了油的火把。礦洞裡照明，也能用來嚇退蟲獸。'});
DB.shop({id:'bing',items:['huoba']});
S('k_zhangtui','張家腿法',{t:'腿',pw:1.7,cd:2,push:1,fx:'fist',d:'張家的腿法，一腿掃出，勢大力沉。'});
DB.art({id:'張家腿法',name:'張家腿法',tier:'三流',type:'武技',sub:'腿',req:'agi>=6',boost:{agi:[3,6,12,18,30]},skill:'k_zhangtui',desc:'「囚人屠」張豪的家傳腿法。'});
/* 數值照設計書 1.3.2、1.6（舊範例的五哥、礦賊比設計書強，這裡改回設計書數值） */
DB.enemy({id:'五哥',name:'五哥',look:'wu5',str:7,agi:3,spi:2,hp:70,exp:300,skills:['e_hit','e_roar']});
DB.enemy({id:'礦賊',name:'礦賊',look:'礦賊',str:7,agi:5,hp:75,exp:160,skills:['e_hit','e_cut']});
DB.enemy({id:'吳缺',name:'吳缺',look:'富商',str:20,agi:8,spi:3,hp:120,exp:1500,skills:['k_heihu','e_hit'],boss:1});   // 力 12，運功（黑虎拳）後 20（使用者 2026-12-06 等級總表：原本 24，調到 10 級打得過）
DB.enemy({id:'蒙面護衛',name:'蒙面護衛',look:'thug',str:11,agi:6,hp:110,exp:320,skills:['e_hit','e_cut']});
DB.enemy({id:'礦蟲群',name:'礦蟲群',look:'scorp',str:9,agi:6,hp:120,exp:250,skills:['e_sting'],kind:'beast'});
DB.enemy({id:'土著礦工',name:'土著礦工',look:'thug',str:8,agi:5,hp:80,exp:100,skills:['e_hit']});
DB.enemy({id:'搶礦玩家',name:'搶礦的玩家',look:'m1',str:5,agi:5,hp:50,exp:60,skills:['e_hit']});
const DIE='flag _死=1';   // 設計書裡會死的戰鬥：戰鬥本身不致命，輸了由對話接 ending（死亡結局的文字）
DB.battle({id:'P1E01-a_反抗',title:'五哥勒索：拒絕',enemies:['五哥手下','五哥手下'],lethal:false,flee:false,loseText:'你被打倒在礦渣裡。醒來時，身上的礦全沒了。'});
DB.battle({id:'P1E01-b_打手',title:'五哥要打斷你的手',enemies:['五哥手下','五哥手下'],lethal:false,flee:false,loseText:'你被按在泥地裡，左臂一陣劇痛，眼前一黑。'});
DB.battle({id:'P1E01-c_伏擊',title:'1 號礦洞伏擊',enemies:['礦賊','礦賊','礦賊','礦賊','五哥'],lethal:false,flee:true,fleeFx:'flag _逃=1',lose:DIE,loseText:'黑暗裡不知道從哪裡捅來一刀。'});
DB.battle({id:'P1E01-c_助楊凌',title:'1 號礦洞：幫楊凌',enemies:['礦賊','礦賊','五哥'],lethal:false,flee:true,fleeFx:'flag _逃=1',loseText:'你被一棍砸倒。迷迷糊糊中，聽見刀子入肉的聲音。'});
DB.battle({id:'P1E01-c_活口',title:'假意入夥：抓活口',enemies:['礦賊','礦賊'],lethal:false,flee:false,lose:DIE,loseText:'你一個人打不過兩個。'});
DB.battle({id:'P1E02-b_卡口',title:'守卡口：礦蟲群',enemies:['礦蟲群','礦蟲群'],lethal:false,flee:true,fleeFx:'flag _逃=1',lose:DIE,loseText:'黑色的潮水漫過了窄道。',H:5});
DB.battle({id:'P1E01-e_馬車',title:'馬車裡的生死鬥',enemies:['吳缺','蒙面護衛'],lethal:false,flee:false,lose:DIE,loseText:'車廂太窄，躲無可躲。',W:7,H:5});
DB.battle({id:'P1E04_搶礦',title:'搶礦：六對十的群毆',enemies:['土著礦工','土著礦工','土著礦工'],lethal:false,flee:true,loseText:'你被一群礦工按在地上揍了一頓。'});
DB.battle({id:'P1E04_護土著',title:'護著土著礦工',enemies:['搶礦玩家','搶礦玩家','搶礦玩家'],lethal:false,flee:true,loseText:'雙拳難敵四手。'});

/* ═══ NPC 作息補充（DB.npc 會合併；這裡登記的作息優先）═══ */
const p02on=()=>{const s=(G.ev['P1E02']||{}).s;return s=='待發生'||s=='進行中'};
DB.npc({id:'慧能',sched:[{h:[6,18],map:'vein',x:1500,cond:p02on}]});
DB.npc({id:'王敬',sched:[{h:[6,18],map:'vein',x:1680,cond:p02on}]});

/* ═══ 地圖互動點 ═══ */
const zhOk=()=>!!G.flags.張豪被抓&&!G.flags.張豪死&&!G.flags.張豪落網&&!Ev.isDone('P1E02')&&(G.ev['P1E02']||{}).s!='進行中';
const buryOk=w=>()=>Inv.count('jgjing')>0||(F().經書處置=='埋書'&&F().經書埋處==w&&!F().經書被挖);
DB.map({id:'qs1',points:[{x:700,label:'柴房',prop:'crate',act:'d_P1E02_柴房',cond:zhOk}]});
DB.map({id:'cave1',points:[{x:1500,label:'廢坑',prop:'crate',act:'call p1Bury 1號',cond:buryOk('1號')}]});
DB.map({id:'cave5',points:[{x:1500,label:'碎石堆',prop:'crate',act:'call p1Bury 5號',cond:buryOk('5號')}]});

/* ═══ 掛勾 ═══ */
/* 對話開頭呼叫：把要判斷的狀態算成暫存旗標（_開頭） */
DB.hook('p1Sync',()=>{const f=F();f._楊凌死=yangDead()?1:0;f._哥姐=G.p.sex=='女'?'姐':'哥';
 f._礦賊=(f.P1E01=='礦賊'||f.P1E01c=='礦賊')?1:0;
 f._五哥目標=(f.五哥記仇||f.P1E01a=='反抗'||f.新人稅=='不交'||Inv.count('ore')>=15)?1:0;
 const lv=Ev.curve('楊凌');f._楊凌等級=lv==null?'？':lv});
/* 給夠升 n 級的經驗（10 級沒轉職會照規則存起來） */
DB.hook('p1Lv',n=>{n=+n||1;const p=G.p;let s=Math.max(0,Pl.need(p.lv)-p.exp);for(let i=1;i<n;i++)s+=Pl.need(p.lv+i);Pl.gainExp(s,'任務')});
/* 黑暗中被偷襲：第一擊兩倍（扣生命上限兩成） */
DB.hook('p1Ambush',()=>{const p=G.p,d=Math.round(Pl.hpMax()*.2);p.hp=Math.max(1,p.hp-d);UI.toast(`黑暗中挨了一記偷襲：生命 −${d}`);UI.hud()});
DB.hook('p1Rumor',(ch,...w)=>{w=w.filter(x=>typeof x=='string');news(Txt.fill(w.join(' ')),ch)});
DB.hook('p1Mark',k=>{F()['_'+k]=G.cal.day});
/* 鐵衣司功勞：已是成員直接加貢獻，否則先記著（入職時給勢力代理讀） */
DB.hook('p1Gong',n=>{n=+n||0;if(typeof Fac!='undefined'&&Fac.member('鐵衣司'))DB.T.hook.facContrib('鐵衣司',n,'吳缺案');else{World.set('鐵衣司功勞',(+World.flag('鐵衣司功勞')||0)+n);UI.toast(`記下功勞 ${n}（加入鐵衣司後算數）`,'gold')}});
/* 黑虎拳心得：殺吳缺時見過黑虎拳，熟練度 +100；還沒學就先記著 */
DB.hook('p1HeiHu',()=>{if(G.p.arts['黑虎拳'])Arts.gain('黑虎拳',100);else{World.set('黑虎拳心得',100);UI.toast('你記下了吳缺的拳路（學會黑虎拳時熟練度 +100）','gold')}});
DB.hook('p1Feed',()=>{if(Inv.take('bing'))0;else Inv.take('noodle');World.addFav('張豪',10)});
/* 吳缺替人辦戶籍（5 兩）：替死鬼的條件之一 */
DB.hook('p1WuHuji',()=>{if(G.p.id&&G.p.id!='流民')return;if(G.p.money<5000)return;Pl.money(-5000);Inv.give('yujian',1,true);G.p.id='青山城戶籍';World.set('戶籍',1);World.set('戶籍日',G.cal.day);World.set('吳缺戶籍',1);World.mem('吳缺','替你辦過戶籍');UI.hud()});
/* 經書：行囊裡使用，或對話裡 call p1Book now */
DB.hook('p1Book',async mode=>{const fromItem=mode!=='now',back=()=>{if(fromItem)Inv.give('jgjing',1)};
 if(!(Pl.st('str')>=10&&Pl.st('spi')>=10)){await UI.ask('金剛明王功','<p>書上的字你都認得，連起來卻一句也看不懂。</p><p class="mut">要力量、精神都到 10 才參悟得了。</p>',[['收起來',1]]);back();return}
 const inn=Arts.inner();if(inn&&!G.p.arts['金剛明王功']){await UI.ask('金剛明王功',`<p>你已經在修「${inn.d.name}」。早期一次只能修一門內功。</p>`,[['收起來',1]]);back();return}
 const c=await UI.ask('參悟經書','<p>參悟之後，經書會化成光消失，再也拿不出來。確定要參悟嗎？</p>',[['參悟',1],['再想想',0]]);if(!c){back();return}
 if(!fromItem)Inv.take('jgjing');Arts.learnNow('金剛明王功');const f=F();
 if(Ev.isDone('P1E02'))f.金剛明王功持有者='玩家';else f.經書處置='私學';
 await UI.ask('金剛明王功','<p>書頁上的字一個接一個亮起來，化成細細的金光，鑽進你的眉心。</p><p>等你回過神，手裡只剩一層薄薄的灰。</p>',[['……',1]])});
/* 埋經書、挖回來（1 號、5 號礦洞） */
DB.hook('p1Bury',async w=>{const f=F();
 if(Inv.count('jgjing')){const c=await UI.ask('埋東西',`<p>碎石底下可以挖個坑。要把經書埋在${w}礦洞嗎？</p><p class="mut">慧能搜身時就搜不到了。</p>`,[['埋起來',1],['算了',0]]);if(!c)return;
  Inv.take('jgjing');f.經書處置='埋書';f.經書埋處=w;Clock.advance(20,'埋東西');UI.toast('你把經書用油布包好，埋進碎石底下','gold');Ex.dirty();return}
 if(f.經書處置=='埋書'&&f.經書埋處==w&&!f.經書被挖){const c=await UI.ask('埋東西','<p>你埋經書的地方還在。要挖出來嗎？</p>',[['挖出來',1],['算了',0]]);if(!c)return;
  Inv.give('jgjing',1,true);if(!Ev.isDone('P1E02')){delete f.經書處置;delete f.經書埋處}else f.經書埋處='身上';Ex.dirty()}});

/* ── P1E01-c：楊凌照原樣殺了五哥一夥（錯過、被搶、玩家沒插手時） ── */
DB.hook('p1E01cMiss',()=>{const f=F();if(f.五哥死)return;
 if(yangDead()){f.P1E01c=f.P1E01c||'無人';news('1 號礦洞又有個礦工進去就沒出來。五哥那伙人倒是天天喝得醉醺醺的。');return}
 f.五哥死=1;f.五哥屍體='埋';f.五哥伏擊='楊凌';f.P1E01c=f.P1E01c||'楊凌';World.npcSet('五哥','dead');
 news('五哥和他那幾個手下，從 1 號礦洞進去以後就再也沒出來過。')});

/* ── P1E02 結算：立場、經書下落、張豪 ── */
function settle02(attended){const f=F(),d=f.經書處置;let st,holder;
 if(d=='私學'){st='私學';holder='玩家'}
 else if(d=='埋書'||(!attended&&Inv.count('jgjing'))){st='埋書';holder='玩家';f.經書處置='埋書';if(!f.經書埋處)f.經書埋處='身上'}
 else if(d=='吳缺'){st='吳缺';holder='戎族'}
 else if(d=='山河宗'){st='山河宗';holder='山河宗'}
 else if(d=='歸還'||d=='被搜'){st='歸還';holder='苦覺寺'}
 else if(d=='栽贓'){st='栽贓';holder='苦覺寺'}
 else{st=f.救張豪?'救張豪':'預設';holder=yangDead()?'苦覺寺':'楊凌'}
 f.P1E02=st;f.金剛明王功持有者=holder;if(holder=='楊凌')f.楊凌參悟=1;
 if(!f.救張豪&&!f.張豪落網){f.張豪死=1;World.npcSet('張豪','dead')}
 return{st,holder}}
DB.hook('p1E02Settle',()=>{settle02(true)});
DB.hook('p1E02Def',()=>{const f=F(),gone=f.張豪落網||(f.張豪死&&!f.張豪被抓),r=settle02(false);let t=gone?'你沒去火晶岩礦。聽說苦覺寺的慧能和尚帶著山河宗的人，把上千個礦工一個個搜了身，什麼也沒搜到。':'你沒去火晶岩礦。聽說苦覺寺的慧能和尚帶著山河宗的人，把上千個礦工一個個搜了身，什麼也沒搜到。當天夜裡，關在柴房裡的張豪死了。';
 if(gone){f._P1E02文=t;return}
 if(f.救張豪)t='你沒去火晶岩礦。聽說苦覺寺的慧能和尚把礦工一個個搜了身，什麼也沒搜到；關在柴房的張豪前一晚跑了，慧能的臉色難看得嚇人。';
 else if(r.holder=='苦覺寺'&&!f.經書處置)t='你沒去火晶岩礦。聽說慧能和尚搜了一整天沒搜到，夜裡在柴房審了張豪一個時辰，第二天親自下了 5 號礦洞，帶著一部經書回山。張豪死在柴房裡。';
 f._P1E02文=t});

/* ── P1E01-d：王敬開挖 1 號礦洞 ── */
DB.hook('p1E01d',()=>{const f=F(),L=[];
 if(f.經書處置=='埋書'&&f.經書埋處=='1號'&&!f.經書被挖){f.經書被挖=1;f.P1E02='山河宗';f.金剛明王功持有者='山河宗';L.push('王敬的人在 1 號礦洞的廢坑裡挖出一個油布包，裡面是一本經書，當天就送去了山河宗。')}
 if(!f.五哥死){f.五哥死=1;f.五哥屍體='出土';World.npcSet('五哥','dead');L.push('廢坑裡還挖出了五哥的屍體，脖子上一道勒痕。礦上的人都說，五哥是得罪了不該得罪的人。')}
 else if(f.五哥屍體=='埋'){f.五哥屍體='出土';L.push('廢坑裡挖出了五哥一夥五具屍體。山河宗派人來查，問了一圈，沒有結果。')}
 else if(f.五哥屍體=='發現')L.push('五哥那伙人的案子還沒查清，王敬乾脆讓人把整個 1 號礦洞翻了一遍，說是要找新礦脈。');
 for(const t of L)news(t)});

/* ── P1E01-e：吳缺選替死鬼（使用者 2026-12-07 天數間隔改 1 天：P1E02 後第 1 天、你到了邀約的等級就決定；邀約後天攤牌）── */
function scapeChk(d){const f=F(),b=p1eDay(),e=DB.T.event['P1E01-e-邀約'];if(b!=null&&d-b>=1&&!f.吳缺替死鬼&&G.p.lv>=((e&&e.lv)||10))pickScapegoat()}
DB.on('hour',d=>{if(G)scapeChk(d)});
function pickScapegoat(){const f=F(),p=G.p;
 const c1=(p.oreTotal||0)>=22*G.cal.day;                         // 上交量排名第一（楊凌每天約交 22 兩，原創換算）
 const c2=!!f.楊家子弟||(f.P1Q19&&f.P1Q19!='否認');               // 被牛管事懷疑是楊家子弟（P1Q19）
 const c3=!!f.吳缺戶籍;                                           // 向吳缺買過戶籍
 f.吳缺替死鬼=(c1&&c2&&c3)||f.P1E01=='礦賊'||f.P1E01c=='礦賊'?'玩家':yangDead()?'其他':'楊凌'}
DB.hook('p1E01eDef',()=>{const f=F();const was=f.吳缺替死鬼=='玩家';f.P1E01e=f.P1E01e||'預設';let t,pre=was?'你沒有去吳監事的院子。聽說他等了半天，換了別人上車。':'';
 if(yangDead()){f.吳缺生死='活';if(!was)f.吳缺替死鬼='其他';t='吳監事帶著一個礦工坐馬車進城，那個礦工再也沒回來。幾天後府衙貼出告示：礦賊頭領畏罪潛逃，已被監事當場正法。'}
 else{if(was)f.吳缺替死鬼='楊凌';
  if(f.金剛明王功持有者&&f.金剛明王功持有者!='楊凌'){f.吳缺生死='活';f.吳缺北逃=1;World.npcSet('吳缺','move','北方');t='吳監事帶楊凌進城，半路上馬車裡打了起來。楊凌跳車逃回礦場，說吳監事就是偷火晶岩的大礦賊。牛管事連夜去山河宗告發，吳監事卻搶先一步跑了，聽說往北邊去了。'}
  else{f.吳缺生死='死';f.吳缺死=1;World.npcSet('吳缺','dead');t='吳監事帶著楊凌坐馬車進城，之後就沒了消息。楊凌一個人回來，說監事大人半路下車，自己有事走了。礦上有人小聲說：吳監事失蹤了。'}}
 f._P1E01e文=pre+t});

/* ── P1E01-f：李執事查帳 ── */
/* 李執事剛到當天的消息：不寫「查了三天」這種還沒發生的結果；吳缺往北逃的另寫（巡查 2026-12-08） */
DB.hook('p1E01f',()=>{const f=F(),s=f.吳缺生死;news(s=='死'?'李執事封了吳監事的帳房，帶人一本一本地翻。牛管事暫時代管火晶岩礦。':s=='獄'?'吳監事的帳冊早就在鐵衣司手上，李執事白跑了一趟，臉色很難看。':f.吳缺北逃?'吳監事人不見了，聽說往北邊跑了。李執事只好封了他的帳房，帶人一本一本地翻。':'吳監事親自陪著李執事查帳。帳做得滴水不漏，看樣子查不出什麼。')});

/* ── P1E04 預設：楊凌調停 ── */
DB.hook('p1E04Def',()=>{const f=F();f.P1E04='預設';
 if(yangDead()){World.set('救援小組傷亡',(+f.救援小組傷亡||0)+1);f._P1E04文='聽說礦脈東頭出了人命：一群玩家跟著林國梁去搶土著礦工的礦，被打得頭破血流。混亂中一個救援小組的隊員被鎬子砸中，再也沒起來。'}
 else f._P1E04文='聽說礦脈東頭差點出人命：一群玩家跟著林國梁去搶土著礦工的礦，被打得頭破血流。最後是楊凌賠了一兩銀子，照規矩給老礦工道歉，再一人一巴掌甩在林國梁和吳萌臉上，才把事情壓下來。'});

/* ═══ 世界掛勾 ═══ */
/* 過了時限的支線事件：照預設結果（defIf 不成立的就當沒發生） */
const STALE=[{id:'P1E01-a',span:3,defIf:()=>G.p.birth=='礦區'||!!F().礦區早到},{id:'P1E01-b',span:1,defIf:'flag:加班被看見'},{id:'P1E04',span:0}];
DB.on('day',d=>{if(!G)return;const f=F();
 if(wuGone()&&!Ev.isDone('P1E01-b')&&Ev.st('P1E01-b').s!='進行中')Ev.skip('P1E01-b','五哥不在了');
 /* 五哥死了：勒索這件事就不會發生，悄悄收掉（不發「你沒有參加」的傳聞） */
 if(f.五哥死&&!Ev.isDone('P1E01-a')&&Ev.st('P1E01-a').s!='進行中'){const s=Ev.st('P1E01-a');s.s='自動';s.day=d}
 for(const o of STALE){const e=DB.T.event[o.id];if(!e||Ev.isDone(o.id))continue;const s=Ev.st(o.id).s;if(s=='進行中')continue;const du=Ev.due(e);if(du==null||d<=du+o.span)continue;if(!o.defIf||Cond.ok(o.defIf))Ev.skip(o.id,'過期')}
 /* 半夜偷偷加班：每晚 20% 被看見（五哥死前、張偉告密之前） */
 if((f.夜裡加班||f.新人稅=='加班')&&!f.五哥死&&!f.加班被看見&&!['完成','放棄','自動','進行中'].includes((G.ev['P1E01-b']||{}).s)&&Math.random()<.2){if(f.張偉線!='死'&&World.fav('張偉')>=40)f.張偉猶豫=1;else{f.加班被看見=1;f._加班被看見日=d}}
 /* 五哥的屍體留在洞裡：隔天就被發現 */
 if(f.五哥屍體=='留'&&f._屍留日!=null&&d>f._屍留日){f.五哥屍體='發現';news('礦工在 1 號礦洞裡發現了五哥一夥的屍體。山河宗派人來問話，礦上人心惶惶。')}
 /* 舉報五哥：吳缺放他「逃走」，再滅口 */
 if(f.五哥逃&&!f.五哥死&&d>=+f.五哥逃+2){f.五哥死=1;f.五哥屍體='埋';World.npcSet('五哥','dead');news('五哥好幾天沒露面了。有人說他逃出了礦場，也有人看見吳監事的護衛半夜扛著麻袋往 1 號礦洞走。')}
 /* P1E02 後第 10 天：楊凌買戶籍（只寫進世界狀態）、吳缺選定替死鬼 */
 const b=p1eDay();if(b!=null&&d-b>=10&&!f.楊凌戶籍&&!yangDead())f.楊凌戶籍=1;scapeChk(d)
 /* 跳車逃走 10 天後，吳缺另找替死鬼 */
 if(f.P1E01e=='逃'&&f._逃日!=null&&d>=+f._逃日+10&&!f._另找){f._另找=1;news('聽說吳監事又帶了一個礦工進城。那個人再也沒回來。')}});
/* 半夜在礦區掛機挖礦：有機會被五哥的人看見 */
DB.on('hour',(d,h)=>{if(!G)return;const f=F();if(f.五哥死||f.加班被看見||Ev.isDone('P1E01-b')||d<2)return;
 if((h>=20||h<4)&&G.idle&&G.idle.kind=='mine'&&inMine()&&Math.random()<.06){if(f.張偉線!='死'&&World.fav('張偉')>=40)f.張偉猶豫=1;else{f.加班被看見=1;f._加班被看見日=d}}});
DB.on('enter',(id,was)=>{if(!G)return;const f=F();
 /* 五哥上門（P1E01-a）以前就到了礦場 */if(inMine(id)&&((G.ev['P1E01-a']||{}).s||'未到')=='未到')f.礦區早到=1;
 /* 第 13 天走進 1 號礦洞：伏擊自動開始 */
 if(id=='cave1'&&Ev.cstate('P1E01-c')=='開放')setTimeout(()=>{if(G&&G.map=='cave1'&&!Ev.running&&!Ex.busy&&!UI.modal()&&Ev.cstate('P1E01-c')=='開放')Ev.startChance('P1E01-c')},1500);
 if(id=='cave5'&&G.p.hp<34)UI.toast('警告：礦蟲一螫就是三十多點生命。你現在生命不到 34，往裡走可能會沒命。記得帶解毒丸。','gold');
 /* 府衙通緝（跳車逃走、放走張豪）：青山城進不去 */
 /* 撤銷（使用者 2026-12-07）：繳罰銀 50 兩給鐵衣司。被通緝時進不了城、走不到城裡的鐵衣司，所以在城門口由守門的鐵衣司捕快收 */
 if(f.府衙海捕&&!Ev.running&&was&&rgOf(id)=='青山城'&&rgOf(was)!='青山城')setTimeout(async()=>{const c=await UI.ask('通緝令','<p>城門口貼著你的畫像，守門的捕快盯著每一個進城的人。</p><p class="mut">守門的鐵衣司捕快說：通緝可以撤銷，繳罰銀 50 兩。</p>',[['繳罰銀 50 兩，撤銷通緝'+(G.p.money<50000?'（錢不夠）':''),2,G.p.money<50000],['退回去',1]]);
  if(c==2&&G.p.money>=50000){G.p.money-=50000;f.府衙海捕=0;f.通緝撤銷=G.cal.day;UI.hud();UI.toast('繳了 50 兩罰銀，青山城撤掉了你的通緝令','gold');return}Ex.fade(()=>Ex.enter(was,300))},400)});
/* 吳缺同黨：每月初一 100 兩 */
DB.on('month',()=>{if(!G)return;const f=F();if(f.P1E01=='吳缺同黨'&&f.吳缺生死=='活'&&!f.吳缺落網&&!f.吳缺北逃){Pl.money(100000);news('吳監事的人悄悄塞給你一包銀子：一百兩。','私信')}});

/* ═══ 事件 ═══ */
/* 五哥已經死了就不會上門（巡查 2026-12-08：楊凌先進 1 號礦洞時，死掉的五哥還來勒索） */
const P1E01a_req=()=>(G.p.birth=='礦區'||!!F().礦區早到)&&inMine()&&!F().五哥死;
DB.event({id:'P1E01-a-王叔',kind:'visit',day:7,hour:18,late:0,req:()=>(G.p.birth=='礦區'||!!F().礦區早到)&&inMine()&&!F().王叔失蹤&&!/完成|自動|放棄|進行中/.test((G.ev['P1E01-a']||{}).s||''),start:'d_P1E01a_王叔'});/* 預告刪掉以後（使用者 2026-12-07）：王叔在五哥前一級來提醒（lv.js 3 級）；五哥已經找過你就不來了 */
DB.event({id:'P1E01-a',kind:'big',line:'支線',name:'五哥勒索',day:8,req:P1E01a_req,
 where:{map:'vein',npc:'五哥',x:2300,area:'火晶岩礦脈'},when:'hour:6-18',whenText:'白天（卯時到酉時）',
 join:'礦區出生，或五哥上門以前就來到礦場',stances:['交出一半（順從）','表面順從、暗中加班','拒絕，動手'],
 start:'d_P1E01a',def:'flag P1E01a=避開; flag 五哥記仇',defText:'你這幾天都沒在礦脈露面，五哥的人撲了個空，放話說「躲得了初一，躲不過十五」。'});
/* 張偉告密要排在 1 號礦洞伏擊（P1E01-c）前面（使用者 2026-12-07：在 1 號礦洞把五哥打死了，礦工村還跳出五哥要打斷手臂）：
   五哥死了、逃了就不會發生（下面的「day」掛勾記成放棄）；被看見加班、告密還沒了結時，伏擊等告密了結隔天才開放（P1E01-c 的 waitFor） */
const wuGone=()=>{const f=F();return!!(f.五哥死||f.五哥逃)};
DB.event({id:'P1E01-b',kind:'big',line:'支線',name:'張偉告密',day:12,req:()=>!!F().加班被看見&&!wuGone(),
 where:{map:'village',npc:'五哥',x:2250,area:'礦工村'},when:'hour:17-23',whenText:'傍晚到亥時',
 join:'在礦區，且半夜加過班',stances:['動手','賠錢','挨打'],
 start:'d_P1E01b',def:'flag P1E01b=避開',noNews:1/* 使用者 2026-12-07：「五哥的人在礦工村堵了你兩個晚上」這則傳聞刪掉 */});
/* 張偉告密的時間（使用者 2026-12-07：開服第 2 天就跳「五哥的人堵了你兩個晚上」，五哥上門卻還沒來）：
   原本固定第 12 天；改成被看見加班的隔天，而且在五哥上門（勒索）之後；等級照 lv.js。五哥的人等兩個晚上（STALE span 1） */
DB.T.event['P1E01-b'].dueFn=()=>{const f=F();if(!f.加班被看見)return null;if(f._加班被看見日==null)f._加班被看見日=G.cal.day;/* 舊存檔沒記日子：從現在算 */const sa=G.ev['P1E01-a']||{};
 const aDone=Ev.isDone('P1E01-a');if(!aDone&&(G.p.birth=='礦區'||f.礦區早到))return null;
 return Math.max(+f._加班被看見日+1,aDone&&sa.day!=null?sa.day+1:0)};
DB.event({id:'P1E01-c',kind:'chance',name:'1 號礦洞的伏擊',days:[13,13],
 waitFor:()=>{if(!G)return 0;const f=F();if(!f.加班被看見||wuGone())return 0;if(!Ev.isDone('P1E01-b'))return null;const s=G.ev['P1E01-b'];return s&&s.day!=null?s.day+1:0},
 where:{map:'cave1',x:1900,area:'1 號礦洞深處',label:'岔路深處的紅光'},need:'帶著礦洞地圖下 1 號礦洞',takenBy:'楊凌',
 start:'d_P1E01c',tries:[{}],onMiss:['call p1E01cMiss']});
DB.event({id:'P1E02-a',kind:'notice',day:14,req:()=>inMine()&&!Ev.isDone('P1E02')&&!G.flags.張豪落網&&!G.flags.張豪死,popup:false,ch:'傳聞',
 text:'礦上傳開了：有個礦工竟是黑榜通緝犯「囚人屠」張豪，被吳監事一拳打倒，用鐵鍊鎖進了院子的柴房。',fx:'flag 張豪被抓'});
DB.event({id:'P1E02-告示州府',kind:'notice',day:15,req:'birth=貧民巷,!node:P1E02',popup:false,ch:'告示牆',
 text:'州府告示牆貼出苦覺寺的懸賞：尋回寺中失竊經書者，重謝。聽說和尚要去青山城外三十里的火晶岩礦搜查。（坐馬車到青山城，再往西走）'});
DB.event({id:'P1E02-告示亭江',kind:'notice',day:16,req:'birth=漁村,!node:P1E02',popup:false,ch:'告示牆',
 text:'亭江城告示牆貼出苦覺寺的懸賞：尋回失竊經書者，重謝。聽說和尚要去青山城外的火晶岩礦搜查。（亭江碼頭有船直接到青山城碼頭，再往西走）'});
DB.event({id:'P1E02-慧能下山',kind:'visit',day:16,hour:8,req:'birth=苦竹村,!node:P1E02',start:'d_P1E02_慧能下山'});
DB.event({id:'P1E02-b',kind:'chance',name:'5 號礦洞的礦蟲群',days:[15,16],
 where:{map:'cave5b',x:1700,area:'5 號礦洞・洞底',label:'蟲群後面的石縫'},need:'有礦洞地圖；能對付上千隻礦蟲（力量 11 搬石、火把三支，或守卡口）',takenBy:'楊凌',
 start:'d_P1E02b',tries:[{}],onMiss:['flag 礦精=楊凌']});
DB.event({id:'P1E02',kind:'big',name:'經書失竊・慧能搜礦',gap:17,len:1,
 where:{map:'vein',npc:'慧能',x:1500,area:'火晶岩礦脈・收礦台'},when:'hour:6-18',whenText:'白天（卯時到酉時）',
 join:'人在火晶岩礦',stances:['私藏自學','私藏不學（埋書）','交還慧能','賣給王敬','賣給吳缺','栽贓別人','救張豪','什麼也不做'],
 start:'d_P1E02',def:'call p1E02Def; call p1E02收機緣',after:'call p1E02收機緣',defText:'{flag:_P1E02文}'});
/* 慧能搜過礦，5 號礦洞那本經書就算落到楊凌手上，機緣收掉（巡查 2026-12-08：搜礦結束後還能再拿到一本） */
DB.hook('p1E02收機緣',()=>{const s=((G.chance||{})['P1E02-b']||{}).s;if(s!='完成'&&s!='沒機會'&&s!='進行中')Ev.cact('P1E02-b','taken')});
DB.event({id:'P1E01-d',kind:'notice',pre:'P1E02',gap:3,wait:1,popup:false,ch:'傳聞',text:'山河宗礦業帳房的王敬帶人到火晶岩礦，下令開挖 1 號礦洞。',fx:'call p1E01d'});
DB.event({id:'P1N-救援小組',kind:'notice',pre:'P1E02',gap:9,wait:1,popup:false,ch:'傳聞',text:'又一批玩家被送進火晶岩礦。其中幾個人說話做事很有條理，自稱「國家救援小組」，領頭的叫陳國慶。'});
DB.event({id:'P1E04',kind:'big',line:'支線',name:'林國梁搶礦',pre:'P1E02',gap:11,wait:1,req:()=>inMine(),
 where:{map:'vein',npc:'林國梁',x:700,area:'火晶岩礦脈・東頭'},when:'hour:6-12',whenText:'上午（卯時到午時）',
 join:'人在火晶岩礦',stances:['調停（賠一兩）','幫玩家搶礦','幫土著礦工','不管'],
 start:'d_P1E04',def:'call p1E04Def',defText:'{flag:_P1E04文}'});
DB.event({id:'P1E01-e-邀約',kind:'visit',pre:'P1E02',gap:10,wait:1,hour:18,req:'flag:吳缺替死鬼=玩家',start:'d_P1E01e_邀約'});
DB.event({id:'P1E01-e',kind:'big',name:'吳缺攤牌',pre:'P1E02',gap:12,wait:1,waitFor:()=>{if(!G)return 0;const f=F();if(!f.吳缺替死鬼)return null;if(f.吳缺替死鬼!='玩家')return 0;const s=G.ev['P1E01-e-邀約'];return s&&s.s=='完成'?s.day+2:null},len:1,elig:'flag:吳缺替死鬼=玩家',
 where:{map:'qs1',npc:'吳缺',x:1500,area:'吳監事院子（上馬車）'},when:'hour:8-18',whenText:'辰時到酉時',
 join:'只有被吳缺選為替死鬼的人',stances:['答應當頭領','假意答應、反咬','動手殺吳缺','跳車逃走'],
 start:'d_P1E01e',def:'call p1E01eDef',defText:'{flag:_P1E01e文}'});
DB.event({id:'P1E01-f',kind:'notice',pre:'P1E01-e',gap:2,wait:1,popup:false,ch:'傳聞',text:'山河宗執事堂的李執事到火晶岩礦，查吳監事的帳。',fx:'call p1E01f'});
DB.event({id:'P1E01-f-查問',kind:'visit',pre:'P1E01-e',gap:2,wait:1,hour:10,req:()=>F().P1E01e=='殺吳缺'&&!F().吳缺帳冊報官&&inMine(),start:'d_P1E01f'});

/* ═══ 對話 ═══ */
/* ── 礦區 NPC（從 dialogs.js 搬過來）── */
DB.dialog('d_五哥',`
# start
@if flag:五哥記仇 -> grudge
@if flag:P1E01=順從 -> obey
五哥：看什麼看？挖你的礦去。
-> m
# obey
五哥：今天的份記得交。少一兩，你自己知道後果。
-> m
# grudge
旁白：他盯著你，冷笑了一聲，什麼也沒說。
# m
? 洞察 [?skill:洞察] {call insight 五哥} -> m
? 偷看面板 {call view 五哥} -> m
? 離開 -> end
`);
DB.dialog('d_吳缺',`
# start
! call p1Sync
@if flag:P1E01=吳缺同黨 -> boss
@if flag:吳缺賞識 -> warm
吳缺：嗯？礦上的人跑到我院子裡做什麼？
-> menu
# warm
吳缺：是你啊，{全名}。礦上還習慣吧？
-> menu
# boss
吳缺：貨的事別在院子裡說，隔牆有耳。
# menu
? 閒聊 {call chat 吳缺} -> chat
? 請監事大人幫忙辦戶籍（5 兩） [?!huji] -> huji
? 把經書拿給他看 [?has:jgjing,!node:P1E02] -> book
? 洞察 [?skill:洞察] {call insight 吳缺} -> menu
? 偷看面板 {call view 吳缺} -> menu
? 離開 -> end
# chat
吳缺：礦上的規矩，說穿了就一條：多挖，少問。
-> menu
# huji
吳缺：戶籍？五兩銀子。我替你寫玉簡，府衙那邊我打過招呼，名冊上自然有你。
? 交五兩 [money>=5000] {call p1WuHuji} -> hujiok
? 再想想 -> menu
# hujiok
吳缺：收好。一個月內記得去青山城府衙畫像，別讓我白寫。
-> menu
# book
旁白：你才把油布包掀開一角，吳缺的眼睛就亮了。
吳缺：……這東西，你從哪弄來的？算了，我不問。三百兩，賣不賣？
吳缺：苦覺寺的和尚很快就要來搜礦。你留著它，就是留著一條死路。
? 賣，三百兩 {item jgjing -1; money +300000; flag 經書處置=吳缺; camp 戎族 +5; karma -30; mem 吳缺 賣過他經書} -> sold
? 不賣 -> menu
# sold
吳缺：聰明人。這件事出了這個門，就當沒發生過。
`);

/* ── P1E01-a：五哥勒索 ── */
DB.dialog('d_P1E01a_王叔',`
旁白：天快黑的時候，王叔找到你，把你拉到麵攤後頭。
王叔：你小心點。五哥到處放話，說新來的交得太少，要找人「算帳」。
王叔：你身上的礦，能先交的就先交了，別帶在身上。
王叔：還有……那伙人夜裡老往 1 號礦洞鑽。沒事別往那邊去。
! fav 王叔 +2; mem 王叔 提醒過你五哥的事; chance P1E01-c heard
`);
DB.dialog('d_P1E01a',`
# start
! call p1Sync
旁白：你正要下鎬，三道影子擋住了光。
五哥：喲，這幾天挖得挺歡嘛。
@if flag:新人稅=逗 -> plead
@if flag:新人稅=兩成 -> plead2
@if flag:五哥記仇 -> grudge
-> half
# grudge
五哥：上回讓你出了風頭，我可一直記著。今天把話放這兒——
# half
五哥：從今天起，新人那三成不算了——你挖的礦，一半歸我。別跟我講價。
? 交出一半的礦（往後每次交礦都被抽一半，取代原本的新人稅，不會兩筆一起抽；直到五哥倒台） -> obey
? 點頭答應，心裡打算半夜偷偷加班（一樣被抽一半；往後每晚都可能被五哥的人撞見，招來麻煩） -> obeynight
? 「憑什麼？」（跟他打：打輸身上的礦全被拿走；不管輸贏往後都不用交一半，但五哥會記恨你） -> fight
# plead
五哥：上回你那句「洗豬」，兄弟們笑了三天。今天你身上的礦，我要一半——
-> pleadb
# plead2
五哥：老王的姪子是吧？面子給過一回了。今天你身上的礦，我要一半——
# pleadb
王叔：五哥、五哥！孩子不懂事，你大人有大量……
礦工：是啊五哥，新來的哪有什麼礦，三成意思意思就好。
旁白：周圍幾個礦工也停下鎬子，看著五哥。
五哥：……哼。看在老王的面子上，三成。
? 交出三成（往後每次交礦都被抽三成，取代原本的新人稅，不會兩筆一起抽；直到五哥倒台） -> obey3
? 謝過王叔，但還是不交（跟五哥打） -> fight
# obey
! call oreCut 0.5; flag 五哥抽成=0.5; flag P1E01=順從; flag P1E01a=順從
五哥：懂事。往後也這麼懂事，就沒人找你麻煩。
旁白：（從今天起，交礦時五哥的人都會抽走一半，直到五哥倒台為止。）
-> after
# obey3
! call oreCut 0.3; flag 五哥抽成=0.3; fav 王叔 +5; flag P1E01=順從; flag P1E01a=順從
五哥：算你運氣好。
旁白：（從今天起，交礦時五哥的人都會抽走三成，直到五哥倒台為止。）
-> after
# obeynight
! call oreCut 0.5; flag 五哥抽成=0.5; flag P1E01=順從; flag P1E01a=順從; flag 夜裡加班
五哥：懂事。
旁白：你低著頭，心裡卻已經算好了：天黑以後，礦脈上沒人盯著。
旁白：（從今天起，交礦時五哥的人都會抽走一半，直到五哥倒台為止。半夜加班要是被撞見，會有麻煩。）
-> after
# fight
五哥：好，有骨氣。給我打！
! battle P1E01-a_反抗
@if flag:_勝=1 -> won
! call oreCut 1; flag P1E01a=被打; flag 五哥記仇
旁白：（打輸了，身上的礦全被拿走。五哥記恨上你了，不過他沒逼你往後再交一半。）
-> after
# won
旁白：兩個手下躺在礦渣裡哼哼。五哥臉色鐵青，往後退了一步。
五哥：好……你給我記著。
! flag P1E01a=反抗; flag 五哥記仇; flag 新人稅=不交; karma +5; call flagAdd 礦工好感 10; rep 青山城 +3 敢跟五哥動手的新人
旁白：遠處幾個礦工偷偷朝你比了個大拇指。
旁白：（打贏了：往後交礦，五哥的人不敢再抽成，連新人稅也一併免了。可五哥當眾丟了臉，記恨上你了。）
# after
旁白：五哥一夥走遠了。你注意到，他們往礦脈北邊、1 號礦洞的方向去了。
! chance P1E01-c heard
`);

/* ── P1E01-b：張偉告密 ── */
DB.dialog('d_P1E01b',`
# start
! call p1Sync
旁白：天剛黑，你才走進礦工村，就被三個人堵在麵攤後頭。
@if flag:張偉線=死 -> who2
五哥：有人跟我說，你天天半夜偷偷挖礦？
旁白：五哥身後，張偉縮著脖子，眼睛一直盯著自己的鞋。
! mem 張偉 向五哥告過你的密
-> main
# who2
五哥：有人看見你天天半夜偷偷挖礦。
# main
五哥：規矩說得清清楚楚，你當耳邊風？今天給你點教訓，讓你長長記性。
? 動手（打贏了五哥丟臉，會記恨你） -> fight
? 拿三百文出來賠罪（了事） [money>=300] {money -300} -> pay
? 咬牙挨打（生命扣四成） -> beaten
# fight
! battle P1E01-b_打手
@if flag:_勝=1 -> won
! flag P1E01b=被打; flag 手臂受傷
旁白：等你醒過來，渾身是傷，稍微一動就疼得直冒冷汗。
-> end
# won
旁白：你一腳把一個手下踹出一丈多遠，另一個捂著肚子蹲在地上起不來。
吳缺：住手。
旁白：一個穿綢衫的中年人負著手，站在不遠處。礦工們紛紛低頭。是吳監事。
吳缺：五子，回去。
五哥：姐……監事大人，這小子他……
吳缺：我說，回去。
旁白：五哥狠狠瞪了你一眼，帶著人走了。
吳缺：你叫什麼名字？……{全名}。好，有力氣，肯吃苦。
吳缺：好好幹。礦上有本事的人，我吳缺從來不虧待。
! flag P1E01b=反抗; flag 吳缺賞識; flag 五哥記仇; fav 吳缺 +10; mem 吳缺 看你打過五哥的人
旁白：（五哥在吳監事面前丟了臉，這筆帳記在你頭上了。）
-> end
# pay
五哥：（掂了掂銅錢）算你識相。下回再讓我聽到，就不是三百文的事了。
! flag P1E01b=賠錢
-> end
# beaten
旁白：你抱住頭蹲下。拳腳落了好一陣，最後有人一腳踩在你左臂上。
! flag P1E01b=被打; flag 手臂受傷; call p1Ambush; call p1Ambush
`);

/* ── P1E01-c：1 號礦洞伏擊 ── */
DB.dialog('d_P1E01c',`
# start
! call p1Sync; unflag _逃; unflag _死
旁白：1 號礦洞越走越窄，岔路一條接一條。轉過第三個彎，前面石縫裡透出一點紅光——一塊拳頭大的火晶岩，就這麼擺在路中間。
@if flag:_五哥目標 -> trap
@if flag:P1E01=順從 -> invite
-> yang
# invite
五哥：別緊張，是我。
旁白：五哥從暗處走出來，身後跟著四個拿短刀的漢子。
五哥：你這人懂事，我看得上。今晚跟哥幾個在這兒「守礦」，做一票分一兩，幹不幹？
? 「幹。」 -> join
? 假意答應，找機會抓個活口 -> fakejoin
? 「我只想挖礦。」轉身就走 -> refuse
# join
! flag P1E01=礦賊; flag P1E01c=礦賊; flag 礦賊入夥; karma -50; money +1000; exp 1h 礦賊; chance P1E01-c done
旁白：沒多久，一個挑著礦簍的老礦工走進了岔路。之後的事，你不太願意去想。
旁白：（你入了五哥的夥，從此就是礦賊的人了。）
@if flag:五哥抽成 -> cut1
@if flag:新人稅=交 -> cut1
@if flag:新人稅=逗 -> cut1
@if flag:新人稅=兩成 -> cut1
-> nocut1
# cut1
旁白：（自己人不抽自己人：往後交礦，五哥的人不會再抽你的成，新人稅也免了。）
# nocut1
五哥：手腳挺俐落。今晚還有條大魚——那個天天挖到半夜的楊凌。你去洞口望風。
@if flag:_楊凌死 -> join2
旁白：你在洞口蹲到半夜。深處傳來幾聲悶響，接著是很長、很長的安靜。
旁白：天亮前，只有一個人走出來。是楊凌。他渾身是血，經過你身邊時看了你一眼，什麼也沒說。
! flag 五哥死; flag 五哥屍體=埋; flag 五哥伏擊=楊凌; npc 五哥 dead; mem 楊凌 看見你在洞口望風
-> end
# join2
旁白：你在洞口蹲到半夜。那條「大魚」始終沒有來。五哥罵罵咧咧地出來，丟給你一塊碎銀。
-> end
# fakejoin
旁白：你點點頭，跟著他們蹲進黑暗裡。等到五哥帶著人往深處摸去，只剩兩個礦賊守在岔路口。
! battle P1E01-c_活口
@if flag:_勝=1 -> fakewon
! flag P1E01c=死
旁白：你倒在冰冷的碎石上，聽見有人說：「埋了吧。」
! ending D-伏擊
-> end
# fakewon
旁白：一個礦賊被你打暈，另一個連滾帶爬跑去報信。等五哥趕回來，你已經拖著活口出了洞口。
-> report
# refuse
五哥：（盯著你看了半天）行。嘴巴閉緊，不然下一個躺在這裡的就是你。
! chance P1E01-c taken
-> end
# trap
旁白：你剛彎腰去撿，背後一陣風——
! call p1Ambush
@if flag:五哥記仇 -> trap2
五哥：嘿嘿，身上礦挺多的嘛。這塊石頭，可是專門給你這種人準備的。
-> trapq
# trap2
五哥：上回不是挺能打嗎？今天看你往哪跑。
# trapq
旁白：黑暗裡亮起五把刀。
? 拚了 -> fight
? 往洞口跑 -> run
# fight
! battle P1E01-c_伏擊
@if flag:_逃=1 -> fled
@if flag:_勝=1 -> won
! flag P1E01c=死
旁白：你倒在冰冷的碎石上，聽見五哥說：「拖到廢坑，跟上一個埋在一起。」
! ending D-伏擊
-> end
# run
旁白：你轉身就跑，背後的刀風擦著耳朵過去。
-> fled
# fled
! call oreCut 1; flag P1E01c=逃; chance P1E01-c taken
旁白：你連滾帶爬衝出洞口，身上的礦全丟在裡頭了。
-> end
# won
旁白：四個礦賊倒在碎石裡。五哥跪在地上，額頭抵著地。
五哥：饒命、饒命……我姐夫是吳監事！你放過我，礦上什麼都好說……
! flag 五哥姐夫=吳監事
? 不留活口，把屍體拖進廢坑埋了（搜走他們的錢和礦；升 2 級） -> bury
? 不留活口，屍體就丟在這裡（一樣搜身升 2 級；屍體隔天會被人發現） -> leave
? 綁住一個還有氣的礦賊，拖去交給牛管事（錢少、只升 1 級；山河宗會記住你的功勞，往後能憑這份功勞入山河宗、當監事） -> report
# bury
! flag 五哥屍體=埋
旁白：你把五具屍體拖進廢坑，一鏟一鏟蓋上碎石。
-> loot
# leave
! flag 五哥屍體=留; call p1Mark 屍留日
旁白：你沒力氣再管屍體了。
-> loot
# loot
! flag P1E01=反殺; flag P1E01c=反殺; flag 五哥死; flag 五哥伏擊=玩家; npc 五哥 dead; karma +20; money +2400; item ore +40; call p1Lv 2; fav 楊凌 -10; chance P1E01-c done
旁白：五哥身上有四百文、二兩碎銀，礦賊們的麻袋裡還有四斤多火晶岩。
-> end
# report
旁白：你把那個礦賊拖到收礦台。
牛管事：……1 號礦洞的？（他看看礦賊，又看看你）好。這件事我來處理。
旁白：當天下午，五哥就不見了。礦上傳說，他是聽到風聲連夜跑了。
! flag P1E01=舉報; flag P1E01c=舉報; call p1Mark 五哥逃日; karma +30; rep 青山城 +5 活捉礦賊的礦工; fav 牛管事 +20; flag 徐青注意; flag 山河立功; money +400; call p1Lv 1; fav 楊凌 -10; chance P1E01-c done
! call p1E01cRun
@if flag:五哥抽成 -> cut2
@if flag:新人稅=交 -> cut2
@if flag:新人稅=逗 -> cut2
@if flag:新人稅=兩成 -> cut2
-> nocut2
# cut2
旁白：（五哥逃了，他的人也散了：往後交礦，再也沒人抽你的成，新人稅也免了。）
# nocut2
旁白：（活捉礦賊的事傳開了，山河宗那邊也有人記住了你的名字。）
@if fac:山河宗 -> end
旁白：（這座礦是山河宗的，山河宗記下了你揭發礦賊的功勞：往後想入山河宗，可以憑這份功勞，請徐青或王敬推薦，他們對你的好感要有 20。）
-> end
# yang
旁白：你正要彎腰，深處傳來打鬥聲。你貼著石壁摸過去——
@if flag:_楊凌死 -> yang_none
旁白：五哥一夥把一個人圍在死角。是楊凌。他手裡只有一把鎬子，身上已經見了血。
? 衝上去幫楊凌 -> help
? 躲在暗處看 -> watch
? 悄悄退出去 -> back
# yang_none
旁白：五哥一夥把一個老礦工圍在死角。老礦工跪在地上，把礦簍往前推。
? 衝上去 -> help
? 悄悄退出去 -> back
# help
! battle P1E01-c_助楊凌
@if flag:_逃=1 -> back
@if flag:_勝=1 -> helpwon
! flag P1E01c=助楊凌落敗; fav 楊凌 +5
旁白：等你醒過來，礦洞裡已經安靜了。
! chance P1E01-c taken
-> end
# helpwon
! flag P1E01=反殺; flag P1E01c=助楊凌; flag 五哥死; flag 五哥屍體=埋; flag 五哥伏擊=玩家; npc 五哥 dead; karma +20; money +1200; item ore +20; call p1Lv 1; chance P1E01-c done
@if flag:_楊凌死 -> end
楊凌：……謝了。
旁白：他把五哥身上的東西分了一半給你，自己拖著屍體往廢坑走。
! fav 楊凌 +10; mem 楊凌 在 1 號礦洞幫過他
-> end
# watch
旁白：楊凌掄起鎬子，一下，又一下。等到礦洞重新安靜下來，地上只剩他一個人站著。
旁白：你忍不住多看了他一眼。他頭頂上浮著一行小字：楊凌，{flag:_楊凌等級} 級。
! flag 目睹楊凌殺五哥; chance P1E01-c taken
-> end
# back
旁白：你屏住呼吸，一步一步退出了礦洞。
! chance P1E01-c taken
`);
DB.hook('p1E01cRun',()=>{const f=F();f.五哥逃=f._五哥逃日||G.cal.day});

/* ── P1E02：張豪、經書 ── */
DB.dialog('d_P1E02_柴房',`
# start
! call p1Sync
@if flag:柴房可進 -> inside
旁白：柴房門口坐著一個護衛，抱著刀打瞌睡。門縫裡傳出鐵鍊拖地的聲音。
護衛：看什麼？裡面關的是黑榜上的殺人犯，閒人滾遠點。
? 塞給護衛一兩銀子 [money>=1000] {money -1000; flag 柴房可進; flag 賄賂柴房護衛} -> bribe
? 「監事讓我來送飯。」 [has:bing｜has:noodle] -> food
? 離開 -> end
# bribe
護衛：……一炷香。出了事別說認識我。
-> inside
# food
護衛：送飯？……行吧，快點。
! flag 柴房可進
-> inside
# inside
旁白：柴房裡又暗又潮。一個滿臉血痂的漢子被鐵鍊鎖在柱子上，看見你，咧嘴一笑。
張豪：又來一個。想要什麼？想要經書？
# menu
? 把吃的遞給他 [?has:bing｜has:noodle] {call p1Feed} -> feed
? 「經書在哪？」 -> ask
? 四下無人……解開他的鐵鍊（他會教你一套腿法；你會被府衙通緝，進不了青山城，要繳 50 兩罰銀才撤銷） [?night,d後:P1E02-a+2] -> free
? 離開 -> end
# feed
張豪：……多少年沒人給我送過吃的了。
-> menu
# ask
@if fav:張豪>=10 -> tell
@if flag:賄賂柴房護衛 -> tell2
張豪：你問我就說？滾。
-> menu
# tell2
張豪：銀子都花了，告訴你也無妨，反正你拿不到。
# tell
張豪：……五號，最裡面，蟲子。
張豪：有本事就自己去拿。沒本事，就別去送死。
! chance P1E02-b heard; mem 張豪 告訴你經書的下落
-> menu
# free
張豪：你……要放我走？
旁白：鐵鍊落地的聲音在夜裡格外響。張豪揉了揉手腕，盯著你看了很久。
張豪：我這輩子沒欠過人。今天欠你一條命。
張豪：身上沒別的東西，只有一套家傳的腿法。看好了，我只練一遍。
旁白：他在柴房裡踢了一套腿，帶起的風把稻草吹得滿地亂飛。然後翻過後牆，消失在黑暗裡。
! flag 救張豪; flag 張豪逃; karma -50; art 張家腿法; flag 府衙海捕; mem 張豪 欠你一條命
系統：你縱放了黑榜通緝犯。府衙會發通緝令，青山城暫時進不去了。
`);
DB.dialog('d_P1E02b',`
# start
! call p1Sync; unflag _逃; unflag _死
旁白：5 號礦洞的最深處是一條死路。可是越往裡走，腳下「沙沙」的聲音越密。
旁白：火摺子一照——石壁、地面、頭頂，密密麻麻全是黑色的礦蟲，像一層會動的地毯。
旁白：蟲群後面的石縫裡，隱約有一團紅光，旁邊壓著一個油布包。
系統：礦蟲一波約三百隻，一螫就是三十多點生命。正面硬闖，必死無疑。
? 搬起旁邊的巨石，往蟲堆裡砸 [str>=11] -> rock
? 點火把燒過去 [has:huoba>=3] -> fire
? 退到身後的窄道，守住卡口一波一波打 -> gate
? 硬闖過去 -> rush
? 先退出去 -> end
# rock
旁白：你抱起一塊半人高的石頭，掄圓了砸進蟲堆。「噗」的一聲，一大片黑殼碎成了漿。
旁白：第二塊、第三塊……蟲群亂成一團，又一波一波湧上來。你砸到兩條胳膊發抖，地上的蟲殼已經沒過了腳踝。
-> win
# fire
! item huoba -3
旁白：火把一扔進去，蟲群就像潮水一樣往後退。焦臭的煙嗆得你直流眼淚。
旁白：三支火把燒完，蟲群只剩零零散散幾隻，縮在石縫裡不敢出來。
-> win
# gate
旁白：窄道只容一個人側身通過。礦蟲一次只能擠過來幾隻。
! battle P1E02-b_卡口
@if flag:_逃=1 -> back
@if flag:_勝=0 -> dead
旁白：第一波退了。地上鋪了一層蟲殼。更多的沙沙聲從黑暗裡湧過來。
! battle P1E02-b_卡口
@if flag:_逃=1 -> back
@if flag:_勝=0 -> dead
旁白：第二波也退了。你靠著石壁喘氣，手裡的鎬子已經黏滿了蟲漿。
! battle P1E02-b_卡口
@if flag:_逃=1 -> back
@if flag:_勝=0 -> dead
-> win
# back
旁白：你退出了窄道，蟲群沒有追出來。今天就到這裡吧。
-> end
# rush
系統：真的要硬闖？
? 闖！ -> dead
? 不了 -> start
# dead
旁白：黑色的潮水漫過了你的腳、你的腰、你的頭頂。幾息之間，地上只剩一副骨頭。
! ending D-蟲群
-> end
# win
旁白：蟲群散了。你踩著滿地蟲殼走到石縫前。
旁白：紅光是一顆拳頭大的火晶岩礦精。油布包裡，是一本封皮發黃的經書，封面上四個字：金剛明王。
! item kuangjing; item jgjing; chance P1E02-b done; flag 礦精=玩家; flag 經書=玩家; fav 楊凌 -10; call p1Lv 2
@if str>=10,spi>=10 -> read
旁白：你翻開經書……一個字也看不進去。
系統：經書可以在行囊裡「使用」參悟（力量、精神都要 10）。苦覺寺的慧能和尚很快就會來搜礦（你到 7 級以後），你得想好怎麼處置它：慧能會把每個礦工搜身，帶在身上一定被搜到。想留著它，就先埋進 1 號礦洞的廢坑或 5 號礦洞的碎石堆；也可以賣掉、交出去。
-> end
# read
旁白：你翻開第一頁，書上的字像活了一樣往眼睛裡鑽。
系統：現在參悟，書會化成光消失，你會學會一流內功《金剛明王功》。也可以先收著。
? 參悟 {call p1Book now} -> end
? 先收著 -> end
`);
DB.dialog('d_P1E02_慧能下山',`
旁白：一早，阿禾氣喘吁吁地跑來。
阿禾：你聽說了沒？慧能師父下山了！背著戒刀，臉色好難看。
阿禾：寺裡的師父說，他是去青山城那邊的火晶岩礦，找一本被偷的經書。說是要把礦上的人一個一個搜身。
旁白：火晶岩礦在青山城西邊三十里：先坐驛車到青山城（苦竹村口、州府都有驛車），再往西走。
! flag 聽說經書失竊
`);
DB.dialog('d_P1E02',`
# start
! call p1Sync; unflag _死
旁白：收礦台前的空地擠滿了礦工。礦場護衛把幾條路口都堵上了。
旁白：石台上站著一個灰袍和尚，眉目清瘦，手裡一串念珠。他身邊是吳監事，還有一個穿青衫、留短鬚的中年人。
慧能：貧僧苦覺寺慧能。寺裡丟了一部經書，有人看見偷書的人躲進了這座礦。
王敬：我是山河宗礦業帳房的王敬。這座礦是山河宗的，今天全礦停工，所有人配合大師搜身。
慧能：誰能找到經書，交給貧僧，苦覺寺必有重謝。若是有人私藏……
旁白：他沒有說完，只是慢慢掃了一眼人群。被他看到的人，都不自覺地低下了頭。
@if has:jgjing -> hold
@if flag:經書處置=私學 -> learned
-> line
# hold
旁白：經書貼著你的胸口，像一塊燒紅的炭。
? 走上前，把經書交給慧能（謝禮五十兩、學一門功夫、拿到入苦覺寺免考的推薦信） -> give
? 趁亂擠到王敬身邊，壓低聲音找他談（賣給山河宗） -> wangjing
? 把經書偷偷塞進別人的包袱，再去告發（被你栽贓的人會死；謝銀一百兩，善惡 −100） -> frame
? 什麼也不做，硬著頭皮讓他搜（經書在身上，一定會被搜到） -> searched
# give
我：大師，經書在我這裡。是在 5 號礦洞最深處找到的。
旁白：人群一陣騷動。慧能接過經書翻了兩頁，長長吐出一口氣。
慧能：阿彌陀佛。施主拾金不昧，是有慧根的人。
慧能：貧僧身上沒什麼好東西。兩門粗淺功夫，施主挑一門；另有五十兩，是寺裡的謝禮。
! flag 經書處置=歸還; item jgjing -1; money +50000; karma +30; rep 長河州府 +5 交還苦覺寺經書的人; fav 慧能 +20; mem 慧能 你交還了經書
? 學開碑手（掌法） {art 開碑手} -> give2
? 學疾風步（身法） {art 疾風步} -> give2
# give2
慧能：這封信，你拿去苦覺山給知客僧看。往後你要入寺，不用考了。貧僧做你的引路師叔。
! item tuijian; flag 慧能引路
-> zhang
# wangjing
王敬：（眼角一抽，沒有轉頭）……什麼東西？
我：苦覺寺要的那本。
王敬：礦是山河宗的，礦裡挖出來的東西，自然也是山河宗的。三十兩，再給你一個外門弟子的名額。東西放進我袖子裡，別讓和尚看見。
? 照做（三十兩，加入山河宗的推薦） {item jgjing -1; money +30000; flag 經書處置=山河宗; flag 山河宗外門資格; mem 王敬 你給過他經書} -> wj2
? 算了 -> hold
# wj2
旁白：王敬的袖子垂下來時，沉了一點。他理了理衣襟，又是那副公事公辦的臉。
@if fac:山河宗 -> line
旁白：（王敬許了你一個山河宗外門弟子的名額：往後到山河宗執事堂找李執事，或到礦業帳房找王敬，就能走推薦這條路上宗主殿，再考拔刀試。）
-> line
# frame
旁白：搜身從東頭開始，一排一排往這邊來。你看了看身邊的人……
? 塞進張偉的包袱 [?!flag:張偉線=死] -> frame_zw
? 塞進一個不認識的老礦工的包袱 -> frame_old
? 還是算了 -> hold
# frame_zw
旁白：趁張偉轉頭，你把經書塞進他腳邊的包袱，然後舉起手。
我：大師！我剛才看見張偉鬼鬼祟祟地往包袱裡藏東西！
張偉：不、不是我！我不知道這是什麼……
旁白：慧能一步就到了張偉面前。張偉的話還沒說完，人已經軟倒在地上。
慧能：阿彌陀佛。
旁白：有人送來一百兩謝銀。你接過來的時候，手有點抖。
! item jgjing -1; money +100000; karma -100; flag 經書處置=栽贓; flag 栽贓對象=張偉; flag 張偉線=死; flag 張偉死; npc 張偉 dead
-> zhang
# frame_old
旁白：你把經書塞進一個老礦工的包袱，然後舉起手，指著他。
礦工：我、我沒有……大師，我連字都不識啊……
旁白：慧能看了他一眼，伸手按在他的頭頂上。老礦工的辯解就這樣斷在了喉嚨裡。
旁白：有人送來一百兩謝銀。你接過來的時候，不敢去看地上那個人。
! item jgjing -1; money +100000; karma -100; flag 經書處置=栽贓; flag 栽贓對象=老礦工
-> zhang
# searched
旁白：輪到你了。一個小沙彌伸手往你懷裡一摸——
慧能：……原來在你身上。
旁白：慧能的手搭上你的手腕。那隻手不大，卻像鐵箍一樣，你半邊身子一下子就麻了。
慧能：施主，交出來，貧僧饒你一命。
! flag 經書處置=被搜; flag P1E02=被搜
? 交出經書（慧能好感 −30） {item jgjing -1; fav 慧能 -30} -> searched2
? 「這是我找到的，憑什麼給你？」（會被慧能當場打死） -> die
# searched2
慧能：貪念一起，什麼都看不見了。施主好自為之。
旁白：他鬆開手。你跌坐在地上，手腕上一圈青紫。
-> zhang
# die
慧能：……阿彌陀佛。
旁白：他輕輕一掌按在你胸口。你聽見自己身體裡，有什麼東西碎了。
! ending D-慧能滅口
-> end
# learned
旁白：輪到你了。小沙彌把你從頭摸到腳，搖了搖頭。
旁白：慧能卻多看了你一眼。那一眼很長，長得你背上出了一層冷汗。
慧能：……下一個。
-> zhang
# line
旁白：輪到你了。小沙彌把你從頭摸到腳，搖了搖頭。
# zhang
@if flag:經書處置=歸還｜flag:經書處置=栽贓｜flag:經書處置=被搜 -> zhang_found
旁白：一直搜到太陽偏西，什麼也沒搜到。
-> zhang_jail
# zhang_found
旁白：經書找到了，搜身也就停了。礦工們鬆了一口氣，三三兩兩散開。
# zhang_jail
@if flag:救張豪 -> zhang_gone
@if flag:張豪落網 -> zhang_iron
@if !flag:張豪被抓 -> after
慧能：關在柴房的那個人，貧僧想單獨跟他說幾句話。
吳缺：大師請。
旁白：慧能一個人走進吳監事的院子。過了一盞茶的功夫，他出來了，臉上什麼表情也沒有。
旁白：當天夜裡，護衛從柴房裡抬出一具屍體。是張豪。
-> after
# zhang_gone
吳缺：大師……柴房那個人，昨晚跑了。
旁白：慧能沉默了很久。念珠斷了一顆，滾到地上，他也沒有去撿。
慧能：……阿彌陀佛。
-> after
# zhang_iron
@if flag:張豪死 -> zhang_dead
慧能：聽說那個姓張的，前幾天叫人揭了畫像拿下了？
吳缺：是，大師。是個礦工親手拿下的，押去領賞了。
旁白：慧能沒再說話。當天下午，他一個人往青山城去了。
-> after
# zhang_dead
慧能：聽說那個姓張的，前幾天死了？
吳缺：是，大師。有個礦工揭了畫像拿下他，人……已經沒了。
旁白：慧能閉上眼睛，念珠在指間停了很久，一句話也沒說。
# after
! call p1E02Settle
@if flag:張偉線=死 -> end
@if flag:_楊凌死 -> zw
旁白：收工的時候，你看見張偉把楊凌拉到一邊，兩個人嘀嘀咕咕說了半天。楊凌掏出一把碎銀子給他。
# zw
@if art:崩山拳 -> end
張偉：（湊過來，壓低聲音）欸，{姓}{flag:_哥姐}……我這裡有一套拳法，叫崩山拳，礦上流傳的，五兩銀子，要不要？
? 買下崩山拳（5 兩） [money>=5000] {money -5000; art 崩山拳; mem 張偉 賣過你崩山拳} -> zwok
? 不用了 -> end
# zwok
張偉：爽快！……那個，別跟人說是我賣的。
旁白：最後一句他說得很小聲，你差點沒聽見。
`);

/* ── P1E04：林國梁搶礦 ── */
DB.dialog('d_P1E04',`
# start
! call p1Sync
旁白：上午，礦脈東頭忽然吵成一片。
旁白：一個老礦工剛從岩縫裡撬出一大塊火晶岩，一個穿新布衣的年輕人就衝上去搶。
林國梁：NPC 而已，搶了又怎樣？大家一起上，礦是我們的！
吳萌：國梁，別這樣……
旁白：十幾個新來的玩家跟著起鬨。老礦工身後，二三十個土著礦工抄起了鎬子。
旁白：人群邊上，幾個穿得整整齊齊的人想把雙方拉開。領頭的男人三十出頭，站得筆直。
陳國慶：都住手！他們不是 NPC，是活生生的人！
旁白：沒人聽他的。一把鎬子已經掄了起來。
? 掏出一兩銀子，照礦上的規矩賠禮，再教訓林國梁（善惡 +20；陳國慶欠你人情，陳旭想跟著你） [money>=1000] -> mediate
? 幫玩家搶礦（打一場；善惡 −20，之後三天交礦拿不到錢） -> rob
? 幫土著礦工打（打一場；善惡 +5，陳國慶會覺得你下手太重） -> guard
? 不關我的事，繼續挖（不插手） -> watch
# mediate
旁白：你擠進人群，把一兩銀子塞進老礦工手裡。
我：老伯，對不住。這礦是你先看見的，這一兩算賠你的。
旁白：老礦工看看銀子，又看看你，慢慢放下了鎬子。
旁白：你轉過身，一巴掌甩在林國梁臉上，又一巴掌甩在吳萌臉上。
我：這裡的人會痛、會死。再拿他們當 NPC，下一個躺下的就是你們。
林國梁：你、你敢打我？
吳萌：（捂著臉）國梁，算了……我們走吧。
旁白：土著礦工們散開了。陳國慶走過來，鄭重地朝你抱拳。
陳國慶：謝謝。我叫陳國慶，現實裡是警察。我們幾個是來找人的。以後有用得著的地方，儘管開口。
陳旭：（從林國梁那群人裡走出來）{姓}{flag:_哥姐}……我不跟他們混了。往後算我一個。
! money -1000; flag P1E04=調停; karma +20; call flagAdd 礦工好感 10; fav 陳國慶 +30; fav 陳旭 +20; fav 楊凌 +10; flag 林國梁記恨; mem 陳國慶 欠你一個人情; mem 陳旭 想跟著你; mem 林國梁 被你當眾打過
-> end
# rob
林國梁：好兄弟！一起上！
! battle P1E04_搶礦
@if flag:_勝=1 -> robwon
旁白：玩家這邊很快就被打散了。林國梁跑得比誰都快。
-> robend
# robwon
旁白：土著礦工被你們衝散了。林國梁抱著那塊火晶岩，笑得合不攏嘴。
! item ore +10
# robend
林國梁：老大！以後我們就跟你混了！
吳萌：……
旁白：傍晚，牛管事冷著臉把你叫到收礦台。
牛管事：在我的礦上鬧事？接下來三天，你交的礦一文錢都別想拿。
! flag P1E04=搶礦; karma -20; call flagAdd 礦工好感 -30; call p1Kou 3; flag 林國梁結夥; mem 林國梁 你帶他搶過礦; mem 牛管事 你在礦上鬧過事
-> end
# guard
我：要搶，先過我這關。
! battle P1E04_護土著
旁白：一群玩家被打得四散奔逃，有一個倒在地上，抱著腿直哼哼。
! flag P1E04=護土著; karma +5; call flagAdd 礦工好感 20; call flagAdd 玩家群名聲 -10; fav 陳國慶 -10; mem 陳國慶 看你對玩家下重手
陳國慶：（扶起那個受傷的玩家，看了你一眼）……下手太重了。
-> end
# watch
旁白：你轉過身，繼續挖你的礦。身後的叫罵聲、慘叫聲越來越大。
旁白：等一切安靜下來，有人在喊大夫。一個救援小組的隊員被鎬子砸中了頭，再也沒起來。
旁白：楊凌從礦洞裡出來時，已經晚了。他站在那裡看了很久。
! flag P1E04=旁觀; call flagAdd 救援小組傷亡 1
`);
DB.hook('p1Kou',n=>{World.set('扣礦至',G.cal.day+(+n||3)-1)});
/* 五哥的洞察（巡查 2026-12-07：原本沒寫，洞察會說他沒做壞事，跟劇情矛盾） */
DB.npc({id:'五哥',crime:G=>{const f=G.flags;if(f.五哥死||f.五哥逃)return'';return Ev.isDone('P1E01-a')?'近三日：帶著四個手下在礦脈抽礦工的成；又在 1 號礦洞的岔路口埋伏，搶下礦礦工的礦簍。':'近三日：帶著手下跟新來的礦工收新人稅，頭一個月抽三成，不交就打。'}});

/* ── P1E01-e：吳缺攤牌 ── */
DB.dialog('d_P1E01e_邀約',`
# start
! call p1Sync
旁白：傍晚，吳監事的一個護衛找到你。
護衛：監事大人後天要進城辦事，點名帶你去。辰時到院子門口等著，別遲了。
@if flag:_礦賊 -> boss
旁白：護衛走了。你想起這幾天，牛管事看你的眼神總有些古怪。
-> end
# boss
護衛：監事還說了，五哥那攤子事，路上跟你細談。
`);
DB.dialog('d_P1E01e',`
# start
! call p1Sync; unflag _死
旁白：辰時剛過，吳監事的馬車停在院子門口。車廂漆得烏黑，兩個蒙著臉的護衛一個趕車，一個坐在車尾。
吳缺：上車吧，{全名}。進城辦點事，順便帶你見見世面。
! call warp 馬車內 700
旁白：車輪碾過碎石路。出了礦場大門，官道兩旁只剩荒草和亂石。
旁白：吳缺一直閉著眼睛。走了大概十里，他忽然開口了。
@if flag:_礦賊 -> boss
吳缺：{全名}，你知道我為什麼一直照顧你嗎？
? 「因為我挖得多。」 -> a1
? 「因為我好用。」 -> a1
? 不說話 -> a1
# a1
吳缺：（笑了一聲）礦上能挖的人多了去了。我照顧你，是因為你像。
吳缺：像什麼？像大戶人家逃出來的{公子姑娘}。來歷說不清，身上又有股不認命的勁兒。
吳缺：礦上這兩年丟了三千斤火晶岩。三千斤，總得有個頭領扛著。一個來歷不明的{公子姑娘}，再合適不過了。
? 「王叔呢？」 [?flag:P1Q01] -> wang
? 「你要我替你背黑鍋。」 -> offer
# wang
@if flag:王叔失蹤 -> wang_gone
吳缺：老王？他命大，這陣子躲著我。不過也好。他話太多，你話少。話少是優點。
-> offer
# wang_gone
吳缺：老王話太多了。礦上話多的人，都跟他一樣，挖著挖著就不見了。你話少，這是優點。
# offer
吳缺：現在給你兩條路。
吳缺：一，當這個頭領。每月一百兩，我保你在礦上橫著走，誰也動不了你。
吳缺：二，你就是那個畏罪潛逃、半路被我親手正法的礦賊頭領。府衙那邊，我自會交代。
旁白：車尾的護衛把刀抽出了一半。車廂很窄，連轉身都難。
-> choose
# boss
吳缺：五子那個蠢貨死了。他手底下那攤生意，總得有人接。
吳缺：你跟過他，手腳也乾淨。從今天起，礦上的貨你來管，抽三成。
吳缺：醜話說在前頭：上了這條船，就別想下去。
# choose
? 答應（入他的夥：每月初一拿一百兩；善惡 −100） -> join
? 假意答應，伺機反咬他一口（要精神 8 才騙得過；騙不過就得當場跟他拚命，打輸會死） -> fake
? 先下手為強（跟吳缺和兩個護衛打，打輸會死） -> fight
? 撞開車門，跳車（逃得掉，但會被府衙通緝，進不了青山城，要繳 50 兩罰銀才撤銷） -> jump
# join
吳缺：識時務。往後礦上有什麼風吹草動，你先來告訴我。
旁白：馬車進了青山城。吳缺在西南角一間收購行的後門，跟一個瘸腿老頭說了半天話，回來時心情很好。
! flag P1E01=吳缺同黨; flag P1E01e=同黨; flag 吳缺生死=活; camp 戎族 +10; camp 朝廷 -10; karma -100; mem 吳缺 你入了他的夥
! call warp 青山城街 900
系統：從下個月起，吳缺每月初一會派人給你一百兩。
-> end
# fake
吳缺：……好。我就知道你是聰明人。
@if spi>=8 -> fake_ok
旁白：你點頭點得太快了。吳缺盯著你看了一會兒，笑容慢慢收了起來。
吳缺：可惜，你不會撒謊。
-> fight
# fake_ok
旁白：馬車進了青山城，停在西南角一間收購行後門。吳缺讓你在車上等著，自己進去跟一個瘸腿老頭說話。
旁白：你對趕車的護衛說要去解手，繞過兩條街，一路跑到鐵衣司衙門。
! call warp 青山城鐵衣司 700
林言：……你說吳監事？山河宗那個吳缺？
我：人就在西南角的收購行裡，跟收贓的在一起。三千斤火晶岩，都是從他手上出去的。
林言：（把茶碗一放）老趙，叫人！帶上傢伙！
旁白：半個時辰後，吳缺被押進了鐵衣司大牢。那個瘸腿老頭從後門溜了。吳缺經過你身邊時一句話也沒說，只是看著你笑。
林言：膽子不小。這份功勞，我記著。
! flag P1E01=活捉吳缺; flag P1E01e=活捉; flag 吳缺生死=獄; flag 吳缺落網; karma +50; camp 朝廷 +10; fav 林言 +10; call p1Gong 30; mem 林言 你舉報了吳缺; npc 吳缺 move 青山城鐵衣司大牢 700
-> end
# fight
! battle P1E01-e_馬車
@if flag:_勝=1 -> won
! flag P1E01e=戰敗
旁白：吳缺的拳頭砸在你胸口。你聽見他慢條斯理地說：「礦賊頭領，畏罪潛逃，被本監事當場正法。」
! ending D-吳缺
-> end
# won
旁白：吳缺倒在車廂角落，眼睛還睜著。兩個護衛一個趴在車門口，一個滾到了車外。
旁白：你在他懷裡摸出一疊銀票，數了數，八百兩。護衛身上還有十兩碎銀。車座底下有一個木匣子，裡面是一本帳冊：哪天、多少斤、交給誰，一筆一筆記得清清楚楚。
! flag P1E01=殺吳缺; flag P1E01e=殺吳缺; flag 吳缺生死=死; flag 吳缺死; npc 吳缺 dead; karma +30; money +810000; item zhangce; call p1HeiHu
! call warp 青山城外官道 900
旁白：馬車停在荒郊野外。這件事，你可以就這麼埋了；也可以帶著帳冊去青山城鐵衣司。
? 把屍體推進山溝，對外就說監事大人半路下車了（山河宗之後會找你問話） -> hide
? 帶著帳冊去鐵衣司報官（記一筆功勞，林捕頭會記住你） -> report
? 照帳冊上的門路，自己接手他的走私網（善惡 −40；往後可以走礦賊這條路） -> takeover
# takeover
旁白：你把屍體推下山溝，把帳冊揣進懷裡。哪天交貨、交給誰、在哪個廢坑藏貨，上面全寫著。
旁白：吳缺死了，這條線上的人只認貨、只認帳冊。帳冊在誰手上，誰就是新的主子——現在，是你。
旁白：不過鐵衣司遲早會順著這條線查過來。要保住它，最好在衙門裡有自己人——加入鐵衣司，等大搜捕那天自己去協辦。
! flag 吳缺死訊=隱瞞; flag 接手走私網; karma -40; mem 孫瘸子 接手了吳缺的走私網
-> end
# hide
! flag 吳缺死訊=隱瞞
旁白：你把三具屍體推下山溝，又把馬車趕進林子深處。回到礦上，有人問起，你就說監事大人在半路下車，自己走了。
-> end
# report
! call warp 青山城鐵衣司 700
林言：……吳缺死了？你殺的？
我：他要拿我頂礦賊頭領的罪。這是他的帳冊。
旁白：林捕頭一頁一頁翻著帳冊，臉色越來越沉。
林言：三千斤火晶岩……全賣到北邊去了。好啊，好一個吳監事。
林言：人是你殺的，可他該死。這本帳冊，比你那條命值錢多了。我這就報上去。
! item zhangce -1; flag 吳缺帳冊報官; flag 吳缺死訊=報官; fav 林言 +20; call p1Gong 80; mem 林言 你帶著吳缺的帳冊報官
@if flag:王叔證人 -> wang2
-> end
# wang2
林言：礦上還有個王叔肯作證？那更好。這份功勞，再給你加三十。
! call p1Gong 30
-> end
# jump
旁白：你一肩膀撞開車門，整個人滾了出去。碎石刮得滿臉是血，你爬起來就往林子裡跑。
吳缺：（遠遠地）跑吧！跑得了今天，跑不了明天！
! flag P1E01=逃; flag P1E01e=逃; flag 吳缺生死=活; flag 府衙海捕; call p1Mark 逃日; rep 青山城 -20 畏罪潛逃的礦賊頭領
! call warp 青山城外官道 600
系統：吳缺會誣你是礦賊頭領。府衙發了通緝令，青山城暫時進不去了。
`);
/* ── P1E01-f：殺了吳缺又瞞下來的人，被李執事叫去問話 ── */
DB.dialog('d_P1E01f',`
# start
旁白：上午，兩個山河宗弟子把你從礦脈上叫走，帶到收礦台後頭。一個五十來歲、穿執事袍的人坐在那裡翻帳本。
李執事：你就是跟吳監事一起上馬車的那個？吳監事人呢？
? 「我是捕快。山河宗要問話，先去鐵衣司打招呼。」 [?job=捕快｜fac:鐵衣司] -> cop
? 「監事大人半路下車，自己走了。」（要精神 10 才說得圓；說不圓就被關起來問大半天） -> lie
? 把帳冊交給他（二十兩，帳冊從此歸山河宗） [?has:zhangce] -> book
# cop
李執事：……捕快？（他看了你半天，揮揮手）走吧。
! flag P1E01f=捕快
-> end
# lie
@if spi>=10 -> lie_ok
李執事：說得倒是順。帶下去，好好問問。
旁白：你被關在柴房裡問了大半天。他們什麼也沒問出來，最後只好放人。
! time +720; flag P1E01f=被問; flag 山河宗起疑
-> end
# lie_ok
李執事：……行了，下去吧。
! flag P1E01f=瞞過
-> end
# book
李執事：（翻了幾頁，手指停住）……這東西，你給別人看過沒有？
我：沒有。
李執事：好。這件事山河宗會處理。你什麼也沒看見，什麼也不知道。這二十兩，拿去喝茶。
! item zhangce -1; money +20000; fav 李執事 +10; flag P1E01f=交帳冊; flag 帳冊交山河宗
`);
/* 任務日誌要寫出最晚到哪天（使用者 2026-12-06：「第 8 天前」看不懂是哪天要去）：把上面的時限交給事件系統顯示 */
for(const o of STALE){const e=DB.T.event[o.id];if(e)e.stale=o.span}
})();
