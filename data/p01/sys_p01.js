'use strict';
/* ═══ 第 1 期・系統資料（排行榜、首達、NPC 玩家曲線、鍛造配方等） ═══
   系統代理負責（DEV.md 16.1）。格式說明在各系統檔案開頭：rank.js、bounty.js、forge.js、ending.js、pet.js、exam.js。 */

/* 「全國」這一層名聲（rep 全國 +10 才會記到全國，而不是當成一座城） */
DB.place({id:'全國',layer:'全國'});

/* ═══ 1. NPC 玩家的等級曲線（1.8.1、1.8.3、1.8.4）═══
   每點 [節點, 等級, 參考日]；節點 id 照 1.2.0。兩節點之間照天數成長，不超過下一點。
   參考日：P1E02＝17、P1E01-e＝29、P1E05-c＝37、P1E06-a＝38、P1E06-c＝48、P1E06-e＝55、P1E09＝58、P1E10＝59、P1E11＝60。 */
DB.curve({id:'楊凌',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',13,29],['P1E05-c',17,37],['P1E06-a',18,38],['P1E06-c',22,48],['P1E06-e',28,55],['P1E09',29,58],['P1E10',29,59],['P1E11',32,60]]});
DB.curve({id:'慧悟',pts:[['開服',1,1],['P1E02',9,17],['P1E01-e',14,29],['P1E06-c',19,48],['P1E11',22,60]]});
DB.curve({id:'羅開',pts:[['開服',1,1],['P1E02',9,17],['P1E01-e',14,29],['P1E05-c',19,37]]});
DB.curve({id:'齊凱',pts:[['開服',1,1],['P1E02',9,17],['P1E01-e',14,29],['P1E06-c',19,48],['P1E11',21,60]]});
DB.curve({id:'方芸',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',14,29],['P1E06-c',19,48],['P1E11',21,60]]});
DB.curve({id:'寧希哲',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',14,29],['P1E06-c',18,48],['P1E11',20,60]]});
DB.curve({id:'林冬冬',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',14,29],['P1E06-c',18,48],['P1E11',20,60]]});
DB.curve({id:'吳嘯塵',pts:[['開服',1,1],['P1E02',7,17],['P1E01-e',12,29],['P1E06-c',20,48],['P1E11',22,60]]});
DB.curve({id:'林彩衣',pts:[['開服',1,1],['P1E02',9,17],['P1E01-e',15,29],['P1E05-c',19,37],['P1E06-c',24,48],['P1E06-e',25,55],['P1E11',26,60]]});
DB.curve({id:'薑天愛',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',14,29],['P1E05-c',18,37],['P1E06-c',23,48],['P1E11',25,60]]});
DB.curve({id:'張神道',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',14,29],['P1E05-c',18,37],['P1E06-c',23,48],['P1E11',24,60]]});
DB.curve({id:'李狩',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',14,29],['P1E05-c',18,37],['P1E06-c',23,48],['P1E11',23,60]]});
DB.curve({id:'秦末',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',13,29],['P1E05-c',17,37],['P1E06-c',20,48],['P1E11',22,60]]});

/* ═══ 2. 排行榜上的人（on＝轉職上榜那天，off＝從榜上消失那天；旗標 <id>=死 會除名）═══ */
Rank.npc({id:'楊凌',name:'楊凌',fac:'鐵衣司',job:'捕快',on:{pre:'P1E01-e',gap:1}});
Rank.npc({id:'慧悟',name:'慧悟',fac:'苦覺寺',job:'武僧',on:[{pre:'P1E02',gap:4,req:'!flag:P1E03=阻慧悟'},{pre:'P1E02',gap:9}]});
/* 羅開下榜、一流宗門的張神道和李狩上榜，跟傳聞 P1R02 同一天（使用者回報 2026-12-07：傳聞說羅開消失，排行榜上卻還在） */
Rank.npc({id:'羅開',name:'羅開',fac:'觀星書院',job:'童生',on:{pre:'P1E02',gap:5},off:{pre:'P1E01-e',gap:1}});
Rank.npc({id:'齊凱',name:'齊凱',fac:'死人谷',job:'醫徒',on:{pre:'P1E02',gap:5}});
Rank.npc({id:'方芸',name:'方芸',fac:'大衍劍宗',job:'劍客',on:{pre:'P1E02',gap:11}});
Rank.npc({id:'寧希哲',name:'寧希哲',fac:'九仙道宮',job:'道士',on:{pre:'P1E02',gap:11}});
Rank.npc({id:'林冬冬',name:'林冬冬',fac:'極焰劍府',job:'劍客',on:{pre:'P1E02',gap:11}});
Rank.npc({id:'吳嘯塵',name:'吳嘯塵',fac:'山河宗',job:'刀衛',on:{pre:'P1E01-e',gap:1}});
Rank.npc({id:'林彩衣',name:'林彩衣',fac:'九仙道宮',job:'道士',on:{pre:'P1E01-e',gap:6},cap:{before:'P1E05-c',lv:16}});   // 1.8.4：P1E01-e+6 是羅開登頂，礦難那天林彩衣才 19 級第一
Rank.npc({id:'薑天愛',name:'姜天愛',fac:'極焰劍府',job:'劍客',on:{pre:'P1E01-e',gap:6}});
Rank.npc({id:'張神道',name:'張神道',fac:'神宗',job:'刺客',on:{pre:'P1E01-e',gap:1}});
Rank.npc({id:'李狩',name:'李狩',fac:'羅漢寺',job:'狂僧',on:{pre:'P1E01-e',gap:1}});
Rank.npc({id:'秦末',name:'秦末',fac:'鐵衣司',job:'捕快',on:{pre:'P1E01-e',gap:8}});

/* ═══ 3. 首位達成（P1E03、1.9 首達寶箱）═══
   P1E03 由排行榜系統處理（誰先轉職誰拿；不是固定日期的公告），所以把 events.js 裡的舊範例換掉。
   達成時另外寫旗標 <首達id>＝玩家｜NPC 名字，例如 首位20級=玩家（P1E07-a 判斷凌虛步歸誰可以用）。 */
delete DB.T.event.P1E03;
DB.event({id:'P1E03',kind:'首達',name:'首位 10 級轉職・排行榜開放'});
Rank.first({id:'首位10級',name:'首位 10 級轉職',lv:10,job:1,ev:'P1E03',open:'排行榜開放',desc:'第一個 10 級並轉職的人：全服廣播、排行榜開放。玩家拿到：藍箱、稱號「開服第一人」、全國名聲 +10。',
 text:'全服公告：首位玩家「{who}」升到 10 級並完成轉職，神域等級排行榜開放。',
 npc:[{who:'慧悟',pre:'P1E02',gap:4,req:'!flag:P1E03=阻慧悟'},{who:'羅開',pre:'P1E02',gap:5,req:'flag:P1E03=阻慧悟'}],
 me:'flag P1E03=首位; flag 稱號=開服第一人; rep 全國 +10; item 藍箱',npcFx:'call p1e03npc'});
Rank.first({id:'前三十',name:'前三十位 10 級（白箱）',window:1,lv:10,until:{pre:'P1E01-e',gap:1},desc:'前三十位到 10 級的人各得白箱一個（不必轉職）。名額預設在 P1E01-e 完成後第 1 天額滿。',
 me:'call p1e03top30',closeText:'前三十位 10 級的白箱名額已經滿了。'});
Rank.first({id:'首位20級',name:'全服首位 20 級',lv:20,job:1,desc:'銀箱，內容固定是凌虛步。',
 text:'全服公告：恭喜玩家「{who}」成為全服首位 20 級，獲得銀色寶箱一個。',
 npc:[{who:'楊凌',pre:['P1E05-c','P1E06-a'],gap:2,lv:21,req:'!flag:楊凌=死'},{who:'林彩衣',pre:['P1E05-c','P1E06-a'],gap:8,lv:20,req:'flag:楊凌=死'}],me:'item 銀箱'});
Rank.first({id:'首位30級',name:'全服首位 30 級',lv:30,job:1,desc:'金箱，內容固定是神猿觀想圖；要在地上凝聚約半個時辰，得守著。',
 text:'全服公告：恭喜玩家「{who}」成為全服首位 30 級，獲得金色寶箱一個。',
 npc:[{who:'楊凌',pre:['P1E09','P1E10'],gap:1,lv:30,req:'!flag:楊凌=死'},{who:'林彩衣',pre:'P1E06-e',gap:3,lv:30,req:'flag:楊凌=死'}],me:'call chestCondense 金箱'});
/* NPC 拿到首位時：玩家已經 10 級卻還沒轉職＝卡著不轉職（潛伏）；助慧悟、阻慧悟是劇情寫的，不蓋掉 */
/* 劇情寫「天亮時」：時鐘跟著推到天亮（卯時正 AM 06:00；已經是白天就不動；測試總表 140） */DB.hook('toDawn',()=>{const h=Clock.hour();if(h<6)Clock.skipTo(G.cal.day,6);else if(h>=19)Clock.skipTo(G.cal.day+1,6)});
DB.hook('p1e03npc',()=>{const f=World.flag('P1E03');if(f=='助慧悟'||f=='阻慧悟'||f=='首位')return;if(G.p.lv>=10&&!G.p.job)World.set('P1E03','潛伏')});
DB.hook('p1e03top30',()=>{Inv.give('白箱',1,true);UI.sysPop('前三十位 10 級','獲得白色寶箱一個（只有你看得見）');if(!World.flag('P1E03'))World.set('P1E03','前三十')});
/* 排行榜相關的公告（1.2.1、1.8.4） */
/* 楊凌到 10 級那天才傳開（使用者 2026-12-07：楊凌的消息照楊凌目前的進度發；日子在 lv.js 的 dueFn） */
DB.event({id:'P1E03-30',kind:'notice',pre:'P1E02',gap:7,req:'!flag:楊凌=死',popup:false,ch:'傳聞',text:'聽說火晶岩礦那個叫楊凌的礦工也到了 10 級，還說開出了一個只有他自己看得見的白色寶箱。'});
DB.event({id:'P1R01',kind:'notice',pre:'P1E01-e',gap:1,req:'!flag:楊凌=死',popup:false,ch:'傳聞',text:'排行榜上多了一個名字：鐵衣司捕快楊凌。原來先辦戶籍、再找衙門打點，就能轉職捕快——這條路一下子傳開了。'});
DB.event({id:'P1R02',kind:'notice',pre:'P1E01-e',gap:8,wait:1,popup:false,ch:'傳聞',text:'等級排行榜大洗牌：神宗的張神道、羅漢寺的李狩這些一流宗門的玩家一口氣衝上來，原本登頂的羅開，名字從榜上消失了。'});

/* ═══ 4. 首達寶箱與內容 ═══ */
for(const[id,n]of[['白箱','白色寶箱'],['藍箱','藍色寶箱'],['銀箱','銀色寶箱'],['金箱','金色寶箱']])
 DB.item({id,name:n,price:0,desc:'首達寶箱。只有你看得見，不能轉讓。使用就會打開。',use:{fx:'call openChest '+id}});
Rank.chest({id:'白箱',fixed:['蘊靈丹 ×1','item yunling +1']});
Rank.chest({id:'藍箱',pool:[['蘊靈丹 ×3','item yunling +3'],['八品裝備一件','call gearDrop 8'],['《疾風步》秘笈','art 疾風步'],['精鋼鶴嘴鋤','item 精鋼鶴嘴鋤'],['自由屬性點 ×5','pts +5']]});
Rank.chest({id:'銀箱',fixed:['《凌虛步》秘笈','art 凌虛步']});
Rank.chest({id:'金箱',fixed:['《神猿觀想圖》秘笈','art 神猿觀想圖']});
S('k_lingxu','凌虛步',{t:'腿',kind:'buff',rg:[0,0],sh:'self',cd:5,fx:'gold',eff:[['haste',1,3]],d:'腳下一點，整個人像沒有重量。移動和速度大增。'});
DB.art({id:'凌虛步',name:'凌虛步',tier:'一流',type:'身法',req:'agi>=10',boost:{agi:[12,24,36,48,80]},skill:'k_lingxu',desc:'全服首位 20 級的銀箱裡開出來的一流身法。'});
DB.art({id:'神猿觀想圖',name:'神猿觀想圖',tier:'一流',type:'內功',sub:'精神類',spirit:1,multi:1,req:'spi>=30',perm:{spi:[10,20,40,80,120]},desc:'一流精神類內功。觀想一頭巨猿，精神隨境界大增；修了它，精神不再卡在 30。'});

/* ═══ 5. 鍛造（1.9 裝備鍛造、P1Q14）═══ */
DB.item({id:'精鋼鶴嘴鋤',name:'精鋼鶴嘴鋤',price:3000,desc:'赤金礦配發的鶴嘴鋤。力量 +5、攻擊 +12。',eq:{slot:'wield',str:5,atk:12,mine:1.35,look:'pick'}});
DB.item({id:'赤金礦精',name:'赤金礦精',price:50000,desc:'赤金凝成的礦精，拳頭大，會發紅光，能引來赤金螳。鍛造赤金鶴嘴鋤的主料。'});
DB.item({id:'百鍊赤金',name:'百鍊赤金',unit:'兩',price:8000,desc:'十斤赤金反覆鍛打，才煉得出一兩。打造好兵器、好礦具的材料。'});
DB.item({id:'赤金鶴嘴鋤',name:'赤金鶴嘴鋤',price:60000,desc:'赤金打的鶴嘴鋤，白色品質，原本是赤金礦監事專用。力量 +10、攻擊 +40，鑿擊 ×1.5。',eq:{slot:'wield',str:10,atk:40,mine:1.5,look:'pick'}});
DB.item({id:'百鍊赤金鶴嘴鋤',name:'百鍊赤金鶴嘴鋤',price:2000000,desc:'鐵牛訂製的百鍊赤金鶴嘴鋤。力量 +20、攻擊 +60。',eq:{slot:'wield',str:20,atk:60,mine:1.75,look:'pick'}});
DB.smithy({id:'鐵牛',name:'鐵牛鐵匠鋪',npc:'鐵牛',open:'hour:7-20',closed:'鐵牛鐵匠鋪打烊了（辰時 AM 07:00 到戌時正 PM 08:00）'});
DB.smithy({id:'赤金礦鐵匠鋪',name:'赤金礦鐵匠鋪',open:'hour:6-20',closed:'鐵匠鋪打烊了'});
DB.recipe({id:'百鍊赤金',name:'百鍊赤金（請鐵牛煉）',at:['鐵牛'],need:{ore2:100},money:3000,out:{百鍊赤金:1},time:120,desc:'十斤赤金煉一兩百鍊赤金。鐵牛手藝穩，不會失手；工錢三兩，要一個時辰。'});
DB.recipe({id:'百鍊術',name:'百鍊赤金（自己煉・百鍊術）',at:['赤金礦鐵匠鋪'],need:{ore2:100},out:{百鍊赤金:1},time:120,cond:'facr:礦幫>=2',condText:'礦幫堂口管事才能學百鍊術。',show:1,
 rate:n=>Math.min(.9,.3+.06*n),desc:'不收工錢，但會失手：成功率從三成起，每煉一次多半成，最多九成。'});
DB.recipe({id:'赤金鶴嘴鋤',name:'赤金鶴嘴鋤',at:['赤金礦鐵匠鋪'],need:{赤金礦精:1,ore2:50},money:20000,days:3,out:{赤金鶴嘴鋤:1},desc:'赤金礦精加五斤赤金，三天出爐。'});
DB.recipe({id:'百鍊鶴嘴鋤',name:'百鍊赤金鶴嘴鋤（鐵牛全包）',at:['鐵牛'],money:2000000,days:3,out:{百鍊赤金鶴嘴鋤:1},desc:'鐵牛開價兩千兩：材料約一千兩、工錢一千兩，工期三天。'});
DB.recipe({id:'百鍊鶴嘴鋤2',name:'百鍊赤金鶴嘴鋤（自備材料）',at:['鐵牛'],need:{百鍊赤金:50},money:1000000,days:3,out:{百鍊赤金鶴嘴鋤:1},desc:'自己帶五十兩百鍊赤金來，只收工錢一千兩，工期三天。'});
DB.map({id:'武市鐵匠鋪',points:[{x:420,label:'鍛造・訂製',prop:'anvil',act:'forge 鐵牛'}]});
DB.map({id:'赤金礦鐵匠鋪',points:[{x:420,label:'鍛造',prop:'anvil',act:'forge 赤金礦鐵匠鋪'}]});

/* ═══ 6. 委託板、黑榜（1.7.2、1.7.3）═══ 正式內容由支線代理寫（ev_d.js），這裡只放 3 筆示範 */
DB.dialog('d_公告牆',`
旁白：公告牆上貼滿了告示，最上面是鐵衣司的黑榜，底下是各家的委託。
! call board
`);
DB.enemy({id:'追捕隊・九品鐵衣',name:'鐵衣司追捕・九品',look:'cop',str:30,agi:18,hp:300,exp:300,skills:['e_hit','e_cut']});
DB.enemy({id:'追捕隊・八品鐵衣',name:'鐵衣司追捕・八品',look:'cop',str:42,agi:29,hp:500,exp:600,skills:['e_hit','e_cut','e_stab']});
DB.enemy({id:'追捕隊・七品鐵衣',name:'鐵衣司追捕・七品',look:'lin',str:70,agi:45,hp:900,exp:1200,skills:['e_hit','e_cut','e_stab']});
/* 公告牆上的委託、通緝都在 ev_d.js（P1委-…、P1W01～P1W10）。 */

/* ═══ 7. 靈寵（1.9 靈寵卵、P1E05）═══ */
DB.pet({id:'小白',kind:'大母赤金螳',egg:'大母赤金螳卵',hatch:3,look:{beast:'mantis',col:'#ece6d6',s:.42},str:3,agi:6,spi:3,
 skills:'之後的期數開放：尋金、夜視、看守；10 級學旋風斬',desc:'赤金螳的母后產下的卵孵出來的，通體雪白。'});

/* ═══ 8. 造冊考核（1.9、P1E08）═══ 考官數值照 P1E08：呂湛 33／20；孫彪運功後 82／69、精 14 */
DB.exam({id:'九品',npc:'呂湛',str:33,agi:20,spi:8,fee:10000,bribe:500000,moves:10});
DB.exam({id:'八品',npc:'孫彪',str:82,agi:69,spi:14,fee:10000,bribe:500000,moves:10});
