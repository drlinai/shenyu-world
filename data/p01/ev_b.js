'use strict';
/* ═══ 第 1 期・主線 B：赤金礦、巨靈門與蛇幫、霸王鬼蛛（P1E05～P1E07） ═══
   依據：設計書 c02 1.2.0 節點表、1.2.1 事件總表、1.6 P1E05～P1E07、1.8.1、1.8.2、1.3.3、1.3.9、1.12。
   ─ 世界主線節點（kind:'big'）：P1E05-c 礦難、P1E06-a 吳滿攔殺、P1E06-c 茶攤伏擊、P1E06-e 鴻門宴。
   ─ 支線（big，line:'支線'）：P1E05-b 赤金礦開荒（P1Q08 的劇情部分）、P1E06-d宴 林言升官酒宴（P1E06-d 的賓客版，給不是鐵衣司的受邀者；鐵衣司成員走勢力代理的 P1E06-d）。
   ─ 小機緣：P1E05-暗樁（方青陽招攬）、P1E05-王二（礦難前盯住王二）、P1E07-a 石窟情報、P1E07-b 公蛛首殺、P1E07-c 雙母蛛。
   ─ 訪客：V徐青招攬、V吳滿接觸、V吳滿接觸2、V楊凌母蛛。公告：P1E05-a、N楊凌鬼蛛、N白之行斷腿、N軍令驗收。
   寫入的旗標（設計書原名）：赤金監事（玩家／楊凌／徐青，原創；玩家當監事時另寫山河監事，和勢力代理共用）、P1E05、P1E05處置（＋P1E05處置日）、P1E05軍令、小白持有者、
     P1E06、P1E06a、P1E06c、P1E06d、P1E06e、P1E07、P1E07b、隱身符持有者、張偉線、楊凌死（統一旗標；舊寫法 楊凌=死 引擎會同步）、楊凌死因、
     吳滿死、齊大龍死、鐵興虎（死／逃）、石窟情報、鬼蛛石窟開、鴻門宴請帖、P1Q08、沖級小隊、赤金月產。
   讀別人的旗標：吳缺生死、P1E01、P1E02、金剛明王功持有者、徐青招攬、揭發吳缺、帳冊報官／吳缺帳冊報官、山河監事（勢力代理）、首位20級／凌虛步持有者。
   對話裡用 call B同步 先算出暫存旗標（_B 開頭）：_B凌死 _B監事 _B凌在礦 _B吳缺 _B目標 _B凌今日。 */
const EvB=(()=>{
 const F=k=>G&&G.flags?G.flags[k]:undefined;
 /* 地圖所屬的區（小地圖往父圖找） */
 const rg=id=>{let k=id,n=0;while(k&&MAP[k]&&!MAP[k].rg&&n++<6)k=MAP[k].par;return k&&MAP[k]?MAP[k].rg:null};
 const outdoor=id=>{const m=MAP[id];return!!(m&&m.td&&!m.td.room&&!(DB.T.map[id]||{}).cave)};
 const lingDead=()=>F('楊凌')=='死'||!!F('楊凌死')||!!(G.npcs&&G.npcs.楊凌&&G.npcs.楊凌.dead);
 /* 監事：玩家要在 P1E01-e 之前被徐青注意，或楊凌已死（P1E05「觸發與參與」） */
 const qual=()=>{const j=F('赤金監事');if(j)return j=='玩家';if(F('山河監事'))return true;return F('徐青招攬')=='玩家'||F('P1E01')=='舉報'||!!F('徐青注意')||!!F('帳冊報官')||!!F('吳缺帳冊報官')||F('吳缺帳冊')=='報官'||(lingDead()&&G.p.lv>=8)};
 const jianshi=()=>F('赤金監事')||(F('山河監事')?'玩家':lingDead()?'徐青':'楊凌');
 const lingMine=()=>jianshi()=='楊凌'&&!lingDead();
 const wq=()=>F('吳缺生死')||'死';
 /* P1E06「殺了吳缺的人」：玩家／楊凌／null */
 function target(){const s=wq(),p=F('P1E01');
  if(s=='死')return p=='殺吳缺'?'玩家':(lingDead()?null:'楊凌');
  if(s=='獄')return p=='活捉吳缺'?'玩家':(lingDead()?null:'楊凌');
  if(F('揭發吳缺')||p=='逃')return'玩家';
  return lingDead()?null:'楊凌'}
 const joiner=()=>(F('P1E01')=='吳缺同黨'||F('P1E06')=='巨靈門')&&target()=='楊凌';
 const ev=id=>DB.T.event[id];
 const doneDay=id=>{const s=G.ev[id];return s&&({完成:1,放棄:1,自動:1})[s.s]?s.day:null};
 /* P1E05處置=私刑 要在 a 段原本的時間（P1E01-e 後第 9 天）前做完才算 */
 const lynchEarly=()=>{if(F('P1E05處置')!='私刑')return false;const d=+F('P1E05處置日'),b=doneDay('P1E01-e');return b!=null&&!isNaN(d)&&d<=b+9};
 const lingToday=()=>{const d=doneDay('P1E06-c');return lingMine()&&d!=null&&G.cal.day==d+5&&!F('公蛛死')&&!F('石窟封存')};
 const noLingxu=()=>F('首位20級')=='玩家'||F('凌虛步持有者')=='玩家';
 /* 楊凌的等級：系統代理的曲線；還沒有就用 1.8.1 粗體列 */
 function lingLv(){const v=typeof Ev.curve=='function'?Ev.curve('楊凌'):null;if(v)return v;for(const[n,l]of[['P1E06-e',28],['P1E06-c',22],['P1E06-a',18],['P1E05-c',17],['P1E01-e',13],['P1E02',8]])if(Ev.isDone(n))return l;return 5}
 function lingUnit(mod){const L=lingLv(),k=(F('金剛明王功持有者')&&F('金剛明王功持有者')!='楊凌')?.7:1,s=Math.round((6+L*1.5)*k*mod),a=Math.round((5+L*1.3)*k*mod);
  return{id:'楊凌',name:'楊凌',look:'yang',lv:L,str:s,agi:a,spi:10+L,hp:Math.round(s*10+L*20*mod),exp:150*L,skills:['e_hit','e_cut','e_charge'],boss:1}}
 /* 赤金礦月產（P1E05「產量計算」，原創） */
 function output(){const j=jianshi();let v;
  if(j=='楊凌'&&!lingDead()){v=3782;if(F('小白持有者')&&F('小白持有者')!='楊凌')v=Math.round(v*.9)}
  else if(j=='楊凌'||j=='徐青'){v=j=='楊凌'?3400:3100}
  else{/* 使用者 2026-12-07：月產＝2000＋（小隊人數×7＋下礦土著÷300×500）×（開荒後天數÷15，最多 1）。約 15 天到滿額：150 人約 3550 過關；100 人約 3200，要公蛛（赤金壁 +300）或小白（×1.1）；50 人約 2850 不過 */
   const sq=+F('沖級小隊')||0,nat=+F('下礦土著')||300,d0=doneDay('P1E05-b')||doneDay('P1E05-a')||(G.ev['P1E05-a']||{}).day||G.cal.day,days=Math.max(0,G.cal.day-d0);
   v=2000+Math.round((sq*7+nat/300*500)*Math.min(1,days/15));if(F('小白持有者')=='玩家')v=Math.round(v*1.1);v+=(+F('赤金壁')||0)}
  if(F('礦難')=='發生'&&j=='玩家')v-=200;if(F('P1E07')=='報官')v-=50;if(F('P1E05')=='楊志文')v-=150;return v}
 const birth=()=>G.p.birth;
 const closeChance=(id,why)=>{const c=Ev.cs(id);if(c.s=='完成'||c.s=='沒機會')return;c.s='沒機會';c.why=why;Ev.limFail(DB.T.event[id],why);Ex.dirty()};
 const closeNode=id=>{const s=Ev.st(id);if(!({完成:1,放棄:1,自動:1})[s.s]){s.s='放棄';s.day=G.cal.day;Ex.dirty()}};
 return{F,rg,outdoor,lingDead,qual,jianshi,lingMine,wq,target,joiner,ev,doneDay,lynchEarly,lingToday,noLingxu,lingLv,lingUnit,output,birth,closeChance,closeNode}})();

(()=>{
const B=EvB,F=B.F;
const set=(k,v)=>World.set(k,v);

/* ═══ 物品、功法、敵人、戰鬥 ═══ */
DB.item({id:'蛟骨刀',name:'蛟骨刀',price:0,desc:'抄蛇幫時從暗室搜出的骨白長刀。力量 +10、敏捷 +10、攻擊 +50。',eq:{slot:'wield',str:10,agi:10,atk:50,look:'blade'}});
DB.item({id:'隱身符',name:'隱身符',price:0,desc:'霸王鬼蛛首殺的銀箱開出來的符。捏碎後一段時間旁人看不見你（效果之後的期數接上）。'});
DB.item({id:'百年火人參',name:'百年火人參',price:0,desc:'母蛛巢裡長出來的火紅人參。服下後升 2 級、每門功法熟練 +100、氣血上限 +100、氣血回滿。',use:{fx:'call B火人參'}});
DB.item({id:'戎文密信',name:'戎文密信',price:0,desc:'城外破廟神像後面搜到的信，滿紙戎文，蓋著狼頭火漆。裡面反覆出現「吳缺」「齊大龍」兩個名字。'});
/* 照設計書附錄 B-4（小說 93 章）：升 2 級、各內功各武技 +100、氣血上限 +100（使用者 2026-12-10） */
DB.hook('B火人參',()=>{for(const a of Arts.list())Arts.gain(a.id,100);G.p.qimax=(G.p.qimax||0)+100;G.p.qi=G.p.qimax;UI.toast('每門功法熟練 +100、氣血上限 +100','gold');
 const p=G.p;let s=Math.max(0,Pl.need(p.lv)-p.exp)+Pl.need(p.lv+1);Pl.gainExp(s,'其他');UI.hud()});
S('k_shedao','蛇幫刀法',{t:'刀',pw:1.4,cd:1,fx:'slash',d:'碼頭刀手的砍法，又狠又髒。'});
S('k_jingang12','十二路金剛腿',{t:'腿',pw:1.9,cd:2,push:1,fx:'fist',d:'十二路腿法連環踢出，一腿重過一腿。'});
DB.art({id:'混鐵功',name:'混鐵功',tier:'不入流',type:'內功',req:'str>=10',boost:{str:[7,9,11,14,18]},qi:[10,20,40,60,100],qi0:5,desc:'戎族巨靈門的入門內功：運功時力量 +7 起。'});
DB.art({id:'蛇幫刀法',name:'蛇幫刀法',tier:'不入流',type:'武技',sub:'刀',req:'agi>=6',boost:{agi:[3,5,8,11,16]},skill:'k_shedao',desc:'蛇幫打手學的刀法（原創）。'});
DB.art({id:'十二路金剛腿',name:'十二路金剛腿',tier:'三流',type:'武技',sub:'腿',req:'str>=15,agi>=12',boost:{both:[5,10,16,24,36]},skill:'k_jingang12',desc:'雙母蛛金箱裡的腿法。第 3 期風神金剛腿的前置。'});
DB.enemy({id:'大母赤金螳',name:'大母赤金螳',look:'赤金螳',str:16,agi:14,hp:320,exp:900,skills:['e_claw','e_cut','e_charge'],kind:'beast',boss:1});
DB.enemy({id:'巨靈門伏兵頭目',name:'巨靈門伏兵頭目',look:'天狼衛百長',str:25,agi:14,hp:260,exp:800,skills:['e_hit','e_charge','e_roar']});
DB.enemy({id:'齊大龍',name:'齊大龍',look:'富商',str:16,agi:8,spi:4,hp:160,exp:300,skills:['e_hit','e_cut']});
DB.enemy({id:'霸王鬼蛛',name:'霸王鬼蛛（公）',look:'蛛母',lv:101,str:129,agi:67,spi:13,hp:1290,exp:2000,skills:['e_bite','e_web','e_charge','e_poison'],kind:'beast',boss:1});
DB.enemy({id:'霸王母蛛',name:'霸王鬼蛛（母）',look:'蛛母',lv:110,str:143,agi:68,spi:16,hp:1430,exp:2000,skills:['e_bite','e_web','e_charge','e_poison'],kind:'beast',boss:1});
const WUQUE={id:'B吳缺',name:'吳缺（運功）',look:'富商',str:24,agi:8,spi:3,hp:240,exp:600,skills:['e_hit','e_charge']};
const DAOWEI={id:'B刀衛',name:'山河宗刀衛',look:'gd',str:16,agi:12,hp:160,exp:300,skills:['e_cut','e_stab']};
const bt=(id,title,enemies,o={})=>DB.battle(Object.assign({id,title,enemies,lethal:false,flee:false},o));
bt('B礦鼠卡口','赤金礦開荒：守住洞口殺礦鼠',['w_rat','w_rat','w_rat'],{loseText:'礦鼠一擁而上，你被逼出了洞口。'});
bt('B取卵','1 號礦洞深處：守卵的母螳',['大母赤金螳','赤金螳'],{flee:true,loseText:'母螳的剃刀臂劃開了你的肩膀，你只能退出來。'});
bt('B吳滿','青山城北街：吳滿',['吳滿'],{loseText:'吳滿一拳砸在你胸口，你眼前一黑……'});
bt('B吳滿_風箏','青山城北街：放吳滿的風箏',['吳滿'],{mod:.8,loseText:'吳滿一把抓住你的腳踝，把你掄在地上……'});
bt('B吳滿_圍','青山城府衙區：和捕快圍殺吳滿',['吳滿'],{mod:.65,loseText:'吳滿撞開捕快，一拳把你砸飛……'});
bt('B劫獄','鐵衣司大牢：吳滿劫獄',['吳滿','巨靈門外圍武者'],{loseText:'牢門口的血，是你的。'});
bt('B吳氏兄弟','青山城：吳缺、吳滿兄弟',['吳滿',WUQUE],{loseText:'兄弟倆一左一右，你擋得住一個，擋不住兩個……'});
bt('B吳氏兄弟_快','青山城：先打吳缺',['吳滿',WUQUE],{mod:.8,loseText:'兄弟倆一左一右，你擋得住一個，擋不住兩個……'});
bt('B茶攤一','官道茶攤：伏兵（第一波）',['巨靈門外圍武者','巨靈門外圍武者','巨靈門外圍武者'],{loseText:'你被伏兵圍住，眼前一黑。'});
bt('B茶攤二','官道茶攤：伏兵頭目',['巨靈門外圍武者','巨靈門伏兵頭目'],{loseText:'伏兵頭目一拳轟在你背上……'});
bt('B押運刀衛','官道茶攤：押運隊的刀衛',[DAOWEI,DAOWEI],{loseText:'一個沒喝茶的刀衛把你砍翻在路邊。'});
bt('B鐵興虎','鴻門宴：鐵興虎',['鐵興虎'],{loseText:'鐵興虎的拳勢壓得你喘不過氣，下一拳就到了眼前……'});
bt('B鐵興虎_伏','鴻門宴：埋伏的捕快圍住鐵興虎',['鐵興虎'],{mod:.7,loseText:'鐵興虎硬扛著捕快的刀，一拳把你轟進牆裡……'});
bt('B齊大龍','鴻門宴：齊大龍和蛇幫刀手',['齊大龍','蛇幫刀手','蛇幫刀手','蛇幫刀手'],{loseText:'刀手一擁而上，你被砍倒在桌子底下。'});
bt('B抄蛇幫','抄蛇幫總堂',['齊大龍','蛇幫刀手','蛇幫刀手'],{loseText:'刀手一擁而上，你被砍倒。'});
bt('B鐵衣圍剿','抄蛇幫：鐵衣捕快',['鐵衣追捕','鐵衣追捕'],{loseText:'捕快的鐵尺砸在你的後腦上。'});
bt('B鬼蛛_引','鬼蛛石窟：撐過狂暴衝刺',['霸王鬼蛛'],{mod:.35,survive:30,loseText:'鬼蛛一頭撞上來，像被一座山砸中……'});
bt('B鬼蛛_鑿腹','鬼蛛石窟：八腿插壁，鑿牠的肚子',['霸王鬼蛛'],{mod:.22,boss:1,loseText:'鬼蛛拔出一條腿，把你掃飛出去……'});
bt('B鬼蛛_硬拚','鬼蛛石窟：正面硬拚霸王鬼蛛',['霸王鬼蛛'],{boss:1,loseText:'鬼蛛一腳把你踩進了碎骨堆裡……'});
bt('B鬼蛛_組隊','鬼蛛石窟：和楊凌聯手',['霸王鬼蛛'],{mod:.15,boss:1,loseText:'鬼蛛甩開了你，楊凌一個人頂了上去……'});
bt('B母蛛_引','鬼蛛石窟深處：兩頭母蛛輪流衝刺',['霸王母蛛','霸王母蛛'],{mod:.3,survive:30,loseText:'兩頭母蛛一前一後撞上來……'});
bt('B母蛛_鑿腹','鬼蛛石窟深處：趁母蛛卡在石壁裡',['霸王母蛛','霸王母蛛'],{mod:.18,loseText:'另一頭母蛛從背後撲了上來……'});

/* ═══ 共用掛勾 ═══ */
DB.hook('B同步',()=>{const S=(k,v)=>set(k,v||undefined);S('_B凌死',B.lingDead()?1:0);S('_B監事',B.jianshi());S('_B凌在礦',B.lingMine()?1:0);S('_B吳缺',B.wq());S('_B目標',B.target()||'無');S('_B凌今日',B.lingToday()?1:0)});
DB.hook('B升級',(n)=>{n=+n||1;const p=G.p;let need=-p.exp;for(let i=0;i<n;i++)need+=Pl.need(p.lv+i);Pl.gainExp(Math.max(1,need),'機緣')});
DB.hook('B凌好感',(n)=>{World.addFav('楊凌',+n);set('楊凌好感',World.fav('楊凌'))});
DB.hook('B收尾',(id)=>B.closeNode(id));
DB.hook('B功勞',(n)=>{if(Fac.member('鐵衣司'))Fac.addC('鐵衣司',+n,'立功')});
DB.hook('B凌死',(who)=>{set('楊凌','死');set('楊凌死',1);set('楊凌死因',who=='玩家'?'玩家':'其他');World.npcSet('楊凌','dead');if(who=='玩家'){Pl.karma(-200);set('上黑榜',1);UI.toast('有人看見了。你上了鐵衣司的黑榜。')}});
DB.hook('B戰楊凌',async(mod,...w)=>{const t=w.filter(x=>typeof x=='string').join(' ')||'楊凌';const r=await Fight.start({id:'B楊凌',title:t,enemies:[B.lingUnit(+mod||1)],lethal:false,flee:false,boss:1,loseText:'楊凌的刀比傳聞中還快。你倒下前，只看見他收刀的背影。'});set('_勝',r.win?1:0)});
DB.hook('B升九品',()=>{set('舉薦九品',1);if(Fac.member('鐵衣司')&&Fac.rank('鐵衣司')<1){Fac.setRank('鐵衣司',1);UI.toast('史信一句話，你升了九品鐵衣','gold')}else if(!Fac.member('鐵衣司'))UI.toast('史信答應舉薦你：哪天進了鐵衣司，攢滿 100 功勞就能升九品。','gold')});

/* ── 卡口小遊戲（P1E05「關鍵戰鬥」）：十個回合內堵住四個岔口 ── */
DB.hook('B卡口',async()=>{let blk=0,press=0,round=0,ok=true;
 const p=Math.min(.85,.25+Pl.st('str')*.012+(Inv.pickMult()||0)*.1);
 while(round<10&&blk<4){round++;
  const c=await UI.choose(`卡口　第 ${round}／10 回合　已堵住 ${blk}／4 個岔口　螳群逼近 ${'▮'.repeat(press)}${'▯'.repeat(Math.max(0,4-press))}`,
   [['揮鶴嘴鋤鑿石，堵一個岔口（成功率約 '+Math.round(p*100)+'%）','dig'],['割破手掌放血，引一批螳螂出來先殺','kill'],['撐不住了，往外撤','out']]);
  if(c=='out'||c==null){ok=false;break}
  if(c=='dig'){Clock.advance(10,'卡口');if(Math.random()<p){blk++;UI.toast(`堵住了第 ${blk} 個岔口`,'gold')}else UI.toast('石頭塌了，沒堵上');press++}
  else{const r=await Fight.start({id:'B卡口殺螳',title:'卡口：放血引螳',enemies:Array(Math.min(3,1+Math.floor(press/2))).fill('赤金螳'),lethal:false,flee:false,loseText:'螳螂的剃刀臂劃開了你的肩膀，同伴把你拖了出來。'});if(!r.win){ok=false;break}press=Math.max(0,press-2)}
  if(press>=4&&blk<4){await UI.ask('螳群衝上來了','<p>岔口還沒堵完，一大群赤金螳順著血腥味衝了上來！</p>',[['迎戰',1]]);
   const r=await Fight.start({id:'B卡口衝陣',title:'卡口：螳群衝陣',enemies:['赤金螳','赤金螳','赤金螳'],lethal:false,flee:false,loseText:'螳群淹過了你堵的石牆。'});if(!r.win){ok=false;break}press=1}}
 set('_卡口',ok&&blk>=4?1:0)});

/* ═══ 赤金礦：監事與開荒（P1E05 a、b 段） ═══ */
DB.hook('B監事',(op)=>{if(F('赤金監事'))return;if(op!='拒'&&B.qual())return;set('赤金監事',B.lingDead()?'徐青':'楊凌')});
DB.event({id:'P1E05-a',kind:'notice',pre:'P1E01-e',gap:3,wait:1,ch:'傳聞',
 get text(){const j=B.qual()&&!F('赤金監事')?'':B.jianshi();
  /* 你已經接下監事：寫成徐青帶著你南下（代理回報 2026-12-08：當上監事後傳聞還說徐青在找管礦的人） */const who=j=='楊凌'?'帶著礦上的楊凌和陳旭、陳國慶':j=='徐青'?'獨自帶著幾個刀衛':j=='玩家'?'請了你當赤金礦監事，帶著你':'要找一個能替他管礦的人，準備';
  const tail={貧民巷:'州府礦幫會館跟著貼出告示：赤金礦招礦丁，會館出車錢（會館街・礦工介紹所）。',漁村:'碼頭上的人說，赤金礦缺人缺得厲害：坐船到州府，再坐馬車去青山城，出南門往南六十里。',苦竹村:'香客說，青山城南邊的赤金礦缺人：先到州府，坐馬車去青山城，再出南門。'}[B.birth()]||'赤金礦在青山城南門外六十里，山河宗正缺人手。';
  return `山河宗三代弟子徐青現身火晶岩礦，${who}南下赤金礦，在宗門立下軍令狀：限期把赤金月產從三千斤拉到三千五百斤。${tail}`},
 fx:'call B監事'});
DB.event({id:'V徐青招攬',kind:'visit',pre:'P1E01-e',gap:3,wait:1,hour:8,req:G=>!F('赤金監事')&&B.qual(),start:'d_B徐青招攬'});
DB.dialog('d_B徐青招攬',`
# start
! call B同步
旁白：一個穿山河宗弟子服的年輕人找上了你，腰間的刀鞘磨得發亮。
徐青：我叫徐青，山河宗三代弟子。宗門的赤金礦要換人管，我立了軍令狀，缺一個替我盯礦的人。
徐青：你的事我聽說了。礦上的人信你，手腳也乾淨。赤金礦監事，你做不做？每月初一領一百兩月俸，不用入山河宗。
? 答應（當赤金礦監事：每月 100 兩；要把赤金月產拉到三千五百斤） {flag 赤金監事=玩家; flag 山河監事; flag 赤金礦工; flag 監事召見; flag 庫房可進; fav 徐青 +10; call B監事職} -> yes
? 婉拒（監事改由別人當） {call B監事 拒} -> no
# yes
徐青：好。軍令狀是月產從三千斤拉到三千五百斤。驗收的日子宗門說了算，到時候全礦都會知道。
徐青：產量看人：你組的沖級小隊人越多、開荒越久越高，大約半個月到頂。一百五十人差不多夠；一百人還得再加把勁，殺了石窟的公蛛（露出赤金壁）或拿到小白都算；五十人怎麼都不夠。
徐青：沒達標，礦歸楊志文師兄，你的監事和月俸跟著沒了，我也得滾蛋。
徐青：方青陽那幾個管事是楊志文師兄的人，你提防著點。
系統：你成了赤金礦監事：監事宅院和庫房隨你進出，礦上出事你有權搜人。你接下了監事，楊凌就不當監事，改去鐵衣司當差。
? 現在就跟徐青坐車去赤金礦 {call warp 赤金礦 900} -> go
? 我自己過去（出青山城南門往南） -> end
# go
旁白：馬車一路往南，赤金礦的大門在山坳裡露了出來。
-> end
# no
@if flag:_B凌死 -> no2
徐青：可惜。那我只好找礦上那個姓楊的了。
-> end
# no2
徐青：……算了，我自己管。
-> end
`);
/* 會館招礦丁：貧民巷的人去赤金礦的門路（1.2.0 得知與趕到） */
DB.map({id:'礦工介紹所',points:[{id:'B招礦丁',x:900,label:'招礦丁（送去赤金礦）',prop:'board',act:'dialog d_B招礦丁',cond:G=>Ev.isDone('P1E01-e')&&!Ev.isDone('P1E05-c')}]});
DB.dialog('d_B招礦丁',`
旁白：門口貼著紅紙：「赤金礦招礦丁，管吃管住，即日出發。」
會館執事：去不去？去就上車，車錢會館出，到了那邊直接登記下礦。
? 上車去赤金礦 {flag 赤金礦工; call warp 赤金礦 900} -> end
? 不去 -> end
`);
/* 方青陽私下招攬（P1E01-e 後第 4 天起；楊志文的暗樁） */
DB.event({id:'P1E05-暗樁',kind:'chance',name:'方青陽的私下招攬',pre:'P1E01-e',days:[4,7],wait:1,tries:[{}],
 /* 山河宗弟子在勢力主線「軍令狀」已經被方青陽拉攏過（不管答不答應），這個機緣不再出現（代理回報 2026-12-08：同一個人被拉攏兩次） */req:G=>!!F('赤金礦工')&&F('赤金監事')!='玩家'&&!(F('山河派系')&&F('山河派系')!='預設'),where:{npc:'方青陽',area:'赤金礦・收礦廣場（方青陽）'},need:'登記成赤金礦工',lost:'方青陽的邀約就作廢了',start:'d_B暗樁'});
DB.dialog('d_B暗樁',`
# start
方青陽：新來的？赤金礦可不比火晶岩。礦蟲、礦賊、坍塌，哪樣都要命。徐青立了軍令狀，這個月要從三千斤做到三千五百斤？燒高香吧。
方青陽：（壓低聲音）不過嘛，識時務的人在哪都吃得開。徐青那小子立了軍令狀，坐不穩的。楊志文師兄才是宗門認的人。
方青陽：你替我做點小事。事成之後，楊師兄不會虧待你。
? 答應（當楊志文的暗樁：先拿 5 兩見面禮，礦難那天他會叫你幫忙） {flag 楊志文暗樁; flag 知道礦難; money +5000; chance P1E05-暗樁 done} -> yes
? 裝傻推掉（不蹚渾水） {flag 知道礦難; chance P1E05-暗樁 done} -> no
? 轉頭去告訴徐青（徐青好感 +10，他會要你盯著王二） {chance P1E05-暗樁 done; flag 知道礦難; fav 徐青 +10; chance P1E05-王二 heard; flag 告發方青陽} -> tell
# yes
方青陽：聰明。這五兩是見面禮。到時候，我讓王二去找你。
-> end
# no
方青陽：哼，當我沒說。
-> end
# tell
旁白：你把方青陽的話原原本本告訴了徐青。
@if flag:盯上王二 -> tell2
徐青：他果然坐不住了。沒憑沒據動不了他……你幫我盯著他身邊那個王二。
-> end
# tell2
旁白：你把王二那個油布包的事也一併說了。
徐青：他果然坐不住了。有王二這條線就夠了，等他動手那天，當場拿人。
-> end
`);
/* 用技能直接洞察王二（使用者 2026-12-07：洞察了王二沒反應）：方青陽交代他的事看得到，看了就算盯上王二，跟對話裡選「洞察」一樣 */
const wang2Plot=()=>Ev.isDone('P1E01-e')&&!Ev.isDone('P1E05-c')&&!F('盯上王二')&&!F('王二落網');
DB.npc({id:'王二',crime:G=>wang2Plot()?'近三日：方青陽把一顆赤金礦精和一皮囊生豬血交給他，要他「挑下礦人最多的那天，扔進 1 號洞深處」，引赤金螳出來咬人。':null});
/* 方青陽的洞察（巡查 2026-12-07：原本只有王二有，洞察方青陽會說沒做壞事） */
DB.npc({id:'方青陽',crime:G=>Ev.isDone('P1E01-e')&&!Ev.isDone('P1E05-c')&&!F('方青陽落網')?'近三日：把一顆赤金礦精和一皮囊生豬血塞給伙房的王二，交代他「挑下礦人最多的那天，扔進 1 號洞深處」，好讓徐青的軍令狀泡湯。':null});
DB.on('insight',id=>{if(id!='王二'||!wang2Plot())return;set('盯上王二',1);const c=Ev.cs('P1E05-王二');if(c&&c.s!='完成'&&c.s!='沒機會')Ev.cact('P1E05-王二','done');
 UI.toast('你盯上王二了：世界主線「赤金礦礦難」開始時，可以選擇當場攔住他','gold')});
/* 礦難前盯住王二（阻止礦難的前置） */
DB.event({id:'P1E05-王二',kind:'chance',name:'王二的油布包',pre:'P1E01-e',days:[4,8],wait:1,tries:[{}],
 bg:'王二是赤金礦伙房的雜工，這幾天鬼鬼祟祟，老抱著一個油布包往管事宅跑。礦上正趕徐青立下的軍令狀，下礦的人一天比一天多。',
 where:{npc:'王二',area:'赤金礦（王二：卯時 AM 05:00～巳時 AM 09:00 在伙房、巳時 AM 09:00～酉時正 PM 06:00 在收礦廣場、酉時正 PM 06:00 以後在礦工木屋）'},need:'洞察；或敏捷 12 跟蹤；或監事身分搜身；或力量 18 硬搶',lost:'王二就把油布包藏到別處，再也找不到了',start:'d_B王二'});
/* 跟蹤王二要等到入夜（使用者 2026-12-09 E5：白天選了時鐘只過兩小時、旁白卻寫入夜） */
DB.hook('B等入夜',()=>{const h=Clock.hour();if(h>=19||h<4)Clock.advance(120,'跟蹤');else Clock.skipTo(G.cal.day,20)});
DB.dialog('d_B王二',`
# start
@if flag:盯上王二 -> done
旁白：王二抱著一個油布包縮在牆角。見你走近，他下意識把布包往身後藏。布包透著一點紅光，還有一股腥味。
王二：看、看什麼？我的乾糧。
? 洞察 [skill:洞察] -> see
? 晚上悄悄跟著他（等到入夜） [agi>=12] {call B等入夜} -> follow
? 以監事身分搜他的身 [?flag:赤金監事=玩家] -> search
? 硬搶過來看 [str>=18] -> search
? 算了 -> end
# see
系統：洞察：三天內，方青陽把一顆赤金礦精和一皮囊生豬血交給王二，要他「挑下礦人最多的那天，扔進 1 號洞深處」。
-> got
# follow
旁白：入夜，王二溜進了管事宅。窗縫裡傳出方青陽的聲音：「……礦精往深處扔，血灑在岔口。死幾個礦工，徐青的軍令狀就是一張廢紙。」
-> got
# search
旁白：布包裡是一顆拳頭大的赤金礦精，底下壓著一個裝滿豬血的皮囊。
王二：別、別說出去！是方管事逼我的！
? 押他去見徐青 -> toxu
? 放他走，把這件事記在心裡 -> got
# toxu
旁白：你揪著王二的領子，連人帶油布包拎到收礦廣場找徐青。
徐青：（看了看礦精，又看了看王二）……方青陽的人。現在拿你，方青陽一口咬定是你自己起的歹心，我動不了他。
徐青：你照原樣回伙房。他叫你哪天動手，你就哪天動手——到時候我的人在洞口等著。敢跑，我先砍了你。
王二：（拚命點頭）是、是……
! fav 徐青 +5
-> got
# got
! flag 盯上王二; chance P1E05-王二 done
旁白：你把這件事記在心裡。等王二動手那天，你就能當場攔住他。
系統：世界主線「赤金礦礦難」開始時，可以選擇阻止礦難。
-> end
# done
王二：（不敢看你）……
-> end
`);
/* P1E05-b 赤金礦開荒、組沖級小隊（1.2.1 支線 P1Q08：P1E01-e 後第 4 天開放，做到 P1E05-c 為止） */
DB.event({id:'P1E05-b',kind:'big',line:'支線',name:'赤金礦開荒・沖級小隊',pre:'P1E01-e',gap:4,wait:1,len:1,
 req:G=>F('赤金監事')=='玩家'||!!F('赤金礦工')||Fac.member('山河宗')||Fac.member('礦幫'),
 where:{map:'赤金礦',npc:'徐青',area:'赤金礦・收礦廣場'},when:'hour:6-19',whenText:'白天',
 join:'人在赤金礦（登記過的礦工、山河宗、礦幫、監事）',stances:['當隊長（監事）','當楊凌的隊員','另組一隊','不參加'],
 start:'d_B開荒',def:'',defText:'赤金礦開荒的事，你沒有參與。'});
DB.dialog('d_B開荒',`
# start
! call B同步; chance P1E05-王二 heard
旁白：赤金礦的礦洞口擠滿了人。礦鼠一群一群從洞裡竄出來，礦工們不敢下去。
@if flag:_B監事=玩家 -> lead
@if flag:_B監事=楊凌 -> ling
-> xu
# lead
徐青：監事，人我招來了，鶴嘴鋤在庫房，一百零三把。怎麼分，你說了算。
旁白：人群裡有人小聲說，伙房的王二這幾天怪怪的，老往管事宅跑。
? 先守住洞口殺礦鼠，再分隊 -> rat
# ling
楊凌：想升級的跟我來。一人一把精鋼鶴嘴鋤，挖到的礦照規矩分。誰偷懶、誰搶礦，就滾出去。
楊凌：你也是來練級的？要入隊就守規矩。
? 加入楊凌的小隊（當隊員） {call B凌好感 10} -> member
? 另組一隊，自己帶人挖 -> own
? 不參加 -> end
# xu
徐青：沒人帶頭，這礦就是一盤散沙。你要是有本事，替我拉一支隊伍。
? 毛遂自薦當隊長 [lv>=10] -> rat
? 當隊員，聽徐青調派 -> member
? 不參加 -> end
# rat
旁白：你帶人用石塊和木板把洞口收窄，只留一人寬的口子，讓礦鼠一隻一隻鑽出來。
! battle B礦鼠卡口
@if flag:_勝=0 -> ratlose
旁白：礦鼠退回深處。礦工們看你的眼神變了。
@if flag:_B監事!=玩家 -> rules_xu
? 定規矩：挖到的礦七三分，偷懶的趕走（人一百；滿額月產約三千二，軍令還差，要公蛛或小白補） {flag 沖級小隊=100; flag 小隊紀律=嚴} -> lead2
? 定規矩：五五分，每天管兩頓飯（人一百五，要花十兩；滿額月產約三千五百五，軍令夠） [money>=10000] {money -10000; flag 沖級小隊=150; flag 小隊紀律=寬} -> lead2
? 隨大家挖（人五十；滿額月產約兩千八百五，軍令不夠） {flag 沖級小隊=50; flag 小隊紀律=鬆} -> lead2
# ratlose
旁白：礦鼠太多，你被逼出洞口。徐青的刀衛替你收拾了殘局，願意跟你的人少了一大半，只剩三十來個。
! flag 沖級小隊=30
-> lead2
# rules_xu
? 定規矩：挖到的礦七三分，偷懶的趕走 {flag 沖級小隊=100; flag 小隊紀律=嚴} -> lead2
? 定規矩：五五分，每天管兩頓飯（要花十兩；你不是監事，赤金產量不看你的隊伍） [money>=10000] {money -10000; flag 沖級小隊=150; flag 小隊紀律=寬} -> lead2
? 隨大家挖 {flag 沖級小隊=50; flag 小隊紀律=鬆} -> lead2
# lead2
! flag P1Q08=隊長; exp 4h; money +3000
@if flag:_B監事!=玩家 -> lead2xu
徐青：好。人手定了（小隊 {flag:沖級小隊} 人），能挖多少，等驗收那天見真章。
-> end
# lead2xu
徐青：好。帶著你的人下礦吧，洞口別再讓礦鼠鑽出來。
-> end
# member
/* 旁白說分到鶴嘴鋤就真的給（使用者 2026-12-09 E12） */
! flag P1Q08=隊員; exp 3h; money +2000; item 精鋼鶴嘴鋤
旁白：你分到一把精鋼鶴嘴鋤和一個礦洞。赤金又硬又亮，一鋤下去，經驗漲得比火晶岩快得多。
-> end
# own
! battle B礦鼠卡口
@if flag:_勝=0 -> ownlose
! flag P1Q08=另組; flag 沖級小隊=40; exp 3h; money +2000; call B凌好感 -10
楊凌：……行。各挖各的，別來搶我的洞。
-> end
# ownlose
! flag P1Q08=另組; flag 沖級小隊=20
旁白：你的隊伍被礦鼠衝散了一半。
-> end
`);

/* ═══ P1E05-c 赤金礦礦難（世界主線節點） ═══ */
DB.hook('B卵預設',()=>{if(!F('小白持有者'))set('小白持有者',B.lingMine()?'楊凌':'無')});
DB.hook('B處置預設',()=>{if(!F('方青陽下場'))set('方青陽下場',F('P1E05處置')||'送官')});
DB.hook('B處置日',()=>set('P1E05處置日',G.cal.day));
DB.hook('B礦難預設',()=>{B.closeNode('P1E05-b');if(!F('礦難'))set('礦難','發生');set('方青陽落網',1);set('王二落網',1);if(!F('方青陽下場'))set('方青陽下場','送官');if(!F('小白持有者'))set('小白持有者',B.lingMine()?'楊凌':'無');if(F('赤金監事')=='玩家'&&!F('P1E05'))World.addFav('徐青',-20)});
/* 礦難排在方青陽的招攬、王二的油布包兩個機緣都結束之後（做完、推掉或過期的隔天）（使用者 2026-12-08：要改任務順序和前置，
   原本三件同一天出現，白天一進赤金礦礦難就開演，兩個機緣做不到）；機緣還開著的話，先估在它最後一天的隔天 */
DB.event({id:'P1E05-c',kind:'big',name:'赤金礦礦難',pre:'P1E01-e',gap:8,wait:1,len:1,
 waitFor:()=>{if(!G)return 0;let m=0;for(const id of['P1E05-暗樁','P1E05-王二']){const c=(G.chance||{})[id];if(!c)return null;
  if(c.s=='完成'||c.s=='沒機會'){m=Math.max(m,(c.day!=null?c.day:G.cal.day)+1);continue}if(c.s=='進行中'||c.to==null)return null;m=Math.max(m,c.to+1)}return m},
 where:{map:'赤金礦',npc:'徐青',area:'赤金礦（收礦廣場、1 號礦洞）'},when:'hour:6-20',whenText:'白天',
 join:'人在赤金礦（山河宗、礦幫直接派去；鐵衣司可以去護礦）',stances:['阻止礦難（要先盯上王二）','守卡口收拾','幫方青陽（楊志文的暗樁）','中立只挖礦'],
 start:'d_B礦難',def:'call B礦難預設; call B收礦難機緣',after:'call B收礦難機緣',
 get defText(){return B.lingMine()?'赤金礦 1 號礦洞出了礦難，赤金螳咬死了十個礦工和一個玩家。楊凌守住卡口殺光了螳群，還帶出一顆赤金色的大卵；管事方青陽和礦工王二被揪了出來，扭送鐵衣司。':'赤金礦 1 號礦洞出了礦難，赤金螳咬死了十個礦工和一個玩家。山河宗的徐山帶刀衛收拾了殘局，管事方青陽和礦工王二被揪出來送了官。'}});
/* 礦難發生了，方青陽的招攬、王二的油布包就沒了（巡查 2026-12-08：王二已經落網，還跳「今天是最後一天」） */
DB.hook('B收礦難機緣',()=>{for(const id of['P1E05-暗樁','P1E05-王二']){const s=((G.chance||{})[id]||{}).s;if(s!='完成'&&s!='沒機會'&&s!='進行中')Ev.cact(id,'taken','礦難已經發生了')}});
DB.dialog('d_B礦難',`
# start
! call B同步; call B收尾 P1E05-b
旁白：（赤金礦，收礦廣場）今天下礦的人特別多，排隊領鶴嘴鋤的隊伍拖到了大門口。
@if flag:盯上王二 -> stop0
-> boom
# stop0
旁白：你一直盯著王二。他揣著油布包，混在下礦的人堆裡，往 1 號礦洞走去。
? 當場攔下他（阻止礦難） -> stop
? 先不管，看他要做什麼 -> boom
# stop
旁白：你一把扣住王二的手腕。油布包掉在地上，赤金礦精滾了出來，豬血灑了一地。周圍的礦工全愣住了。
王二：別殺我！是方管事！是方青陽叫我做的！
徐青：（帶著刀衛趕到）把方青陽給我綁來！
! flag P1E05=阻止; flag 礦難=阻止; flag 方青陽落網; flag 王二落網; karma +80; rep 青山城 +10; fav 徐青 +30; flag 山河立功
旁白：一場礦難，就這樣被你按在了地上。沒有人死。
@if fac:山河宗 -> deal
旁白：（山河宗記下了你阻止礦難的功勞：往後想入山河宗，可以憑這份功勞，請徐青或王敬推薦，他們對你的好感要有 20。）
-> deal
# boom
旁白：1 號礦洞裡忽然傳出一聲慘叫，接著是一片。
旁白：礦工連滾帶爬地往外逃。有人背上掛著一隻比狗還大的赤金色螳螂，前臂像兩把剃刀。
礦工：螳螂！成千上萬的螳螂！洞裡有血腥味，牠們全瘋了！
@if flag:楊志文暗樁 -> yz
-> pick
# yz
旁白：人群裡，王二朝你使了個眼色——方青陽要你去把岔道弄塌，把血灑到洞口。
-> pick
# pick
? 衝進去守卡口（替徐青收拾） -> guard
? 去幫方青陽灑豬血、弄塌礦道 [?flag:楊志文暗樁] -> yzw
? 趁亂只顧挖礦（中立） -> neutral
? 離開赤金礦（不參加） -> leave
# guard
@if flag:_B凌在礦 -> guardL
@if flag:_B監事=玩家 -> guardP
旁白：徐山帶著一隊刀衛從礦場大門趕來，堵在 1 號洞口。
徐山：螳螂太多，硬拚不行！把岔道堵死，一隻一隻放出來殺！
-> kakou
# guardL
旁白：楊凌已經站在洞口，手裡的鶴嘴鋤沾滿了綠色的螳血。
楊凌：岔道太多，一個人堵不完。你守左邊，我守右邊。
-> kakou
# guardP
旁白：你是監事，礦工全看著你。
徐青：監事，下令吧！
-> kakou
# kakou
系統：卡口：十個回合內，用鶴嘴鋤把四個岔口堵到只剩拳頭大的洞，再一隻一隻殺。
! call B卡口
@if flag:_卡口=1 -> kwin
旁白：螳群衝破了你堵的石牆，你被逼退到洞口。
! flag P1E05=徐青; karma +10
@if flag:_B凌在礦 -> klL
旁白：徐山和刀衛頂了上去，拿人命換時間，終於把洞口封死。
-> catch
# klL
旁白：楊凌一個人頂在最窄的地方，硬是把剩下的螳螂殺光了。洞底那顆赤金色的卵，也被他帶了出來。
! call B卵預設
-> catch
# kwin
旁白：四個岔口全堵住了。赤金螳只能一隻一隻鑽出拳頭大的洞，你一鋤一隻，殺到手臂發麻。
系統：這一戰下來，你的兵器耐久見了底。
! call B升級 2; flag P1E05=徐青; karma +30; fav 徐青 +20
-> egg
# egg
旁白：螳群殺盡，洞底的石縫裡躺著一顆籃球大的卵，卵殼泛著赤金色的光。
@if flag:_B凌在礦 -> eggL
? 把手按上去（綁定大母赤金螳卵） {pet egg 小白; flag 小白持有者=玩家} -> egg2
? 不碰它 {call B卵預設} -> catch
# eggL
楊凌：……那顆卵，我先看見的。
? 搶先把手按上去 {pet egg 小白; flag 小白持有者=玩家; call B凌好感 -10} -> egg2
? 讓給楊凌 {flag 小白持有者=楊凌; call B凌好感 5} -> catch
# egg2
系統：卵殼上浮起一層光，貼著你的掌心跳了一下。它認你了。
-> catch
# catch
! flag 礦難=發生
旁白：清點下來，十個礦工被咬死，還有一個玩家。洞口地上有一大灘乾掉的血，腥味很重——是豬血。
徐青：這不是意外。有人把螳螂引出來的。
? 洞察在場的礦工 [skill:洞察] -> c1
? 盯著人群裡最慌的那個（精神 15） [spi>=15] -> c1
? 交給徐青去查 -> c2
# c1
旁白：王二的手在抖，袖口上沾著乾掉的豬血。你一把把他拎了出來。
王二：……是方管事，赤金礦的管事方青陽。他給我礦精和一袋豬血，叫我扔進洞裡、把血灑在岔口。
! flag 方青陽落網; flag 王二落網; fav 徐青 +10
-> deal
# c2
@if flag:_B凌在礦 -> c2L
旁白：徐山把礦工一個一個叫去問，傍晚時抓出了伙房的王二。王二供出指使他的人：赤金礦的管事方青陽。兩人一起被綁去了青山城。
! flag 方青陽落網; flag 王二落網; call B處置預設
-> reward
# c2L
旁白：楊凌只看了人群一眼，就把伙房的王二拎了出來。王二供出指使他的是赤金礦的管事方青陽；方青陽被楊凌扭斷四肢，扔上了去青山城的馬車。
! flag 方青陽落網; flag 王二落網; call B處置預設
-> reward
# deal
旁白：王二跪在地上，方青陽被刀衛押了過來，還在喊冤。
徐青：人是你抓的，你說怎麼辦。
? 當場殺了（私刑：徐青樂得省事；善惡 −20） {flag P1E05處置=私刑; call B處置日; karma -20; flag 方青陽下場=私刑} -> d1
? 綁去青山城，送鐵衣司（官府記你一筆；鐵衣司的人記 50 功勞） {flag P1E05處置=送官; camp 朝廷 +5; call B功勞 50; flag 方青陽下場=送官} -> d2
# d1
旁白：刀光一閃，兩人倒在礦渣裡。徐青鬆了一口氣——死人不會亂說話。
-> reward
# d2
旁白：林捕頭親自來提人。臨走前他低聲說：「吳缺的火晶岩，最後都賣去了北邊。這案子，上面要查。」
-> reward
# reward
@if flag:_B監事=玩家 -> rw2
! money +20000
旁白：徐青賞了你二十兩。
@if flag:P1E05=阻止 -> eggA
-> end
# rw2
! item 赤金鶴嘴鋤; item 赤金礦精
旁白：徐青從庫房的白箱裡取出一把通體赤紅的鶴嘴鋤：「監事用的。這把，只有你配拿。」
@if flag:P1E05=阻止 -> eggA
-> end
# eggA
旁白：王二招了：那顆礦精本來是從 1 號洞最深處挖出來的，旁邊有一窩赤金螳，還有一顆大卵。
? 自己下去拿那顆卵 -> eggA1
? 不去了 {call B卵預設} -> end
# eggA1
! call warp 赤金礦洞
! battle B取卵
@if flag:_勝=0 -> eggAL
旁白：母螳倒下了。窩裡那顆卵比你想的還大，殼上泛著赤金色的光。
? 把手按上去（綁定大母赤金螳卵） {pet egg 小白; flag 小白持有者=玩家} -> eggA2
? 不碰它 {call B卵預設} -> end
# eggA2
系統：卵殼上浮起一層光，貼著你的掌心跳了一下。它認你了。
-> end
# eggAL
旁白：守卵的母螳太凶，你只能退出來。
! call B卵預設
-> end
# yzw
旁白：你跟著王二溜進岔道，把整皮囊豬血潑在洞口，又用鶴嘴鋤撬鬆了頂上的石頭。轟的一聲，退路塌了一半。
旁白：螳群的嘶鳴更響了。
方青陽：（拍拍你的肩）做得好。等徐青滾蛋，楊師兄不會虧待你。
! flag P1E05=楊志文; flag 礦難=發生; karma -150; camp 戎族 +5; flag 楊志文許諾
@if flag:_B凌在礦 -> yzL
旁白：天黑前，徐山帶刀衛把螳螂殺光了。王二和方青陽都被抓了。兩人當下咬緊牙關，沒供出你——至少現在還沒有。
! call B礦難預設
-> end
# yzL
旁白：天黑前，楊凌一個人守住了卡口，還從洞底帶出一顆赤金色的卵。王二和方青陽都被他揪了出來。兩人當下咬緊牙關，沒供出你——至少現在還沒有。
! call B礦難預設
-> end
# neutral
旁白：別人都往外逃，你往沒人的礦洞鑽。沒人管的赤金，一鋤一塊。
! flag P1E05=中立; money +20000; exp 6h
旁白：等你出來，礦難已經收拾完了。
! call B礦難預設
-> end
# leave
旁白：你轉身往大門走。背後的慘叫聲、螳螂的嘶鳴，一直到出了大門都還聽得見。
! event P1E05-c skip; call warp 赤金礦大門 600
-> end
`);

/* ═══ 巨靈門的接觸、蛇幫入夥、臥底（P1E06 立場） ═══ */
DB.event({id:'V吳滿接觸',kind:'visit',pre:'P1E01-e',gap:5,wait:1,hour:21,req:G=>F('P1E01')=='吳缺同黨'&&!F('P1E06')&&!F('吳滿死'),start:'d_B吳滿接觸'});
DB.event({id:'V吳滿接觸2',kind:'visit',pre:'P1E05-c',gap:1,hour:21,req:G=>F('P1E05')=='楊志文'&&!F('P1E06'),start:'d_B吳滿接觸'});
DB.dialog('d_B吳滿接觸',`
# start
@if flag:吳滿死 -> alt
@if flag:_B吳滿來過 -> again
旁白：夜裡有人敲門。門外站著一個鐵塔似的壯漢，身上一股羊膻味。
@if flag:P1E01=吳缺同黨 -> both
吳滿：我姓吳。礦難那天你幫著方青陽，替楊志文出了力——巨靈門都記得。
-> offer
# both
@if flag:P1E05=楊志文 -> both2
吳滿：我姓吳。你替我哥做過事——巨靈門都記得。
-> offer
# both2
吳滿：我姓吳。你替我哥做過事，礦難那天又幫著方青陽——巨靈門都記得。
-> offer
# again
旁白：夜裡又有人敲門。還是那個鐵塔似的壯漢。
吳滿：上回你說不。礦難那天你倒是挺會挑邊站的……我再問你一次。
# offer
! flag _B吳滿來過
吳滿：跟我們走。混鐵功傳你，等哪天大軍南下，你就是開路的功臣。
-> pick
# alt
旁白：夜裡有人從門縫塞進一張紙條，約你去孫瘸子收購行的後院。等你的是一個操外地口音的漢子。
@if flag:P1E05=楊志文 -> alt2
戎族漢子：吳滿死了，巨靈門還在。你替吳缺做過事，門裡記得你。
-> pick
# alt2
戎族漢子：吳滿死了，巨靈門還在。礦難那天你幫著方青陽，門裡記得你。
-> pick
# pick
? 答應（投巨靈門：學混鐵功；戎族那邊 +20、朝廷 −20，善惡 −100） {flag P1E06=巨靈門; camp 戎族 +20; camp 朝廷 -20; karma -100; art 混鐵功} -> yes
? 拒絕 -> no
# yes
旁白：對方塞給你一張寫滿口訣的皮紙：混鐵功。「背熟了就燒掉。有事，到城外破廟找人。」
-> end
# no
旁白：對方冷笑一聲：「你會後悔的。」
-> end
`);
const SNAKE_OK=G=>{const d=B.doneDay('P1E02');return d!=null&&G.cal.day>=d+5&&!F('P1E06')&&!Ev.isDone('P1E06-e')&&!Fac.member('鐵衣司')};
DB.map({id:'青山城碼頭',points:[{id:'B投蛇幫',x:1500,label:'蛇幫招打手',prop:'board',act:'dialog d_B投蛇幫',cond:SNAKE_OK}]});
DB.dialog('d_B投蛇幫',`
旁白：碼頭邊的棚子底下，蛇幫副幫主陳龍蹺著腳喝茶。
陳龍：想吃碼頭這碗飯？蛇幫收人。一個月二兩，打架往前衝，嘴巴要緊。
? 入夥（當蛇幫打手） {flag P1E06=蛇幫; karma -20; art 蛇幫刀法} -> yes
? 算了 -> end
# yes
陳龍：從今天起你就是蛇幫的人。碼頭上誰不給面子，報幫主的名號。
-> end
`);
DB.on('month',()=>{if(G&&F('P1E06')=='蛇幫'&&F('蛇幫')!='覆滅'){Pl.money(2000);UI.toast('蛇幫發了這個月的二兩')}});
DB.map({id:'青山城鐵衣司',points:[{id:'B密報',x:1300,label:'找老趙密報',prop:'desk',act:'dialog d_B密報',cond:'flag:P1E06=蛇幫,!node:P1E06-e｜flag:P1E06=巨靈門,!node:P1E06-e'}]});
DB.dialog('d_B密報',`
旁白：你趁著衙門裡人少，把老趙拉到牆角，壓低聲音說了幾句。
老趙：……你等著。
旁白：半個時辰後，老趙回來了。
老趙：上頭說了：從今天起你是我們的人。那邊有什麼動靜，第一個告訴我。漏了一句，你就真成了他們的人。
! flag P1E06=臥底; camp 朝廷 +15; karma +30
-> end
`);
/* 城外破廟：戎文密信（1.3.9） */
DB.map({id:'破廟正殿',points:[{id:'B神像',x:900,label:'倒塌的神像',prop:'stele',act:'dialog d_B破廟',cond:'node:P1E01-e'}]});
DB.dialog('d_B破廟',`
# start
@if flag:搜過破廟 -> done
旁白：倒塌的神像後面積滿了灰，地上卻有新踩的腳印。
? 翻一翻神像後面 -> s
? 離開 -> end
# s
@if night,!flag:吳滿死 -> wm
旁白：神像底座的縫裡塞著一個油紙包，裡面是一封寫滿戎文的信，蓋著狼頭火漆。
! item 戎文密信; flag 搜過破廟
旁白：你看不懂戎文，但信裡反覆出現兩個漢字的名字：吳缺、齊大龍。
-> end
# wm
旁白：神像前的草堆上有人在打呼——一個鐵塔似的壯漢。你不敢再往前。
-> end
# done
旁白：神像後面已經空了。
-> end
`);

/* ═══ P1E06-a 吳滿當街攔殺（世界主線節點） ═══ */
DB.hook('B吳滿預設',()=>{B.closeNode('P1E05-b');if(F('吳滿死'))return;const t=B.target();
 if(t=='楊凌'){set('吳滿死',1);World.npcSet('吳滿','dead');set('吳滿下場','楊凌殺')}
 else if(t=='玩家'){set('吳滿下場','北逃');World.npcSet('吳滿','dead')}
 else set('吳滿下場','待捕')});
DB.event({id:'P1E06-a',kind:'big',name:'吳滿當街攔殺',pre:'P1E01-e',
 get gap(){return B.wq()=='死'&&B.lynchEarly()?12:9},wait:1,len:1,
 where:{area:'青山城（一進城就會遇上）'},when:G=>B.rg(G.map)=='青山城'||(F('P1E01')=='逃'&&B.outdoor(G.map)),whenText:'進青山城時',
 elig:G=>B.target()=='玩家'||B.joiner(),
 join:'只有「殺了吳缺的人」（活捉他的人、讓他計畫落空的人）參加；吳缺同黨、巨靈門的人可以一起出手',
 stances:['殺吳滿後讓功史信','殺吳滿後自己報功','逃跑','（巨靈門）和吳滿聯手殺楊凌'],
 start:'d_B吳滿',def:'call B吳滿預設',
 get defText(){const t=B.target();if(t=='楊凌')return'青山城北街，一個巨靈門的九品武者當街攔殺楊凌，反被楊凌所殺。楊凌把功勞讓給了州府來的史信，升了九品鐵衣。';if(t=='玩家')return'你躲著沒進城。鐵衣司在城外圍捕那個壯漢，他打傷兩名捕快，往北逃了。';return'城裡那個打聽殺吳監事的壯漢，找了幾天沒找到人，不見了。鐵衣司說，會把他們兄弟一起抓回來。'}});
DB.dialog('d_B吳滿',`
# start
! call B同步
@if flag:_B目標=楊凌 -> join
@if flag:_B吳缺=獄 -> jail
@if flag:_B吳缺=活 -> twins
-> street
# street
! call warp as2
旁白：（青山城北街）人群忽然散開。一個鐵塔似的壯漢擋在路中間，脖子上的青筋一跳一跳。
吳滿：殺我哥的，是你吧？
吳滿：我在城裡問了三天。今天，拿你的頭回去祭他。
@if has:戎文密信 -> ready
-> fpick
# ready
旁白：你懷裡那封戎文密信裡畫過這個人的樣子。你早有準備，先一步搶到了上風處。
-> fpick
# fpick
? 正面迎戰 -> f1
? 邊打邊退，放他的風箏（敏捷 15） [agi>=15] -> f2
? 往府衙區退，引捕快來圍 [?fac:鐵衣司] -> f3
? 拔腿就跑 -> run
# f1
@if has:戎文密信 -> f2
! battle B吳滿
-> after
# f2
! battle B吳滿_風箏
-> after
# f3
旁白：你邊打邊往府衙區退，老趙帶著幾個捕快衝了出來。
! battle B吳滿_圍
-> after
# after
@if flag:_勝=0 -> dead
旁白：吳滿轟然倒下，石板被他砸裂了一塊。街口傳來馬蹄聲，一個穿黑色官服的中年人翻身下馬。
史信：州府鐵衣司，史信。這人我追了半個月……是你殺的？
! flag 吳滿死; npc 吳滿 dead; flag 吳滿下場=玩家殺; exp 2h
-> credit
# credit
? 功勞讓給史信大人（他會舉薦你升九品鐵衣：已是鐵衣司的人直接升，還沒入的進了鐵衣司攢滿功勞就升） {flag P1E06a=讓功; camp 朝廷 +5; fav 史信 +40; call B升九品} -> give
? 自己報功（鐵衣司記 60 功勞，不是鐵衣司的人拿不到；史信好感 −10） {flag P1E06a=攬功; camp 朝廷 +5; fav 史信 -10; call B功勞 60; flag 好大喜功} -> take
# give
史信：……懂事。這份人情我記著。九品的事我替你辦了，省得你去州府排隊考。
-> end
# take
史信：（看了你一眼）有本事，也有胃口。功勞照報，九品自己去考吧。
-> end
# run
旁白：你鑽進小巷。吳滿追了兩條街才停下，站在街心吼了一聲，整條街的窗子都在響。
! flag 吳滿下場=北逃; npc 吳滿 dead
旁白：當天夜裡，鐵衣司在城外圍捕吳滿。他打傷兩名捕快，往北逃了。
-> end
# dead
! ending D-吳滿
-> end
# jail
旁白：（青山城）你剛進城，就聽見府衙那邊一聲巨響——鐵衣司大牢的牆被人一拳砸開了。
! call warp 青山城鐵衣司大牢
吳滿：哥，我來接你了！……還有你，抓我哥的那個，正好一起算帳。
旁白：牢裡的吳缺扒著柵欄大笑：「弟，殺了他！」
? 堵在牢門口迎戰 -> j1
? 放風箏，拖到捕快支援（敏捷 15） [agi>=15] -> j2
# j1
! battle B劫獄
-> jafter
# j2
! battle B吳滿_風箏
-> jafter
# jafter
@if flag:_勝=0 -> dead
旁白：吳滿倒在牢門口。牢裡的吳缺癱坐下來，再也笑不出來。
! flag 吳滿死; npc 吳滿 dead; flag 吳滿下場=玩家殺; flag 劫獄=擋下; exp 2h
史信：（帶人趕到）劫獄？好大的膽子……是你擋下來的？
-> credit
# twins
旁白：（青山城）街上的人群忽然散開。兩個長得很像的漢子一前一後堵住了你——一個是吳缺，一個比他高出一個頭。
吳缺：就是你，壞了我的事。弟，就是他。
吳滿：哥，你退後。
? 迎戰兩兄弟 -> t1
? 先打吳缺，再對付吳滿（敏捷 15） [agi>=15] -> t2
? 拔腿就跑 -> run2
# t1
! battle B吳氏兄弟
-> tafter
# t2
! battle B吳氏兄弟_快
-> tafter
# tafter
@if flag:_勝=0 -> dead
旁白：兄弟倆一前一後倒在街心。圍觀的人這才敢喘氣。
! flag 吳滿死; npc 吳滿 dead; flag 吳滿下場=玩家殺; flag 吳缺死; npc 吳缺 dead; flag 吳缺下場=玩家殺; exp 3h
史信：（翻身下馬）吳缺、吳滿……兩個都是你殺的？
-> credit
# run2
旁白：你鑽進小巷，兄弟倆沒追。當晚，城門口傳來消息：兩人往北去了。
! flag 吳滿下場=北逃; flag 吳缺下場=北逃; npc 吳滿 dead; npc 吳缺 dead
-> end
# join
旁白：（青山城）吳滿在街角等你。
吳滿：姓楊的今天從北門進城。你跟我一起動手，事成之後，巨靈門少不了你一份。
? 一起出手殺楊凌 [?flag:P1E06=巨靈門] -> j0
? 一起出手殺楊凌（投巨靈門） [?!flag:P1E06=巨靈門] {flag P1E06=巨靈門; camp 戎族 +20; camp 朝廷 -20; karma -100; art 混鐵功} -> j0
? 臨陣反悔，轉身離開 -> jno
# j0
! call warp as2
! call B戰楊凌 0.6 吳滿聯手：殺楊凌
@if flag:_勝=0 -> jlose
旁白：楊凌倒在北街的石板上。吳滿朝屍體啐了一口。
! call B凌死 玩家; flag 吳滿得手; camp 戎族 +10
吳滿：痛快！走，回破廟。門主會見你。
-> end
# jlose
旁白：楊凌的刀比傳聞中還快。吳滿被他一刀斬倒，你趁亂逃出了城。
! flag 吳滿死; npc 吳滿 dead; flag 吳滿下場=楊凌殺; call B凌好感 -30
-> end
# jno
旁白：你轉身走了。半個時辰後，北街傳來消息：楊凌當街殺了吳滿。
! flag 吳滿死; npc 吳滿 dead; flag 吳滿下場=楊凌殺
-> end
`);

/* ═══ P1E06-c 押運赤金・茶攤伏擊（世界主線節點） ═══ */
const ESCORT_OK=G=>Ev.isDone('P1E05-c')&&Ev.isDone('P1E06-a')&&!Ev.isDone('P1E06-c');
DB.map({id:'赤金礦',points:[{id:'B押運赤金',x:1700,label:'押運招募告示',prop:'board',act:'dialog d_B押運招募',cond:ESCORT_OK}]});
DB.map({id:'青山城街',points:[{id:'B押運青山',x:1700,label:'押運招募告示',prop:'board',act:'dialog d_B押運招募',cond:ESCORT_OK}]});
DB.dialog('d_B押運招募',`
# start
旁白：告示：「山河宗押運赤金往宗門，招護衛若干。路上管飯，打退伏兵每人二兩。鐵衣司林捕頭隨隊。」
系統：宗門、衙門、礦幫的人不拿二兩，改記勢力貢獻。報不報名都能去，出發的日子會寫在任務日誌的主線裡。
@if flag:押運報名 -> done
? 報名（寫上名字） {flag 押運報名} -> ok
? 不報 -> end
# ok
系統：車隊會在官道茶攤歇腳（青山城北門外，往山河宗的官道上）。出發那天白天去那裡會合。
-> end
# done
旁白：你的名字已經寫在告示底下了。
-> end
`);
DB.hook('B押運賞',()=>{let any=0;for(const[f,n]of[['山河宗',30],['鐵衣司',30],['礦幫',20]])if(Fac.member(f)){Fac.addC(f,n,'押運');any=1}if(!any)Pl.money(2000)});
DB.hook('B押運功',()=>{let any=0;for(const f of['山河宗','鐵衣司','礦幫'])if(Fac.member(f)){Fac.addC(f,30,'茶攤報功');any=1}if(!any)Pl.money(3000)});
DB.hook('B茶攤預設',()=>{B.closeNode('P1E05-b');if(!F('茶攤'))set('茶攤','擊退');set('林言升官',1)});
DB.event({id:'P1E06-c',kind:'big',name:'押運赤金・茶攤伏擊',pre:['P1E05-c','P1E06-a'],gap:10,wait:1,len:1,
 where:{map:'官道茶攤',area:'官道茶攤（青山城北門外，往山河宗的官道）'},when:'hour:7-19',whenText:'白天',
 join:'參加押運（赤金礦、青山城的公告報名，或直接到官道茶攤會合）。山河宗（押運貢獻 30）、鐵衣司、礦幫可以參加；誰都能報名當護衛',
 stances:['斬殺伏兵，功勞讓林言','斬殺伏兵，自己報功','（巨靈門）照計畫伏擊','（巨靈門）臨陣反水'],
 start:'d_B茶攤',def:'call B茶攤預設',
 get defText(){return B.lingMine()?'押運赤金的車隊在官道茶攤遇伏，十幾個巨靈門武者被楊凌斬殺。楊凌把功勞讓給了林捕頭。':'押運赤金的車隊在官道茶攤遇伏。林捕頭帶鐵衣司、徐山帶刀衛，把伏兵打退了。林捕頭照樣升了官。'}});
DB.dialog('d_B茶攤',`
# start
! call B同步; call warp 官道茶攤棚
旁白：（官道茶攤）十幾輛運赤金的大車停在茶棚外，山河宗的刀衛和鐵衣司的捕快圍坐著喝茶。
@if flag:_B凌在礦 -> withL
林捕頭：押運的？坐。喝完這碗就上路，過了這片林子就是山河宗的地界。
-> pre
# withL
楊凌：（坐在車隊最前頭）你也來了。這段路不太平，眼睛放亮點。
-> pre
# pre
@if flag:P1E06=巨靈門 -> rong
? 坐下喝茶 -> amb
? 覺得茶攤老闆不對勁，提醒林捕頭（精神 15） [spi>=15] {flag _B識破} -> amb
# rong
旁白：茶攤老闆朝你點了點頭——他是巨靈門的人。伏兵埋在林子裡，只等茶裡的藥發作。
? 照計畫，等藥發作後一起動手 -> rong1
? 偷偷告訴林捕頭（反水，當鐵衣司的眼線） {flag P1E06=臥底; camp 朝廷 +15; karma +30; fav 林言 +10; flag _B識破} -> warn
? 什麼都不做 -> amb
# warn
林捕頭：（臉色一沉，把茶潑在地上）……多謝。你這條命，鐵衣司保了。
-> amb
# rong1
旁白：刀衛一個接一個趴在桌上。林子裡衝出十幾個披獸皮的大漢，你也拔出了刀。
! battle B押運刀衛
@if flag:_勝=0 -> rlose
旁白：可是押運隊裡，還有人沒喝那碗茶。
@if flag:_B凌在礦 -> rL
旁白：林捕頭和徐山背靠背殺出一條血路。伏兵死傷大半，剩下的四散逃進林子，你也只能跟著逃。
-> rend
# rL
旁白：楊凌一個人殺穿了伏兵。你混在逃散的人裡鑽進林子，沒被認出來。
-> rend
# rlose
旁白：你被一個刀衛砍翻在路邊。等你醒過來，伏兵早已潰散。
-> rend
# rend
! flag P1E06c=伏擊; flag 茶攤=擊退; flag 林言升官; camp 戎族 +5
-> end
# amb
@if flag:_B識破 -> amb2
旁白：茶喝到一半，手腳一陣發麻——茶裡有藥。林子裡殺聲四起，十幾個披獸皮的大漢衝了出來！
-> fight
# amb2
旁白：林捕頭一聲令下，捕快掀翻了茶桌。林子裡的伏兵見計謀敗露，只好硬衝出來！
-> fight
# fight
! battle B茶攤一
@if flag:_勝=0 -> lose
旁白：第一波伏兵倒下，後面還有。
! battle B茶攤二
@if flag:_勝=0 -> lose
旁白：伏兵頭目被你斬倒在車輪邊。剩下的人見勢不妙，丟下兵器逃了。
! flag 茶攤=擊退; flag 林言升官; call B押運賞
@if flag:_B凌在礦 -> creditL
林捕頭：好身手。這一仗的功勞，記在誰的名下？
-> credit
# creditL
楊凌：（擦掉刀上的血）功勞給林捕頭吧，他要升官了。……你怎麼說？
-> credit
# credit
? 功勞讓給林捕頭（林捕頭好感 +40，欠你一份人情） {flag P1E06c=讓林言; fav 林言 +40} -> c1
? 自己報功（記勢力貢獻 30；沒入勢力就拿 3 兩賞銀） {flag P1E06c=自領; call B押運功} -> c2
# c1
@if fac:鐵衣司 -> c1b
林捕頭：好，這份情我記下了。你要是哪天進了衙門，青山城的位子少不了你一個。
-> end
# c1b
林捕頭：好。我升上去之前，會推薦你接青山城捕頭。
-> end
# c2
林捕頭：應該的。
-> end
# lose
旁白：你被伏兵圍住，眼前一黑。
! flag 茶攤=擊退; flag 林言升官
@if flag:_B凌在礦 -> loseL
旁白：等你醒來，林捕頭和徐山已經把伏兵打退了。
-> end
# loseL
旁白：等你醒來，楊凌已經把伏兵殺得一個不剩。
-> end
`);

/* ═══ P1E06-d宴 林言升官酒宴（P1E06-d 的賓客版：給不是鐵衣司的受邀者；鐵衣司成員走勢力代理的 P1E06-d） ═══ */
const INVITED=G=>!Fac.member('鐵衣司')&&(!!F('P1E06c')&&F('P1E06c')!='伏擊'||F('赤金監事')=='玩家'||Fac.member('藥幫')||World.fav('林言')>=20);
DB.event({id:'P1E06-d宴',kind:'big',line:'支線',name:'林言升官酒宴',pre:'P1E06-c',gap:6,wait:1,len:1,req:INVITED,
 where:{map:'醉仙樓雅間',area:'青山城・醉仙樓二樓雅間'},when:'hour:17-24',whenText:'傍晚以後',
 join:'有功的人、赤金礦監事、藥幫的人會被請去（鐵衣司成員走勢力主線）',stances:['收黃四海的錢替白之行說和','推掉黃四海的請託'],
 start:'d_B酒宴',def:'',defText:'林捕頭升官的酒宴，你沒有去。'});
DB.dialog('d_B酒宴',`
# start
! call B同步
旁白：（醉仙樓二樓雅間）林捕頭升任州府巡查處，青山城有頭有臉的人都來了。
林捕頭：諸位，林某明天就去州府赴任。青山城捕頭的位子……
@if flag:_B凌死 -> zhao
林捕頭：我推薦楊凌。
-> huang
# zhao
林捕頭：暫由老趙代著，等州府派人來。
-> huang
# huang
@if flag:P1E06d -> qi
旁白：酒過三巡，白馬藥行的黃四海湊了過來，把一張銀票壓在你的酒杯底下。
黃四海：我家少東家白之行，前幾天在碼頭得罪了齊大龍。{稱呼}跟新捕頭說得上話，能不能幫著說和？這三千兩，不成敬意。
? 收下，替白之行說和 {flag P1E06d=收; money +3000000; karma -10; fav 黃四海 +30} -> h1
? 推掉 {flag P1E06d=拒; karma +10; fav 黃四海 -10} -> h2
# h1
旁白：你找新捕頭遞了句話，又陪齊大龍喝了三杯。白之行的事，就這麼揭過去了。
-> qi
# h2
黃四海：（把銀票收回袖子）……打擾了。
旁白：（沒人替白之行說和，他跟齊大龍的梁子就這麼掛著。黃四海對你也冷淡了幾分。）
-> qi
# qi
旁白：門簾一掀，蛇幫幫主齊大龍帶著兩個隨從進來，滿臉堆笑地挨桌敬酒。
齊大龍：林大人高升！改日蛇幫在總堂備一桌薄酒，請各位賞光！
! flag 鴻門宴請帖
@if spi>=20 -> qi2
旁白：他遞給你一張燙金請帖。
-> end
# qi2
旁白：他抬手敬酒時袖口滑下一截，手腕內側刺著一個狼頭——那是戎族的刺青。
! flag 齊大龍可疑
旁白：他遞給你一張燙金請帖。
-> end
`);
/* P1E06d=收 的謝禮由勢力代理的 V白之行謝禮 處理（同一個旗標） */
DB.event({id:'N白之行斷腿',kind:'notice',pre:'P1E06-c',gap:8,req:'flag:P1E06d=拒,!flag:白之行斷腿',fx:'flag 白之行斷腿',popup:false,ch:'傳聞',text:'白馬藥行的少東家白之行在碼頭被蛇幫的人打斷了腿。白馬藥行的人見了你，臉色都不太好看。'});

/* ═══ P1E06-e 蛇幫鴻門宴・抄蛇幫（世界主線節點） ═══ */
DB.hook('B鐵興虎結果',(who)=>{if(F('鐵興虎'))return;if(who=='楊凌'&&B.noLingxu()&&Math.random()<.5){set('鐵興虎','逃');World.npcSet('鐵興虎','dead');return}set('鐵興虎','死');set('鐵興虎死',1);World.npcSet('鐵興虎','dead')});
DB.hook('B蛇幫覆滅',()=>{set('齊大龍死',1);World.npcSet('齊大龍','dead');set('陳龍死',1);World.npcSet('陳龍','dead');set('蛇幫','覆滅')});
DB.hook('B鴻門收尾',()=>{B.closeNode('P1E06-d宴');if(!F('張偉線'))set('張偉線',B.lingDead()?'死':'楊凌眼線');if(!F('蛇幫')){set('齊大龍死',1);World.npcSet('齊大龍','dead');set('陳龍死',1);World.npcSet('陳龍','dead');set('蛇幫','覆滅')}
 if(!F('鐵興虎')){if(F('吳滿得手'))set('鐵興虎','未來');else if(!B.lingDead()){if(B.noLingxu()&&Math.random()<.5)set('鐵興虎','逃');else{set('鐵興虎','死');set('鐵興虎死',1)}}else set('鐵興虎','逃');World.npcSet('鐵興虎','dead')}});
DB.hook('B鴻門功',()=>{if(!Fac.member('鐵衣司'))return;Fac.addC('鐵衣司',F('P1E06')=='臥底'?100:50,'鴻門宴')});
DB.event({id:'P1E06-e',kind:'big',name:'蛇幫鴻門宴・抄蛇幫',pre:'P1E06-c',gap:7,wait:1,len:1,
 where:{map:'蛇幫總堂',area:'青山城・河岸碼頭的蛇幫總堂'},when:'hour:17-24',whenText:'晚上',
 elig:G=>Fac.member('鐵衣司')||['蛇幫','巨靈門','臥底'].includes(F('P1E06'))||!!F('鴻門宴請帖'),
 join:'只有鐵衣司、蛇幫、巨靈門三方能參加（拿到請帖的客人算鐵衣司這邊）；其他人看公告',
 stances:['（鐵衣司）抄家照規矩','（鐵衣司）全數上報','（鐵衣司）私吞','（蛇幫）倒戈','（蛇幫）死戰','（巨靈門）助鐵興虎殺楊凌','（臥底）事先埋伏'],
 start:'d_B鴻門宴',def:'call B鴻門收尾',after:'call B鴻門收尾',
 get defText(){if(F('吳滿得手'))return'楊凌死後，史信不再等，親自帶人抄了蛇幫總堂。齊大龍伏法；巨靈門那個叫鐵興虎的人始終沒有露面。';if(B.lingDead())return'蛇幫總堂的鴻門宴上，巨靈門的鐵興虎現身，鐵衣司這邊沒人擋得住他。第二天一早，史信帶著州府的人馬抄了蛇幫。';return'蛇幫總堂的鴻門宴上，巨靈門的鐵興虎現身，被楊凌一招斬殺。楊凌當場殺了齊大龍和十幾名刀手，連夜抄了蛇幫。'},
 get autoText(){return this.defText}});
DB.dialog('d_B鴻門宴',`
# start
! call B同步; call B收尾 P1E06-d宴
@if flag:吳滿得手 -> raid
@if flag:P1E06=巨靈門 -> rong
@if flag:P1E06=蛇幫 -> snake
-> hall
# hall
旁白：（蛇幫總堂）大堂裡擺了二十桌。齊大龍坐在主位，兩邊的屏風後面隱約站著刀手。
@if flag:P1E06=臥底 -> hallU
@if has:戎文密信 -> hallU
-> hall2
# hallU
旁白：你早就把消息遞給了鐵衣司。總堂外的巷子裡，埋伏著州府來的鐵衣捕快。
! flag _B埋伏
-> hall2
# hall2
旁白：酒還沒過三巡，大門被一腳踢開。一個赤著上身的漢子走進來，每走一步，地板就震一下。
@if flag:吳缺生死=獄 -> tigerJ
@if flag:吳缺生死=活 -> tigerA
鐵興虎：巨靈門，鐵興虎。門主有令——殺吳缺的人，把頭留下。
@if flag:P1E01=殺吳缺 -> tigerMe
-> tigerY
# tigerJ
鐵興虎：巨靈門，鐵興虎。門主有令——把吳缺送進大牢的人，把頭留下。
@if flag:P1E01=活捉吳缺 -> tigerMe
-> tigerY
# tigerA
鐵興虎：巨靈門，鐵興虎。門主有令——壞了吳缺好事的人，把頭留下。
@if flag:P1E01=逃 -> tigerMe
-> tigerY
# tigerMe
旁白：大堂裡沒有人應聲。鐵興虎的目光掃過一桌又一桌，最後停在你身上。
? 站起來迎戰 -> fight
? 低頭不語 -> flee
# tigerY
@if flag:_B凌死 -> nol
楊凌：（放下酒杯）是我。
? 讓楊凌出手 -> lingact
? 搶在楊凌前面出手 -> fight
# nol
旁白：大堂裡沒有人應聲。鐵興虎的目光掃過一桌又一桌，最後停在鐵衣司這一桌。
? 站起來迎戰 -> fight
? 低頭不語 -> flee
# lingact
旁白：楊凌腳下一錯，人已經到了鐵興虎面前。刀光一閃。
! call B鐵興虎結果 楊凌
@if flag:鐵興虎=逃 -> lingesc
旁白：鐵興虎捂著脖子退了三步，倒了下去。
-> qi
# lingesc
旁白：鐵興虎硬挨了一刀，撞破窗子跳進了河裡。楊凌沒追上。
-> qi
# fight
@if flag:_B埋伏 -> fightU
! battle B鐵興虎
-> fafter
# fightU
旁白：屋頂的瓦片嘩啦啦落下，埋伏的捕快一擁而入，把鐵興虎圍在中間。
! battle B鐵興虎_伏
-> fafter
# fafter
@if flag:_勝=0 -> dead
旁白：鐵興虎跪倒在地，混鐵功的護體氣散了。從他身上搜出十二顆正規蘊靈丹。
! flag 鐵興虎=死; flag 鐵興虎死; npc 鐵興虎 dead; item yunling +12; call B升級 1
-> qi
# flee
旁白：你低著頭。鐵興虎冷笑一聲，一拳砸碎了主桌，揚長而去。齊大龍趁亂從後門溜了。
! flag 鐵興虎=逃; npc 鐵興虎 dead
旁白：第二天一早，史信帶著州府的人馬抄了蛇幫。
! call B蛇幫覆滅
-> loot
# qi
旁白：齊大龍臉色煞白，猛地一拍桌子：「動手！」屏風後面衝出十幾個刀手。
! battle B齊大龍
@if flag:_勝=0 -> qilose
旁白：齊大龍被按在地上。刀手死的死、跪的跪。
! call B蛇幫覆滅
-> zw
# qilose
旁白：你被刀手砍倒。等你醒來，大堂已經收拾乾淨，齊大龍被押了出去。
! call B蛇幫覆滅
-> loot
# zw
@if flag:張偉線=死 -> loot
旁白：刀手堆裡，一個熟面孔跪在地上磕頭——是張偉。
張偉：別殺我！我什麼都說！蛇幫的帳、齊大龍跟北邊的來往，我都知道！
? 饒了他，收作自己的眼線 {flag 張偉線=玩家眼線; mem 張偉 饒過他一命} -> zw1
? 交給楊凌處置 [?!flag:_B凌死] {flag 張偉線=楊凌眼線} -> zw2
? 一刀殺了 {flag 張偉線=死; karma -10} -> zw3
# zw1
張偉：謝、謝謝！以後碼頭上有什麼風吹草動，我第一個告訴你。
-> loot
# zw2
楊凌：起來吧。以後替我盯著碼頭。
-> loot
# zw3
旁白：張偉倒在血泊裡，眼睛還睜著。
-> loot
# loot
! call B鴻門功
@if fac:鐵衣司 -> chao
史信：今晚的事，辛苦了。這是你應得的。
! money +500000; fav 史信 +10
-> end
# chao
旁白：當晚就抄了齊大龍的私宅。暗室裡堆著四萬兩銀子，還有一把骨白色的長刀。
史信：照規矩，抄家的人先拿一份辛苦錢，剩下的造冊上繳。你自己看著辦。
? 照規矩，先扣一份（一萬兩、蛟骨刀、十顆蘊靈丹） {flag P1E06e=規矩; karma -10; money +10000000; item 蛟骨刀; item yunling +10; fav 林言 +10; fav 史信 +10} -> l1
? 一兩不扣，全數上報 {flag P1E06e=清廉; karma +40; rep 長河州府 +10; money +2000000; fav 林言 -10} -> l2
? 多扣一點（扣超過三成） {flag P1E06e=私吞; karma -60; money +20000000; item 蛟骨刀; item yunling +10} -> l3
# l1
史信：懂規矩就好。都是自己人。
-> end
# l2
史信：……難得。這兩千兩，是我另賞你的。
旁白：同僚們看你的眼神，有點不自在。
-> end
# l3
旁白：你多扣了一萬兩。帳冊上的數字，總會有人對不上。
-> end
# dead
! ending D-鴻門宴
-> end
# raid
旁白：楊凌死後，史信不再等。今夜，他親自帶人圍了蛇幫總堂。
@if flag:P1E06=巨靈門 -> rongR
@if flag:P1E06=蛇幫 -> snakeR
史信：跟上。誰敢拔刀，格殺勿論。
! battle B抄蛇幫
@if flag:_勝=0 -> qilose
! call B蛇幫覆滅; flag 鐵興虎=未來
-> zw
# rongR
旁白：你是巨靈門的人，史信要抓的就是你們。今晚最好別露面。
? 連夜逃往北方（投奔戎族） -> north
? 躲起來，等風頭過去 {call B蛇幫覆滅; flag 鐵興虎=未來} -> end
# snakeR
旁白：鐵衣司把總堂圍得水洩不通。你站在刀手堆裡。
? 丟下刀投降，當鐵衣司的眼線 {flag 蛇幫倒戈; karma +10; call B蛇幫覆滅; flag 鐵興虎=未來} -> sr1
? 跟齊大龍死戰到底 -> sr2
# sr1
史信：識相。以後碼頭上的事，你替我盯著。
-> end
# sr2
! battle B鐵衣圍剿
@if flag:_勝=0 -> dead
旁白：你殺出一條血路，逃出了青山城。蛇幫完了，鐵衣司的畫像很快就會貼滿城門。
! call B蛇幫覆滅; flag 鐵興虎=未來; flag 上黑榜
-> end
# snake
旁白：（蛇幫總堂）你站在屏風後面的刀手堆裡。齊大龍說，今晚要讓鐵衣司的人橫著出去。
旁白：大門被一腳踢開，一個赤著上身的漢子走了進來——巨靈門的鐵興虎。
@if flag:_B凌死 -> snakeNoL
旁白：楊凌只出了一刀，鐵興虎就倒下了。齊大龍臉色煞白：「動手！」刀手們衝了出去。
! call B鐵興虎結果 楊凌
? 倒戈，當場反咬齊大龍（當鐵衣司的眼線） {flag 蛇幫倒戈; karma +10} -> s1
? 跟著刀手死戰 -> s2
# s1
旁白：你一刀劈翻身邊的刀手，回頭把刀架在齊大龍脖子上。
! call B蛇幫覆滅
楊凌：……算你識相。
-> zw
# s2
! call B戰楊凌 1 鴻門宴：死戰楊凌
@if flag:_勝=0 -> dead
旁白：楊凌倒在血泊裡。整個大堂都靜了。
! call B凌死 玩家
齊大龍：好！好！從今天起，碼頭東邊那一段歸你管！
-> p1s02
# snakeNoL
旁白：鐵衣司這一桌沒人擋得住他。鐵興虎砸碎了主桌，齊大龍大笑著讓刀手把捕快趕了出去。
! flag 鐵興虎=逃; npc 鐵興虎 dead
齊大龍：今晚大家都有功！你，以後碼頭東邊那一段歸你管！
-> p1s02
# p1s02
? 留在蛇幫當小頭目（小結局：蛇幫小頭目） -> s02
? 先收下，再看風向 -> s03
# s02
! ending P1S02
-> end
# s03
旁白：第二天一早，史信帶著州府的人馬抄了蛇幫。你從後門溜走，總算沒被抓住。
! call B蛇幫覆滅
-> end
# rong
旁白：（蛇幫總堂）你跟在鐵興虎身後走進大堂。齊大龍親自迎了上來——原來蛇幫也是自己人。
@if flag:_B凌死 -> rongNoL
鐵興虎：殺吳缺的那個姓楊的，今晚會來。你替我纏住他身邊的人，我要他的頭。
? 照做：和鐵興虎聯手殺楊凌 -> r1
? 臨陣反水，提醒楊凌（當鐵衣司的眼線） {flag P1E06=臥底; camp 朝廷 +15; karma +30} -> hallU
# r1
! call B戰楊凌 0.6 鴻門宴：和鐵興虎聯手殺楊凌
@if flag:_勝=0 -> rlose
旁白：楊凌被鐵興虎一拳轟在胸口，又被你一刀補上。他倒下的時候，眼睛還盯著你。
! call B凌死 玩家; camp 戎族 +30; flag 巨靈門內門; flag 鐵興虎=逃; npc 鐵興虎 dead
鐵興虎：好！從今天起，你是巨靈門內門弟子。
旁白：第二天一早，史信帶著州府的人馬抄了蛇幫。你和鐵興虎早已出城。
! call B蛇幫覆滅
? 跟鐵興虎回北方（投奔戎族） -> north
? 留在趙國，繼續替巨靈門做事 -> end
# rlose
旁白：楊凌的刀太快了。鐵興虎被他一刀斬倒，你身上也挨了一刀。
! flag 鐵興虎=死; flag 鐵興虎死; npc 鐵興虎 dead; call B蛇幫覆滅
? 趁亂衝出總堂，逃往北方 -> north
? 拚死再戰 -> dead
# rongNoL
旁白：楊凌已經死了。鐵衣司這一桌沒人敢動，鐵興虎大笑著砸碎了主桌。
! camp 戎族 +10; flag 鐵興虎=逃; npc 鐵興虎 dead
旁白：第二天一早，史信帶著州府的人馬抄了蛇幫。你和鐵興虎早已出城。
! call B蛇幫覆滅
? 跟鐵興虎回北方（投奔戎族） -> north
? 留在趙國 -> end
# north
! ending P1S03
-> end
`);

/* ═══ P1E07 霸王鬼蛛（小機緣三段） ═══ */
const CAVE_OPEN=G=>{const b=Ev.base(DB.T.event['P1E07-a']);return b!=null&&G.cal.day>=b+1&&!F('石窟封存')};
DB.hook('B得石窟',(how)=>{if(!F('石窟情報'))set('石窟情報',typeof how=='string'?how:1);set('鬼蛛石窟開',1);const c=Ev.cs('P1E07-a');if(c.s!='完成'){c.s='完成';c.day=G.cal.day}Ev.cact('P1E07-b','heard');UI.toast('得知了石窟的位置：赤金 36 號礦洞，順暗河往下游','gold')});
DB.hook('B公蛛首殺',()=>{set('P1E07','首殺');set('公蛛死',1);set('隱身符持有者','玩家');Inv.give('隱身符',1,true);Pl.fame('青山城',5,'霸王鬼蛛首殺');Ev.cact('P1E07-b','done');Ev.cact('P1E07-c','heard');if(B.lingMine())DB.T.hook.B凌好感(-10);if(F('赤金監事')=='玩家')set('赤金壁',300);return DB.T.hook.B升級(3)});
DB.hook('B公蛛組隊',(who)=>{set('P1E07','組隊');set('公蛛死',1);set('結義可開',1);set('隱身符持有者',who=='玩家'?'玩家':'楊凌');if(who=='玩家')Inv.give('隱身符',1,true);Ev.cact('P1E07-b','done');Ev.cact('P1E07-c','heard');DB.T.hook.B凌好感(30);return DB.T.hook.B升級(who=='玩家'?2:1)});
DB.hook('B凌殺公蛛',()=>{if(F('公蛛死'))return;set('公蛛死',1);set('隱身符持有者','楊凌');B.closeChance('P1E07-b','已被楊凌拿走')});
DB.hook('B凌殺母蛛',()=>{if(F('母蛛死'))return;set('母蛛死',1);B.closeChance('P1E07-c','已被楊凌拿走');Ev.news('楊凌在赤金礦石窟裡殺了兩頭霸王鬼蛛（母），金箱開出一卷腿法和一株百年火人參。','傳聞')});
DB.hook('B報石窟',()=>{set('P1E07','報官');set('公蛛死',1);set('母蛛死',1);set('石窟封存',1);set('隱身符持有者','無');DB.T.hook.B功勞(30);B.closeChance('P1E07-b','鬼蛛被宗門和官府圍剿了');B.closeChance('P1E07-c','石窟被山河宗封存了')});
DB.hook('B母蛛',()=>{set('P1E07b','殺');set('母蛛死',1);Arts.learn('十二路金剛腿');Inv.give('百年火人參',1,true);Ev.cact('P1E07-c','done');if(B.lingMine())DB.T.hook.B凌好感(-10);if(F('小白持有者')=='玩家'){set('赤金壁',(+F('赤金壁')||0)+300);UI.toast('小白在石壁上刨出一大片赤金牆','gold')}});
/* 石窟情報：高琛三人組（1.8.3、P1Q09） */
DB.event({id:'P1E07-a',kind:'chance',name:'高琛三人組的秘密',pre:['P1E05-c','P1E06-a'],days:[2,9999],wait:1,tries:[{}],
 where:{npc:'高琛',area:'赤金礦・礦洞群東南（高琛三人組）'},need:'黑虎拳，或一百兩加一門武學',start:'d_B高琛'});
DB.dialog('d_B高琛',`
# start
@if flag:石窟情報 -> know
高琛：（左右看了看）我們三個在礦底下發現了一個好地方。一腳踩下去十幾隻蟲蛹，經驗嘩嘩地漲。
高琛：不白給。拿一門拳法來換——聽說黑虎拳不錯。或者一百兩銀子，再教我們一門武學。
? 教他黑虎拳 [art:黑虎拳] -> a1
? 給一百兩，再教他一門武學 [money>=100000] {money -100000} -> a1
? 不想教武學，問他直接買要多少 -> price
? 說你在現實世界有錢，出去後轉帳給他 -> bank
? 不換 -> no
# price
高琛：不教武學？那就……五百兩。少一個子兒都不賣。
? 給五百兩 [money>=500000] {money -500000; flag P1Q09=買} -> a1
? 太貴了，算了 -> no
# bank
我：我在外面有存款，出去以後轉帳給你，十萬都行。
系統：本世界不支援該支付方式。
高琛：（愣了一下，大笑）你這人有意思。可惜系統不收，我也不收。
-> start
# a1
高琛：爽快！36 號礦洞，順著暗河往下游走幾里，有個石窟，滿地蟲蛹，還有一面赤金壁。
高琛：不過……最深處有個大傢伙，我們沒敢靠近。一隻蜘蛛，比房子還大。
! call B得石窟 高琛
-> end
# no
高琛：那就算了。這消息，總有人出得起價。
-> end
# know
高琛：你也知道那地方了？……可別說是我們講的。
-> end
`);
DB.map({id:'36號礦洞暗河石窟',lock:{cond:'!flag:石窟封存',msg:'石窟口被山河宗用巨石封死了。'},
 points:[{id:'B蛛絲',x:1500,label:'蛛絲封住的岩縫',prop:'rock',act:'dialog d_B蛛絲',cond:CAVE_OPEN}]});
DB.map({id:'鬼蛛石窟',lock:{cond:'flag:鬼蛛石窟開,!flag:石窟封存',msg:'洞口被厚厚的蛛絲封住了。'}});
DB.dialog('d_B蛛絲',`
# start
@if flag:鬼蛛石窟開 -> open
旁白：石窟最深處，一道岩縫被層層疊疊的蛛絲封死了。每一根都有手指粗，摸上去又黏又韌。
? 用刀一根一根割開（一個時辰） {time +60} -> cut
? 用火燒 -> burn
? 離開 -> end
# cut
旁白：割到最後一層，一股腥風從縫裡湧出來。裡面很深，地上全是碎骨頭。
! call B得石窟 自己
-> end
# burn
旁白：蛛絲燒得劈啪響，濃煙倒灌回來，嗆得你直流眼淚。燒完一層，裡面還有一層。
-> start
# open
旁白：割開的岩縫通往鬼蛛石窟。
-> end
`);
DB.map({id:'地下暗河',points:[{id:'B暗河',x:1200,label:'順暗河往下游摸',prop:'boulder',act:'dialog d_B暗河',cond:CAVE_OPEN}]});
DB.dialog('d_B暗河',`
旁白：暗河的水冰得刺骨，往下游黑漆漆的看不到頭。各礦洞的暗河據說是相通的。
? 憋一口氣，順著水往下游游（敏捷 10 或體力 40） [agi>=10｜stam>=40] {stam -20; time +90; call warp 36號礦洞暗河石窟} -> end
? 算了 -> end
`);
DB.map({id:'赤金礦洞群南',points:[{id:'B跟蹤楊凌',x:1800,label:'楊凌一個人往 36 號礦洞走去',look:'yang',act:'dialog d_B跟蹤楊凌',cond:G=>CAVE_OPEN(G)&&B.lingMine()&&!F('石窟情報')&&Clock.hour()>=5&&Clock.hour()<10}]});
DB.dialog('d_B跟蹤楊凌',`
旁白：楊凌提著火把，一個人鑽進了 36 號礦洞。
? 遠遠跟上去（敏捷 14） [agi>=14] -> ok
? 不跟了 -> end
# ok
旁白：你跟著火光走了很久，一路順著暗河往下。最後他停在一面掛滿蛛絲的岩壁前，看了很久，又轉身回來。你趕緊縮進石縫。
! call B得石窟 跟蹤
-> end
`);
/* 公蛛首殺：石窟情報出現後就能打；楊凌到 27 級（小說殺蛛時的等級）那天一早拿走（使用者 2026-12-07：照楊凌目前的進度，日子在 lv.js） */
DB.event({id:'P1E07-b',kind:'chance',name:'霸王鬼蛛首殺',pre:['P1E05-c','P1E06-a'],days:[2,9999],wait:1,tries:[{}],req:'flag:石窟情報,!flag:石窟封存',
 where:{map:'鬼蛛石窟',x:900,area:'赤金礦 36 號礦洞深處・鬼蛛石窟',label:'霸王鬼蛛的巢'},need:'知道石窟；等級 20 以上',takenBy:'楊凌',start:'d_B鬼蛛',
 /* 限時：跟著楊凌的監事（N楊凌鬼蛛 那天一早就被他打掉）；沒有楊凌監事就沒有期限 */
 until:()=>{if(!B.lingMine()||F('公蛛死')||F('石窟封存'))return null;const d=Ev.due(DB.T.event['N楊凌鬼蛛']);return d==null?null:{day:d-1,hour:24}}});
DB.event({id:'N楊凌鬼蛛',kind:'notice',pre:'P1E06-c',gap:6,
 req:G=>B.lingMine()&&!F('公蛛死')&&!F('石窟封存'),text:'今天一早，楊凌帶著小隊下了赤金礦 36 號礦洞的石窟，首殺霸王鬼蛛。',fx:'call B凌殺公蛛'});
DB.dialog('d_B鬼蛛',`
# start
! call B同步
@if flag:公蛛死 -> gone
旁白：石窟最深處，一團小山似的黑影趴在蛛網中央。八條腿像八根石柱，腹部一起一伏。
@if spi>=13 -> panel
系統：霸王鬼蛛　等級：？？？　力量：？？？　敏捷：？？？　生命：？？？（精神不夠，看不清）
-> pick
# panel
系統：霸王鬼蛛（公）　等級 101　力量 129　敏捷 67　精神 13　生命 1290
-> pick
# pick
@if flag:_B凌今日 -> today
? 動手（搶首殺） [lv>=20] -> plan
? 回去報給宗門或官府（石窟會被封死：鬼蛛、寶箱都沒了，也不能再進去練級） -> report
? 先退出去 -> end
# today
旁白：石窟外傳來腳步聲——是楊凌，帶著他的小隊。
楊凌：你也知道這裡？……要不要一起打？經驗照分，最後一擊的人拿寶箱。
? 和楊凌組隊 -> team
? 搶在他前面先動手 [lv>=20] -> plan
? 躲到石窟外，等他打完 -> ambush
? 退出去 -> end
# plan
旁白：鬼蛛察覺到你了，八條腿一撐，整個身子立了起來。
? 火攻（點燃蛛網） -> fire
? 引牠衝刺撞牆，趁腿卡進石壁時鑿牠的肚子 -> lure
? 正面硬拚 -> brute
# fire
旁白：火舌竄上蛛網。鬼蛛尖嘯一聲，吐出一大團蛛絲黏住洞頂——轟隆一聲，出口塌了，火很快悶熄。
旁白：退路沒了。只剩一條路：殺了牠。
-> lure
# lure
系統：狂暴衝刺：一擊約 300 傷害。先撐過牠的衝刺，等牠撞上石壁。
! battle B鬼蛛_引
@if flag:_勝=0 -> dead
旁白：鬼蛛一頭撞進石壁，八條腿全插進了岩石裡，一時拔不出來。柔軟的腹部就在你眼前。
系統：八腿插壁：腹部受到的傷害 ×3。（BOSS 沒死之前，鑿牠沒有經驗。）
! battle B鬼蛛_鑿腹
@if flag:_勝=0 -> dead
-> win
# brute
! battle B鬼蛛_硬拚
@if flag:_勝=0 -> dead
-> win
# win
旁白：鬼蛛龐大的身軀抽搐了幾下，不動了。石窟深處，一個泛著銀光的寶箱浮了出來。
系統：首殺！銀箱開出「隱身符」。
! call B公蛛首殺
-> end
# team
旁白：楊凌打頭，你從側面牽制。鬼蛛撞進石壁的那一刻，兩把鶴嘴鋤同時鑿了下去。
! battle B鬼蛛_組隊
@if flag:_勝=0 -> teamL
? 搶最後一擊 -> teamMe
? 讓楊凌補最後一擊 -> teamHim
# teamMe
旁白：你搶上一步，一鋤鑿穿了鬼蛛的腹部。銀箱落在你腳邊。
! call B公蛛組隊 玩家
-> end
# teamHim
旁白：楊凌一鋤鑿穿了鬼蛛的腹部，銀箱落在他腳邊。他朝你點點頭。
! call B公蛛組隊 楊凌
-> end
# teamL
旁白：你被鬼蛛甩飛出去。等你爬起來，楊凌已經鑿穿了牠的肚子。
! call B公蛛組隊 楊凌
-> end
# ambush
旁白：石窟裡打得天翻地覆。半個時辰後，楊凌拖著一條傷腿走了出來，手裡捧著銀色的寶箱。他只剩一半的血。
! call B凌殺公蛛
? 偷襲楊凌 -> amb1
? 算了，走人 -> end
# amb1
! call B戰楊凌 0.5 石窟外：偷襲楊凌
@if flag:_勝=0 -> ambL
旁白：楊凌倒下了。銀色的寶箱掉在地上，箱蓋卻怎麼也打不開——那不是你的東西。
! call B凌死 玩家; flag P1E07=弒凌; flag 隱身符持有者=無
旁白：石窟口，陳旭正好回頭看見了這一幕，轉身就跑。
-> end
# ambL
旁白：楊凌回身一刀，你倒在地上。他看了你很久，沒有補刀，捧著寶箱走了。
! call B凌好感 -30
-> end
# report
? 告訴徐青 -> rep1
? 告訴史信 -> rep1
? 還是算了 -> end
# rep1
旁白：三天後，梁嶽和史信帶著上百人封了石窟，鬼蛛被亂刀砍死。寶箱沒人看見，蟲蛹也被一把火燒光。
! call B報石窟
-> end
# gone
旁白：蛛網中央空蕩蕩的，只剩一堆碎殼。
-> end
# dead
! ending D-鬼蛛
-> end
`);
/* 雙母蛛：公蛛死後就能打；楊凌在 P1E09＋P1E10 完成後第 1 天白天拿走 */
DB.event({id:'P1E07-c',kind:'chance',name:'雙母蛛',pre:['P1E05-c','P1E06-a'],days:[2,9999],wait:1,tries:[{}],req:'flag:公蛛死,!flag:石窟封存',
 where:{map:'鬼蛛石窟',x:1500,area:'赤金礦 36 號礦洞深處・鬼蛛石窟更深處',label:'更深處的岩洞'},need:'霸王鬼蛛已死；等級 20 以上',takenBy:'楊凌',start:'d_B母蛛',
 until:()=>{if(!B.lingMine()||F('母蛛死')||F('石窟封存'))return null;const d=Ev.due(DB.T.event['V楊凌母蛛']);return d==null?null:{day:d,hour:16}}});
DB.event({id:'V楊凌母蛛',kind:'visit',quiet:1,pre:['P1E09','P1E10'],gap:1,hour:16,req:G=>B.lingMine()&&!!F('公蛛死')&&!F('母蛛死')&&!F('石窟封存'),start:'call B凌殺母蛛'});
DB.dialog('d_B母蛛',`
# start
@if flag:母蛛死 -> gone
旁白：公蛛死後，石窟更深處傳出兩聲尖嘯。兩頭更大的鬼蛛一左一右爬了出來。
@if spi>=16 -> panel
系統：霸王鬼蛛（母）×2　等級：？？？（精神不夠，看不清）
-> pick
# panel
系統：霸王鬼蛛（母）×2　等級 110　力量 143　敏捷 68　精神 16　生命 1430
-> pick
# pick
? 動手（引牠們輪流撞牆） [lv>=20] -> f
? 先退出去 -> end
# f
! battle B母蛛_引
@if flag:_勝=0 -> dead
旁白：兩頭母蛛先後撞進石壁，腿卡在岩縫裡拔不出來。
! battle B母蛛_鑿腹
@if flag:_勝=0 -> dead
旁白：兩頭母蛛倒在一起。金色的寶箱裡，躺著一卷腿法和一株通紅的人參。
! call B母蛛
-> end
# gone
旁白：岩洞裡只剩兩具空殼。
-> end
# dead
! ending D-鬼蛛
-> end
`);

/* 監事月俸（使用者 2026-12-07 定不用入山河宗；2026-12-08 定：赤金礦監事就是山河宗職位表的「監事」，同一個職位，每月 100 兩）：
   軍令沒達標（楊志文掌礦）就停。本身是山河宗弟子的，職位直接升成監事，月俸由門派照職位發，這裡不重複發 */
DB.hook('B監事職',()=>{if(Fac.member('山河宗')&&Fac.rank('山河宗')<3)Fac.setRank('山河宗',3)});
DB.on('month',()=>{if(!G||F('赤金監事')!='玩家'||F('P1E05軍令')=='敗')return;if(Fac.member('山河宗')&&Fac.rank('山河宗')>=3)return;G.p.money+=100000;UI.hud();UI.sysQueue('每月結算','赤金礦監事月俸 100 兩')});
/* ═══ 軍令狀驗收（P1E11 完成時） ═══ */
/* 玩家當監事把產量拉到三千五百斤＝替山河宗立功（山河立功：山河宗立功推薦入門用，見 dialogs_factions.js） */
DB.hook('B軍令',()=>{const v=B.output();set('赤金月產',v);set('P1E05軍令',v>=3500?'成':'敗');if(v<3500)set('赤金礦主','楊志文');if(v>=3500&&B.jianshi()=='玩家')set('山河立功',1)});
DB.event({id:'N軍令驗收',kind:'notice',pre:'P1E11',gap:0,ch:'傳聞',
 get text(){const v=B.output();return`徐青的軍令狀驗收：赤金礦本月產赤金 ${v} 斤。`+(v>=3500?'達標，徐青正式掌礦。':'沒到三千五百斤，徐青失勢，楊志文接手赤金礦。')},
 tip(){const v=B.output();return v>=3500&&B.jianshi()=='玩家'&&!Fac.member('山河宗')?'你這個監事替山河宗把產量拉了上來，山河宗記下了這份功勞：往後想入山河宗，可以憑這份功勞，請徐青或王敬推薦，他們對你的好感要有 20。':''},fx:'call B軍令'});

/* ═══ NPC 作息補充（合併登記，不改原檔） ═══ */
DB.npc({id:'徐青',sched:[{h:[8,18],map:'赤金礦',x:900,cond:'node:P1E01-e'},{h:[18,8],map:'赤金礦監事宅院',x:700,cond:'node:P1E01-e'}]});
DB.npc({id:'楊凌',sched:[{h:[6,18],map:'赤金礦',x:1300,cond:'flag:赤金監事=楊凌,!node:P1E06-c'},{h:[18,22],map:'赤金礦監事宅院',x:500,cond:'flag:赤金監事=楊凌,!node:P1E06-c'}]});
DB.npc({id:'方青陽',cond:'!flag:方青陽落網'});
DB.npc({id:'王二',cond:'!flag:王二落網'});
})();
