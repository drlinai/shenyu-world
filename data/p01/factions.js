'use strict';
/* ═══ 第 1 期可加入勢力（設計書 1.5）：鐵衣司、苦覺寺、山河宗、礦幫、藥幫 ═══
   引擎在 js/sys/faction.js（Fac）。這裡寫：勢力資料、入門對話、勢力配發的物品與功法。
   給劇情用的介面：旗標「入門:勢力」「職位:勢力=職位名」「轉職:職業」「離開:勢力」「叛門:勢力」；
   條件 fac: facr: facc: skill: job= job2=；效果 call facContrib 勢力 +N、call facRank 勢力 N、call facBetray 勢力、call facMenu 勢力。 */

/* ── 物品 ── */
DB.item({id:'guandao',name:'官刀',price:3000,desc:'鐵衣司配發的制式官刀。力量 +3、攻擊 +20。辭職要交還。',eq:{slot:'wield',str:3,atk:20,look:'blade'}});
DB.item({id:'guandao9',name:'九品官刀',price:8000,desc:'九品鐵衣的官刀。力量 +5、攻擊 +25。',eq:{slot:'wield',str:5,atk:25,look:'blade'}});
DB.item({id:'guandao8',name:'八品官刀',price:20000,desc:'八品鐵衣的官刀。力量 +8、敏捷 +2、攻擊 +30。',eq:{slot:'wield',str:8,agi:2,atk:30,look:'blade'}});
DB.item({id:'bkfu',name:'捕快服',price:500,desc:'普通捕快服。防禦 +3。穿著它，城裡的人說話客氣多了。',eq:{slot:'armor',def:3}});
DB.item({id:'tieyi9',name:'九品鐵衣',price:10000,desc:'九品鐵衣。防禦 +5、生命 +100。',eq:{slot:'armor',def:5,hp:100}});
DB.item({id:'tieyi8',name:'八品鐵衣',price:30000,desc:'八品鐵衣。防禦 +8、生命 +200。',eq:{slot:'armor',def:8,hp:200}});
DB.item({id:'lingpai8',name:'八品令牌',price:0,desc:'八品鐵衣的令牌，可以調動地方捕快。',eq:{slot:'acc',def:1}});
DB.item({id:'sengpao',name:'僧袍',price:200,desc:'苦覺寺弟子的灰布僧袍。防禦 +2。',eq:{slot:'armor',def:2}});
DB.item({id:'dudie',name:'寺籍度牒',price:0,desc:'苦覺寺發的度牒，效力等同戶籍。'});
DB.item({id:'shfu',name:'山河宗弟子服',price:800,desc:'山河宗外門弟子的青衣。防禦 +3。',eq:{slot:'armor',def:3}});
DB.item({id:'kbpai',name:'礦幫腰牌',price:0,desc:'礦幫礦丁的腰牌。下礦幫各家的礦洞不會被攔。',eq:{slot:'acc',def:0}});
DB.item({id:'yhcs',name:'藥行長衫',price:300,desc:'藥行夥計穿的長衫。防禦 +1。',eq:{slot:'armor',def:1}});
DB.item({id:'yunling',name:'蘊靈丹',price:500000,desc:'武技熟練度 +500。管制丹藥，只在州府賣。',use:{artxp:'武技',n:500}});
DB.item({id:'yunling2',name:'殘次蘊靈丹',price:200000,desc:'殘次品。武技熟練度 +270～412（這裡固定 +340）。',use:{artxp:'武技',n:340}});
DB.item({id:'jieshao',name:'介紹信',price:0,desc:'有分量的人寫的介紹信，可以拿去鐵衣司補缺。'});
DB.item({id:'tuijian',name:'苦覺寺的推薦信',price:0,desc:'寺裡長輩寫給知客僧的推薦信（交還經書時慧能寫的，或擒回叛僧後戒律院寫的）。憑信入苦覺寺免考。'});
DB.item({id:'yujian',name:'玉簡（戶籍）',price:0,desc:'寫著你姓名、年齡、身高的玉簡。入籍後一個月內要去畫像存檔。'});
DB.item({id:'kuzhu',name:'苦竹',unit:'根',price:3,desc:'苦覺山的竹子。'});DB.item({id:'jgzhu',name:'金剛竹',unit:'根',price:20,desc:'硬得像鐵的竹子。'});
DB.item({id:'fish',name:'鮮魚',unit:'條',price:5,desc:'剛釣上來的魚，陳家藥行收來做藥引。'});DB.item({id:'qingshi',name:'青石',unit:'塊',price:4,desc:'採石場鑿出來的青石。'});

/* ── 功法（勢力專屬）── */
S('k_qinna','擒拿手',{pw:1.2,cd:2,fx:'fist',eff:[['stun',.3,1]],d:'扣住對方關節，有機會讓他動不了。'});
S('k_qinhu','擒虎刀法',{t:'刀',pw:1.8,cd:2,fx:'slash',eff:[['bleed',.35,2]],d:'擒賊刀法練到頂，刀勢一沉，能壓住猛虎。'});
S('k_luohan','羅漢拳',{pw:1.45,cd:1,fx:'fist',d:'苦覺寺的入門拳法，樸實剛猛。'});
S('k_shanhe12','山河十二拳',{pw:1.9,cd:2,push:1,fx:'fist',d:'十二拳連環，一拳比一拳重。'});
S('k_kaishan','開山掌',{t:'掌',pw:1.5,cd:1,push:1,fx:'fist',d:'礦工開山的掌勁。'});
S('k_baicao','百草拳',{pw:1.3,cd:1,fx:'fist',eff:[['poison',.2,2]],d:'拳上帶著藥毒。'});
S('k_yuanpan','猿攀步',{t:'腿',kind:'buff',rg:[0,0],sh:'self',cd:6,fx:'gold',eff:[['haste',1,2]],d:'像猿猴一樣竄高伏低。'});
S('k_bdz','拔刀斬',{t:'刀',pw:2.2,cd:3,fx:'slash',d:'刀衛專屬：刀在鞘中時第一擊傷害加倍。收刀一回合後可以再用。'});
DB.art({id:'擒拿手',name:'擒拿手',tier:'不入流',type:'武技',sub:'掌',req:'str>=6',boost:{str:[2,4,6,8,12]},skill:'k_qinna',desc:'空手擒拿，擒住的人不會死。鐵衣司功勞 30 換。'});
DB.art({id:'擒虎刀法',name:'擒虎刀法',tier:'三流',type:'武技',sub:'刀',req:'agi>=12',boost:{both:[3,6,9,12,20]},skill:'k_qinhu',desc:'八品鐵衣配發。'});
DB.art({id:'羅漢拳',name:'羅漢拳',tier:'不入流',type:'武技',sub:'拳',req:'str>=5',boost:{str:[3,6,9,12,20]},skill:'k_luohan',desc:'苦覺寺入寺就教。'});
DB.art({id:'苦覺心經',name:'苦覺心經',tier:'二流',type:'內功',req:'str>=8,spi>=10',realms:['未入層','第一層','第二層','第三層','登堂入室','出神入化'],boost:{both:[10,20,40,40,60]},hp:[100,200,0,0,0],qi:[20,50,50,100,200],desc:'苦覺寺武僧堂的內功。武僧堂弟子＋功德 150 才能學。'});
DB.art({id:'山河十二拳',name:'山河十二拳',tier:'三流',type:'武技',sub:'拳',req:'str>=15',boost:{str:[4,8,12,16,25]},skill:'k_shanhe12',desc:'山河宗內門拳法。'});
DB.art({id:'山河心法',name:'山河心法',tier:'三流',type:'內功',req:'str>=10,spi>=6',boost:{both:[8,16,30,30,45]},hp:[80,0,0,0,0],qi:[10,30,60,100,200],qi0:5,desc:'山河宗內門心法，天花板七品。私傳會被廢。'});
DB.art({id:'開山掌',name:'開山掌',tier:'不入流',type:'武技',sub:'掌',req:'str>=8',boost:{str:[3,6,9,12,20]},skill:'k_kaishan',desc:'礦幫的掌法。'});
DB.art({id:'猿攀步',name:'猿攀步',tier:'不入流',type:'身法',req:'agi>=5',boost:{agi:[3,6,9,12,20]},skill:'k_yuanpan',desc:'藥幫採藥人的身法。'});
DB.art({id:'青囊心法',name:'青囊心法',tier:'不入流',type:'內功',req:'spi>=6',hp:[30,30,30,30,30],qi:[5,10,20,40,80],desc:'藥幫的內功：每層生命 +30，生命回復變快。'});
DB.art({id:'百草拳',name:'百草拳',tier:'不入流',type:'武技',sub:'拳',req:'str>=5',boost:{str:[2,4,6,8,12]},skill:'k_baicao',desc:'命中時有機會帶藥毒。'});

/* ── 勢力 ── */
DB.faction({id:'鐵衣司',name:'鐵衣司',job:'捕快',cname:'功勞',master:'林言',hall:'青山城鐵衣司',joinDialog:'d_join_鐵衣司',
 ranks:[{name:'捕快',title:'{姓}捕快',pay:3000,grey:[3000,5000],give:['guandao','bkfu'],arts:['擒賊刀法'],perk:'月俸 3 兩＋灰色收入 3～5 兩'},
  {name:'九品鐵衣',c:100,cond:'flag:舉薦九品',need:'功勞 100＋上級舉薦（八品以上一句話也行）',condNeed:'上級舉薦',pay:5000,grey:[5000,8000],give:['guandao9','tieyi9','yunling'],arts:['鐵衣心法'],perk:'九品官刀、九品鐵衣、蘊靈丹 1 顆、鐵衣心法；洞察每天 2 次'},
  {name:'八品鐵衣',c:300,cond:'flag:造冊八品,artr:擒賊刀法>=3',need:'功勞 300＋造冊判中八品以上＋擒賊刀法爐火純青',condNeed:'造冊判中八品以上＋擒賊刀法爐火純青',pay:12000,grey:[10000,20000],give:['guandao8','tieyi8','lingpai8'],arts:['擒虎刀法'],perk:'八品官刀、八品鐵衣、令牌、擒虎刀法；洞察每天 3 次',cap:1}],
 /* 職位等級、職缺、造冊實力是三件事（使用者 2026-12-08）：九品鐵衣＞八品鐵衣＞七品鐵衣……是職位等級；
    捕頭、主事是任職單位的職缺名，不排進升官順序；X 品高手是造冊判的實力（七品武者也可能只當八品鐵衣）。
    posts：職缺，條件成立就掛著，月俸、灰色收入取職位和職缺裡較高的那個 */
 posts:[{name:'青山城捕頭',title:'{姓}捕頭',cond:()=>!!World.flag('捕頭任命')&&!World.flag('鐵衣調州府')&&World.flag('調州府')!='答應',pay:8000,grey:[10000,20000],perk:'月俸 8 兩＋每月幫派孝敬 10～20 兩'}],
 skill:{id:'洞察',name:'洞察',desc:'凝視一個人兩三秒，看見他近三日做過的壞事。對話裡選「洞察」。每天 1 次；九品 2 次；八品 3 次。',uses:[1,2,3]},
 gear:['guandao','guandao9','guandao8','bkfu','tieyi9','tieyi8','lingpai8'],
 arts:[{art:'擒拿手',r:0,c:30},{art:'鐵衣心法',r:1},{art:'擒虎刀法',r:3}],
 duty:{name:'點卯',desc:'每天到衙門點個卯；或巡街',c:1,menu:1},
 rules:[['城內私鬥、拒捕不報','罰俸一個月'],['收賄被巡查處查到','降一級，兩次革職'],['殺良民、陷害無辜','革職下獄、上黑榜'],['私通戎族','抄家問斬']],
 betray:{do:['殺同僚','通敵','劫獄'],fx:'camp 朝廷 -30',hunt:'鐵衣追捕',txt:'朝廷名聲 −30；每 10 天派一支追捕隊來抓你，一次比一次多人。'}});
DB.faction({id:'苦覺寺',name:'苦覺寺',job:'武僧',cname:'功德',master:'覺忘',hall:'苦覺山門廣場',joinDialog:'d_join_苦覺寺',
 ranks:[{name:'記名弟子',give:['sengpao'],arts:['羅漢拳'],perk:'入寺：羅漢拳；到 10 級就能轉職武僧，不用等開山門'},
  {name:'武僧（外院）',onJob:1,need:'轉職武僧',perk:'專屬技能「禪定」'},
  {name:'武僧堂弟子',c:100,need:'功德 100',perk:'可學開碑手、疾風步；功德 150 可學苦覺心經',cap:1},
  /* 執事僧本期不開放（使用者 2026-12-08：之後的期數應該有） */
  {name:'執事僧',c:300,cond:'flag:堂主同意',need:'本期還不開放',perk:'藏經閣二樓',cap:1}],
 skill:{id:'禪定',name:'禪定',desc:'每天一次，靜坐一個時辰：當天練內功的上限 +20%。',uses:[1],act:'call zen'},
 gear:['sengpao'],
 arts:[{art:'開碑手',r:2},{art:'疾風步',r:2},{art:'苦覺心經',r:2,c:150}],
 duty:{name:'早課',desc:'每天卯時的早課（到大殿或講經堂）',c:1,menu:1},
 rules:[['戒殺（黑榜犯、戎族、自衛除外）','功德 -50，面壁 3 天'],['戒酒肉、戒色（只限出家）','杖責、功德 -20'],['私傳寺學','逐出寺門'],['頂撞師長','面壁 1 天']],
 betray:{do:['偷寺內秘籍','殺僧'],hunt:'苦覺武僧',txt:'苦覺寺發出追殺令，每 10 天派一隊武僧下山抓你，一次比一次多人。'}});
DB.faction({id:'山河宗',name:'山河宗',job:'刀衛',cname:'宗門貢獻',master:'李執事',hall:'山河宗執事堂',joinDialog:'d_join_山河宗',
 ranks:[{name:'外門弟子',give:['shfu'],arts:['黑虎拳'],perk:'弟子服、黑虎拳'},
  {name:'內門弟子',c:200,need:'宗門貢獻 200（或金剛竹試煉）',perk:'可學山河十二拳、山河心法；靜室'},
  {name:'管事',cond:'flag:山河管事',need:'宗門任命（赤金礦爭產、立功）',pay:8000,perk:'產業職：月俸 8 兩'},
  {name:'監事',cond:'flag:山河監事',need:'宗門任命（劇情）',pay:100000,perk:'月俸 100 兩',cap:1}],
 skill:{id:'拔刀斬',name:'拔刀斬',desc:'刀在鞘中時第一擊傷害 ×2；收刀一回合後可以再用。戰鬥中出現在招式列。'},battle:['k_bdz'],
 gear:['shfu'],
 arts:[{art:'鐵皮功',r:0,out:1},{art:'黑虎拳',r:0,out:1},{art:'山河十二拳',r:1},{art:'山河心法',r:1},{art:'山河拔刀術',r:0,cond:'job=刀衛',need:'刀衛'}],
 duty:{name:'點名',desc:'每天到演武場或執事堂點名',c:1,menu:1},
 rules:[['私傳宗門武學（黑虎拳除外）','廢掉山河心法'],['吃裡扒外','逐出並追殺'],['產業定額沒達成','罰貢獻、降職'],['同門私鬥','礦場勞役 10 天']],
 betray:{do:['吃裡扒外','私傳武學'],hunt:'山河追殺',txt:'逐出宗門；每 10 天派一隊人追殺你，一次比一次多人；礦幫的人好感 −20。'}});
DB.faction({id:'礦幫',name:'礦幫',job:'礦師',cname:'礦幫貢獻',master:'會館執事',hall:'會館執事院',joinDialog:'d_join_礦幫',share:20000,
 ranks:[{name:'礦丁',give:['kbpai'],perk:'下礦幫各礦場的礦洞'},
  {name:'礦頭',c:50,need:'礦幫貢獻 50',perk:'礦幫裡說話有分量的頭目'},
  {name:'堂口管事',c:150,cond:'flag:鬥礦前三｜flag:礦幫舉薦管事',need:'礦幫貢獻 150＋鬥礦大會前三或會館舉薦',shares:1,perk:'礦股 1 份（每月分紅 20 兩）；可學百鍊術',cap:1},
  {name:'會館執事',cond:'flag:第2期開放',need:'本期不開放',shares:3}],
 skill:{id:'勘脈',name:'勘脈',desc:'每天一次：標出 20 格內的礦點（30 秒）。',uses:[1],act:'call kanmai'},
 gear:['kbpai'],
 /* 鐵牛鐵匠鋪的鎬子、兵器、護具（原本會館街鐵器行的貨）礦幫成員九折（使用者 2026-12-07：鐵器行併進鐵牛鐵匠鋪，礦幫九折跟著過去） */
 disc:(s,shop,item,mem)=>mem&&shop=='zfsmith'?.9:1,
 arts:[{art:'開山掌',r:0,c:10},{art:'鐵皮功',r:1,c:30}],
 duty:{name:'交礦登記',desc:'每天到秤房或會館登記交礦',c:2,menu:1},
 rules:[['把礦賣給外族','處死'],['搶別家的礦（先看到先挖）','罰股'],['一般違規','罰股、逐出、交給鐵衣司']],
 betray:{do:['私賣礦給戎族'],hunt:'礦幫打手',txt:'礦幫下處死令，每 10 天派打手來；鐵衣司也會把你當叛徒追捕。'}});
DB.faction({id:'藥幫',name:'藥幫',job:'藥徒',cname:'藥行貢獻',master:'黃四海',hall:'白馬藥行',joinDialog:'d_join_藥幫',jobRank:1,
 ranks:[{name:'藥童',give:['yhcs'],perk:'跑腿、搬藥；每天點貨，點滿 10 天自動推薦考試'},
  {name:'藥徒',cond:'huji,flag:識藥考過',need:'戶籍＋識藥考試',condNeed:()=>[!Cond.ok('huji')&&'戶籍',!World.flag('識藥考過')&&'識藥考試'].filter(Boolean).join('＋'),perk:'可以轉職藥徒；學猿攀步、百草拳'},
  {name:'坐堂',c:120,need:'藥行貢獻 120',fen:10,perk:'在藥行買蘊靈丹九折'},
  {name:'掌櫃',cond:'flag:楚家案結｜flag:白馬支線結',need:'做完楚家案或白馬藥行支線',fen:50,perk:'在藥行買蘊靈丹八折',cap:1}],
 skill:{id:'辨藥',name:'辨藥',desc:'看穿丹藥和藥材的真實品質、毒性、是不是殘次品；在藥鋪看貨時自動生效。',uses:[99]},
 gear:['yhcs'],
 arts:[{art:'猿攀步',r:1},{art:'百草拳',r:1,c:20},{art:'青囊心法',r:2,c:60}],
 duty:{name:'搬藥點貨',desc:'每天到藥倉或藥行點一次貨',c:1,menu:1},
 rules:[['賣假藥（殘次品要標明）','扣份例、逐出'],['管制丹藥私賣到城鎮','送官'],['通敵','逐出、送官']],
 betray:{do:['賣假藥害死人','通敵'],txt:'逐出、送官；藥價對你翻倍。'},
 disc:(s,shop,item,mem)=>{if(s.enemy)return 2;if(!mem)return 1;if(item=='yunling'){if(s.r>=3)return .8;if(s.r>=2)return .9}return 1}});

/* ── 叛門追捕隊 ── */
DB.enemy({id:'鐵衣追捕',name:'鐵衣司追捕隊',look:'cop',str:24,agi:18,hp:300,exp:600,skills:['e_cut','e_stab']});
DB.enemy({id:'苦覺武僧',name:'苦覺寺武僧',look:'hn',str:24,agi:16,hp:320,exp:600,skills:['e_hit','e_charge']});
DB.enemy({id:'山河追殺',name:'山河宗刀手',look:'gd',str:22,agi:20,hp:280,exp:600,skills:['e_cut','e_stab']});
DB.enemy({id:'礦幫打手',name:'礦幫打手',look:'m2',str:20,agi:12,hp:260,exp:500,skills:['e_hit']});

/* ── 每天的雜項檢查：轉職、藥童滿 10 天、勢力要用的臨時旗標 ── */
DB.hook('p1Check',()=>{const p=G.p,f=G.flags;f._交礦夠=(p.oreTotal||0)>=500||(p.ore2Total||0)>=100?1:0;f._交火=p.oreTotal||0;f._交赤=p.ore2Total||0;f._天賦=['str','agi','spi'].some(k=>Pl.base(k)>=14)?1:0;
 const s=Fac.st('藥幫');f._藥童滿十天=s&&Fac.member('藥幫')&&typeof P1C_yaoN=='function'&&P1C_yaoN()>=10?1:0;f._屬性夠=(p.str||0)>=8?1:0});
/* 戶籍：玉簡＋入籍（畫像一個月內，見設計書 1.4 共通流程） */
DB.hook('huji',async(where,fee)=>{if(G.p.id&&G.p.id!='流民'){await Dlg.line('書吏','你已經有戶籍了。');return}
 /* fee：州府請獨眼劉作保要多 1 兩（測試總表 29） */const c=typeof fee=='string'&&/^\d+$/.test(fee)?+fee:5000;
 if(G.p.money<c){await Dlg.line('書吏',c==5000?'五兩銀子，一文都不能少。':'錢不夠，一文都不能少。');return}G.p.money-=c;Inv.give('yujian',1,true);G.p.id=(typeof where=='string'?where:'青山城')+'戶籍';World.set('戶籍',1);World.set('戶籍日',G.cal.day);
 await Dlg.line('書吏','玉簡寫好了，名冊上也記了你。記住，一個月內來畫像存檔，不然籍貫作廢。');UI.hud()});
DB.hook('huaxiang',async()=>{if(!World.flag('戶籍')){await Dlg.line('畫師','先去戶房辦戶籍。');return}if(World.flag('畫像')){await Dlg.line('畫師','你的像早畫好了。');return}World.set('畫像',1);await Dlg.line('畫師','坐好，別動……行了。從今天起，你的籍貫算是落定了。')});
DB.on('day',d=>{if(!G||!World.flag('戶籍')||World.flag('畫像'))return;const d0=World.flag('戶籍日')||d;if(d-d0>30){World.set('戶籍',undefined);G.p.id='流民';UI.sysQueue('戶籍作廢','你沒有在一個月內畫像存檔，籍貫失效，又變回流民了。')}});

/* 舊存檔：鐵衣司拿掉「青山城捕頭」這一階（使用者 2026-12-08），職位序號往前挪：捕頭→九品、八品 3→2 */
DB.on('enter',()=>{if(!G||!G.flags||G.flags._鐵衣職位v2)return;G.flags._鐵衣職位v2=1;const s=G.fac&&G.fac['鐵衣司'];if(!s)return;
 if(s.r>=3)s.r-=1;else if(s.r==2)s.r=1;if(!s.left&&!s.enemy){World.set('職位:鐵衣司',DB.T.faction['鐵衣司'].ranks[s.r].name);Fac.sync()}});
