'use strict';
/* ═══ 第 1 期・主線 C：造冊、楚家、罷工、慧悟夜襲、結局、感情線（P1E08～P1E11、1.10、1.11、1.12） ═══
   設計書：_work/c02_第1期.md 的 1.2.0、1.2.1、P1E08～P1E11、1.10、1.11、1.12；P1E11 的戰鬥數值見 c03 的 P2E01。
   這個檔案的寫法：
   - 世界主線節點 P1E09、P1E10、P1E11 是 kind:'big'；where／when／defText 用 getter，跟著劇情階段、楊凌生死變。
   - P1E09 是「會搬家」的節點：每查完一段，掛勾 cHold 把狀態改回「待發生」，where 換到下一個地點（楚家藥行 → 西郊槐樹林／楚家帳房 → 隔天楚家正堂）。
   - NPC 對話：開機時（DOMContentLoaded）在別人寫好的 NPC 對話 # start 後面插一行「! call cScene NPC」，
     感情線、身份稱呼、事件前的小場景都從這裡跑；送禮、過夜等選項插在「閒聊」後面。不改別人的檔案。
   - 自己用的暫存旗標一律以 _c 開頭（cSync 每次對話開頭重算）。 */

/* ─────────────── 共用小工具 ─────────────── */
const P1C=(()=>{
 const F=k=>World.flag(k);
 const ZF=['長河州府內城','會館街','藥行街','西郊'];
 const rg=()=>{const m=typeof MAP!='undefined'&&G&&MAP[G.map];return m&&m.rg||''};
 /* 楊凌死了沒：設計書寫 楊凌=死，NPC 資料用 楊凌死，舊存檔欄位 G.yang.alive，三種都認 */
 const ylDead=()=>F('楊凌')=='死'||!!F('楊凌死')||!!(G&&G.yang&&G.yang.alive===0);
 const monk=()=>typeof Fac!='undefined'&&Fac.member('苦覺寺')&&((G.fac||{})['苦覺寺']||{}).monk=='出家';
 /* 楊凌等級：系統的 DB.curve；還沒登記時照 1.8.1 粗體列 */
 const ylLv=()=>{const v=Ev.curve('楊凌');if(v)return v;return Ev.isDone('P1E11')?32:(Ev.isDone('P1E09')||Ev.isDone('P1E10'))?29:28};
 const otherLv=()=>Ev.curve('吳嘯塵')||22;
 /* P1E11 的目標：當晚的榜首。玩家在榜上就看 Rank.board()；沒上榜時用等級和楊凌比（楊凌死了改和吳嘯塵比） */
 function target(){const fz=F('_c夜襲定');if(fz)return fz;if(typeof Rank!='undefined'&&Rank.board){try{const B=Rank.board();if(B[0]&&B[0].me)return'玩家';if(B.length&&B.some(e=>e.me))return ylDead()?'吳嘯塵':'楊凌'}catch(e){}}
  if(ylDead())return G.p.lv>otherLv()?'玩家':'吳嘯塵';return G.p.lv>ylLv()?'玩家':'楊凌'}
 /* 楊凌當晚的落腳處：監事宅（他是監事、礦沒被奪）→ 捕頭宅 → 州府會館客房 */
 function ylPlace(){if(!F('山河監事')&&F('P1E10')!='奪礦')return'赤金礦監事宅院';if(!F('捕頭任命'))return'青山捕頭宅';return'會館客房一'}
 const STEP=['下九品','中九品','上九品','下八品','中八品','上八品','下七品','中七品','上七品'];
 function realGrade(){const r=Pl.rank();if(!r.k)return'';return r.sub+r.n}
 function shift(g,d){const i=STEP.indexOf(g);if(i<0)return d>0?'下九品':'';return STEP[Math.max(0,Math.min(STEP.length-1,i+d))]}
 /* 知道夜襲計畫：慧悟本人／同伴那裡聽來的、洞察慧悟，或苦覺寺線（P1F苦覺06）答應入夥、轉頭去告密的 */
 const knows=()=>!!(F('慧悟夜襲知情')||F('慧悟夜襲')||['入夥','告密','知情'].includes(F('夜襲計畫')));
 /* 慧悟找人的時間：P1E06-e 完成後第 3 天起，到 P1E11 為止 */
 const planPhase=()=>Ev.isDone('P1E06-e')&&G.cal.day>=(Ev.st('P1E06-e').day||0)+3&&!Ev.isDone('P1E11');
 const mapName=id=>(DB.T.map[id]&&DB.T.map[id].name)||(typeof MAP!='undefined'&&MAP[id]&&MAP[id].n)||id;
 return{F,ZF,rg,ylDead,monk,ylLv,target,ylPlace,STEP,realGrade,shift,knows,planPhase,mapName,inZF:()=>ZF.includes(rg())}})();

/* 每段對話開頭重算的暫存旗標（給對話腳本的條件用） */
DB.hook('cSync',()=>{const S=(k,v)=>{if(v)G.flags[k]=v===true?1:v;else delete G.flags[k]};const F=P1C.F;
 S('_c楊凌亡',P1C.ylDead());S('_c監事',!!F('山河監事'));S('_c捕頭',!!F('捕頭任命'));S('_c內功',!!Arts.inner());S('_c出家',P1C.monk());
 S('_c州府',P1C.inZF());S('_c州府名聲',World.fameOf('長河州府')>=20);S('_c有武技',Arts.list().some(a=>a.d.type!='內功'));
 S('_c八品',/八品|七品/.test(F('造冊品級')||''));S('_c目標',Ev.base(DB.T.event.P1E11||{})!=null?P1C.target():'');
 S('_c楊凌',P1C.ylDead()?'':'在');
 const yl=F('楊凌好感');S('_c楊凌好感',yl!=null&&!isNaN(+yl)?+yl:(World.fav('楊凌')||0));
 const s=Ev.st('P1E11').s;S('_c可告密',P1C.knows()&&P1C.target()=='楊凌'&&(s=='預告'||s=='待發生'||Ev.base(DB.T.event.P1E11)!=null&&s=='未到')&&!F('P1E11'));
 if(P1C.monk()&&!F('法號'))G.flags.法號='明'+[...(G.p.name||'遠')][0]});
/* 記下今天是第幾天：cMark 旗標名 */
DB.hook('cMark',k=>{World.set(k,G.cal.day)});
/* 節點搬家：狀態改回待發生，where 跟著 _段 旗標換地方 */
DB.hook('cHold',id=>{const s=Ev.st(id);s.s='待發生';s.since=G.cal.day;Ex.dirty();UI.hud()});
/* 跳到今天的某個時辰（等天黑用） */
DB.hook('cWait',h=>{h=+h;if(Clock.hour()<h)Clock.skipTo(G.cal.day,h)});
/* 擲骰：cRoll 百分比 旗標 */
DB.hook('cRoll',(p,k)=>{World.set(k,Math.random()*100<+p?1:0)});
/* 楊凌好感（設計書是旗標 楊凌好感，0～100；同時改 NPC 好感，畫面看得到） */
DB.hook('cYL',n=>{n=+n;const v=P1C.F('楊凌好感');const b=v!=null&&!isNaN(+v)?+v:10;World.set('楊凌好感',Math.max(0,Math.min(100,b+n)));World.addFav('楊凌',n)});
/* 數字旗標加減：cAdd 旗標 數字 */
/* 玩家群名聲沒有任何地方讀，不再跳提示（巡查 2026-12-07：照使用者，沒作用的數值不顯示） */
DB.hook('cAdd',(k,n)=>{World.set(k,(+World.flag(k)||0)+(+n||0))});

/* ─────────────── 物品、敵人、戰鬥 ─────────────── */
DB.item({id:'武僧長棍',name:'武僧長棍',price:3000,desc:'苦覺寺武僧用的齊眉棍，沉手。力量 +15。',eq:{slot:'wield',str:15,atk:18,look:'staff'}});
DB.item({id:'疾風步殘頁',name:'疾風步殘頁',price:5000,desc:'慧悟身上搜出的幾頁身法秘笈。用了可以學會（或加深）疾風步。',use:{fx:'artnow 疾風步'}});
DB.item({id:'錢掌櫃真帳',name:'錢掌櫃的真帳',price:0,desc:'錢掌櫃親手理出的帳本。缺的兩萬兩，每一筆都是楚元昊父子批的。'});
DB.item({id:'楚家兩本帳',name:'楚家的兩本帳',price:0,desc:'從楚家帳房摸出來的真假兩本帳，筆跡和印鑑對得上楚華升。'});
DB.item({id:'錢掌櫃遺物',name:'錢掌櫃的玉扳指',price:0,desc:'從大槐樹下挖出來的，錢家娘子認得。'});

DB.enemy({id:'慧悟',name:'慧悟',look:'hn',str:31,agi:16,spi:15,hp:510,exp:2600,skills:['e_hit','e_charge','e_roar'],boss:1});
DB.enemy({id:'玩家武僧',name:'玩家武僧',look:'hn',str:20,agi:12,hp:240,exp:700,skills:['e_hit','e_charge']});
DB.enemy({id:'楚華升',name:'楚華升',look:'gd2',str:14,agi:9,hp:140,exp:260,skills:['e_hit','e_stab']});
DB.enemy({id:'罷工玩家',name:'帶頭鬧事的玩家',look:'m2',str:13,agi:9,hp:150,exp:280,skills:['e_hit']});
DB.enemy({id:'赤金護衛',name:'赤金礦護衛',look:'城衛',str:17,agi:11,hp:180,exp:400,skills:['e_cut','e_stab']});
DB.enemy({id:'吳嘯塵_夜',name:'吳嘯塵',look:'吳嘯塵',str:28,agi:18,hp:450,exp:2000,skills:['e_hit','e_cut','e_charge']});

DB.battle({id:'P1Q12_護院',title:'帳房夜襲',enemies:['楚家護院','楚家護院'],lethal:false,loseText:'你被一棍掃倒，眼前一黑。'});
DB.battle({id:'P1E09_帳房',title:'楚家帳房',enemies:['楚家護院','楚家護院','楚家護院'],lethal:false,loseText:'護院把你打昏，扔到了巷子口。'});
DB.battle({id:'P1E09_楚華升',title:'追楚華升',enemies:['楚華升'],lethal:false,flee:false,loseText:'楚華升翻牆跑了。'});
DB.battle({id:'P1E10_清場',title:'罷工・清場',enemies:['罷工玩家','罷工玩家','罷工玩家'],lethal:false,loseText:'你被人群擠倒，挨了好幾腳。'});
DB.battle({id:'P1E10_奪礦',title:'罷工・奪礦',enemies:['赤金護衛','赤金護衛','赤金護衛'],lethal:false,loseText:'護衛把你架出了礦場大門。'});
DB.battle({id:'P1E11_慧悟',title:'慧悟夜襲',enemies:['慧悟','玩家武僧','玩家武僧','玩家武僧'],lethal:false,flee:false,lose:'call cNoop'});
DB.battle({id:'P1E11_武僧',title:'夜襲・武僧',enemies:['玩家武僧','玩家武僧','玩家武僧'],lethal:false,loseText:'你被三個和尚按在地上。'});
DB.battle({id:'P1E11_武僧弱',title:'夜襲・報仇的武僧',enemies:['玩家武僧','玩家武僧','玩家武僧'],fear:1,lethal:false,flee:false,lose:'call cNoop'});
/* 你是榜首時的夜襲分兩場：先打三個師弟（開場驚懼：攻擊、防禦、速度、閃避 −25%），再單挑慧悟；中間不回血 */
DB.battle({id:'P1E11_武僧夜',title:'夜襲・慧悟的三個師弟',enemies:['玩家武僧','玩家武僧','玩家武僧'],fear:1,lethal:false,flee:false,lose:'call cNoop'});
DB.battle({id:'P1E11_慧悟單',title:'夜襲・慧悟',enemies:['慧悟'],lethal:false,flee:false,lose:'call cNoop'});
DB.battle({id:'P1E11_吳嘯塵',title:'夜襲・吳嘯塵',enemies:['吳嘯塵_夜'],lethal:false,loseText:'吳嘯塵一刀背把你拍倒。'});
/* 夜襲的生死戰：輸了直接接 ending D-夜襲，不跳系統的「昏迷／起身」視窗、不扣錢（戰鬥本身是 lethal:false，好讓結局字卡由對話來播） */
DB.hook('cNoop',()=>{});
DB.hook('cDeathFight',async id=>{const oa=UI.ask;UI.ask=function(t,...a){return t=='昏迷'?Promise.resolve(1):oa.call(this,t,...a)};
 try{const r=await Fight.start(id);World.set('_勝',r.win?1:0)}finally{UI.ask=oa}});
/* 和慧悟一夥打楊凌：楊凌的數值照當時等級算 */
DB.hook('cFightYL',async()=>{const lv=P1C.ylLv();const oa=UI.ask;UI.ask=function(t,...a){return t=='昏迷'?Promise.resolve(1):oa.call(this,t,...a)};let r={win:false};try{r=await Fight.start({id:'P1E11_楊凌',title:'夜襲・楊凌',noQuick:1,flee:false,lethal:false,lose:'call cNoop',
 enemies:[{id:'楊凌夜',name:'楊凌',look:'yang',str:Math.round(lv*2.1),agi:Math.round(lv*1.5),spi:60,hp:lv*38,exp:lv*120,skills:['e_hit','e_charge','e_roar'],boss:1}]})}finally{UI.ask=oa}World.set('_勝',r.win?1:0)});

/* ─────────────── 結局資料（1.12，id 和設計書一樣） ─────────────── */
DB.ending({id:'P1S01',kind:'小結局',name:'礦工一生',text:'你成了礦上最老實的礦工。神域的風雲與你無關，你每天挖一兩礦，換一碗麵。多年後有人提起那個挖礦成神的人，你說：「我見過他。他以前就在我旁邊挖。」'});
DB.ending({id:'P1S02',kind:'小結局',name:'蛇幫小頭目',text:'齊大龍賞你一條碼頭。你收保護費、喝花酒，直到某天戎族的船靠了岸，你才明白自己一直在替誰看門。'});
DB.ending({id:'P1S03',kind:'小結局',name:'投奔北方',text:'你騎馬越過邊境，再也回不了趙國。',cont:'你在狼牙堡替巨靈門跑腿，過了四十天。'});
DB.ending({id:'P1S04',kind:'小結局',name:'青燈古佛',text:'你在後山羅漢洞閉關。外面風起雲湧，你只聽見鐘聲。'});
DB.ending({id:'P1S05',kind:'小結局',name:'赤金礦主',text:'你把赤金礦經營成趙國最大的礦場，娶（嫁）了你的戀人。礦工村的孩子都喊你一聲「監事伯」。'});
DB.ending({id:'P1S06',kind:'小結局',name:'青山城捕頭',text:'你守著這座三十萬人的小城，收孝敬、辦小案。品級再也沒往上走，十年後穿著那身舊鐵衣退休。這座城很平安。'});
DB.ending({id:'P1S07',kind:'小結局',name:'礦賊王',text:'你成了地下的火晶岩之王。鐵衣司的畫像貼滿青山城，卻沒人知道畫的是你。'});
DB.ending({id:'D-餓死',kind:'死亡',name:'餓死',text:'流民的屍體被丟進亂葬崗。'});
DB.ending({id:'D-迷路',kind:'死亡',name:'迷路',text:'火摺子熄了，黑暗裡只剩你自己的心跳。'});
DB.ending({id:'D-坍塌',kind:'死亡',name:'坍塌',text:'你被埋在火晶岩下，石頭還發著微光。'});
DB.ending({id:'D-蟲群',kind:'死亡',name:'蟲群',text:'幾息之間只剩骨頭。'});
DB.ending({id:'D-伏擊',kind:'死亡',name:'伏擊',text:'你的屍體和別人埋在一起。'});
DB.ending({id:'D-慧能滅口',kind:'死亡',name:'慧能滅口',text:'慧能一掌震碎你的心脈，低聲道「阿彌陀佛」。'});
DB.ending({id:'D-吳缺',kind:'死亡',name:'吳缺',text:'你成了「畏罪潛逃、被監事正法的礦賊頭領」。'});
DB.ending({id:'D-秋決',kind:'死亡',name:'秋決',text:'秋後問斬，圍觀的人說「又一個戎族奸細」。'});
DB.ending({id:'D-吳滿',kind:'死亡',name:'吳滿',text:'吳滿把你的頭掛在破廟門口。'});
DB.ending({id:'D-鴻門宴',kind:'死亡',name:'鴻門宴',text:'蛇幫總堂的地板被血浸透。'});
DB.ending({id:'D-鬼蛛',kind:'死亡',name:'鬼蛛',text:'石窟裡多了一具被蛛絲包住的繭。'});
DB.ending({id:'D-夜襲',kind:'死亡',name:'夜襲',text:'你到死都沒問出那個「秘密」。'});
DB.ending({id:'D-追捕',kind:'死亡',name:'追捕',text:'公告牆上，你的名字被劃掉。'});

/* ─────────────── 任務日誌 ─────────────── */
DB.quest({id:'P1Q12',name:'錢掌櫃三天沒回家',tab:'支線',giver:'錢家娘子',
 stages:['錢家娘子說，錢掌櫃最後一晚還在楚家帳房對帳。去帳房看看。','帳桌上那張燒了一半的紙條寫著「西郊槐樹」。去州府西郊的槐樹林。','大槐樹下挖出了錢掌櫃。把消息交給治安處的雲若，或交給楚華天。','已經交代清楚了。'],reward:'楚家案線索；錢家好感'});
DB.quest({id:'P1E09查案',name:'楚家藥行冤案',tab:'主線',giver:'楚華天',
 stages:['楚華天求你幫忙。','去州府西郊的槐樹林，挖開大槐樹下的新土。','夜裡（戌時 PM 07:00～卯時 AM 05:00）潛進楚家帳房，找出真假兩本帳。','隔天起的白天（辰時 AM 07:00～戌時正 PM 08:00）到楚家正堂，和治安處一起對質。','結案了。'],reward:'十顆培元丹、功勞、破案經驗'});

/* ─────────────── NPC：新角色、作息覆寫、可戀愛的角色 ─────────────── */
/* 錢掌櫃：原作息寫死 day<50，改照節點（失蹤＝P1E06-c 完成後第 2 天夜裡）；救下來的話，白天都在楚家帳房當你的帳房 */
DB.npc({id:'錢掌櫃',sched:[AT('楚家帳房',700,[7,21],'flag:錢掌櫃獲救'),AT('楚家藥倉一',900,[7,18]),AT('楚家帳房',700,[18,21]),HIDE([21,7])]});
/* 羅宇：原作息寫死 day>=52，改照「羅宇到礦」（P1E06-c 完成後第 4 天） */
DB.npc({id:'羅宇',sched:[AT('赤金礦',1700,[6,20],'flag:羅宇到礦'),{h:[0,24],hide:1,cond:'!flag:羅宇到礦'}]});
/* 楚家的人：結案後楚元昊、楚華升關進州府大牢；冤殺時楚元初問斬 */
DB.npc({id:'楚元昊',sched:[AT('州府大牢',700,[0,24],'flag:楚華升落網')]});
DB.npc({id:'楚華升',sched:[AT('州府大牢',1000,[0,24],'flag:楚華升落網')]});
/* 楚家案期間的洞察（巡查 2026-12-07：劇情洞察看得到，直接用技能原本看不到） */
const cCase=()=>Ev.st('P1E09').s=='進行中'&&!World.flag('楚家結果');
DB.npc({id:'楚華升',crime:G=>cCase()&&!World.flag('楚華升落網')?'近三日：半夜帶著兩個護院，把錢掌櫃架到西郊老槐樹下，埋了。':null});
DB.npc({id:'楚元昊',crime:G=>cCase()?'近三日：拿五千兩銀票四處找人，要人在治安處作證說大哥楚元初通敵。':null});
DB.npc({id:'楚元初',cond:'!flag:楚元初死'});
/* 1.10 示例二、三：州府北城武市丹藥鋪的掌櫃（原創 NPC） */
P1NPC('丹藥鋪掌櫃','丹藥鋪掌櫃','丹藥鋪掌櫃',[AT('武市丹藥鋪',700,[8,20]),HIDE([20,8])],'',{talk:'c_丹藥鋪',panel:{native:1,job:'掌櫃',str:5,agi:5,spi:9}});
/* P1Q12：錢掌櫃的家屬（原創 NPC），錢掌櫃失蹤後在楚家藥行門口求人 */
P1NPC('錢家娘子','錢家娘子','錢家娘子',[AT('楚家大門',520,[8,18],'flag:錢掌櫃死,!flag:P1Q12結'),HIDE([0,24])],'',{talk:'c_錢家娘子',panel:{native:1,job:'錢掌櫃的妻子',str:3,agi:3,spi:6}});
/* 1.11：可以發展感情線的角色。所有成年女角都能戀愛；男角照設計書不限玩家性別。吳萌本期只當朋友（好感最多 39） */
for(const id of['雲若','沈荷','石紅姑','阿禾','江小魚','紅英','芸娘','苗三娘','陳國慶','楚華天','韓烈'])DB.npc({id,romance:true});

/* 武市丹藥鋪：一般價、看人下菜碟（加價兩成）。蘊靈丹要宗門牌子或鐵衣司信函（1.10 示例二） */
(()=>{const L=['jcy','jdw','yangqi','xuyuan','yunling'];const C={yunling:'fac:鐵衣司｜fac:山河宗｜fac:苦覺寺｜fac:藥幫｜fac:礦幫｜has:jieshao'};
 DB.shop({id:'武市丹藥鋪',name:'武市丹藥鋪',items:L,cond:C,open:'hour:8-20',closed:'丹藥鋪打烊了'});
 DB.shop({id:'武市丹藥鋪_貴',name:'武市丹藥鋪（貴兩成）',items:L.map(k=>[k,Math.round(((DB.T.item[k]||{}).price||0)*1.2)]),cond:C,open:'hour:8-20',closed:'丹藥鋪打烊了'});
 /* 楚家翻案後：楚家成了你的丹藥供應商（九折） */
 DB.shop({id:'楚家藥櫃',name:'楚家藥行（自己人價）',items:[['peiyuan',4500000],['yunling',450000],['yunling2',180000],['jcy',27],['yangqi',270000]]})})();

/* ─────────────── P1E08 造冊考核（臨時加開＝小機緣；常態場＝每月初一、十五） ─────────────── */
DB.event({id:'P1E08-加開',kind:'notice',pre:'P1E06-e',gap:0,ch:'傳聞',fx:'chance P1E08 heard',
 get text(){const b=G&&G.p.birth;const how={礦區:'青山城坐馬車當天就到',貧民巷:'就在內城北邊',漁村:'亭江坐船到州府',苦竹村:'走半天或騎馬到州府'}[b]||'坐馬車當天就到';
  return`蛇幫抄了。史信要青山城一帶有本事的人立刻造冊：明天起長河州府治安處臨時加開造冊考核，只開兩天（${how}）。`}});
DB.event({id:'P1E08',kind:'chance',name:'造冊考核（臨時加開）',pre:'P1E06-e',days:[1,1],tries:[{}],lost:'加開的考核就結束了（之後每月初一、十五還有常態場）',
 where:{map:'造冊院',x:950,label:'臨時造冊報名桌',area:'長河州府・鐵衣司治安處演武場'},need:'練過一門內功；造冊銀 10 兩',
 start:'c_P1E08臨時'});
/* 楊凌的預設：加開那天刀架孫彪脖子，判上八品。傳聞在加開造冊結束的隔天（使用者 2026-12-07：跟著你那場造冊，不會比它早；巡查 2026-12-08：加開場開兩天，等關了才傳） */
DB.event({id:'P1E08-楊凌',kind:'notice',pre:'P1E06-e',gap:2,wait:1,waitFor:()=>{const c=G.chance&&G.chance.P1E08;return c&&c.to!=null?c.to+1:null},ch:'傳聞',popup:false,req:'!flag:楊凌死,!flag:楊凌=死',
 text:'聽說這回州府加開造冊，青山城那個楊凌用一手快刀把刀架上了孫彪的脖子，當場判了上八品。'});
/* 常態場：初一、十五的告示 */
DB.on('day',day=>{const d=Clock.md(day).d;if(d==1||d==15)Ev.news('今天是'+(d==1?'初一':'十五')+'，長河州府治安處和青山府衙開放造冊。練過內功的武者可以去考品級。','傳聞')});
/* 常態造冊：每月初一、十五。州府治安處的造冊院有報名桌（只在當天出現）；青山府衙另有常駐的報名牌，給錯過 P1E08 或想升品的人 */
P1C.examDay=()=>{const d=Clock.md(G.cal.day).d;return d==1||d==15};
DB.map({id:'造冊院',points:[{id:'c造冊常態',x:1150,label:'造冊報名（初一、十五）',prop:'desk',cond:G=>P1C.examDay(),act:'c_P1E08常態'}]});
DB.hook('c造冊入口',async()=>{if(!P1C.examDay()){const d=Clock.md(G.cal.day).d;await Dlg.line('旁白',`告示牌上寫著：「每月初一、十五，府衙代辦造冊考核。」今天是${Clock.md(G.cal.day).txt}，${d<15?'離十五還有 '+(15-d)+' 天':'等下個月初一'}。`);return}
 await Dlg.run('c_P1E08常態')});
DB.map({id:'青山城府衙',points:[{id:'造冊報名',x:900,label:'造冊報名（初一、十五）',prop:'board',act:'call c造冊入口'}]});

DB.dialog('c_P1E08臨時',`
# start
! flag _c臨時=1
旁白：治安處演武場擠得水洩不通。青山城來的、州府本地的武者排成一條長龍，少說也有上百人。
史信：（站在台階上）蛇幫的案子結了，往後州府要用人。今天這場是加開的，有本事的，登記入冊！
! dialog c_造冊
`);
DB.dialog('c_P1E08常態',`
# start
! unflag _c臨時
旁白：今天是常態造冊的日子。報名處照樣擠了上百人，大半都會落選。
! dialog c_造冊
`);
/* 造冊本身：考核流程呼叫 exam 九品／exam 八品（系統代理實作，結果寫 造冊品級），這裡做報名、立場、旗標與獎勵 */
DB.dialog('c_造冊',`
# start
! call cSync
@if flag:造冊品級 -> again
-> desk
# again
治安處書吏：你不是已經登記過了？{flag:造冊品級}。想重考也行，造冊銀照收。
# desk
治安處書吏：造冊銀十兩，練過內功的才收。申請九品找呂主事，申請八品找孫主事。
治安處書吏：造了冊，你在官府名冊上就有品級，往後衙門升官、辦案論功都看這個。九品好考；八品要撐過孫主事十招，考上了，鐵衣司升八品、辦案記功都用得到。
? 報考九品，考官呂湛（比較好過） -> how9
? 報考八品，考官孫彪（難；考上了升官、記功都用得到） -> how8
? 不造冊，轉身走人（官府不認你這號人：朝廷聲望 −5） [?!flag:造冊品級] -> refuse
? 改天再來 -> end
# how9
呂湛：（抱著胳膊）十招。被打倒、出了圈子，就算落選。準備好了就上來。
! exam 九品
-> result
# how8
孫彪：（上下打量你）八品？口氣不小。撐過我十招再說。
@if flag:_c臨時=1 -> how8b
-> how8c
# how8b
旁白：雲若站在廊下看熱鬧，手裡還拿著一卷名冊。
# how8c
! exam 八品
-> result
# refuse
旁白：你看了一眼那條長龍，轉身走出治安處。從今天起，你就是官府名冊上沒有登記的武者。
! flag P1E08=黑戶; camp 朝廷 -5
-> done2
# result
@if flag:_造冊=沒考 -> notake
@if flag:_造冊=不過 -> fail
@if flag:P1E08=奇勝 -> qisheng
@if flag:P1E08=虛報 -> xubao
-> done
# notake
治安處書吏：想好了再來，後面還排著人呢。
-> done2
# qisheng
孫彪：（摸著脖子，哈哈大笑）好快的手！這一場不用再考了，我親筆寫！
@if flag:_c臨時=1 -> qyun
-> done
# qyun
雲若：（在名冊上圈了一筆，抬頭多看了你一眼）青山城來的？……有意思。
! fav 雲若 +10; mem 雲若 造冊時刀架孫彪; mem 孫彪 被刀架過脖子
-> done
# xubao
旁白：書吏看了考官一眼，什麼也沒問，低頭把你的名字抄進冊子。
-> done
# fail
旁白：書吏頭也不抬地在名冊上劃了一道。
治安處書吏：落選。下次初一、十五再來。
-> done2
# done
! call cGradeSet
# done2
@if flag:_c臨時=1 -> close
-> end
# close
! chance P1E08 done
`);
/* 造冊結果由系統的 exam 寫（造冊品級、造冊八品、P1E08、_造冊），這裡只補面板欄位 */
DB.hook('cGradeSet',()=>{const g=P1C.F('造冊品級')||'';G.p.regRank=g;if(/八品|七品/.test(g))World.set('造冊八品',1)});

/* ─────────────── P1Q12 錢掌櫃失蹤（P1E09 的前置） ───────────────
   P1E06-c 完成後第 1 天：錢掌櫃好感 ≥ 30 的人會收到求助（在州府當面說，不在就托人捎信）。
   第 2 天：小機緣「錢掌櫃失蹤那晚」——夜裡（戌時）楚家護院來帳房綁人；護住他＝P1E09=救錢。
   錯過（或沒護住）＝錢掌櫃死；第 5 天起錢家娘子在楚家藥行門口求人（支線 P1Q12：帳房 → 西郊槐樹 → 挖屍 → 報官或告訴楚華天）。 */
DB.event({id:'V錢掌櫃求助',kind:'visit',pre:'P1E06-c',gap:1,hour:10,req:'fav:錢掌櫃>=30,!flag:錢掌櫃死',start:'c_錢掌櫃求助'});
/* 信上寫「明晚」：收信（第 1 天）的隔天才開始，只開那一天（exact）；沒收到信的人看不到，時間過了照樣出事（巡查 2026-12-08） */
DB.event({id:'P1Q12-前夜',kind:'chance',name:'錢掌櫃對帳的那晚',pre:'P1E06-c',days:[2,2],wait:2,exact:1,req:'flag:錢掌櫃來信',tries:[{}],when:'hour:7-21',lost:'錢掌櫃會被人帶走',
 where:{map:'楚家帳房',npc:'錢掌櫃',x:760,label:'錢掌櫃的帳房',area:'長河州府・楚家帳房'},need:'當天亥時 PM 09:00 以前到帳房守著錢掌櫃（他酉時正 PM 06:00 以後回帳房對帳，來早了可以等）',
 start:'c_P1Q12前夜',onMiss:['call cQianGone']});
DB.hook('cQianGone',()=>{if(P1C.F('錢掌櫃獲救'))return;World.set('錢掌櫃失蹤',1);World.set('錢掌櫃死',1);Ev.news('楚家帳房出事了：錢掌櫃對完帳就沒回家，帳房裡一片狼藉。','傳聞')});
DB.event({id:'P1Q12-報案',kind:'notice',pre:'P1E06-c',gap:5,wait:1,waitFor:()=>{const c=G&&G.chance&&G.chance['P1Q12-前夜'];return c&&c.from!=null?c.from+3:null},req:'flag:錢掌櫃死',ch:'傳聞',popup:false,
 text:'楚家藥行的錢掌櫃已經三天沒回家。錢家娘子天天在楚家藥行門口哭著求人幫忙找。'});
DB.map({id:'楚家帳房',points:[{id:'c帳桌',x:980,label:'錢掌櫃的帳桌',prop:'desk',/* 藥幫成員正在走勢力主線「錢掌櫃失蹤」的帳房、槐樹林兩步時，這條查法的點不出現；任一條結案（P1Q12）後也不出現（代理回報 2026-12-08：屍體可以挖兩次） */cond:'flag:P1Q12進度=1,!flag:P1E09起日,!flag:P1Q12,!flag:步:P1F藥幫04>=2｜flag:P1Q12進度=1,!flag:P1E09起日,!flag:P1Q12,!ev:P1F藥幫04=待發生',act:'c_P1Q12帳桌'}]});
DB.map({id:'西郊槐樹林',points:[{id:'c槐樹',x:820,label:'大槐樹下的新土',prop:'tree',cond:'flag:P1Q12進度=2,!flag:P1E09起日,!flag:P1Q12,!flag:步:P1F藥幫04>=2｜flag:P1Q12進度=2,!flag:P1E09起日,!flag:P1Q12,!ev:P1F藥幫04=待發生',act:'c_P1Q12挖'}]});

DB.dialog('c_錢掌櫃求助',`
# start
! call cSync
@if flag:_c州府 -> here
旁白：一個跑腿的小廝找到你，塞給你一封皺巴巴的信。是錢掌櫃的字。
系統：「楚家的帳越對越不對，缺的那兩萬兩，批條都不是家主的筆跡。我這兩天總覺得有人跟著我。明晚我在楚家帳房把真帳理出來，你若得空，來坐一坐。——錢」
-> heard
# here
錢掌櫃：（左右張望，把你拉到牆角）{稱呼}，這件事我只敢跟你說……
錢掌櫃：楚家帳上兩萬兩的缺口，批條都不是家主的筆跡。我這兩天被人盯上了。
錢掌櫃：明晚我在帳房把真帳理出來。你若信得過我，來陪我坐一會兒。
# heard
! flag 錢掌櫃來信; chance P1Q12-前夜 heard
! chance P1Q12-前夜 track
`);
DB.dialog('c_P1Q12前夜',`
# start
! call cSync
@if hour:21-24 -> late
@if hour:0-7 -> late
@if hour:19-21 -> night
@if hour:18-19 -> talk
旁白：帳房的門虛掩著，桌上攤著幾本帳。錢掌櫃白天在藥倉，聽說晚上才回帳房對帳。
? 在這裡等他回來 {call cWait 18} -> talk
? 先走 -> end
# talk
錢掌櫃：（揉了揉眼睛）是你啊……坐。這幾天帳越對越不對勁。
錢掌櫃：兩萬兩的缺口，全落在家主頭上。可那幾筆藥材，批條根本不是家主的筆跡。
錢掌櫃：我今晚把真帳理出來，明天一早交給家主。
? 今晚我留下來陪你 {call cWait 20} -> night
? 你自己小心 -> bye
# bye
錢掌櫃：放心，這是楚家的帳房，誰敢亂來。
-> end
# night
旁白：夜深了，帳房裡只剩一盞油燈。窗紙上忽然映出兩道人影，門閂被輕輕挑開。
楚家護院：錢掌櫃，二少爺請你去西郊走一趟。
錢掌櫃：你、你們……
? 擋在錢掌櫃前面 -> fight
? 躲進帳櫃後面，看他們要做什麼 -> hide
# fight
! battle P1Q12_護院
@if flag:_勝=1 -> win
旁白：等你醒來，帳房裡空無一人。油燈翻倒在地，帳本被撕得一頁不剩。
旁白：你想起倒下前護院那句話：「二少爺請你去西郊走一趟。」
! flag 錢掌櫃埋屍線索
! chance P1Q12-前夜 taken 沒能護住錢掌櫃，他被人帶走了
旁白：（你沒能護住錢掌櫃。他被人帶走了，這一去，人是救不回來了。）
-> end
# hide
旁白：兩個護院一左一右架起錢掌櫃，捂著他的嘴拖出門去。你遠遠跟了一段，看見他們出了西城門，穿過藥行街，從藥幫公所往北，進了西郊。
! flag 錢掌櫃埋屍線索; mem 錢掌櫃 見死不救
! chance P1Q12-前夜 taken 錢掌櫃被人帶走了
旁白：（錢掌櫃就這樣被帶走了。這一去，人是救不回來了。）
-> end
# late
旁白：帳房裡一片狼藉。油燈翻倒，帳本被撕得粉碎，錢掌櫃不見了。
! chance P1Q12-前夜 taken 來晚了，錢掌櫃已經被人帶走
-> end
# win
旁白：一個護院倒地不起，另一個爬起來就往外跑。
錢掌櫃：（臉色慘白）……二少爺。是二少爺要我的命。
錢掌櫃：這是真帳，你收好。缺的兩萬兩，每一筆都是二老爺父子批的。只有交給你，我才放心。
! item 錢掌櫃真帳; flag P1E09=救錢; flag 錢掌櫃獲救; karma +80; fav 錢掌櫃 +30; mem 錢掌櫃 救過他的命
! chance P1Q12-前夜 done
錢掌櫃：往後你的帳，我替你管。這條命是你給的。
`);
DB.dialog('c_錢家娘子',`
# start
! call cSync
@if flag:P1Q12 -> closed
@if flag:P1Q12進度>=1 -> going
錢家娘子：（眼睛哭得紅腫）這位{公子姑娘}，你見過我家老錢嗎？三天了，他一句話都沒捎回來……
錢家娘子：他走那晚還說帳房的帳不對，要連夜理清楚。我勸他別管閒事，他不聽……
? 我幫你找找 [?qlv:P1Q12] {quest P1Q12 start; flag P1Q12進度=1} -> help
? 洞察 [?skill:洞察] {call insight 錢家娘子} -> start
? 偷看面板 {call view 錢家娘子} -> start
? 節哀 -> end
# help
錢家娘子：他最後是在楚家帳房。求你去看看……
@if flag:錢掌櫃埋屍線索 -> know
-> end
# know
? 告訴她：那晚楚家護院說要帶他去西郊 {flag P1Q12進度=2; quest P1Q12 stage 1} -> know2
? 先不說 -> end
# know2
錢家娘子：（身子一晃）西郊……那一帶只有荒地，和那棵老槐樹……
-> end
# closed
錢家娘子：老錢的事，總算有人替他出頭了。……多謝你們。
-> end
# going
錢家娘子：有老錢的消息了嗎？……
? 洞察 [?skill:洞察] {call insight 錢家娘子} -> going
? 偷看面板 {call view 錢家娘子} -> going
? 離開 -> end
`);
DB.dialog('c_P1Q12帳桌',`
# start
旁白：錢掌櫃的帳桌被人收拾過，乾淨得過頭。你蹲下來，在桌腳的炭盆裡撥出半張沒燒完的紙。
系統：「……酉時三刻，西郊，槐樹下，帳的事當面說清……」
旁白：字跡潦草，不像錢掌櫃的手筆。
! flag P1Q12進度=2; quest P1Q12 stage 1
`);
DB.dialog('c_P1Q12挖',`
# start
旁白：老槐樹底下，有一片土的顏色比旁邊深，上面胡亂蓋著落葉。
? 挖開來看看 -> dig
? 先不動 -> end
# dig
旁白：挖到三尺深，鍬尖碰到了一塊布。……是錢掌櫃。他手上還戴著那枚玉扳指。
! item 錢掌櫃遺物; flag 錢掌櫃屍體=尋獲; flag 錢掌櫃埋屍線索; flag P1Q12進度=3; quest P1Q12 stage 2
? 報給州府治安處 -> gov
? 先去告訴楚華天 -> chu
# gov
@if hour:7-20 -> govday
旁白：你連夜敲開治安處的門。雲若披著外衣出來，聽完臉色一沉，當場派人去西郊收屍。
-> gov2
# govday
旁白：你趕到州府治安處。雲若聽完臉色一沉，當場派人去西郊收屍。
# gov2
雲若：……這案子，治安處接了。你做得對。
! flag P1Q12=治安處; fav 雲若 +5; fav 錢家娘子 +30; flag P1Q12結; quest P1Q12 stage 3; quest P1Q12 done; karma +20
-> end
# chu
旁白：楚華天聽完，整個人晃了一下，扶著櫃台才站穩。
楚華天：錢叔他……是誰？到底是誰！……我一定要查出來，替錢叔、替我爹討個公道！
! flag P1Q12=楚華天; fav 楚華天 +10; fav 錢家娘子 +30; flag P1Q12結; quest P1Q12 stage 3; quest P1Q12 done; karma +20
`);

/* ─────────────── P1E09 楚家藥行冤案（世界主線節點，和 P1E10 並列） ─────────────── */
DB.event({id:'P1E09',kind:'big',name:'楚家藥行冤案',pre:'P1E06-e',gap:2,wait:1,len:2,
 get where(){const k=P1C.F('_P1E09段');
  if(k=='挖屍')return{map:'西郊槐樹林',x:820,label:'大槐樹',area:'長河州府西郊・槐樹林'};
  if(k=='帳房')return{map:'楚家帳房',x:980,label:'帳櫃',area:'長河州府・楚家帳房'};
  if(k=='對質')return{map:'楚家正堂',npc:'楚元初',x:700,area:'長河州府・楚家正堂'};
  return{map:'楚家藥行',npc:'楚華天',x:900,area:'長河州府・楚家藥行'}},
 get when(){const k=P1C.F('_P1E09段');if(k=='帳房')return'night';if(k=='對質')return G=>G.cal.day>(+World.flag('P1E09起日')||0)&&Clock.hour()>=7&&Clock.hour()<20;if(k=='挖屍')return'';return'hour:7-20'},
 get whenText(){const k=P1C.F('_P1E09段');return k=='帳房'?'夜裡':k=='對質'?`開服第 ${(+World.flag('P1E09起日')||0)+1} 天起的白天，${Clock.at(7)}～${Clock.at(20)}`:'白天'},
 join:'人在長河州府',stances:['救下錢掌櫃（要在錢掌櫃失蹤那晚）','為家主翻案','收楚元昊的錢','兩頭收錢','交差不深查'],
 start:'c_P1E09',def:'call cP1E09def',
 get defText(){return P1C.ylDead()?'楚家的案子沒人深查。楚元初被當成通敵的主謀問斬，楚元昊接掌了楚家藥行。':'你沒有插手楚家的案子。楊凌一眼看穿楚華升，在西郊大槐樹下挖出錢掌櫃，替楚元初翻了案；他婉拒了雲若的招攬，表態效忠史信。楚華天把十顆培元丹送給了他。'}});
DB.hook('cP1E09def',()=>{if(P1C.ylDead()){World.set('楚家結果','冤殺');World.set('楚元初死',1)}else{World.set('楚家結果','翻案');World.set('楚華升落網',1)}});
/* 翻案的獎勵：救錢、翻案、兩吃各不同 */
DB.hook('cP1E09win',()=>{const F=P1C.F,p=F('P1E09');
 if(p!='救錢'&&p!='兩吃'){World.set('P1E09','翻案');Pl.karma(50)}
 if(p!='兩吃'){Inv.give('peiyuan',10,true);World.addFav('楚華天',40);World.addFav('楚元初',60)}else{World.addFav('楚華天',-20);World.set('楚家不信',1)}
 Pl.fame('長河州府',15,'楚家冤案');Fx.run('call facContrib 鐵衣司 50 楚家案功勞');
 const g=F('造冊品級')||'';Pl.gainExp(/八品|七品/.test(g)?Pl.need(G.p.lv):Math.round(Pl.need(G.p.lv)/4),'破案');
 if(World.fav('雲若')>=20)World.set('雲若:同查',1)});

DB.dialog('c_P1E09',`
# start
! call cSync
@if flag:_P1E09段=挖屍 -> dig
@if flag:_P1E09段=帳房 -> sneak2
@if flag:_P1E09段=對質 -> confront
! call cMark P1E09起日
! quest P1E09查案 start
@if flag:P1E09=救錢 -> saved
旁白：楚家藥行門口圍滿了看熱鬧的人。門板上貼著鐵衣司的封條，夥計們個個面如土色。
楚華天：這位……{稱呼}！求你幫幫楚家！
楚華天：鐵衣司說我爹私通戎族——帳上少了兩萬兩，藥材全流到北邊去了。明天治安處就要拿人。
楚華天：我爹一輩子連戎族人都沒見過！管了二十年帳的錢掌櫃，偏偏在這時候不見了……
楚華天：只要能洗清我爹的冤屈，楚家拿十顆培元丹謝你。
? 我接了，從錢掌櫃查起（洗清冤屈，楚家謝你十顆培元丹） -> accept
? 讓我想想 -> think
? 這渾水我不蹚，跟著官府走就是 -> watch
# think
旁白：你剛走出藥行，一個穿綢緞的中年人跟了上來，笑得一團和氣。
楚元昊：{稱呼}留步。在下楚家二老爺。……大哥的事，我也痛心。
楚元昊：可證據確鑿，翻不了的。{稱呼}若肯在治安處面前替這案子作個證，五千兩，一文不少。
? 收下銀票（五千兩；要在治安處替他作證，楚元初會被當成通敵犯問斬；善惡 −200） -> bribe
? 兩邊的好處我都要（先拿培元丹和銀票；事後楚家會知道，楚華天不會再把你當自己人） -> both
? 不必了，我替楚華天查 -> accept
# both
旁白：你回頭先收了楚華天的培元丹，轉身又收下楚元昊的銀票。兩邊都以為你是自己人。
! item peiyuan +10; money +5000000; karma -50; flag P1E09=兩吃
旁白：可這案子最後只能有一個結果。你得選一邊。
? 替楚元初翻案 -> accept
? 坐實楚元初通敵（楚元初會被問斬；楚華天好感 −40） -> bribe2
# bribe
旁白：你把銀票收進懷裡。楚元昊拍拍你的肩：「明白人。」
! money +5000000; karma -200; camp 戎族 +5; flag P1E09=冤殺
# bribe2
旁白：第二天，治安處包圍了楚家。你在堂上作證，說親眼看見楚元初和北邊的人來往。
旁白：楚元初被押走的時候一句話也沒說，只回頭看了楚華天一眼。三天後，他在州府西市口問斬。楚元昊接掌了楚家。
! flag 楚家結果=冤殺; flag 楚元初死; flag 冤殺把柄; fav 楚華天 -40; quest P1E09查案 done
@if flag:P1E09=兩吃 -> twoface
-> end
# twoface
旁白：幾天後，林言在酒樓碰見你，替你斟了杯酒。
林言：楚家那兩頭的好處，你都收了吧？……別緊張，我不管。只提醒你一句：這種事做過一次，兩邊就都不會再信你。
! mem 林言 看出你兩頭收錢; flag 楚家不信
-> end
# watch
旁白：你沒有插手。第二天，你跟著治安處的人去圍了楚家。
! flag P1E09=旁觀
@if flag:_c楊凌亡 -> watchdead
旁白：楊凌也在。他只看了楚華升一眼，就把人揪了出來，又帶人到西郊大槐樹下挖出了錢掌櫃。楚元初當場開釋。
! flag 楚家結果=翻案; flag 楚華升落網; quest P1E09查案 done
-> end
# watchdead
旁白：沒有人深查。楚元初被當成通敵的主謀押走，三天後問斬，楚元昊接掌了楚家藥行。
! flag 楚家結果=冤殺; flag 楚元初死; quest P1E09查案 done
-> end
# accept
楚華天：錢掌櫃最後一次露面，是那天晚上在帳房對帳……之後就沒人見過他。
@if flag:錢掌櫃屍體=尋獲 -> already
? 去會會楚華升（要捕快身分和洞察技能） [job=捕快,skill:洞察] -> insight
? 去找錢家娘子問問 -> family
? 夜裡潛進楚家帳房找帳本 -> sneak
? 我知道錢掌櫃被帶去哪裡了 [?flag:錢掌櫃埋屍線索] -> knowdig
# knowdig
旁白：你想起那晚的事——楚家護院要把錢掌櫃帶去西郊。從藥行街的藥幫公所往北，就是西郊。
! flag _P1E09段=挖屍; quest P1E09查案 stage 1; call cHold P1E09
-> end
# already
楚華天：……你、你已經找到錢掌櫃了？
旁白：你把大槐樹下的事說了。楚華天的臉一下子白了。
楚華天：二叔……是華升！明天治安處拿人的時候，請你一定要在場！
! flag _P1E09段=對質; quest P1E09查案 stage 3; call cHold P1E09
-> end
# insight
旁白：楚家大宅的院子裡，楚華升正背著手來回踱步。你走過去，和他對上了眼。
旁白：洞察。他心裡那點東西一下子攤在你眼前——三天前的夜裡，西郊，老槐樹，一把沾了泥的鐵鍬。
楚華升：（被你看得發毛）你、你看什麼？
旁白：你什麼也沒說，轉身就走。錢掌櫃在哪裡，你已經知道了。
! flag 錢掌櫃埋屍線索; flag _P1E09段=挖屍; quest P1E09查案 stage 1; call cHold P1E09
-> end
# family
旁白：錢家就住在藥工宿舍後頭。錢家娘子的眼睛哭得紅腫。
錢家娘子：那晚他說帳不對，要連夜理清楚……後來有個倒夜香的說，看見兩個人架著一個人，往西城門去了。
錢家娘子：西郊那一帶，除了荒地，就只有那棵老槐樹……
! flag 錢掌櫃埋屍線索; flag _P1E09段=挖屍; quest P1E09查案 stage 1; call cHold P1E09
-> end
# sneak
楚華天：帳房夜裡鎖著，有護院輪班……你千萬小心。
! flag _P1E09段=帳房; quest P1E09查案 stage 2; call cHold P1E09
-> end
# sneak2
旁白：夜深了。你貼著牆根摸進楚家帳房，帳櫃上掛著一把銅鎖。
@if agi>=20 -> sneakok
旁白：你剛撬開鎖，身後就亮起了燈籠。
楚家護院：什麼人！
! battle P1E09_帳房
@if flag:_勝=1 -> sneakok2
旁白：等你醒來，人已經躺在巷子口。今晚帳房加了雙倍的人手，只能改天夜裡再來。
! call cHold P1E09
-> end
# sneakok
旁白：你屏住氣，一根鐵絲在鎖孔裡轉了兩圈，鎖開了。
# sneakok2
旁白：帳櫃最底層壓著兩本帳。一本是給人看的；另一本，每一筆缺口旁邊都蓋著楚華升的私印。
! item 楚家兩本帳; flag _P1E09段=對質; quest P1E09查案 stage 3; call cHold P1E09
旁白：天亮以後治安處就要來拿人。你得帶著帳本，趕到楚家正堂。
-> end
# dig
@if fav:雲若>=20 -> digyun
@if fac:鐵衣司 -> digyun0
旁白：西郊的槐樹林裡沒有半點聲音。最大那棵老槐樹下，有一片土的顏色比旁邊深。
-> dig2
# digyun0
旁白：治安處的雲若主事提著一盞燈籠跟了上來。「治安處的案子，鐵衣司也得有人在場。」她走在前頭，一路沒再說話。
-> dig2
# digyun
旁白：雲若提著一盞燈籠跟了上來。「治安處的案子，我總得在場。」她嘴上這麼說，眼睛卻一直盯著燈芯。
旁白：林子越走越黑。走到一半，你覺得袖子被人輕輕拉住了——雲若低著頭，手指勾著你的袖口，一直沒放開。
? 什麼都不說，放慢腳步 {fav 雲若 +8; flag 雲若:槐樹林} -> dig2
? 雲若主事，你怕黑？ {fav 雲若 -3} -> digtease
# digtease
雲若：（立刻鬆手）誰、誰怕了！……快挖。
# dig2
旁白：你一鍬一鍬挖下去。挖到三尺深，鍬尖碰到了一塊布。
旁白：是錢掌櫃。他手上還戴著那枚玉扳指。
! item 錢掌櫃遺物; flag 錢掌櫃屍體=尋獲; flag _P1E09段=對質; quest P1E09查案 stage 3; call cHold P1E09
@if flag:P1Q12進度>=1 -> digq
旁白：明天治安處就要去楚家拿人。你得帶著這個，趕到楚家正堂。
-> end
# digq
! flag P1Q12進度=3; flag P1Q12=治安處; flag P1Q12結; quest P1Q12 done; fav 錢家娘子 +30
旁白：明天治安處就要去楚家拿人。你得帶著這個，趕到楚家正堂。
-> end
# saved
旁白：天一亮，你帶著錢掌櫃和那本真帳，直接去了治安處。
旁白：孫彪翻了兩頁，臉就黑了。不到午時，治安處的人已經把楚家大宅圍了起來。
-> e_ledger
# confront
旁白：楚家正堂裡站滿了治安處的人。孫彪按著刀，雲若拿著名冊，史信坐在上首，一言不發。
旁白：楚元初被兩個捕快架著往外走。楚華天跪在門檻邊，哭得一句話都說不出來。
! fav 楚華天 +5; flag 楚華天:哭
史信：證據確鑿。帶走。
? 慢著！我有東西要給各位看 -> evid
# evid
@if has:錢掌櫃真帳 -> e_ledger
@if has:楚家兩本帳 -> e_two
@if has:錢掌櫃遺物 -> e_body
旁白：你張了張嘴，卻拿不出任何東西。
史信：沒有證據，就別擋道。
-> watch
# e_body
旁白：你把玉扳指放在案上，說出西郊大槐樹下的事。錢家娘子當場就認了出來，哭倒在地。
錢家娘子：（指著堂上）那天晚上，巷口賣餛飩的看見兩個人把我家那口子架出西城門……穿的是楚家二房護院的衣服！
孫彪：（看向楚家二房那一桌）二房的護院？楚華升！
-> bolt2
# e_two
旁白：你把兩本帳攤在案上。假帳上的缺口，在另一本裡每一筆都蓋著楚華升的私印。
-> bolt
# e_ledger
旁白：錢掌櫃從你身後走出來，把真帳雙手呈上。滿堂的人都愣住了。
-> bolt
# bolt
孫彪：（翻了兩頁，臉色一沉）楚華升！
# bolt2
旁白：楚華升臉色大變，一腳踢翻茶几，撞開側門就跑。
! battle P1E09_楚華升
@if flag:_勝=1 -> caught
旁白：楚華升翻牆跑了，可沒跑出兩條街，就被治安處的人堵在巷子裡。
-> caught2
# caught
旁白：你在後院追上楚華升，一把將他按在牆上。
# caught2
旁白：楚華升的父親、楚家二老爺楚元昊見大勢已去，癱坐在椅子上。父子兩人一起被押進了州府大牢，楚元初當堂開釋。
! flag 楚華升落網; flag 楚家結果=翻案; flag 楚家案結; flag 楚家供藥
! call cP1E09win
# faction
旁白：散場的時候，雲若在門口攔住了你。
雲若：治安二處缺人。能把這種案子翻過來的，我要。來不來？
史信：（從你身後經過，腳步沒停）……這案子辦得乾淨。往後想來州府，跟我說一聲。
? 跟雲若去治安二處（算雲若這邊的人：雲若好感 +30，史信好感 −20） {flag 派系=雲若; fav 雲若 +30; fav 史信 -20} -> f_yun
? 婉拒雲若，跟著史信大人（史信好感 +30，他要你一年內調來州府） {flag 派系=史信; fav 史信 +30} -> f_shi
? 兩邊都先不答應（這次招攬不會再有第二次） -> f_none
# f_yun
雲若：（嘴角一挑）算你識貨。往後在州府，你就算我這邊的人了——別給我丟臉。
-> fin
# f_shi
史信：（停下腳步，看了你一眼）好。給你一年。一年之內，把自己調來州府。
雲若：（哼了一聲，轉身就走）不識好歹。
-> fin
# f_none
雲若：……隨你。
旁白：（兩邊你都沒答應，這次招攬就這麼過去了，不會再有第二次。雲若記著你這回沒表態，你們之間總隔著這一層。）
# fin
@if flag:楚家不信 -> fintwo
楚華天：（紅著眼眶走過來，對你深深一揖）楚家欠你一條命。往後你要什麼藥，只管開口。
! quest P1E09查案 done
-> end
# fintwo
旁白：楚華天走到你面前，沒有作揖。
楚華天：二叔被押走前，把那五千兩銀票的事全抖出來了。……我爹的命是你救的，二叔的錢你也收了。
楚華天：藥行的門不會關你，你要買藥照樣來。別的，就不必再提了。
旁白：（楚家已經知道你兩邊都收了錢。楚華天對你的好感 −20，不會再把你當自己人。）
! quest P1E09查案 done
`);

/* ─────────────── P1E10 羅宇罷工（世界主線節點，和 P1E09 並列） ─────────────── */
/* 前置：P1E06-c 完成後第 4 天羅宇到礦；玩家是監事時他找上門，被拒絕就記仇 */
DB.event({id:'P1E10-羅宇到礦',kind:'notice',pre:'P1E06-c',gap:4,wait:1,ch:'傳聞',popup:false,fx:'flag 羅宇到礦',
 text:'一個叫羅宇的玩家到了赤金礦，自稱現實裡是應急部的督察，說要「代表玩家」接管礦場。'});
DB.event({id:'V羅宇到礦',kind:'visit',pre:'P1E06-c',gap:4,wait:1,hour:9,req:'flag:山河監事',start:'c_羅宇到礦'});
DB.event({id:'P1E10',kind:'big',name:'羅宇罷工',pre:'P1E06-e',gap:4,wait:1,waitFor:()=>{if(!G)return 0;const d=id=>{const s=G.ev[id];return s&&Ev.isDone(id)?s.day:null};const k=Fac.member('山河宗')?'P1F山河08':Fac.member('礦幫')?'P1F礦幫06':null;if(!k)return 0;const x=d(k);return x==null?null:x+1},len:1,
 where:{map:'赤金礦',npc:'羅宇',x:1700,area:'赤金礦・收礦廣場'},when:'hour:6-20',whenText:'白天（卯時到戌時）',
 join:'人在赤金礦',stances:['清場','談判','全答應（玩家是監事）','幫羅宇奪礦（玩家不是監事）'],
 start:'c_P1E10',def:'call cP1E10def',
 get defText(){return P1C.F('山河監事')?'你沒有出面。徐青派刀衛把帶頭鬧事的人趕出了赤金礦。':P1C.ylDead()?'徐青叫刀衛清了場。羅宇把這筆帳記在了徐青頭上。':'楊凌把帶頭鬧事的人全部清出了赤金礦。罷工一天就散了。'}});
DB.hook('cP1E10def',()=>{if(!P1C.F('羅宇仇恨'))World.set('羅宇仇恨','無')});

DB.dialog('c_羅宇到礦',`
# start
旁白：一個說話帶著官腔的中年玩家找上門來，自我介紹叫羅宇。
羅宇：{稱呼}，我是應急部的督察。礦場這麼大，交給一個人管不合適。我代表玩家們來接管，大家輪流管，公平公開。
? 這是山河宗的礦，輪不到你 {flag 羅宇仇恨=有} -> no
? 有話慢慢說，我會考慮 -> soft
# no
羅宇：（臉色一沉）好，好。你會後悔的。
-> end
# soft
羅宇：我等你的答覆。不過大家的耐心，可沒有我這麼好。
`);
DB.dialog('c_P1E10',`
# start
! call cSync
旁白：收礦廣場上黑壓壓擠了上百個玩家，鶴嘴鋤扔了一地。
羅宇：（站在礦車上）大家都是被拉進來的，憑什麼好處都讓少數人拿？我們要公平！
羅宇：第一，礦上的武學秘笈要公開；第二，鐵衣司給我們十個捕快名額。做不到，從今天起誰也別下礦！
@if flag:_c監事 -> boss
@if flag:_c楊凌亡 -> xuqing
旁白：楊凌從監事宅走出來，臉上沒什麼表情。
楊凌：（掃了人群一眼）想走的，現在就走。想挖的，回洞裡去。
-> side
# xuqing
旁白：楊凌已經不在了，礦上是徐青親自坐鎮。他身後站著一排山河宗刀衛。
徐青：羅宇，你一個外人，也想管山河宗的礦？
# side
陳國慶：（擠到你身邊，壓低聲音）再這樣下去要見血了。你說得上話嗎？
? 站到監事那邊，一起清場（打一場；羅宇會記恨你） -> clear
? 居中說和：秘笈不給，捕快名額用考核選五個（善惡 +20，陳國慶好感 +20；要說得上話：當上捕頭、陳國慶好感 20、楊凌好感 40 或徐青好感 30） [flag:_c捕頭｜fav:陳國慶>=20｜flag:_c楊凌好感>=40｜fav:徐青>=30] -> talk
? 幫羅宇把監事趕走（跟礦脈護衛打一場） -> seize
? 在旁邊看著 -> watch
# boss
羅宇：{稱呼}，你也是玩家，你最清楚我們的處境。今天你給個說法。
陳國慶：（在人群裡朝你搖頭）別動刀。能談就談。
? 把帶頭的人清出去（打一場；羅宇會記恨你） -> clear
? 秘笈不給，捕快名額用考核選五個（善惡 +20，陳國慶好感 +20） -> talk
? 全答應：交出秘笈，名額也給（要會一門武技；山河宗的宗門貢獻 −50、林言好感 −10） [flag:_c有武技] -> share
? 交給徐青處理（徐青派人清場；羅宇記恨你） -> delegate
# clear
旁白：你提起鶴嘴鋤走到礦車前。帶頭的三個人互看一眼，抄起傢伙衝了上來。
! battle P1E10_清場
@if flag:_勝=1 -> clearwin
旁白：你被擠倒在地。等你爬起來，監事的人已經把鬧事的趕出了大門。
-> clearend
# clearwin
旁白：三個人躺在地上哼哼。人群安靜下來，有人悄悄撿起鶴嘴鋤，回洞裡去了。
# clearend
羅宇：（被人架著往外拖，回頭死死盯著你）我記住你了！
! flag P1E10=清場; flag 羅宇仇恨=有; call cAdd 玩家群名聲 -5
-> end
# talk
旁白：你站上礦車，等吵鬧聲小下去。
我：秘笈是宗門的東西，誰都不能私傳。可捕快名額可以談——辦一場考核，挑五個身手最好的，我去鐵衣司替他們說話。
陳國慶：（第一個舉手）我報名！……大家給個機會，總比在這裡耗著強。
旁白：人群嘀嘀咕咕了一陣，散了一半。留下的人撿起鶴嘴鋤，回洞裡去了。
羅宇：……算你會做人。
! flag P1E10=談判; flag 羅宇仇恨=無; karma +20; call cAdd 玩家群名聲 10; fav 陳國慶 +20; mem 陳國慶 罷工時居中說和
-> end
# share
旁白：你把手上的秘笈抄本一本一本攤在礦車上，又答應替大家去鐵衣司要名額。廣場上爆出一片歡呼。
羅宇：（帶頭鼓掌）這才叫公平！
旁白：歡呼聲還沒停，你已經想到了兩件事：山河宗的武學就這麼攤在了外人面前；鐵衣司的名額，林言可從來沒答應過你。
旁白：（私傳宗門武學，山河宗的宗門貢獻 −50；替鐵衣司亂許名額，林言好感 −10。）
! flag P1E10=分享; flag 羅宇仇恨=無; karma +10; call cAdd 玩家群名聲 30; flag 私傳武學; fav 林言 -10; call facContrib 山河宗 -50 私傳武學
-> end
# delegate
旁白：你沒有出面。徐青派了一隊刀衛，把帶頭的人一個個架出了大門。
羅宇：（被拖出去時回頭喊）監事躲在後面算什麼本事！
! flag P1E10=清場; flag 羅宇仇恨=有; call cAdd 玩家群名聲 -5
-> end
# seize
旁白：你跳上礦車，朝人群喊：「監事就一個人，我們有上百個！」人群一下子炸開了。
旁白：礦脈護衛拔刀衝了過來。
! battle P1E10_奪礦
@if flag:_勝=1 -> seizewin
旁白：你被護衛架出了大門。帶頭的一倒，罷工當天就散了。
! flag 羅宇仇恨=無
-> end
# seizewin
旁白：護衛被打散了。監事看了一眼滿廣場的人，什麼也沒說，帶著親信離開了赤金礦。
羅宇：（站上礦車，張開雙臂）從今天起，赤金礦由玩家自治會管理！
! flag P1E10=奪礦; flag 羅宇仇恨=無; flag 羅宇會長; fav 徐青 -30; call facContrib 山河宗 -30 幫羅宇奪礦
-> end
# watch
旁白：你退到人群後面。
@if flag:_c楊凌亡 -> watchx
旁白：楊凌只動了三下手，帶頭的三個人就飛出了礦場大門。剩下的人一聲不吭地撿起鶴嘴鋤，回洞裡去了。
! call cP1E10def
-> end
# watchx
旁白：刀衛把帶頭的人一個個架了出去。羅宇被推出大門時，惡狠狠地看了徐青一眼。
! call cP1E10def
`);

/* ─────────────── P1E11 慧悟夜襲榜首（本期收尾節點） ───────────────
   目標＝當晚的榜首（P1C.target）：玩家、楊凌，或楊凌死後的吳嘯塵。
   玩家是目標：夜裡（亥時以後）在哪裡都會被找上門；在床上睡覺也一樣（見最下面 App.sleep）。
   玩家不是目標：要事先知道（苦覺寺線、洞察慧悟、偷聽慧悟同伴）才能參加；到目標的落腳處等著。 */
DB.event({id:'P1E11',kind:'big',name:'慧悟夜襲榜首',pre:['P1E09','P1E10'],gap:1,len:1,
 get where(){const t=P1C.target();if(t=='玩家')return{area:'你今晚的落腳處（會找上門）'};const m=t=='楊凌'?P1C.ylPlace():'赤金礦工木屋';return{map:m,x:700,label:'夜裡的院子',area:P1C.mapName(m)+'（'+t+'今晚的落腳處）'}},
 when:G=>{const h=Clock.hour();return(h>=21||h<5)&&!Ex.black},whenText:'夜裡，亥時 PM 09:00～卯時 AM 05:00',
 elig:G=>P1C.target()=='玩家'||P1C.knows(),
 get join(){return P1C.target()=='玩家'?'你是榜首：當晚在哪裡都會被找上':'事先知道夜襲計畫（苦覺寺線、洞察慧悟）'},
 stances:['迎戰並殺慧悟','打退不殺','說出「秘密」','交出秘笈（你是目標）','事先告密','和慧悟一起夜襲（你不是目標）','目擊不管（你不是目標）'],
 /* 開場前的自動存檔由 Ev.startBig 做（推一代、存成還沒開始的樣子）；夜襲進行中不再自動存檔：死了讀最新自動存檔＝回到夜襲開場前 */
 start:async ctx=>{World.set('_c夜襲定',P1C.target());UI.toast('夜襲開始前，已自動存檔');cRaidHold=G;try{await Dlg.run('c_P1E11',null,ctx)}finally{cRaidHold=null}},
 def:'call cP1E11def',after:'call cPhaseEnd',
 get defText(){const t=P1C.target();if(t=='玩家')return'那一夜慧悟一夥撲了個空，悻悻地回了苦覺寺。';if(t=='楊凌')return'夜裡，慧悟帶著三個師弟摸進楊凌的住處。楊凌冷冷地說了句「這也配叫高僧」，然後把四個人都踢死了。榜上從此少了慧悟的名字。';return'慧悟一夥夜襲吳嘯塵，把人打成重傷，搶了一包碎銀走了。'}});
let cRaidHold=null;{const sa=Save.auto;Save.auto=function(...a){if(cRaidHold&&cRaidHold===G)return false;return sa.apply(this,a)}}
DB.hook('cP1E11def',async()=>{const t=P1C.target();World.set('_c夜襲定',t);if(t=='楊凌'&&!P1C.F('慧悟死')){World.set('慧悟死',1);World.npcSet('慧悟','dead');World.npcSet('慧悟同伴','dead')}await DB.T.hook.cPhaseEnd()});
/* 苦覺寺「夜襲計畫」：玩家自己就是榜首時，慧悟不會邀你去打你自己 */
DB.hook('cTopChk',()=>{if(P1C.target()=='玩家')G.flags._c我是榜首=1;else delete G.flags._c我是榜首});
/* 夜襲時的場景描述：照當時所在的地方 */
DB.hook('cRaidScene',async()=>{const n=P1C.mapName(G.map);const inside=/屋|宅|房|客棧|禪|舍|鋪|堂|院|艙|廟/.test(n);
 await Dlg.line('旁白',inside?`夜深了。${n}的門閂「喀」地一聲被人從外面挑開，四條黑影閃了進來。`:`夜深了。你在${n}歇腳，四周忽然靜得連蟲聲都沒了——有人摸了過來。`)});
/* 交出秘笈：選一門武技，從此失去它 */
DB.hook('cGiveArt',async()=>{const L=Arts.list().filter(a=>a.d.type!='內功');if(!L.length){World.set('_c交出','');return}
 let k=await UI.choose('交出哪一本秘笈？（交出就學不回來了）',L.map(a=>[a.d.name+'（'+a.realmName+'）',a.id]));if(!k)k=L[0].id;
 delete G.p.arts[k];World.set('_c交出',DB.T.art[k].name);UI.toast('失去功法：'+DB.T.art[k].name);UI.hud()});
/* 慧悟的戰利品（P2E01：碎銀約 25 兩、武僧長棍；殺了再得羅漢拳、疾風步殘頁） */
DB.hook('cHuiwuLoot',kill=>{Pl.money(25000);Inv.give('武僧長棍',1,true);if(kill=='殺'){if(!G.p.arts['羅漢拳'])Arts.learn('羅漢拳');Inv.give('疾風步殘頁',1,true)}});
DB.hook('cHuiwuDie',()=>{World.set('慧悟死',1);World.npcSet('慧悟','dead');World.npcSet('慧悟同伴','dead')});
/* 事先告密（找楊凌說） */
DB.hook('cWarn',()=>{World.set('P1E11','告密');DB.T.hook.cYL(20);World.mem('楊凌','事先告訴他慧悟要來夜襲')});

DB.dialog('c_P1E11',`
# start
! call cSync
@if flag:_c目標=玩家 -> me
-> other
# me
! call cRaidScene
@if flag:慧悟死 -> monks
慧悟：（雙手合十，笑得和氣）施主莫怕。貧僧只想請教一件事——你是怎麼升得這麼快的？
慧悟：說出來，大家都好。不說嘛……（身後三個和尚散開，堵住了退路）
? 動手吧（先打三個武僧再打慧悟，打輸會死） -> fight
? 說出「秘密」：挖礦就能升級（要精神 60 而且身上有鎬子，慧悟才有四分之一的機會相信；不信就動手） -> tell
? 交出一本武學秘笈，打發他們走（要會一門武技；青山城名聲 −10） [flag:_c有武技] -> pay
# tell
我：沒什麼秘密。挖礦，一鎬一鎬地挖，就能升級。
@if spi<60 -> notbelieve
@if has:pick1｜has:pick2｜has:pick3 -> demo
# notbelieve
慧悟：挖礦？（笑出聲）你當貧僧是三歲孩子？
-> fight
# demo
旁白：你拿起鎬子，當著他們的面鑿了幾下石壁。一縷冰涼的氣息鑽進你的身體。慧悟盯著你看了很久。
! call cRoll 25 _c信
@if flag:_c信=1 -> believe
-> notbelieve
# believe
慧悟：……（半信半疑地收起棍子）若是騙貧僧的，我還會再來。
旁白：四個和尚走了。後來聽說，慧悟真的跑去挖了幾天礦，累得半死，沒撐下去。
! flag P1E11=說; news 有人說「挖礦能升級」。玩家之間開始流傳這句話，可沒幾個人撐得下去。
-> end
# pay
慧悟：秘笈？（眼睛一亮）拿來看看。
! call cGiveArt
旁白：慧悟把秘笈揣進懷裡，朝你合十一禮，帶著三個師弟揚長而去。
! flag P1E11=勒索; rep 青山城 -10
旁白：（他們從你這裡輕輕鬆鬆拿到了東西，嘗到了甜頭。）
-> end
# fight
旁白：你往前踏了一步。三個和尚對看了一眼，握棍的手緊了又鬆——眼前這個人，是榜上排第一的。
系統：三個武僧心裡發虛，陷入「驚懼」：攻擊、防禦、速度、閃避 −25%。
慧悟：怕什麼！三個打一個，還拿不下他？上！
! call cDeathFight P1E11_武僧夜
@if flag:_勝=1 -> round2
-> dead
# round2
旁白：三個和尚橫七豎八倒了一地，抱著胳膊腿哼哼，爬不起來。
慧悟：（臉上的笑一點一點收了回去）……怎麼可能？三個打一個，竟然……
慧悟：好，好。是貧僧小看你了。（把僧袍下襬掖進腰帶，提起長棍）
慧悟：這一場，貧僧親自來。
! call cDeathFight P1E11_慧悟單
@if flag:_勝=1 -> win
-> dead
# win
旁白：三個和尚躺在地上爬不起來。慧悟拄著棍子跪在你面前，嘴角全是血。
慧悟：饒……饒命！貧僧再也不敢了！
? 了結他（覺明好感 −30、苦覺寺貢獻 −30） -> kill
? 放他們走（善惡 +20，慧悟欠你一條命） -> spare
# kill
旁白：你沒有給他第二次機會。
! flag P1E11=殺; call cHuiwuDie; call cHuiwuLoot 殺; fav 覺明 -30; call facContrib 苦覺寺 -30 殺了慧悟
旁白：（慧悟是苦覺寺的弟子，死在你手上。武僧堂的覺明記下了這筆帳。）
-> end
# spare
慧悟：（連滾帶爬地扶起師弟）這條命……貧僧記下了。
! flag P1E11=饒; karma +20; call cHuiwuLoot 饒; mem 慧悟 欠你一條命
-> end
# monks
旁白：來的是三個和尚，沒有慧悟。領頭的那個紅著眼睛。
玩家武僧：慧悟師兄死了，他的秘密也跟著死了。今天你得把它說出來！
? 動手吧（打輸會死） -> mfight
? 交出一本武學秘笈，打發他們走（要會一門武技；青山城名聲 −10） [flag:_c有武技] -> mpay
# mpay
玩家武僧：秘笈？（和兩個師弟對看一眼）……拿來。
! call cGiveArt
旁白：領頭的師弟把秘笈揣進懷裡，朝你合十一禮，帶著另外兩人揚長而去。
! flag P1E11=勒索; rep 青山城 -10
旁白：（他們從你這裡輕輕鬆鬆拿到了東西，嘗到了甜頭。）
-> end
# mfight
系統：三個武僧心裡發虛，陷入「驚懼」：攻擊、防禦、速度、閃避 −25%。
! call cDeathFight P1E11_武僧弱
@if flag:_勝=1 -> mwin
-> dead
# mwin
旁白：三個和尚倒了一地，互相攙扶著逃了。
? 追上去，一個不留（苦覺寺武僧堂的覺明會記恨你，苦覺寺貢獻 −30） {flag P1E11=殺; fav 覺明 -30; call facContrib 苦覺寺 -30} -> mkill
? 讓他們走（善惡 +20） {flag P1E11=饒; karma +20} -> end
# mkill
旁白：你追了上去。三個和尚，一個也沒跑掉。
旁白：（他們是慧悟的師弟、苦覺寺的武僧，死在你手上。武僧堂的覺明把這筆帳和慧悟的死記在一起，記在你頭上，早晚會下山來找你。）
-> end
# dead
旁白：你倒在地上，眼前越來越黑。最後聽見的，是慧悟一聲嘆息。
! ending D-夜襲
-> end
# other
@if flag:_c目標=吳嘯塵 -> otherwu
旁白：夜色裡，四條黑影翻過院牆，摸向楊凌的屋子。領頭的是慧悟。
@if flag:P1E11=告密 -> warned
? 衝出去幫忙 -> help
? 躲在暗處看著 -> watch
? 跟慧悟一起動手（打楊凌，善惡 −30；打輸一半機會被殺，不然被抓去關三天、罰一半的錢） -> join
# warned
旁白：屋裡的燈忽然亮了。楊凌坐在桌邊，像是已經等了很久。
楊凌：來了？
? 衝進去幫忙 -> help
? 在外面看著就好 -> watch2
# watch2
旁白：你沒有進去。不到一盞茶的工夫，屋裡就沒了聲音。
! call cHuiwuDie
-> end
# help
旁白：你翻牆跳進院子，正好攔住三個和尚。楊凌看了你一眼，沒說話，轉身迎上了慧悟。
! battle P1E11_武僧
@if flag:_勝=1 -> helpwin
旁白：你被三個和尚按在地上。下一刻，他們一個接一個飛了出去——楊凌收回腳，拍了拍衣襬。
-> helpwin2
# helpwin
旁白：三個和尚倒在你腳邊。屋裡，楊凌已經把慧悟踩在地上。
# helpwin2
楊凌：（低頭看著慧悟）就這點本事，也配叫高僧。
慧悟：饒命！楊施主饒命——
? 讓楊凌處置 -> letyl
? 攔下楊凌：放他走吧（楊凌好感要 40） [flag:_c楊凌好感>=40] -> stopyl
? 自己了結慧悟 -> killself
# letyl
旁白：楊凌沒有猶豫。
! call cHuiwuDie; call cYL 5
-> end
# stopyl
楊凌：（看了你很久，才把腳收回去）……隨你。
慧悟：（扶起師弟，跌跌撞撞地跑了）
! flag P1E11=饒; karma +20; mem 慧悟 欠你一條命
-> end
# killself
旁白：你走上前，替楊凌做了這件事。楊凌看你的眼神，多了一點什麼。
! flag P1E11=殺; call cHuiwuDie; call cHuiwuLoot 殺; fav 覺明 -30; call facContrib 苦覺寺 -30 殺了慧悟
旁白：（慧悟是苦覺寺的弟子，死在你手上，不是楊凌手上。武僧堂的覺明記下了這筆帳。）
-> end
# watch
旁白：你縮在牆角的陰影裡。屋裡傳出幾聲悶響，然後是慧悟的慘叫，接著什麼聲音都沒了。
! flag P1E11=目擊; call cHuiwuDie
@if spi>=60 -> unseen
旁白：楊凌走出屋子，在院子中間停下，朝你藏身的地方看了一眼。
楊凌：看夠了？
旁白：他什麼也沒做，轉身回屋。可你知道，他記住你了。
! call cYL -10; mem 楊凌 看著他殺人
-> end
# unseen
旁白：楊凌走出屋子，在院子中間站了一會兒，又回去了。他沒有發現你。
-> end
# join
旁白：你從暗處走出來。慧悟愣了一下，隨即笑了：「多一個人，多一分把握。」
! flag P1E11=同夥; karma -30
旁白：屋門被踹開。楊凌站在門裡，看著你們。
楊凌：你也來了。
! call cFightYL
@if flag:_勝=1 -> joinwin
! call cRoll 50 _c死
@if flag:_c死=1 -> dead
旁白：你被楊凌一腳踢暈。醒來時，人已經在州府大牢裡，身上的錢少了一大半。
! flag 夜襲被抓; call cJail
旁白：（你在牢裡關了三天，錢被罰掉一半，才被放出來。）
-> end
# joinwin
旁白：楊凌被你們圍住，終於吐了一口血。可就在這時，慧悟被他臨死反撲一腳踢中心口，再也沒爬起來。楊凌趁亂翻窗走了。
! flag 楊凌重傷; call cHuiwuDie; call cYL -30
-> end
# otherwu
旁白：夜色裡，四條黑影摸向赤金礦工木屋。領頭的是慧悟，他們要找的是吳嘯塵。
? 衝出去幫忙 -> whelp
? 躲在暗處看著 -> wwatch
? 跟慧悟一起動手（打吳嘯塵，善惡 −30；打輸被抓去關三天、罰一半的錢） -> wjoin
# whelp
! battle P1E11_慧悟
@if flag:_勝=1 -> win
旁白：你被打倒了。慧悟一夥搶走了吳嘯塵的錢，揚長而去。
-> end
# wwatch
旁白：屋裡一陣乒乒乓乓。過了一會兒，四個和尚扛著一個包袱走了，吳嘯塵趴在地上起不來。
! flag P1E11=目擊
-> end
# wjoin
! flag P1E11=同夥; karma -30
! battle P1E11_吳嘯塵
@if flag:_勝=1 -> wjoinwin
旁白：吳嘯塵的刀比你想的快。你被打倒在地，慧悟一夥丟下你跑了。
! flag 夜襲被抓; call cJail
旁白：（官府的人趕到，把你押進了州府大牢。你在牢裡關了三天，錢被罰掉一半，才被放出來。）
-> end
# wjoinwin
旁白：吳嘯塵被你們打倒。慧悟分了你一份碎銀。
! money +12000
`);
/* 夜襲被抓：關三天，罰掉一半的錢 */
DB.hook('cJail',async()=>{Pl.money(-Math.floor(G.p.money*.5));Clock.skipTo(G.cal.day+3,8);G.p.hp=Math.max(1,Math.round(Pl.hpMax()*.3));UI.hud()});

/* 事先告密：楊凌對話裡的選項（見最下面的選項插入） */
DB.hook('cWarn',async()=>{World.set('P1E11','告密');DB.T.hook.cYL(20);World.mem('楊凌','事先告訴他慧悟要來夜襲');
 await Dlg.line('我','慧悟找了幾個師弟，打算挑個夜裡摸進你的住處，逼你說出升級的秘密。');
 await Dlg.line('楊凌','（停了一下）……知道了。');
 await Dlg.line('楊凌','你不用來。');
 if(Fac.member('苦覺寺')){World.set('苦覺寺叛徒',1);World.mem('慧悟','你把夜襲的事告訴了楊凌')}});

/* ─────────────── 本期收尾（P1E11 結束後） ───────────────
   P1E11 完成或放棄時寫 _c期末；等畫面空下來（沒有對話、戰鬥、彈窗）再播字卡「本期劇情到此」，
   結算主結局傾向值（1.12.3），然後讓符合條件的人選小結局（P1S01、P1S04～P1S07）。不選就繼續自由行動。 */
DB.hook('cPhaseEnd',()=>{if(P1C.F('第1期結束'))return;if(!P1C.F('_c期末'))World.set('_c期末',G.t)});
/* 傾向值：旗標 傾向:E01…傾向:E15（數字） */
DB.hook('cTend',(k,n)=>{World.set('傾向:'+k,(+P1C.F('傾向:'+k)||0)+(+n||0))});
P1C.tend=()=>{const F=P1C.F,T=(k,n)=>DB.T.hook.cTend(k,n),me=v=>v=='玩家';
 /* E01 趙國擎天柱 */
 if(Fac.member('鐵衣司'))T('E01',10);if(F('P1E06a')=='讓功')T('E01',5);if(F('P1E06e')=='清廉')T('E01',5);if(F('P1E06')=='臥底')T('E01',10);
 if(F('P1E08')=='正考'||F('P1E08')=='奇勝')T('E01',3);if(F('P1E09')=='翻案'||F('P1E09')=='救錢')T('E01',5);if(F('派系')=='史信')T('E01',10);
 try{const B=(G.bounty||{}).b||{};for(const id in B){const d=(DB.T.bounty||{})[id];const s=B[id]&&(B[id].s||B[id]);if(d&&d.kind=='通緝'&&/已擒|已殺|完成/.test(String(s)))T('E01',2)}}catch(e){}
 /* E02 從龍功臣 */
 if(F('派系')=='史信')T('E02',5);if(F('派系')=='雲若'||F('戀人:雲若'))T('E02',3);if(F('P1E08')=='奇勝')T('E02',3);
 /* E04 戎國復國功臣 */
 if(F('P1E01')=='吳缺同黨')T('E04',15);if(F('P1E02')=='吳缺')T('E04',5);if(F('P1E05')=='楊志文')T('E04',10);if(F('P1E06')=='巨靈門')T('E04',20);
 /* E07 神仙教主 */
 if(F('P1E10')=='奪礦')T('E07',5);if(F('P1E04')=='搶礦'||F('林國梁結夥'))T('E07',3);
 /* E09 黑榜第一魔頭、E12 神域劫失敗 */
 if(Cond.ok('wanted')||F('上黑榜'))T('E09',10);if(F('楊凌死因')=='玩家'){T('E09',20);T('E12',5)}if(F('P1E01')=='礦賊')T('E09',5);if(F('P1E02')=='栽贓')T('E09',5);
 /* E10 開宗立派 */
 if(me(F('金剛明王功持有者'))&&G.p.arts['金剛明王功'])T('E10',10);if(G.p.job2)T('E10',3);if(G.p.arts['張家腿法'])T('E10',2);
 const R=(G.rank||{}).first||{};for(const k in R){if(R[k].who!='me')continue;if(/寶箱|箱/.test(k)||(DB.T.chest||{})[k])T('E10',3);if(k=='首位20級'||k=='首位30級')T('E11',5)}
 /* E11 古神 */
 if(F('P1E07')=='首殺')T('E11',5);
 /* E13 歸隱江湖 */
 if(Object.keys(G.flags).some(k=>/^戀人:/.test(k)&&G.flags[k]))T('E13',10);if(G.p.karma>=300)T('E13',5);
 /* E14 回到現實 */
 if(World.fav('陳國慶')>=60)T('E14',10);if((G.quests.P1Q06||{}).s=='完成')T('E14',5);if(F('P1E10')=='談判')T('E14',3);
 /* E15 星海霸主 */
 if(G.p.birth=='漁村')T('E15',3);if(World.fav('江小魚')>=60)T('E15',3)};
/* 小結局條件 */
DB.hook('cEndChoices',()=>{const F=P1C.F,S=(k,v)=>{if(v)G.flags[k]=1;else delete G.flags[k]};
 const out=()=>{const v=+F('赤金月產');if(F('P1E05軍令'))return F('P1E05軍令')=='成';if(v)return v>=3500;try{return typeof EvB!='undefined'&&EvB.output&&EvB.output()>=3500}catch(e){return false}};
 S('_cS01',!Cond.ok('huji')&&G.p.lv<=5&&G.p.birth=='礦區');
 S('_cS04',P1C.monk());
 S('_cS05',!!F('山河監事')&&out());
 S('_cS06',!!F('捕頭任命')&&F('調州府')!='答應');
 S('_cS07',!!F('接手走私網')&&!Cond.ok('wanted')&&!F('吳缺同黨落網')&&!F('走私網落網'))});
let pePending=0;
async function phaseEnd(){World.set('第1期結束',1);World.set('_c期末',undefined);
 await UI.card(['第一期　開服・礦場','本期劇情到此','世界還在運轉，你可以繼續自由行動']);
 if(!P1C.F('P1E08')&&Arts.inner())World.set('P1E08','黑戶');
 P1C.tend();
 await Fx.run('call phaseFloor 1');
 await Dlg.run('c_期末');UI.hud();Save.auto()}
setInterval(()=>{try{if(pePending||!G||!G.flags)return;const t=G.flags._c期末;if(!t||G.flags.第1期結束)return;
 if(G.t-t<30&&G.t>=t)return;/* 等半個時辰，讓 P1E11 後的公告（軍令狀驗收等）先跑完 */
 if(App.mode!='game'||UI.modal()||Ev.running||Ex.busy||BV.active||Dlg.depth||Idle.on)return;
 pePending=1;Ex.busy=true;phaseEnd().catch(e=>console.error('第1期收尾',e)).finally(()=>{pePending=0;Ex.busy=false})}catch(e){console.error(e)}},1500);

DB.dialog('c_期末',`
# start
! call cEndChoices
@if flag:_cS06 -> s06letter
-> pick
# s06letter
旁白：史信派人送來一封信：州府巡查處缺人，調你去州府，品級照升。
旁白：（謝絕的話，就是在青山城守一輩子：你這一趟神域的故事會停在這裡，是一個小結局。）
? 答應，去州府 {flag 調州府=答應} -> s06yes
? 謝絕，留在青山城 -> s06
# s06yes
旁白：（你答應了調任。往後鐵衣司派給你的差事，會到長河州府找你，不再從青山城傳話。）
-> pick
# pick
@if flag:_cS01 -> menu
@if flag:_cS04 -> menu
@if flag:_cS05 -> menu
@if flag:_cS07 -> menu
-> go
# menu
旁白：開服第 {開服天數} 天。你停下腳步，想了想往後的日子。
旁白：（選了前面那幾條路，故事就停在那裡，是一個小結局；想繼續玩下去，就選「繼續往前走」。）
? 留在礦上，一鎬一鎬挖下去 [?flag:_cS01] -> s01
? 上後山羅漢洞閉關，不問世事 [?flag:_cS04] -> s04
? 留在赤金礦，不再往上爬 [?flag:_cS05] -> s05
? 守著走私網，當地下的火晶岩之王 [?flag:_cS07] -> s07
? 繼續往前走 -> go
# s01
! ending P1S01
-> end
# s04
! ending P1S04
-> end
# s05
! call cTend E13 10
! ending P1S05
-> end
# s06
旁白：你把信折好，壓在捕頭值房的硯台下面。
! flag 調州府=拒絕; call cTend E13 10
! ending P1S06
-> end
# s07
! call cTend E09 15
! ending P1S07
-> end
# go
旁白：你把進神域以來的這些日子在心裡過了一遍，然後繼續往前走。
`);

/* ─────────────── 1.10 NPC 互動示例 1～4、6 ───────────────
   示例一：老趙、徐山、慧遠的稱呼隨身份變；示例二、三：武市丹藥鋪；示例四：湯告；示例六：張偉。
   老趙、徐山、慧遠、湯告的第一句話換成 call cGreet（開機時替換，原句留著當預設）。 */
const P1C_ORIG={};
DB.hook('cGreet',async id=>{DB.T.hook.cSync();const F=P1C.F,L=(n,t)=>Dlg.line(n,t),orig=()=>P1C_ORIG[id]&&L(P1C_ORIG[id][0],P1C_ORIG[id][1]);
 const fr=k=>Fac.member(k)?Fac.rank(k):-1;
 if(id=='老趙'){const r=fr('鐵衣司');
  if(r>=3)return L('老趙','（遠遠就抱拳）{姓}大人！您吩咐一聲就是，哪用得著親自跑衙門。');
  if(r==2)return L('老趙','頭兒，早！昨夜三班都點過卯了，沒少人。');
  if(r==1){await L('老趙','（腰桿一下挺直）{姓}九品，早。昨夜南門有人鬧事，我都記下了，等您過目。');
   if(!F('c老趙規矩')){World.set('c老趙規矩',1);await L('我','老趙，跟我還客氣什麼？');await L('老趙','（壓低聲音）規矩是規矩。您如今穿的是鐵衣，我要是還喊「小{姓}」，林頭兒非削我不可。')}return}
  if(r==0)return L('老趙','喲，{姓}捕快！今天輪你巡西市？跟你換換——西市那幾個攤販我熟，你去東邊吃個早點再來。');
  if(!Cond.ok('huji')){await L('老趙','欸，那個沒戶籍的，站遠點。衙門口不是給你蹲的。');
   if(!F('c老趙趕人')){World.set('c老趙趕人',1);await L('我','我來找林捕頭。');await L('老趙','林捕頭？你曉得林捕頭一天要見多少人？去去去，別擋道。')}return}
  return orig()}
 if(id=='徐山'){if(F('山河監事')){if(!F('c徐山稱呼')){World.set('c徐山稱呼',1);return L('徐山','{姓}{師兄姐}！呃，不對，你比我晚入門……{姓}'+(G.p.sex=='女'?'師妹':'師弟')+'？唉，算了，礦上大家都喊你{姓}監事，我也跟著喊。')}
   return L('徐山','{姓}監事！今天礦上不忙？來過兩招！')}
  if(Fac.member('山河宗'))return L('徐山','{姓}師弟，來得正好，陪我過兩招！'.replace('師弟',G.p.sex=='女'?'師妹':'師弟'));return orig()}
 if(id=='慧遠'){if(Fac.member('苦覺寺')){if(P1C.monk())return L('慧遠（知客僧）','{flag:法號}師兄今日挑水了嗎？方丈說，挑水也是修行。');
   return L('慧遠（知客僧）','{姓}{師兄姐}今日挑水了嗎？方丈說，挑水也是修行。')}return orig()}
 if(id=='湯告'){if(G.p.sex=='女'&&F('山河監事')){
   const d=+F('c湯告輕視')||0;
   if(d&&G.cal.day>d&&Ev.isDone('P1E05-c')&&!F('c湯告賠罪')){World.set('c湯告賠罪',1);World.addFav('湯告',20);
    /* 「昨天」改「那天」，礦難有沒有發生各一句（代理回報 2026-12-08：擋下礦難、或過了好幾天，他還是說昨天、一千多隻螳螂） */
    await L('湯告',F('礦難')=='阻止'?'（搓著手，不敢抬頭）{姓}監事，那天是我嘴賤。王二那個油布包，是您當場按住的……要不是您，礦上不知道要死多少人。您要我做什麼，吩咐一聲就是。':'（搓著手，不敢抬頭）{姓}監事，那天是我嘴賤。礦難那天的事，我聽說了……您要我做什麼，吩咐一聲就是。');return}
   if(!d){World.set('c湯告輕視',G.cal.day);await L('湯告','徐師兄派個姑娘來管礦？礦洞裡的赤金螳，可不看你長得俊不俊。');await L('我','那你帶頭下去。');await L('湯告','我是管事，管事不下礦。');await L('我','那從今天起，你不是管事了。');World.set('湯告免職',1);return}
   if(F('c湯告賠罪'))return L('湯告','{姓}監事，三號洞今天又出了兩百斤，都記在帳上了。');
   return L('湯告','（悶著頭）……監事有什麼吩咐？')}
  return orig()}
 return orig()});

/* 示例二、三：武市丹藥鋪（名聲〔州府〕≥ 20 或亮過八品令牌之前，加價兩成） */
DB.dialog('c_丹藥鋪',`
# start
! call cSync
@if flag:認識玩家=八品 -> vip
@if flag:_c州府名聲 -> polite
丹藥鋪掌櫃：（頭也不抬）蘊靈丹？五百兩一顆。{小兄弟}，你身上這件衣裳，連五百文都不值吧。
? 我有銀票 -> permit
? 把八品令牌擱在櫃上 [?has:lingpai8] -> badge
? 看看別的貨 {shop 武市丹藥鋪_貴} -> end
? 洞察 [?skill:洞察] {call insight 丹藥鋪掌櫃} -> start
? 偷看面板 {call view 丹藥鋪掌櫃} -> start
? 離開 -> end
# permit
丹藥鋪掌櫃：有銀票，也得有許可。州府的規矩，管制丹藥要嘛有宗門牌子，要嘛有鐵衣司的信函。你哪個門下的？
? 青山城來的 -> qs
? 把八品令牌擱在櫃上 [?has:lingpai8] -> badge
? 不說了，看看貨 {shop 武市丹藥鋪_貴} -> end
# qs
丹藥鋪掌櫃：（笑出聲）青山城？那個挖礦的地方？回去吧。你們那邊的人來州府，十個裡有九個是被騙光了盤纏才走的。
? 把八品令牌擱在櫃上 [?has:lingpai8] -> badge
? 懶得跟你計較，看看貨 {shop 武市丹藥鋪_貴} -> end
? 轉身走人 -> end
# badge
旁白：你沒說話，從懷裡摸出八品令牌，擱在櫃上。
丹藥鋪掌櫃：（瞄了一眼，手一抖，算盤摔在地上）這、這是……鐵衣司的八品令？
我：剛才說到哪了？青山城挖礦的？
丹藥鋪掌櫃：（從櫃台後繞出來，連連作揖）小的有眼無珠！大人這是微服出巡啊。蘊靈丹算您四百五十兩——不，四百兩！小的再送您一瓶上好的金瘡藥，正品，絕不是殘次的。
我：照原價就好。我不喜歡欠人情。
丹藥鋪掌櫃：是是是，大人公道！往後您來，報一聲「{姓}大人」，小店最好的貨都給您留著。
! flag 認識玩家=八品; item jcy; mem 丹藥鋪掌櫃 看走眼過一次
-> vip2
# vip
丹藥鋪掌櫃：（老遠就迎出來）{姓}大人！今天要點什麼？好貨都給您留著呢。
# vip2
? 看看貨 {shop 武市丹藥鋪} -> end
? 洞察 [?skill:洞察] {call insight 丹藥鋪掌櫃} -> vip2
? 偷看面板 {call view 丹藥鋪掌櫃} -> vip2
? 離開 -> end
# polite
丹藥鋪掌櫃：（抬頭看了一眼，堆起笑）喲，是{稱呼}！您的名頭州府誰不知道。裡面請，價錢好說。
? 看看貨 {shop 武市丹藥鋪} -> end
? 洞察 [?skill:洞察] {call insight 丹藥鋪掌櫃} -> polite
? 偷看面板 {call view 丹藥鋪掌櫃} -> polite
? 離開 -> end
`);

/* 示例六：張偉的兩種見面（看 NPC 記憶；P1Q02 是別人的支線，認幾種寫法） */
P1C.zwSaved=()=>{const F=P1C.F;return World.remembers('張偉','救過他')||World.remembers('張偉','救過他的命')||/^(救|玩家救|玩家)$/.test(F('P1Q02')||'')||!!F('救張偉')||F('張偉線')=='玩家眼線'};
P1C.zwSnitched=()=>Ev.st('P1E01-b').s=='完成'||!!F_('張偉告密');
function F_(k){return World.flag(k)}

/* ─────────────── 1.11 感情線與夥伴 ───────────────
   好感五階的顯示是系統做的（World.favStage）；這裡寫每一階的劇情。
   - 跟角色說話時（cScene）：好感到了 20／40／60／80，而且該階的劇情條件滿足，就播下一段（戀:角色＝1～4）。播完第 4 段＝戀人（戀人:角色）。
   - 好感上限：還沒看過上一段，最多到下一階的頂（例如沒看過熟絡劇情，最多 39）；設計書綁定劇情線的關卡沒過，也卡在那一階的頂。
     出家時感情線鎖住（最多 39）；吳萌在 吳萌分手 之前只當朋友（最多 39）。
   - 送禮：每人每天一次；喜歡的 +6，一千文以上的 +4，其他 +2。
   - 曖昧（看過第 2 段）以後可以「約會」：每人每天一次，見 data/p02/ev2_rom.js。
   - 戀人在傍晚以後（酉時起）可以「留下來過夜」：每人輪流幾段曖昧對話，淡出，隔天卯時醒來（cNight 也在 ev2_rom.js）。
   - 可以同時和好幾個人交往，沒有劈腿懲罰（使用者 2026-12-06）。 */
const ROM={
 雲若:{like:['yangqi','xuyuan'],gate:{2:'node:P1E09',3:'flag:雲若:槐樹林｜flag:雲若:同查',4:'flag:派系'}},
 陳國慶:{like:['bing','noodle'],gate:{4:'after:P1E06-c+2'}},
 沈荷:{like:['herb','moss'],gate:{3:'node:P1E06-d｜node:P1E06-c'}},
 楚華天:{like:['ore2'],gate:{2:'node:P1E09',3:'flag:楚家結果=翻案,!flag:楚家不信,!flag:P1E09=兩吃'}},
 石紅姑:{like:['ore','ore2'],gate:{}},
 阿禾:{like:['bing','jcy'],gate:{}},
 江小魚:{like:['noodle'],gate:{}},
 韓烈:{like:['noodle','bing'],gate:{3:'node:P1E06-e'}},
 紅英:{like:['xuyuan'],gate:{}},
 芸娘:{like:['yangqi'],gate:{}},
 苗三娘:{like:['herb','moss'],gate:{2:'!flag:苗三娘落網'}}};
P1C.ROM=ROM;
const RS=(id,n,txt)=>DB.dialog(`c_戀_${id}_${n}`,txt);
/* 雲若 */
RS('雲若',1,`
雲若：（把卷宗往桌上一摔）又是你。青山城來的人，一個個都是官場油條，嘴上說得好聽，案子一件不辦。
? 那你看我辦不辦 -> a
? 油條也有油條的用處 -> b
# a
雲若：哼。嘴硬。……下次有案子，我叫你。
-> end
# b
雲若：（瞪了你一眼，嘴角卻動了一下）滾。
`);
RS('雲若',2,`
旁白：楚家的卷宗堆了半張桌子。窗外早就黑透了，油燈芯剪了三回。
雲若：你先走吧，剩下的我自己看。
旁白：她說這話時，眼睛一直往門外黑漆漆的院子瞟。你想起來，她值房裡的燈從來不熄。
? 「我也還不睏，一起看完吧。」 -> a
? 「怕黑就直說。」 -> b
# a
雲若：……隨你。（把燈往你那邊推了推）
旁白：那一晚你們看到天亮。誰也沒提那盞燈。
! mem 雲若 知道她怕黑卻沒說破
-> end
# b
雲若：（臉一下子漲紅）誰、誰怕黑了！出去！
旁白：你被轟了出來。第二天她照樣叫你來看卷宗，只是燈多點了兩盞。
`);
RS('雲若',3,`
@if flag:雲若:槐樹林 -> remember
雲若：西郊那片槐樹林……下回要是再去，你走前面。
-> end2
# remember
雲若：（低頭整理卷宗，聲音很小）那天在槐樹林……我拉著你袖子的事，不准跟別人說。
? 「什麼袖子？我不記得了。」 -> forget
? 「我的袖子隨時借你。」 -> lend
# forget
雲若：（愣了一下，然後笑了，是你第一次看見她笑）……油條。
-> end2
# lend
雲若：（把卷宗砸在你胸口）……油嘴滑舌。
# end2
旁白：她送你到門口，站在燈下看你走遠。
`);
RS('雲若',4,`
@if flag:派系=雲若 -> joined
旁白：你沒有跟她走。本以為她不會再理你，結果這天傍晚，她提著一罈酒站在你門口。
雲若：別誤會。招攬是公事，喝酒是私事。
-> roof
# joined
雲若：你既然跟了我，往後治安二處的案子，就是我們兩個人的事。今晚……陪我喝一杯。
# roof
旁白：月亮很圓。你們坐在屋頂上，一罈酒喝到見底，她靠在你肩上，說了很多從來沒跟人說過的話。
! fade 月光下，屋頂上兩個影子靠在了一起。
`);
/* 陳國慶 */
RS('陳國慶',1,`
陳國慶：你做事有條理，不像那些只想著搶礦的人。往後有什麼事，我們可以合作。
我：合作什麼？
陳國慶：救人。（笑）我知道聽起來很傻。
`);
RS('陳國慶',2,`
陳國慶：（攤開一張皺巴巴的紙）這是我們小組整理的失蹤名單。有幾個人最後一次出現，就在這附近。
旁白：你們照著名單一個一個問過去，從天亮問到天黑。名單上劃掉了三個名字——兩個找到了，一個找到的是墳。
陳國慶：（沉默很久）……謝謝你陪我走這一趟。
`);
RS('陳國慶',3,`
陳國慶：我女兒今年該上小學了。（看著遠處的礦洞）你呢？出去以後，想做什麼？
? 「先睡三天三夜。」 -> a
? 「還沒想過能出去。」 -> b
# a
陳國慶：（笑出聲）好，到時候我請你吃頓好的。
-> end
# b
陳國慶：會出去的。（轉頭看你）我答應你。
`);
RS('陳國慶',4,`
旁白：赤金礦的屋頂上，滿天星星。山下礦工村的燈一盞一盞熄了。
陳國慶：不管能不能出去，我都想跟你一起。
! fade 星空下，你們誰也沒再說話。
`);
/* 沈荷 */
RS('沈荷',1,`
沈荷：你又買錯了。這是續斷，不是牛膝——拿來，我教你分。
旁白：她把兩味藥擺在櫃上，一樣一樣講給你聽，講到後來，連藥鋪的夥計都湊過來聽。
! fav 沈荷 +2
`);
RS('沈荷',2,`
沈荷：（壓低聲音）白之行又把殘次的蘊靈丹換了正品的封籤。我說了，沒人信。
? 「我信。走，拿證據去。」 -> a
? 「這事你別管了，太危險。」 -> b
# a
旁白：你們等到打烊，從庫房搬出那批藥。沈荷一顆一顆對著燈看，挑出了十七顆。
沈荷：（看你一眼）……你這人，倒不像那些紈褲。
-> end
# b
沈荷：（冷下臉）我就知道。你們都一樣。
`);
RS('沈荷',3,`
沈荷：有件事我一直沒說。黃四海……是我舅舅。
沈荷：我怕你知道了，會跟其他人一樣，對我好是為了藥幫。
? 「我又不是第一天認識你。」 -> a
? 「那我以後買藥有折扣嗎？」 -> b
# a
沈荷：（眼眶有點紅，別過頭去）……傻子。
-> end
# b
沈荷：（瞪你，然後忍不住笑了）沒有！加倍收！
`);
RS('沈荷',4,`
旁白：藥行打烊了。沈荷關上門板，把你按在椅子上，解開你手臂上的舊繃帶。
沈荷：傷成這樣也不說。手別動。
! fade 燭火搖晃，藥香很淡。
`);
/* 楚華天 */
RS('楚華天',1,`
楚華天：（又提了一盒點心）一點小意思，不成敬意！往後還請多多照顧楚家的生意。
旁白：這已經是這個月第四盒了。你開始懷疑他到底想要什麼。
`);
RS('楚華天',2,`
楚華天：（坐在楚家門檻上，眼睛紅腫）他們把我爹帶走那天，我連一句話都不敢說。
楚華天：我只會巴結人。我爹被冤枉了，我卻只會巴結人。
? 拍拍他的肩膀 -> a
? 「那就別巴結了，去把案子查清楚。」 -> b
# a
旁白：他靠在你肩上哭了很久，哭完了，用袖子擦擦臉，站起來，又是那個楚家少東家。
-> end
# b
楚華天：（愣了很久，點點頭）……好。
`);
RS('楚華天',3,`
楚華天：（沒有帶禮盒，也沒有堆笑）翻案以後，我想了很多。以前我對誰都巴結，對你也是。
楚華天：往後不了。你要什麼藥，楚家都給——不是因為你有用，是因為你是你。
`);
RS('楚華天',4,`
旁白：上元夜，楚家後院掛滿了燈籠。楚華天把一盞兔子燈塞進你手裡。
楚華天：小時候我娘說，跟喜歡的人一起看燈，就能看一輩子。
! fade 滿院燈火，一夜未熄。
`);
/* 石紅姑 */
RS('石紅姑',1,`
石紅姑：（灌了一大口酒）鬥礦那天是我輕敵。再比一場，我不會輸。
我：隨時奉陪。
石紅姑：好！痛快！
`);
RS('石紅姑',2,`
石紅姑：（把一塊礦石拍在桌上）這是從我礦上流出去的，戎族那邊的記號。我手底下有人吃裡扒外。
旁白：你陪她連查了三天，揪出了兩個監工。石紅姑一句話都沒說，把人親手送進了鐵衣司。
石紅姑：……謝了。這份情我記著。
`);
RS('石紅姑',3,`
石紅姑：我爹是死在礦坑裡的。塌方，三十幾個人，一個都沒出來。
石紅姑：所以誰敢拿礦工的命換錢，我就跟誰拚命。（看你一眼）你也是這種人。我看得出來。
`);
RS('石紅姑',4,`
旁白：礦場的篝火燒得劈啪響。礦工們喝醉了，東倒西歪地睡了一地。
石紅姑：（把酒罈遞給你）喝完這罈，你就是我的人了。不許反悔。
! fade 篝火漸漸熄了，只剩滿天的星。
`);
/* 阿禾 */
RS('阿禾',1,`
阿禾：（拔出插在狼屍上的箭）你那一刀砍得太早了，狼沒到跟前就別出手。下回聽我的。
我：好，聽你的。
阿禾：（有點意外，臉紅了一下）……哼。
`);
RS('阿禾',2,`
阿禾：後山有個洞，我小時候在那附近見過一個瘋和尚。我帶你去，可你得走前面——我、我不是怕和尚，是怕……反正你走前面。
旁白：洞裡只剩一堆灰燼和幾行刻在石壁上的字。阿禾一路緊緊跟在你身後。
`);
RS('阿禾',3,`
@if flag:_c出家 -> monk
阿禾：（踢著石子）你當了俗家弟子……那你以後，還會下山吧？
? 「會。下山第一件事就來找你。」 -> a
? 「看師父讓不讓。」 -> b
# a
阿禾：（轉過身去，耳朵都紅了）誰、誰稀罕。
-> end
# b
阿禾：（氣得跺腳）那你就跟你師父過一輩子吧！
-> end
# monk
阿禾：（看見你的光頭，扭頭就走）
旁白：她好幾天沒理你。
`);
RS('阿禾',4,`
旁白：苦竹林裡起了風，竹葉沙沙地響。月光從竹梢漏下來，落在阿禾的髮梢上。
阿禾：我爹說，嫁人要嫁會打獵的。你……打獵還差得遠呢。（說著卻牽住了你的手）
! fade 竹林深處，月色如水。
`);
/* 江小魚 */
RS('江小魚',1,`
江小魚：釣魚要等，不能急。你看，浮子動了——別拉！再等等……現在！
旁白：你拉上來一條巴掌大的鯽魚。江小魚笑得在船上打滾。
`);
RS('江小魚',2,`
江小魚：黑水寨那一仗，要不是我把船划過去，你們就得游回來了！（插腰）說吧，怎麼謝我？
? 「請你吃十碗麵。」 -> a
? 「以身相許？」 -> b
# a
江小魚：說好了！一碗都不能少！
-> end
# b
江小魚：（一槳拍起一片水花潑在你身上）想得美！
`);
RS('江小魚',3,`
江小魚：我從小到大，最遠只到過青山城碼頭。聽說州府的街比整個蘆花灣還長……你帶我去看看，好不好？
我：好。
江小魚：拉鉤！騙人的是小狗！
`);
RS('江小魚',4,`
旁白：夜船停在江心，兩岸的蘆花白茫茫一片。江小魚把船槳收進艙裡，坐到你身邊。
江小魚：別說話。聽，江水的聲音。
! fade 船在江心輕輕搖著。
`);
/* 韓烈 */
RS('韓烈',1,`
@if flag:蛇幫=覆滅 -> free
韓烈：（扛著麻袋，悶聲說）扛一包三文，蛇幫抽一文半。一天扛一百包，到手一百五十文，還不夠一家人吃飯。
-> go
# free
韓烈：（扛著麻袋，悶聲說）以前扛一包三文，蛇幫抽一文半。現在不抽了，一天扛一百包，也才三百文，剛夠一家人吃飯。
# go
旁白：他說完就走了，像是後悔跟你說了這些。
`);
RS('韓烈',2,`
@if flag:蛇幫=覆滅 -> free
旁白：蛇幫的人又來收錢，這回你站在力工們前面。
-> go
# free
旁白：幾個蛇幫的漏網之魚摸回碼頭，想照老規矩收錢。這回你站在力工們前面。
# go
旁白：韓烈什麼也沒說，提著扁擔站到了你身邊。
韓烈：（打跑了那幾個人以後）……你不怕他們報復？
我：怕。但總得有人站出來。
韓烈：（看你很久）……嗯。
`);
RS('韓烈',3,`
韓烈：碼頭現在歸我們自己管了。（推過來一碗麵）第一件事，請你吃麵。
韓烈：沒什麼好東西。……以後也一樣，有我一口，就有你一口。
! call eatMeal 15
`);
RS('韓烈',4,`
旁白：碼頭倉庫的屋頂上，江風很大。韓烈把外衣披在你肩上，一句話也沒說。
韓烈：（很久以後）我嘴笨。……不走了，好不好。
! fade 江上漁火點點，一夜無話。
`);
/* 紅英、芸娘、苗三娘：設計書沒寫細節，給簡短的通用劇情 */
for(const[id,a,b,c,d]of[
 ['紅英','紅英：站直了。……嗯，比上次像樣。','紅英：（收刀，難得地笑了一下）你這股倔勁，像我年輕的時候。','紅英：宗裡的人怕我，你倒是不怕。為什麼？','旁白：演武場的燈熄了。紅英沒有走，在你身邊坐下。'],
 ['芸娘','芸娘：（替你倒了杯茶）老爺常不在家，難得有人來說說話。','芸娘：你跟老爺說的那些衙門裡的事，我都聽見了。……你也不容易。','芸娘：（低頭繡著帕子，沒抬頭）你下次什麼時候來？','旁白：院子裡的燈籠被風吹得一晃一晃。'],
 ['苗三娘','苗三娘：小哥嘴甜，這包藥算你便宜點。','苗三娘：（收起笑臉）你是第一個不問我過去的人。','苗三娘：我做過什麼，你心裡有數吧？……你還敢來。','旁白：藥材市場散了，苗三娘收起攤子，沒有趕你走。']]){
 RS(id,1,a);RS(id,2,b);RS(id,3,c);RS(id,4,d+'\n! fade 夜深了，燈火漸暗。')}
/* 初見（相識）：沈荷「這瓶是殘次品」、韓烈替你擋了一棍 */
DB.dialog('c_戀_沈荷_0',`
沈荷：（一把按住你手上的藥瓶）等等。這瓶是殘次品，封籤是後貼的。別當正品吃。
我：……你怎麼看出來的？
沈荷：聞的。（把藥瓶擱回架上）下回買藥，先來問我。
! fav 沈荷 +5; mem 沈荷 被她糾正過買錯藥
`);
DB.dialog('c_戀_韓烈_0',`
@if flag:蛇幫=覆滅 -> free
旁白：碼頭上，一個蛇幫打手掄著棍子朝你後腦招呼過來——一隻粗壯的手臂橫空擋下了那一棍。
韓烈：（甩甩手臂，看都不看那打手）新來的？扛包靠邊扛，別擋他們的道。
! fav 韓烈 +5; mem 韓烈 替你擋過一棍
-> end
# free
旁白：碼頭上，一個力工腳下一滑，整包貨朝你砸過來——一隻粗壯的手臂橫空托住了麻袋。
韓烈：（把麻袋甩回肩上）新來的？扛包靠邊扛，別站在貨道上。
! fav 韓烈 +5; mem 韓烈 替你托住過一包貨
`);

/* 好感上限 */
P1C.favCap=id=>{if(id=='吳萌'&&!P1C.F('吳萌分手'))return 39;const n=DB.T.npc[id];if(!(n&&n.romance))return 100;if(P1C.monk())return 39;
 const R=ROM[id];if(!R)return 100;const k=+(P1C.F('戀:'+id)||0);let cap=Math.min(100,(k+2)*20-1);
 for(let s=2;s<=4;s++){const g=R.gate[s];if(g&&!Cond.ok(g)){cap=Math.min(cap,s*20-1);break}}return cap};
/* 下一段感情劇情 */
P1C.romNext=id=>{const R=ROM[id];if(!R||P1C.monk())return 0;const n=DB.T.npc[id];if(!n||!n.romance)return 0;const v=World.fav(id),k=+(P1C.F('戀:'+id)||0),s=k+1;
 if(s>4||v<s*20)return 0;if(R.gate[s]&&!Cond.ok(R.gate[s]))return 0;return DB.T.dialog[`c_戀_${id}_${s}`]?s:0};
/* 寫的是晚上的段落，晚上（酉時後到寅時）才播；剛交完任務那次先不播（測試總表 126） */
P1C.ROM_NIGHT=new Set(['雲若_2','雲若_4','陳國慶_4','楚華天_4','阿禾_4','江小魚_4','方芸_4','沈青梧_1','何書硯_2','何書硯_4','段小蠻_4','吉賽兒_2','吉賽兒_4','金娜娜_1','張妍_4','池清瑤_4']);
DB.hook('cRom',async id=>{const s=P1C.romNext(id);if(!s)return false;
 if(typeof Quest!='undefined'&&Quest._doneT!=null&&G.t-Quest._doneT<=60)return false;
 /* 巨靈門案進行中，雲若的冷淡初見先不播（跟案子裡她說「你是我這邊的人」矛盾；測試總表 129） */if(id=='雲若'&&s==1&&(G.quests['P2E04查案']||{}).s=='進行中')return false;
 if(P1C.ROM_NIGHT.has(id+'_'+s)){const h=Clock.hour();if(h>=5&&h<18){UI.toast(World.npcName(id)+'欲言又止，像是有話想說（晚上再來）');return false}}
 await Dlg.run(`c_戀_${id}_${s}`,id);World.set('戀:'+id,s);if(s==4){World.set('戀人:'+id,G.cal.day);World.mem(id,'和你在一起了');UI.toast(World.npcName(id)+'：戀人','gold')}return true});
/* 送禮 */
DB.hook('cGift',async id=>{const D=G.daily.gift||(G.daily.gift={});if(D[id]){UI.toast('今天已經送過了');return}
 /* 身上正穿戴的那一件不能送（送掉會變成沒東西卻還有裝備效果） */const W=k=>Gear.worn(k),C=k=>G.inv[k]-W(k);
 /* 從便宜排到貴（使用者 2026-12-10），同價照名字 */const pr=k=>DB.T.item[k].price||0;const L=Object.keys(G.inv).filter(k=>C(k)>0&&DB.T.item[k]&&pr(k)>0).sort((a,b)=>pr(a)-pr(b)||DB.T.item[a].name.localeCompare(DB.T.item[b].name,'zh-Hant')).map(k=>[DB.T.item[k].name+' ×'+C(k),k]);
 if(!L.length){UI.toast('身上沒有能送的東西');return}const k=await UI.choose('送給'+World.npcName(id)+'什麼？',L);if(!k)return;
 Inv.take(k,1);D[id]=1;const R=ROM[id]||{},it=DB.T.item[k];const n=(R.like||[]).includes(k)?6:(it.price||0)>=1000?4:2;
 const cap=P1C.favCap(id),v=World.fav(id);World.addFav(id,Math.max(0,Math.min(n,cap-v)));if(v>=100)UI.toast(World.npcName(id)+'收下了（好感已滿）');else if(v>=cap)UI.toast(World.npcName(id)+'收下了。'+(id=='吳萌'&&!P1C.F('吳萌分手')?'她還跟林國梁在一起，你們只能當朋友（好感最多 39）':P1C.monk()?'你已經出家，感情線鎖住（好感最多 39）':'好感已經到這段關係的上限'))});
/* 錢掌櫃當帳房：每七天替你理一次帳，省下身上錢的 2%（最多 20 兩） */
DB.hook('cAccount',async()=>{const d=+P1C.F('c理帳日')||-99;if(G.cal.day-d<7){await Dlg.line('錢掌櫃','帳我前兩天才理過，還沒什麼好理的。過幾天再來吧。');return}
 World.set('c理帳日',G.cal.day);const n=Math.min(20000,Math.floor(G.p.money*.02));await Dlg.line('錢掌櫃','（撥了一陣算盤）你的帳亂得很。我替你把幾筆冤枉錢討回來了，往後花錢記得跟我說一聲。');if(n>0)Pl.money(n)});

/* ─────────────── NPC 小場景（cScene）：跟人說話時先跑 ─────────────── */
DB.dialog('c_楊凌結義',`
楊凌：（遞過來一碗酒）這陣子，你幫了我不少。
楊凌：我這人不會說話。以後有什麼事，我先找你商量。機緣……也可以分。
? 接過酒碗：「好兄弟。」 -> yes
? 「再說吧。」 -> no
# yes
旁白：兩隻碗碰在一起。楊凌一口喝乾，難得地笑了。
! flag 楊凌結義=1; call cYL 5; mem 楊凌 結義
-> end
# no
楊凌：（把碗收回去，自己喝了）……嗯。
! call cMark c結義婉拒
`);
DB.dialog('c_慧悟邀約',`
慧悟：（把你拉到一邊，壓低聲音）{flag:_c夜襲目標}升得太快了，裡面一定有秘密。過些日子挑個夜裡，我帶幾個師弟去問個明白。
慧悟：你也一起來？問出來了，大家分。
? 「算我一份。」（動手那晚你可以去幫他；善惡會下降） -> yes
? 「我不摻和。」 -> no
# yes
慧悟：好！動手那天夜裡，你自己到{flag:_c夜襲目標}的落腳處來，我們在那兒碰頭。
系統：日子快到時，主線任務日誌會寫出來。
! flag 慧悟夜襲=入夥; flag 慧悟夜襲知情; mem 慧悟 答應一起夜襲
-> end
# no
慧悟：（笑容淡了）那就當沒聽過。……嘴巴最好緊一點。
! flag 慧悟夜襲知情
`);
DB.dialog('c_慧悟同伴偷聽',`
旁白：你走近時，慧悟的同伴正跟另一個武僧咬耳朵。
慧悟的同伴：……悟哥說了，挑個夜裡就動手，{flag:_c夜襲目標}再厲害也只有一個人……
旁白：他一抬頭看見你，立刻閉上了嘴。
! flag 慧悟夜襲知情
`);
DB.dialog('c_羅宇拉攏',`
羅宇：{稱呼}，你也是玩家吧？我是應急部的督察。這礦場的好處全讓一個人拿了，不公平。
羅宇：過些日子大家一起罷工，逼他交出秘笈、讓出捕快名額。你站哪邊？
? 「我支持你。」 -> yes
? 「我不摻和。」 -> no
# yes
羅宇：好！罷工那天你自己來收礦廣場。
! flag 羅宇拉攏=支持; call cAdd 玩家群名聲 5
-> end
# no
羅宇：（哼了一聲）到時候你就知道誰說了算。
! flag 羅宇拉攏=拒絕
`);
DB.dialog('c_張偉感激',`
張偉：{姓}哥！那天要不是你那瓶金瘡藥，我早埋在亂葬崗了。
張偉：欸，蛇幫最近有大動靜，我聽到點風聲，你要不要聽？
? 「說來聽聽。」 -> tell
? 「改天吧。」 -> end
# tell
@if node:P1E06-e -> late
張偉：（湊過來）齊大龍最近天天往碼頭跑，跟幾個說話怪腔怪調的人碰頭。我看八成要出事。
! mem 張偉 給你遞過蛇幫的消息; fav 張偉 +5
-> end
# late
張偉：（撓撓頭）……喔，蛇幫都被抄了。那、那我再幫你打聽別的！
`);
DB.dialog('c_張偉冷淡',`
張偉：（冷笑）喲，這不是那個挖礦挖到半夜的嗎？如今混出頭了？了不起啊。
張偉：我可記得清清楚楚——那天我躺在泥裡，你就從我旁邊走過去。
! mem 張偉 那天你從他旁邊走過去
`);
const P1C_SEEN={};
DB.hook('cScene',async id=>{if(P1C_SEEN[id]===G.t)return;P1C_SEEN[id]=G.t;DB.T.hook.cSync();const F=P1C.F;
 if((id=='沈荷'||id=='韓烈')&&!F('c初見:'+id)){World.set('c初見:'+id,1);await Dlg.run('c_戀_'+id+'_0',id);return}
 if(id=='楊凌'&&!P1C.ylDead()&&!F('楊凌結義')&&(+F('楊凌好感')||0)>=60&&G.cal.day-(+F('c結義婉拒')||-99)>=7){await Dlg.run('c_楊凌結義',id);return}
 if((id=='慧悟'||id=='慧悟同伴')&&P1C.planPhase()&&!F('慧悟死')&&!P1C.knows()){G.flags._c夜襲目標=P1C.target()=='玩家'?'你':P1C.target();
  if(id=='慧悟'&&P1C.target()!='玩家'&&(Fac.member('苦覺寺')||F('P1E03')=='助慧悟')){await Dlg.run('c_慧悟邀約',id);return'end'}
  if(id=='慧悟同伴'&&Pl.st('spi')>=12){await Dlg.run('c_慧悟同伴偷聽',id);return}}
 if(id=='羅宇'&&F('羅宇到礦')&&!Ev.isDone('P1E10')&&!F('山河監事')&&!F('羅宇拉攏')){await Dlg.run('c_羅宇拉攏',id);return'end'}
 if(id=='張偉'&&!F('c張偉見面')&&G.p.lv>=4&&F('張偉線')!='死'){
  if(P1C.zwSaved()&&!P1C.zwSnitched()){World.set('c張偉見面','感激');await Dlg.run('c_張偉感激',id);return'end'}
  if(!P1C.zwSaved()){World.set('c張偉見面','冷淡');await Dlg.run('c_張偉冷淡',id);return'end'}}
 if(ROM[id]&&await DB.T.hook.cRom(id))return'end'});

/* ─────────────── 開機時：插進別人的 NPC 對話、包裝系統函式（不改別人的檔案） ─────────────── */
addEventListener('DOMContentLoaded',()=>{try{
 const GREET=['老趙','徐山','慧遠','湯告'];
 const ids=new Set([...Object.keys(ROM),'楊凌','慧悟','慧悟同伴','羅宇','張偉','錢掌櫃',...GREET]);
 for(const id of ids){const n=DB.T.npc[id];if(!n||!n.talk)continue;const d=DB.T.dialog[n.talk];if(!d||d._c||typeof d.text!='string')continue;
  const L=d.text.split('\n');let si=L.findIndex(l=>l.trim()=='# start');
  if(GREET.includes(id)){for(let j=si+1;j<L.length;j++){const t=L[j].trim();if(!t||t.startsWith('//'))continue;const m=t.match(/^([^：:「」\s?!#@\-]{1,12})[：:](.*)$/);if(m){P1C_ORIG[id]=[m[1],m[2].trim()];L[j]='! call cGreet '+id}break}}
  L.splice(si+1,0,'! call cScene '+id);
  const O=[];if(ROM[id])O.push(...(d.text.includes('call cGift '+id)?[]:[`? 送禮 {call cGift ${id}} -> start`]),`? 留下來過夜 [?flag:戀人:${id},hour:17-5] {call cNight ${id}} -> end`);
  if(id=='錢掌櫃')O.push('? 請錢掌櫃理帳 [?flag:錢掌櫃獲救] {call cAccount} -> start');
  if(id=='楚華天')O.push('? 楚家的藥 [?flag:楚家供藥] {shop 楚家藥櫃} -> start');
  if(id=='楊凌')O.push('? 告訴他慧悟要來夜襲 [?flag:_c可告密] {call cWarn} -> end');
  if(O.length){let k=L.findIndex((l,i)=>i>si&&/^\?\s*閒聊/.test(l.trim()));if(k<0){const x=L.findIndex((l,i)=>i>si&&/^\?\s*離開/.test(l.trim()));k=x>0?x-1:-1}
   if(k>si)L.splice(k+1,0,...O);else console.warn('ev_c：'+id+' 的對話找不到「閒聊」或「離開」選項，沒有插入感情線選項')}
  d.text=L.join('\n');d._p=null;d._c=1}
 /* 好感上限（感情線關卡、出家、吳萌） */
 const af=World.addFav;World.addFav=function(id,n){if(n>0&&G){const cap=P1C.favCap(id),v=World.fav(id);n=Math.max(0,Math.min(n,cap-v))}return af.call(this,id,n)};
 /* 洞察慧悟：夜襲計畫期間看得到 */
 const ins=DB.T.hook.insight;if(ins)DB.T.hook.insight=async(id,...a)=>{const before=JSON.stringify([G.daily,G.fac]);const r=await ins(id,...a);
  if(id=='慧悟'&&before!=JSON.stringify([G.daily,G.fac])&&P1C.planPhase()&&!P1C.F('慧悟死')){const t=P1C.target();
   await Dlg.line('旁白',`你還看見：這兩天他一直和三個師弟關起門商量，要趁夜去逼問${t=='玩家'?'你':t}升級的秘密。`);World.set('慧悟夜襲知情',1)}return r};
 /* 你是榜首時，夜裡上床睡覺也會被找上門（P1E11） */
 const sl=App.sleep;App.sleep=async function(...a){try{if(G&&Ev.st('P1E11').s=='待發生'&&P1C.target()=='玩家'&&!Ev.running){const h=Clock.hour();
   if(h>=5&&h<21){await Ex.fadeOut();Clock.skipTo(G.cal.day,22);Ex.fadeIn()}await Ev.startBig('P1E11');if(App.mode!='game'||!G||G.p.hp<=0)return}}catch(e){console.error('ev_c 夜襲',e)}
  return sl.apply(this,a)};
}catch(e){console.error('ev_c 開機插入失敗',e)}});
