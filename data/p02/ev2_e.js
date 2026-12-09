'use strict';
/* ═══ 第 2 期新勢力：大衍劍宗、觀星書院雲紋分院、羅漢寺（設計書 2.4.1～2.4.3） ═══
   勢力本身用 js/sys/faction.js（Fac）；勢力主線用第 1 期 ev_e.js 的 E5.N／e5next（kind:'fac'）。台詞全部原創。
   三個勢力都只能在第 2 期加入（入門對話先看 flag:第1期結束；地圖 B 的山門也鎖在第 2 期）。

   【勢力 id】大衍劍宗（劍客，劍功）、觀星書院（名稱「觀星書院雲紋分院」，童生，文功）、羅漢寺（狂僧，功德）
   【入門】
     大衍劍宗：大衍知客弟子（大衍山門）、聞人折／徐責罡的「門內事務」、外務堂名冊 → 試劍三關（P2E04a 後逢初十、二十、三十）、劍資 2000 兩、礦奴路（寒鐵坑交滿 500 兩寒鐵）
     觀星書院：老門房（書院門房）、沈青梧的「門內事務」 → 旁聽（每月 30 兩）、春試（P2E04e 後逢初三、十八：筆試 10 題對 6／對策／射圃或護院十招；薦書免筆試、束脩 500 兩免射圃）
     羅漢寺：羅漢知客僧（羅漢山門）、戒殊的「門內事務」 → 掛單（力量 40 或金鐘體、八品以上、善惡 ≥ −100）；持掛單牒＝路線乙（免苦役）
   【練級點】（DB.map 合併 points）
     大衍：劍爐（鍛劍出力）、寒鐵坑一層（交寒鐵）、劍冢（悟劍 ×1.5，每天 2 時辰，內門以上）、演劍坪（切磋每天 3 場、晨練點名）、木人劍陣、藏劍閣、外務堂
     觀星：藏書樓一～五層（讀書 Idle kind:'read'；一層抄書）、碑廊（悟字 ×1.3，每天 2 時辰）、觀星台（夜修）、射圃、講堂（晨讀點名）、明倫堂（月考）
     羅漢：火工院（苦役）、十八銅人巷一～十（闖關；一段可挨打練功）、羅漢鐘樓（晨鐘）、羅漢大雄寶殿（念經、功德箱、早課）、
           羅漢藏經閣一層（誦經：羅漢普渡經 +20%）、寺產礦洞一層（交赤銅）、羅漢堂演武場、達摩院（寺內藥房：培元丹）
   【勢力主線節點】
     大衍：P2F衍01 劍冢夜巡、P2F衍02 方芸的劍穗（＝支線 P2Q19）、P2F衍03 水麒麟洞名額、P2F衍04 洞中同門、P2F衍05 劍冢異動、P2F衍06 鐵料的去向
     觀星：P2F星01 經世派的帳、P2F星04 洞中密令、P2F星05 返程追責、P2F星06 院主的信
           （劇情線 2 同窗張寧、3 港口之辱：主線 B 的 P2E10 已經照書院弟子分支寫好，這裡不重做）
     羅漢：P2F羅01 戒海的考較（訪客，返程船上）、P2F羅02 掛單苦役、P2F羅03 十八銅人巷、P2F羅04 來路不明的真經、P2F羅05 戒海與覺明、
           P2F羅06 銀三與金六、P2F羅07 礦脈之爭（劇情線 5 銅九的倒數＝主線 C 的 X5）
   【本檔寫的旗標】
     大衍外門、大衍入門＝試劍｜後門｜礦奴、大衍交鐵（數字）、趙老栓閒話、方芸劍穗＝出頭｜勸忍｜告狀、鑄劍堂記恨、大衍名額＝比劍｜讓｜買｜輸｜無、
     名額:大衍劍宗、水麒麟洞名額＝大衍劍宗、方芸入洞、大衍賄賂、洞中同門＝救｜救敗｜自保、劍冢夜巡＝報長老｜跟蹤｜不管、柳十七傷、柳十七落網、
     寒蟬劍＝歸還｜玩家、大衍告發、大衍入股、大衍鐵料＝不知、大衍收徒（劇情給，本期沒有來源，見回報）、
     春試過、觀星派系＝經世｜清流｜中庸、經世派帳＝清流｜鐵衣司｜顧濰州｜燒、觀星劫殺、觀星密令＝拒｜假意、觀星告發、觀星頂罪、觀星追責＝人證｜推諉｜識破、
     觀星院主信＝應徵｜拒絕｜鐵衣司、觀星逐出、
     羅漢掛單、羅漢寺路線＝甲｜乙（和主線 B 同名）、掛單牒（同主線 B）、金鐘體＝有｜無、羅漢苦役天（數字）、苦役完成、銅人巷段（數字）、銅人巷六段、銅人巷出巷、
     銅人巷不敬、剃度、羅漢俗家、戒海考較＝過、羅漢功德預記、羅漢真經＝坦白｜奇遇｜獻經｜未察覺｜逃寺、苦覺寺結仇、首座點頭、首座許可、戒殊盯上、
     戒海求情＝保釋｜劫獄、銀三＝戒律院｜鐵衣司｜收買、羅漢內奸＝收買、羅漢礦脈＝爭｜調停｜鐵衣司、宗門好感:<勢力>（借主線 B 的 B2宗）
   【讀別人的旗標／效果】第1期結束、P2E04a／P2E04e／P2E08／P2E10／P2E11／P2E13 完成、掛單牒、羅漢寺路線、戒海＝平、救羅漢、掩飾投降、揭發投降、覺明＝下獄、
     金剛明王功持有者、P2Q20、柳十七落網、_入洞、造冊品級；效果 quota give、cave solo、bounty crime、ending P2S04／P2S05／P2S09、
     掛勾 B2宗、B2皇、d2HanChan、warp、work、train、facXXX；條件 cave、caveday、quota。
   【條件】（e2 開頭）e2品>=N（品級序號：下九品 1 … 下八品 4 … 下七品 7 … 上七品 9）、e2開山、e2春試、e2有名額、e2金鐘體、e2可入:勢力、e2今日:鍵、e2可修:功法 */

const E2E=(()=>{
const F=k=>World.flag(k),W=(k,v)=>World.set(k,v);
const member=f=>typeof Fac!='undefined'&&Fac.member(f);
const mp=(...ids)=>{for(const i of ids)if(typeof MAP!='undefined'&&MAP[i])return i;return undefined};
const IDS=['大衍劍宗','觀星書院','羅漢寺'];
const dom=()=>Clock.md(G.cal.day).d;
const mon=()=>Clock.md(G.cal.day).m;
const fmt=w=>Pl.fmtMoney(w||0);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* 地圖所在的區（往上找 par） */
const rg=id=>{let k=id,n=0;while(k&&MAP[k]&&!MAP[k].rg&&n++<6)k=MAP[k].par;return k&&MAP[k]?MAP[k].rg||'':''};
/* 品級序號：戰力評估和造冊取高的 */
const STEP=['不入品','下九品','中九品','上九品','下八品','中八品','上八品','下七品','中七品','上七品'];
function grade(){const r=Pl.rank();const g=r.k<=0?0:(r.k-1)*3+({下:1,中:2,上:3}[r.sub]||1);return Math.max(g,STEP.indexOf(F('造冊品級')||''))}
const hasQuota=()=>{try{if(typeof EvB2!='undefined'&&EvB2.quota())return true}catch(e){}return Inv.has('水麒麟洞通行牒')||!!F('水麒麟洞名額')||F('掛單牒')==1};
const askH=(title,max)=>{const H=[1,2,4,6].filter(h=>h<=max+1e-6);if(!H.length&&max>0.05)H.push(Math.round(max*10)/10);return UI.choose(title,H.map(h=>[`${h} 個時辰（現實約 ${Math.round(h*4)} 分鐘）`,h]))};
const art=o=>{if(!DB.T.art[o.id])DB.art(o)};
const item=o=>{if(!DB.T.item[o.id])DB.item(o)};
const enemy=o=>{if(!DB.T.enemy[o.id])DB.enemy(o)};
const battle=o=>{if(!DB.T.battle[o.id])DB.battle(o)};
const hook=(id,...a)=>{const f=DB.T.hook[id];return f?f(...a):undefined};

/* ════════ 條件 ════════ */
const cmp=(a,op,b)=>op=='>='?a>=b:op=='<='?a<=b:op=='>'?a>b:op=='<'?a<b:a==b;
Cond.add(/^e2品(>=|<=|=|>|<)(\d+)$/,m=>cmp(grade(),m[1],+m[2]));
Cond.add(/^e2開山$/,()=>Ev.isDone('P2E04a')&&[10,20,30].includes(dom()));
Cond.add(/^e2春試$/,()=>Ev.isDone('P2E04e')&&[3,18].includes(dom()));
Cond.add(/^e2有名額$/,()=>hasQuota());
Cond.add(/^e2金鐘體$/,()=>F('金鐘體')=='有');
Cond.add(/^e2可入:(.+)$/,m=>typeof Fac!='undefined'&&Fac.canJoin(m[1]).ok);
Cond.add(/^e2今日:(.+)$/,m=>F('e2日:'+m[1])==G.cal.day);
/* 主內功只能一門：兌換內功前先擋，免得貢獻扣了卻學不成 */
Cond.add(/^e2可修:(.+)$/,m=>{const d=DB.T.art[m[1]];if(!d||d.type!='內功'||d.multi)return true;const a=Arts.inner();return!a||a.id==m[1]||!!a.d.multi&&!Arts.list().some(x=>x.d.type=='內功'&&!x.d.multi)});

/* ════════ 物品 ════════ */
item({id:'大衍弟子服',name:'大衍弟子服',price:1500,desc:'大衍劍宗外門弟子的青衫，袖口繡一道劍紋。防禦 +4。辭別要交還。',eq:{slot:'armor',def:4}});
item({id:'書院襴衫',name:'書院襴衫',price:1200,desc:'觀星書院生員的白襴衫。防禦 +2、精神 +1。辭別要交還。',eq:{slot:'armor',def:2,spi:1}});
item({id:'羅漢僧衣',name:'羅漢僧衣',price:1500,desc:'羅漢寺外院武僧的赭色僧衣，布厚得像麻袋。防禦 +5。辭別要交還。',eq:{slot:'armor',def:5}});
item({id:'薦書',name:'薦書',price:0,desc:'六品以上官員或書院先生寫的薦書。憑書考觀星書院春試，免筆試。'});
item({id:'劫來的藥草',name:'劫來的藥草',unit:'包',price:20000,cat:'奇花異草',desc:'從洞裡散人身上劫來的奇花異草。藥鋪收，可是來路說不清。'});
item({id:'掛單牒',name:'羅漢寺掛單牒',price:0,desc:'戒海親筆的掛單牒。持牒免火工院苦役，直接闖十八銅人巷（羅漢寺路線乙）。'});
item({id:'寒蟬',name:'名劍「寒蟬」',price:0,desc:'大衍劍宗劍冢的名劍，劍身薄得能透光。二流輕劍：敏捷 +25、力量 +5、攻擊 60。照規矩要還給大衍劍宗；留著用，大衍劍宗就當你是同夥。',eq:{slot:'wield',str:5,agi:25,atk:60,look:'sword'}});/* 留下的寒蟬做成能裝備的二流劍（使用者 2026-12-09 D6） */

/* ════════ 招式、功法 ════════ */
S('k_e2qingfeng','青鋒劍',{t:'劍',pw:1.35,cd:1,fx:'slash',d:'大衍劍宗的入門劍法，劍走輕靈。'});
S('k_e2dayan','大衍劍',{t:'劍',pw:1.7,cd:2,fx:'slash',d:'大衍十三劍的起手式，劍勢一劍接一劍。'});
S('k_e2shisan','十三連劍',{t:'劍',pw:2.6,cd:3,qn:50,fx:'slash',d:'一回合三段攻擊，耗 50 氣血。'});
S('k_e2linghou','靈猴鬼步',{t:'身',kind:'buff',rg:[0,0],sh:'self',cd:6,fx:'gold',eff:[['evade',1,2],['haste',1,2]],d:'身形像猴子一樣忽左忽右，叫人抓不住。'});
S('k_e2jianxin','劍心通明',{t:'劍',kind:'buff',rg:[0,0],sh:'self',cd:4,fx:'gold',eff:[['focus',1,2],['might',1,1]],d:'劍客專屬：劍意凝在一點，下一擊更重、更準。'});
S('k_e2xingyi','星移步',{t:'身',kind:'buff',rg:[0,0],sh:'self',cd:6,fx:'gold',eff:[['haste',1,3]],d:'照星位挪步，一步比一步快。'});
S('k_e2chunqiu','春秋筆',{t:'劍',pw:1.6,cd:2,fx:'slash',d:'判官筆點、戳、勾，專找穴道。'});
S('k_e2dianxue','點穴',{t:'劍',pw:1.1,cd:4,qn:80,fx:'slash',eff:[['stun',1,1]],d:'定身一回合，耗 80 氣血。'});
S('k_e2tianluo','天羅索',{t:'暗',pw:1,cd:3,rg:[1,3],fx:'slash',eff:[['slow',.8,2]],d:'摻了赤金絲的絆索，纏上腿就拖慢對方。'});
S('k_e2zhengqi','正氣',{t:'內',kind:'buff',rg:[0,0],sh:'self',cd:6,fx:'gold',eff:[['guard',1,3]],d:'浩然正氣護身；邪術、役獸類的影響減半。'});
S('k_e2fumo','伏魔棍',{t:'棍',pw:1.6,cd:1,push:1,fx:'slash',d:'棍掃一片，力大勢沉。'});
S('k_e2bihu','壁虎遊牆',{t:'身',kind:'buff',rg:[0,0],sh:'self',cd:6,fx:'gold',eff:[['evade',1,3]],d:'貼牆遊走，身子像沒有重量。'});
S('k_e2jingang','大力金剛掌',{t:'掌',pw:1.9,cd:2,push:1,fx:'fist',d:'一掌推出，掌風像撞鐘。'});
S('k_e2pudu','普渡',{t:'內',kind:'buff',rg:[0,0],sh:'self',cd:8,fx:'gold',eff:[['regen',1,3],['guard',1,1]],d:'誦經一回合，氣血慢慢回轉；之後幾回合不宜再動招。'});
S('k_e2nuxiang','金剛怒相',{t:'內',kind:'buff',rg:[0,0],sh:'self',cd:6,qn:50,fx:'gold',eff:[['might',1,5],['guard',1,5]],d:'狂僧專屬：耗 50 氣血，5 回合內力量 +20%、物理傷害減輕。'});

art({id:'鍛劍訣',name:'鍛劍訣',tier:'三流',type:'內功',req:'str>=10',boost:{both:[3,6,12,18,25]},qi:[10,20,40,60,100],qi0:5,desc:'大衍劍宗外門的內功，打鐵時的吐納法。劍功換。'});
art({id:'青鋒劍法',name:'青鋒劍法',tier:'不入流',type:'武技',sub:'劍',req:'agi>=8',boost:{agi:[3,6,9,12,20]},skill:'k_e2qingfeng',desc:'大衍劍宗的入門劍法，外門弟子配發。練到融會貫通才能升內門。'});
art({id:'大衍十三劍',name:'大衍十三劍',tier:'二流',type:'武技',sub:'劍',req:'agi>=30',boost:{both:[5,10,15,20,30]},skill:'k_e2dayan',skills:[[3,'k_e2shisan']],desc:'大衍劍宗內門劍法（要青鋒劍法融會貫通）。爐火純青得「十三連劍」：一回合三段攻擊，耗 50 氣血。'});
art({id:'靈猴鬼步',name:'靈猴鬼步',tier:'二流',type:'身法',req:'agi>=35',boost:{agi:[6,12,24,36,60]},skill:'k_e2linghou',desc:'大衍劍宗內門身法。'});
art({id:'通明心法',name:'通明心法',tier:'二流',type:'內功',sub:'精神類',spirit:1,multi:1,req:'spi>=20',boost:{spi:[5,10,15,25,40]},desc:'大衍劍宗的精神輔助內功，可以和主修內功一起修。'});
art({id:'大衍劍經',name:'大衍劍經',tier:'二流',type:'內功',req:'str>=30,agi>=30',boost:{both:[10,20,40,60,90]},qi:[30,60,100,150,250],qi0:20,desc:'大衍劍宗真傳內功。'});
art({id:'觀星養神篇',name:'觀星養神篇',tier:'三流',type:'內功',sub:'精神類',spirit:1,multi:1,req:'spi>=12',boost:{spi:[3,6,10,15,20]},desc:'觀星書院的精神類觀想法，附生配發。可以和主修內功一起修。'});
art({id:'浩然正氣訣',name:'浩然正氣訣',tier:'二流',type:'內功',req:'spi>=25,str>=15',boost:{both:[8,16,35,55,85]},qi:[30,60,100,150,250],qi0:15,skills:[[3,'k_e2zhengqi']],desc:'觀星書院廩生才能學的內功。爐火純青得「正氣」：邪教獻祭、役獸類技能的影響減半。'});
art({id:'星移步',name:'星移步',tier:'二流',type:'身法',req:'agi>=25',boost:{agi:[5,10,20,30,50]},skill:'k_e2xingyi',desc:'觀星書院的身法。'});
art({id:'春秋筆',name:'春秋筆',tier:'二流',type:'武技',sub:'判官筆',req:'agi>=30,spi>=30',boost:{both:[4,8,14,20,30]},skill:'k_e2chunqiu',skills:[[4,'k_e2dianxue']],desc:'觀星書院的判官筆法。登堂入室得「點穴」：定身 1 回合，耗 80 氣血。'});
art({id:'天羅索',name:'天羅索',tier:'三流',type:'武技',sub:'暗器',req:'agi>=20',boost:{agi:[3,6,9,12,20]},skill:'k_e2tianluo',desc:'秘傳的絆馬索手法，索中摻赤金，能斷七品的腿。只在顧濰州一派私下傳授。'});
art({id:'鐵頭功',name:'鐵頭功',tier:'三流',type:'外功',req:'str>=20',desc:'羅漢寺外功。頭部受擊傷害 −10／20／30／40／50%；爐火純青時，弩箭只入半個箭頭（減傷之後的期數接上戰鬥）。'});
art({id:'鐵襠功',name:'鐵襠功',tier:'三流',type:'外功',req:'str>=20',desc:'羅漢寺外功。要害受擊傷害 −10／20／30／40／50%（減傷之後的期數接上戰鬥）。'});
art({id:'伏魔棍法',name:'伏魔棍法',tier:'三流',type:'武技',sub:'棍',req:'str>=25',boost:{str:[6,12,24,36,50]},skill:'k_e2fumo',desc:'羅漢寺外院武僧的棍法。'});
art({id:'壁虎遊牆功',name:'壁虎遊牆功',tier:'二流',type:'身法',req:'agi>=30',boost:{agi:[4,8,16,24,40]},skill:'k_e2bihu',desc:'羅漢寺的身法，可以貼著牆面走。'});
art({id:'大力金剛掌',name:'大力金剛掌',tier:'二流',type:'武技',sub:'掌',req:'str>=35',boost:{str:[5,10,24,36,55]},skill:'k_e2jingang',desc:'羅漢堂的掌法。'});
art({id:'羅漢普渡經',name:'羅漢普渡經',tier:'二流',type:'內功',req:'str>=30,spi>=15',boost:{both:[10,20,40,60,90]},qi:[30,60,100,150,250],qi0:20,skills:[[3,'k_e2pudu']],desc:'羅漢堂的內功。爐火純青得「普渡」。在藏經閣誦經，經驗 +20%。'});
art({id:'金鐘罩',name:'金鐘罩',tier:'二流',type:'外功',req:'flag:金鐘體=有',desc:'只有金鐘體才練得成。物理傷害 −10／20／30／40／50%；爐火純青能擋七品全力一擊，但鶴嘴鋤的鑿擊無視其中一半（減傷之後的期數接上戰鬥）。'});

/* ════════ 敵人、戰鬥 ════════ */
enemy({id:'e2內門師兄',name:'內門師兄韓慎',look:'gd',lv:36,str:52,agi:58,spi:15,hp:900,skills:['e_stab','e_cut']});
enemy({id:'e2比劍',name:'外門師兄秦鋒',look:'gd',lv:37,str:55,agi:60,spi:16,hp:1000,skills:['e_stab','e_cut','e_sweep']});
enemy({id:'e2觀星伏擊',name:'觀星書院弟子',look:'m2',lv:38,str:52,agi:42,spi:20,hp:850,skills:['e_web','e_stab']});
enemy({id:'e2書院護院',name:'書院護院',look:'gd',lv:22,str:34,agi:30,spi:8,hp:420,skills:['e_hit','e_sweep']});
enemy({id:'e2銀三',name:'灰衣僧',look:'hn',lv:40,str:60,agi:55,spi:18,hp:1300,skills:['e_palm','e_charge']});
enemy({id:'e2慧石',name:'慧石',look:'慧石',lv:38,str:64,agi:39,spi:25,hp:1500,armor:30,skills:['e_hit','e_charge']});
enemy({id:'e2羅漢武僧',name:'羅漢堂武僧',look:'hn',lv:42,str:65,agi:40,spi:15,hp:1200,exp:3000,skills:['e_hit','e_palm','e_charge']});
enemy({id:'e2大衍追劍',name:'大衍劍宗追劍弟子',look:'gd',lv:40,str:55,agi:62,spi:16,hp:1000,exp:3000,skills:['e_stab','e_cut']});
enemy({id:'e2書院追索',name:'觀星書院護院',look:'gd',lv:36,str:50,agi:45,spi:15,hp:900,exp:2500,skills:['e_hit','e_web']});
if(!DB.T.enemy['柳十七'])DB.enemy({id:'柳十七',name:'柳十七',look:'書生2',lv:42,str:58,agi:66,spi:24,hp:1500,exp:7500,skills:['e_stab','e_cut','e_charge'],boss:1});
const MUREN=DB.T.enemy['劍陣木人']?'劍陣木人':'e2內門師兄';
battle({id:'e2_木人劍陣',title:'試劍第二關：木人劍陣（撐過時限）',enemies:[MUREN,MUREN,MUREN],mod:.6,survive:60,lethal:false,flee:false,lose:'call e2eNoop',loseText:'木人一劍橫掃，你被掃出了陣外。'});
battle({id:'e2_書院護院',title:'春試射圃：和書院護院過十招',enemies:['e2書院護院'],survive:100,lethal:false,flee:false,lose:'call e2eNoop',loseText:'護院一拳把你推出了圈子。'});
battle({id:'e2_內門師兄',title:'演劍坪：替方芸出頭',enemies:['e2內門師兄'],lethal:false,flee:false,lose:'call e2eNoop',loseText:'韓慎的劍尖點在你喉前一寸，收了回去。'});
battle({id:'e2_名額比劍',title:'宗門比劍：最後一個名額',enemies:['e2比劍'],lethal:false,flee:false,lose:'call e2eNoop',loseText:'你被逼下了比劍台。'});
battle({id:'e2_雪谷伏擊',title:'雪谷：觀星書院的絆馬索',enemies:['e2觀星伏擊','e2觀星伏擊'],mod:.85,lethal:false,flee:true,lose:'call e2eNoop',loseText:'你被絆倒在雪裡，等爬起來，人已經走了。'});
battle({id:'e2_銀三',title:'千佛市暗巷：送信的灰衣僧',enemies:['e2銀三'],lethal:false,flee:true,lose:'call e2eNoop',loseText:'灰衣僧翻過屋脊，不見了。'});
battle({id:'e2_慧石三招',title:'甲板上：和慧石過三招（撐過時限）',enemies:['e2慧石'],survive:30,lethal:false,flee:false,lose:'call e2eNoop',loseText:'慧石一拳把你打得坐倒在甲板上，自己哈哈大笑。'});
battle({id:'e2_逃寺',title:'羅漢寺：打出山門',enemies:[0,0].map(()=>Object.assign({},DB.T.enemy['e2羅漢武僧'],{str:52,agi:32,hp:900})),lethal:false,flee:false,lose:'call e2eNoop',loseText:'羅漢堂的武僧把你按在了山門前的石階上。'});

/* ════════ 勢力資料 ════════ */
DB.faction({id:'大衍劍宗',name:'大衍劍宗',job:'劍客',kind:'二流',cname:'劍功',master:'聞人折',hall:'大衍殿',joinDialog:'d_e2_join衍',jobRank:1,
 ranks:[{name:'雜役弟子',pay:1000,perk:'月錢 1 兩；可下寒鐵坑挖礦，交寒鐵換劍功（每 100 兩寒鐵 5 劍功）'},
  {name:'外門弟子',cond:'flag:大衍外門',need:'通過試劍三關，或在寒鐵坑交滿 500 兩寒鐵（礦奴路）',pay:3000,give:['大衍弟子服'],arts:['青鋒劍法'],perk:'月錢 3 兩；青鋒劍法、弟子服；可學三流功法；10 級可轉職劍客'},
  {name:'內門弟子',c:1000,cond:'e2品>=1,artr:青鋒劍法>=2',need:'劍功 1000＋九品＋青鋒劍法融會貫通',pay:10000,perk:'月錢 10 兩；可學二流武技；可進劍冢外圍、內門劍廬（劍冢悟劍）'},
  {name:'真傳弟子',c:5000,cond:'e2品>=7,flag:大衍收徒',need:'劍功 5000＋七品＋長老收徒',pay:10000,perk:'每月 2 顆蘊靈丹；可學大衍劍經；可進劍冢內層'},
  {name:'執事',c:10000,cond:'e2品>=9',need:'劍功 10000＋上七品',pay:10000,perk:'管一堂事務',cap:1},
  {name:'長老',cond:'flag:第3期結束',need:'六品（本期不可達）'}],
 skill:{id:'劍心通明',name:'劍心通明',desc:'戰鬥招式「劍心通明」：劍意凝在一點，下一擊更重。九品起每天可以主動開「劍鳴」1 次：之後 5 個時辰練劍法熟練度 ×2；七品起每天 2 次。',uses:[2],act:'call e2eJianming'},
 battle:['k_e2jianxin'],
 gear:['大衍弟子服'],
 arts:[{art:'青鋒劍法',r:0,c:50},{art:'鍛劍訣',r:1,c:150,cond:'e2可修:鍛劍訣',need:'沒在修別的主內功'},{art:'大衍十三劍',r:2,c:600,cond:'artr:青鋒劍法>=2',need:'青鋒劍法融會貫通'},
  {art:'靈猴鬼步',r:2,c:600},{art:'通明心法',r:2,c:400},{art:'大衍劍經',r:3,c:1500,cond:'e2可修:大衍劍經',need:'沒在修別的主內功'}],
 duty:{name:'晨練點名',desc:'每天到演劍坪晨練點名',c:2,fav:1,menu:1},
 rules:[['私售宗門鐵料','初犯罰劍功 500，再犯逐出'],['同門相殘致死','廢功、逐出，交官府'],['帶劍出劍冢','押戒劍堂面壁 10 天'],['外務弟子（有官身）每月沒回宗一次','降一級']],
 betray:{do:['私吞劍冢名劍','再犯私售鐵料'],hunt:'e2大衍追劍',txt:'大衍劍宗把你的名字刻上戒劍堂的石壁；劍冢守劍派下山追劍，每 10 天一支追捕隊。'}});
DB.faction({id:'觀星書院',name:'觀星書院雲紋分院',job:'童生',kind:'二流',cname:'文功',master:'沈青梧',hall:'明倫堂',joinDialog:'d_e2_join星',jobRank:1,
 ranks:[{name:'旁聽生',perk:'每月初一繳 30 兩；只能進講堂、藏書樓一層'},
  {name:'附生',cond:'flag:春試過',need:'通過春試',pay:2000,give:['書院襴衫'],arts:['觀星養神篇'],perk:'月錢 2 兩；藏書樓一、二層；觀星養神篇；10 級可轉職童生'},
  {name:'增生',c:800,cond:'e2品>=1',need:'文功 800＋九品',pay:2000,perk:'藏書樓三層；可學二流武技'},
  {name:'廩生',c:3000,cond:'e2品>=4',need:'文功 3000＋八品',pay:2000,perk:'每月 1 顆蘊靈丹；可學浩然正氣訣'},
  {name:'講郎',c:8000,cond:'e2品>=7',need:'文功 8000＋七品',pay:2000,perk:'月錢 2 兩',cap:1},
  {name:'先生',cond:'flag:第3期結束',need:'六品（本期不可達）'}],
 skill:{id:'書中自有',name:'書中自有',desc:'能進藏書樓四、五層讀中階書籍（倍率 3）；第一次讀的書，前 2 輪經驗 ×2。',uses:[99]},
 gear:['書院襴衫'],
 arts:[{art:'觀星養神篇',r:1},{art:'星移步',r:2,c:300},{art:'春秋筆',r:2,c:500},{art:'浩然正氣訣',r:3,c:800,cond:'e2可修:浩然正氣訣',need:'沒在修別的主內功'}],
 duty:{name:'晨讀點名',desc:'每天到講堂晨讀點名',c:2,fav:1,menu:1},
 rules:[['頂撞先生','罰文功 300；當眾頂撞，罰跪碑廊一夜'],['同門私鬥','雙方各罰文功 500'],['士子不跪衙差只在國子監轄地與書院內有效','在外面見官要禮讓'],['洩漏書院內務','逐出，追回所學']],
 betray:{do:['洩漏書院內務'],hunt:'e2書院追索',txt:'觀星書院把你逐出門牆，派護院追回所學。'}});
DB.faction({id:'羅漢寺',name:'羅漢寺',job:'狂僧',kind:'一流',cname:'功德',master:'戒殊',hall:'羅漢大雄寶殿',joinDialog:'d_e2_join羅',jobRank:1,
 ranks:[{name:'火工僧',perk:'掛單：食宿；可下寺產礦洞一層；火工院苦役 7 天後闖十八銅人巷'},
  {name:'武僧（外院）',cond:'flag:銅人巷六段',need:'十八銅人巷撐到第 6 段',pay:5000,give:['羅漢僧衣'],arts:['伏魔棍法'],perk:'月錢 5 兩；伏魔棍法、僧衣；可學三流外功；10 級可轉職狂僧'},
  {name:'羅漢堂弟子（內院）',c:1500,cond:'flag:銅人巷出巷',need:'十八銅人巷出巷＋功德 1500',pay:5000,perk:'可學二流功法；每月領 1 顆培元丹（扣功德 100）'},
  {name:'達摩院／戒律院弟子（真傳）',c:8000,cond:'e2品>=7,flag:首座點頭,!flag:羅漢俗家',need:'功德 8000＋七品＋首座點頭（俗家弟子不能升）',pay:5000,perk:'可申請學金剛明王功'},
  {name:'執事僧',c:15000,cond:'e2品>=9,!flag:羅漢俗家',need:'功德 15000＋上七品',pay:5000,perk:'管一院雜務',cap:1},
  {name:'首座、長老',cond:'flag:第3期結束',need:'六品（本期不可達）'}],
 skill:{id:'金剛怒相',name:'金剛怒相',desc:'戰鬥招式「金剛怒相」：耗 50 氣血，5 回合內力量 +20%、受到的物理傷害減輕。每天 2 次；七品起每天 3 次。',uses:[2]},
 battle:['k_e2nuxiang'],
 gear:['羅漢僧衣'],
 arts:[{art:'鐵頭功',r:1,c:100},{art:'鐵襠功',r:1,c:100},{art:'伏魔棍法',r:1},{art:'金鐘罩',r:1,c:300,cond:'flag:金鐘體=有',need:'金鐘體'},
  {art:'壁虎遊牆功',r:2,c:500},{art:'大力金剛掌',r:2,c:600},{art:'羅漢普渡經',r:2,c:800,cond:'e2可修:羅漢普渡經',need:'沒在修別的主內功'},
  {art:'金剛明王功',r:3,c:2000,cond:'flag:首座許可,!flag:羅漢俗家,e2可修:金剛明王功',need:'首座許可（俗家不能學；沒在修別的主內功）'}],
 duty:{name:'早課',desc:'每天到大雄寶殿做早課',c:2,fav:1,menu:1},
 rules:[['寺內殺人','廢功逐出'],['寺外殺人不是降魔（對方善惡 −200 以下或通緝犯才算）','罰功德 1000、面壁 15 天'],['飲酒食肉','罰功德 200（狂僧每月可破戒一次）'],['私吞寺產礦料','逐出'],['外功外傳','廢功'],['叛寺、通敵','押後山塔林永鎮']],
 betray:{do:['叛寺','通敵','盜經'],hunt:'e2羅漢武僧',txt:'羅漢寺發下追緝令，羅漢堂的武僧下山拿人。'}});
/* 四大一流的人不入大衍劍宗（設計書 2.4.1 入門條件） */
Fac.PAR.狂僧=Object.assign(Fac.PAR.狂僧||{},{大衍劍宗:0});

/* ════════ 共用掛勾 ════════ */
DB.hook('e2eNoop',()=>{});
DB.hook('e2eMark',k=>{W('e2日:'+k,G.cal.day)});
DB.hook('e2eWhy',async id=>{const c=Fac.canJoin(id);await Dlg.line('旁白',c.why||'現在不能加入。')});
/* 宗門好感（借主線 B 的 B2宗；沒有就記旗標） */
DB.hook('e2eRep',(f,n)=>{n=+n||0;if(DB.T.hook.B2宗)return DB.T.hook.B2宗(f,n);const k='宗門好感:'+f;W(k,(+F(k)||0)+n);if(f=='羅漢寺')UI.toast(`${f} 好感 ${n>0?'+':''}${n}`)});
DB.hook('e2ePrince',n=>{n=+n||0;if(DB.T.hook.B2皇)return DB.T.hook.B2皇(n);World.addFav('趙征',n)});
DB.hook('e2eSetRank',(id,r)=>{if(member(id)&&Fac.rank(id)<+r)Fac.setRank(id,+r)});
/* 水麒麟洞名額（系統代理的 quota give；另記名額來源） */
DB.hook('e2eQuota',async src=>{await Fx.run('quota give 大衍劍宗');W('名額:大衍劍宗',src||1);W('水麒麟洞名額','大衍劍宗');UI.sysPop('水麒麟洞名額','大衍劍宗的名額。通行牒上登記了你的姓名、所屬和品級。')});
DB.hook('e2eToYunwen',async()=>{const m=mp('雲紋省府街','行宮庭院','港口棧橋');if(!m){UI.toast('（雲紋省府的地圖還沒開放）');return}await Fx.run('fade 亭江城上船，長河換馬車。到雲紋省府時，行宮的旗子已經掛出來了。');await hook('warp',m,600)});

/* ════════ 大衍劍宗：交寒鐵、劍爐、劍冢、切磋、劍鳴 ════════ */
DB.hook('e2eHantie',async()=>{if(!member('大衍劍宗')){await Dlg.line('趙老栓','宗門的寒鐵只收本門弟子交的。');return}
 const n=Inv.count('寒鐵');if(n<10){await Dlg.line('趙老栓','不夠十兩就別來湊數。寒鐵要一筐一筐地交。');return}
 const prev=+F('大衍交鐵')||0,tot=prev+n;Inv.take('寒鐵',n);W('大衍交鐵',tot);const c=Math.floor(tot/100)*5-Math.floor(prev/100)*5;
 if(c)Fac.addC('大衍劍宗',c,'交寒鐵');UI.toast(`交了 ${n} 兩寒鐵（累計 ${tot} 兩；每 100 兩 5 劍功）`,'gold');
 if(tot>=500&&!F('大衍外門')){W('大衍外門',1);await Dlg.line('趙老栓','五百兩了。……行，你這手是真能吃苦。我去外務堂給你報上去，免考，列外門。');if(Fac.rank('大衍劍宗')<1)Fac.setRank('大衍劍宗',1);setTimeout(()=>Fac.checkJob(),600)}});
DB.work({id:'e2鍛劍',name:'劍爐鍛劍',rate:.8,cap:4,fac:'大衍劍宗',c:10,req:'fac:大衍劍宗',reqMsg:'劍爐只給本門弟子用。',fav:['徐責罡',1],fx:'call e2eForgeFx'});
DB.hook('e2eForgeFx',()=>{const L=Arts.list().filter(a=>a.d.sub=='劍'&&a.d.type=='武技').sort((a,b)=>b.s.r-a.s.r);if(L[0]){Arts.gain(L[0].id,5);}});
DB.hook('e2eWujian',async()=>{if(Idle.on)return;if(Fac.rank('大衍劍宗')<2){UI.toast('劍冢悟劍要內門弟子以上');return}
 const L=Arts.list().filter(a=>a.d.sub=='劍'&&a.d.type!='內功');if(!L.length){UI.toast('你沒有劍法可以悟');return}
 const used=G.daily.e2劍冢||0,left=2*Idle.SH-used;if(left<=6){UI.toast('今天在劍冢悟劍已經滿 2 個時辰');return}
 const id=L.length==1?L[0].id:await UI.choose('悟哪一門劍法？',L.map(a=>[`${a.d.name}（${a.realmName}）`,a.id]));if(!id)return;
 const h=await askH('劍冢悟劍：劍法熟練度 ×1.5（不給等級經驗；每天最多 2 個時辰）',left/Idle.SH);if(!h)return;
 if(Idle.start({kind:'skill',art:id,room:'木人巷',min:h*Idle.SH,title:'劍冢悟劍'}))G.daily.e2劍冢=used+h*Idle.SH});
DB.hook('e2eSpar',async()=>{if(!member('大衍劍宗')){UI.toast('演劍坪上的弟子：「外人別上坪。」');return}if(Idle.on)return;
 const n=G.daily.e2切磋||0;if(n>=3){UI.toast('今天已經切磋了 3 場');return}
 const s=Math.max(10,Math.round(Pl.st('str')*.85)),a=Math.max(10,Math.round(Pl.st('agi')*.85));
 const foe={id:'e2切磋',name:'大衍同門',look:'gd',lv:G.p.lv,str:s,agi:a,spi:12,hp:s*11+a*2,skills:['e_stab','e_cut'],xh:.15};
 G.daily.e2切磋=n+1;const r=await Fight.start({id:'e2切磋',title:`演劍坪切磋（今天第 ${n+1}／3 場）`,enemies:[foe],lethal:false,flee:true,noQuick:1,lose:'call e2eNoop',loseText:'同門的木劍拍在你肩上：「承讓。」'});
 if(r.win)Fac.addC('大衍劍宗',10,'演劍坪切磋')});
DB.hook('e2eJianming',()=>{if(!Fac.hasSkill('劍心通明')){UI.toast('你不會劍心通明');return}const g=grade();if(g<1){UI.toast('九品起才能開「劍鳴」');return}
 const lim=g>=7?2:1,used=G.daily['sk_劍心通明']||0;if(used>=lim){UI.toast(`今天的劍鳴已經用了 ${used} 次（${g>=7?'七品':'九品'}每天 ${lim} 次）`);return}
 if(!Fac.useSkill('劍心通明'))return;G.p.e2劍鳴=G.t+5*Idle.SH;Snd.play('buff');UI.toast('劍鳴：之後 5 個時辰練劍法，熟練度 ×2','gold')});

/* ════════ 觀星書院：讀書、抄書、碑廊、觀星台、月考、春試 ════════ */
const BOOKS={1:['趙律輯要','千字蒙求','四方風物志'],2:['書院學規箋','兵略淺說','州府沿革考'],3:['歷代名臣傳','天元河水經注','礦冶雜錄'],4:['春秋經世論','星官圖說'],5:['國子監策論選','觀星院藏札']};
DB.hook('e2eRead',async n=>{n=+n||1;if(Idle.on)return;if(!member('觀星書院')&&!F('藏書樓高層可進')){UI.toast('看樓的書吏：「藏書樓只給書院的人進。」');return}
 const tier=n>=4?Recite.TIER.中階:Recite.TIER.入門;const R=G.p.e2books||(G.p.e2books={});
 const b=await UI.choose(`藏書樓${'一二三四五'[n-1]}層：選一本書（每時辰經驗約 ${Recite.perHour(tier,true)}）`,BOOKS[n].map(x=>[`《${x}》${R[x]?'':'（沒讀過）'}`,x]));if(!b)return;
 const h=await askH(`讀《${b}》多久？（每輪體力 −20）`,6);if(!h)return;const first=!R[b];
 if(Idle.start({kind:'read',tier,hall:true,book:b,min:h*Idle.SH,title:`讀書：《${b}》`})){R[b]=1;if(first&&Fac.hasSkill('書中自有')){G.idle.e2first=4;UI.toast('書中自有：第一次讀這本書，前 2 輪經驗 ×2','gold')}}});
DB.work({id:'e2抄書',name:'藏書樓抄書',rate:.3,cap:4,fac:'觀星書院',c:10,req:'fac:觀星書院',reqMsg:'抄書是書院的差事，外人不能接。'});
DB.hook('e2eBeilang',async()=>{if(Idle.on)return;if(!member('觀星書院')){UI.toast('碑廊悟字是書院弟子的功課');return}
 const L=Arts.list().filter(a=>a.d.type=='武技');if(!L.length){UI.toast('你沒有武技可以悟');return}
 const used=G.daily.e2碑廊||0,left=2*Idle.SH-used;if(left<=6){UI.toast('今天在碑廊悟字已經滿 2 個時辰');return}
 const id=L.length==1?L[0].id:await UI.choose('對著碑上的字，悟哪一門武技？',L.map(a=>[`${a.d.name}（${a.realmName}）`,a.id]));if(!id)return;
 const h=await askH('碑廊悟字：武技熟練度 ×1.3（不給等級經驗；每天最多 2 個時辰）',left/Idle.SH);if(!h)return;
 if(Idle.start({kind:'skill',art:id,room:'演武場',min:h*Idle.SH,title:'碑廊悟字'})){G.idle.e2k='碑廊';G.daily.e2碑廊=used+h*Idle.SH}});
DB.hook('e2eStar',async()=>{if(Idle.on)return;if(!member('觀星書院')){UI.toast('觀星台只給書院弟子用');return}if(!Clock.isNight()){UI.toast('觀星夜修要等天黑（戌時 PM 07:00 以後）');return}
 const L=Arts.list().filter(a=>a.d.spirit&&a.d.type=='內功');if(!L.length){UI.toast('要先學一門精神類內功（例如觀星養神篇）');return}
 const id=L.length==1?L[0].id:await UI.choose('修哪一門？',L.map(a=>[`${a.d.name}（${a.realmName}）`,a.id]));if(!id)return;
 const h=await askH('觀星台夜修：精神類內功每小時經驗 +2（夜間）',6);if(!h)return;
 if(Idle.start({kind:'inner',art:id,min:h*Idle.SH,title:'觀星台夜修'}))G.idle.e2k='觀星'});
DB.hook('e2eMonthly',async()=>{if(Fac.rank('觀星書院')<1){UI.toast('月考只給附生以上');return}const m=mon();if(+F('e2月考')==m){UI.toast('這個月已經考過了');return}
 W('e2月考',m);const reads=(G.p.reads||0)-(+F('e2月考讀')||0);W('e2月考讀',G.p.reads||0);
 const sc=Math.round(Pl.st('spi')*1.5+Math.min(20,reads)+Math.random()*30);const R=sc>=80?[1,300]:sc>=65?[2,200]:sc>=50?[3,100]:[0,0];
 Clock.advance(240,'月考');await UI.ask('明倫堂月考',`<p>這個月讀了 ${Math.max(0,reads)} 輪書。卷子批下來：${R[0]?`<b>第 ${R[0]} 名</b>，文功 +${R[1]}`:'沒進前三名'}。</p>`,[['好',1]]);
 if(R[1])Fac.addC('觀星書院',R[1],'月考第 '+R[0]+' 名')});
const QB=[['一兩銀子是多少文？',['一千文','一百文','一萬文']],['趙國管緝捕盜匪、江湖治安的衙門是？',['鐵衣司','國子監','吏部']],
 ['觀星書院的總院設在哪裡？',['京都','雲紋省府','長河州府']],['觀星書院歸哪個衙門統領？',['國子監','鐵衣司','戶部']],
 ['書院春試逢每月哪兩天舉行？',['初三、十八','初一、十五','初十、二十']],['書院旁聽生每月要繳多少錢？',['三十兩','三兩','三百兩']],
 ['同門私鬥，書院怎麼罰？',['雙方各罰文功五百','只罰先動手的人','不罰']],['頂撞先生，要罰文功多少？',['三百','五十','一千']],
 ['洩漏書院內務的下場是？',['逐出書院、追回所學','罰抄書十本','罰跪碑廊一夜']],['「士子不跪衙差」在哪裡才算數？',['國子監轄地與書院之內','全國各地','只在京都']],
 ['品級裡，最低的一品是？',['九品','一品','七品']],['武者要造冊定品級，最少要練過什麼？',['一門內功','一套刀法','一門身法']],
 ['早期一個人同時能修幾門主內功？',['一門','兩門','不限']],['一個時辰是多久？',['兩個小時','一個小時','半個小時']],
 ['辦好戶籍之後，多久內要去畫像存檔？',['一個月','一年','十天']],['辦一份戶籍要多少銀子？',['五兩','五十兩','五百文']],
 ['被列上「黑榜」的是什麼人？',['官府通緝的要犯','書院的劣等生','欠稅的商戶']],['鐵衣司捕快私通戎族，依律怎麼處置？',['抄家問斬','罰俸一個月','降一級']],
 ['礦幫幫規裡，把礦賣給外族的人會怎樣？',['處死','罰股','逐出']],['蘊靈丹為什麼只在州府買得到？',['它是管制丹藥','它太便宜，不值得運','只有州府有藥師']],
 ['服下培元丹之後要靜坐多久？',['三天','三個時辰','一個月']],['天下外功第一的宗門是？',['羅漢寺','觀星書院','大衍劍宗']],
 ['下面哪一個不是四大一流宗門？',['觀星書院','神宗','極焰劍府']],['苦覺寺逢每月哪兩天開山門？',['初一、十五','初三、十八','初十、二十']],
 ['大衍劍宗逢哪幾天開山收徒？',['初十、二十、三十','初一、十五','每天都收']],['水麒麟洞多少年開一次？',['八十年','十年','三百年']],
 ['用自由屬性點，精神最多能加到多少？',['三十','一百五十','十']],['附生比旁聽生多了什麼？',['正式學籍，可以轉職童生','可以進山長院','可以帶學生']],
 ['讀書和挖礦一樣，會給你什麼？',['等級經驗','銀子','礦石']],['藏書樓四、五層收的是什麼書？',['中階書籍','入門書籍','禁書']],
 ['依律，殺害良民會怎樣？',['上黑榜，全國通緝','罰錢了事','不予追究']],['有鐵衣司官身的人入了宗門，宗門會把他列為？',['外務弟子','真傳弟子','客卿長老']],
 ['外務弟子領宗門的賞賜，是？',['減半','加倍','照常']],['趙國北邊最大的外患是？',['戎族','南蠻','海寇']],
 ['書院弟子在城裡遇到捕快盤查，該怎麼做？',['配合盤查，有冤屈回書院稟明先生','亮出書院身份，拒絕盤查','動手把捕快打跑']],['抄一本書，書院給多少文功？',['二十','二百','二']],
 ['書院月考前三名，各得文功多少？',['三百、二百、一百','各五十','一千、五百、一百']],['精神不到多少，書院不收？',['十二','三十','五']],
 ['春試的射圃，要連射十箭中幾箭？',['五箭以上','十箭全中','一箭就行']],['誰的薦書可以免春試筆試？',['六品以上官員或書院先生','任何一個捕快','客棧掌櫃']]];
DB.hook('e2eWritten',async()=>{const Q=shuffle(QB).slice(0,10);let n=0;
 for(let i=0;i<10;i++){const q=Q[i];const o=shuffle(q[1].map((t,j)=>[t,j==0?'y':'n']));const v=await UI.choose(`筆試 第 ${i+1}／10 題：${q[0]}`,o);if(v=='y')n++}
 W('_e2筆試',n);await UI.ask('筆試',`<p>答對 <b>${n}</b>／10 題（要 6 題才過）。</p>`,[['好',1]])});
DB.hook('e2eArchery',async()=>{const p=Math.max(.25,Math.min(.92,.3+Pl.st('agi')*.006));let h=0;const L=[];
 for(let i=0;i<10;i++){const ok=Math.random()<p;if(ok)h++;L.push(ok?'中':'脫')}W('_e2射圃',h);Clock.advance(30,'射圃');
 await UI.ask('射圃',`<p>十箭：${L.join('、')}</p><p>中靶 <b>${h}</b> 箭（要 5 箭）。</p>`,[['好',1]])});
DB.hook('e2ePassSpring',()=>{W('春試過',1);if(!member('觀星書院')){if(!Fac.join('觀星書院'))return}if(Fac.rank('觀星書院')<1)Fac.setRank('觀星書院',1)});

/* ════════ 羅漢寺：苦役、銅人巷、鐘樓、念經、誦經、交赤銅、香油、藥房 ════════ */
DB.hook('e2eJzt',async()=>{if(F('金鐘體'))return;const y=Math.random()<.05;W('金鐘體',y?'有':'無');
 if(y)await UI.sys('知客僧按了按你的肩膀和脊梁，手忽然停住：「這身骨頭……是金鐘體！」（隱藏體質「金鐘體」：可入羅漢寺、可學金鐘罩）')});
DB.hook('e2eMeritPre',()=>{const v=+F('羅漢功德預記')||0;if(v&&member('羅漢寺')){Fac.addC('羅漢寺',v,'戒海預記的功德');W('羅漢功德預記',undefined)}});
DB.work({id:'e2苦役',name:'火工院苦役（挑水、劈柴）',rate:.6,cap:4,fac:'羅漢寺',c:1,req:'fac:羅漢寺',reqMsg:'了因：「先去山門掛單。」',fav:['了因',1],fx:'call e2eChoreFx'});
DB.hook('e2eChoreFx',()=>{const w=(G.daily.work||{})['e2苦役']||0;if(w>=2-1e-6&&!G.daily.e2苦役&&!F('苦役完成')){G.daily.e2苦役=1;const n=(+F('羅漢苦役天')||0)+1;W('羅漢苦役天',n);
 UI.toast(n>=7?'七天苦役做滿了：回火工院找了因':`苦役第 ${n} 天做完了（一天做滿 2 個時辰算一天，共 7 天）`,'gold')}});
DB.hook('e2eChoreSkip',async()=>{const d=+F('羅漢苦役天')||0,n=7-d;if(n<=0)return;
 const ok=await UI.ask('埋頭苦役',`<p>一口氣做完剩下的 ${n} 天苦役：遊戲時間跳過 ${n} 天，每天照四個時辰的苦役給經驗。</p><p class="mut">這幾天外面的事照常發生。</p>`,[['埋頭做',1],['算了',0]]);if(!ok)return;
 await Fx.run('fade 挑水、劈柴、敲鐘。日子一天一天過去。');Clock.skipTo(G.cal.day+n,5);Pl.gainExp(Pl.hourExp(2*n),'出力');W('羅漢苦役天',7);Fac.addC('羅漢寺',4*n,'苦役');World.addFav('了因',n);Pl.stamina(100);UI.toast('七天苦役做滿了：回火工院找了因','gold');UI.hud()});
DB.work({id:'e2挨打',name:'十八銅人巷挨打',rate:.7,cap:4,hp:.15,req:'facr:羅漢寺>=1',reqMsg:'武僧以上才能進銅人巷挨打練功。',fx:'call e2eBeatFx'});
DB.hook('e2eBeatFx',()=>{for(const a of Arts.list())if(a.d.type=='外功')Arts.gain(a.id,Arts.rate(a.id,'')*4);if(G.p.hp<Pl.hpMax()*.2)setTimeout(()=>Idle.stop('生命不到兩成，被抬出了銅人巷'),0)});
DB.work({id:'e2敲鐘',name:'敲晨鐘一百零八響',rate:.5,cap:1,fac:'羅漢寺',c:20,req:'fac:羅漢寺',reqMsg:'鐘樓的老僧：「寺裡的人才能敲鐘。」',fx:'call e2eBellFx'});
DB.hook('e2eBell',async()=>{const h=Clock.hour();if(h<3||h>=9){UI.toast('晨鐘在寅時 AM 03:00 到 AM 09:00 之間敲');return}await hook('work','e2敲鐘')});
DB.hook('e2eBellFx',()=>{const a=Arts.inner();if(a){Arts.gain(a.id,5);UI.toast(`一百零八響：${a.d.name} 經驗 +5`)}});
DB.hook('e2eChant',async()=>{if(Idle.on)return;if(!member('羅漢寺')){UI.toast('大殿裡的僧人：「掛了單再來做功課。」');return}
 const h=await askH(`大雄寶殿念經（每時辰經驗約 ${Recite.perHour(Recite.TIER.入門,true)}，附帶少量內功經驗）`,6);if(!h)return;
 Idle.start({kind:'chant',tier:Recite.TIER.入門,hall:true,book:'金剛經',min:h*Idle.SH,title:'大雄寶殿念經'})});
DB.hook('e2eSutra',async()=>{if(Idle.on)return;if(!member('羅漢寺')){UI.toast('看閣的武僧：「藏經閣只給寺內弟子。」');return}
 if(!G.p.arts['羅漢普渡經']){UI.toast('藏經閣誦經是修羅漢普渡經的（羅漢堂弟子功德 800 換）；念經請到大雄寶殿');return}
 const h=await askH('藏經閣誦經：羅漢普渡經經驗 +20%（算在每天的內功上限裡，不給等級經驗）',6);if(!h)return;
 if(Idle.start({kind:'inner',art:'羅漢普渡經',min:h*Idle.SH,title:'藏經閣誦經'}))G.idle.e2k='誦經'});
DB.hook('e2eChitong',async()=>{if(!member('羅漢寺')){UI.toast('看礦的武僧：「寺產礦只收寺裡的人交的。」');return}
 const n=Inv.count('赤銅');if(n<10){UI.toast('赤銅不夠十兩');return}const prev=+F('羅漢交銅')||0,tot=prev+n;Inv.take('赤銅',n);W('羅漢交銅',tot);
 const c=Math.floor(tot/100)*3-Math.floor(prev/100)*3;if(c)Fac.addC('羅漢寺',c,'交赤銅');UI.toast(`交了 ${n} 兩赤銅（累計 ${tot} 兩；每 100 兩 3 功德）`,'gold')});
DB.hook('e2eDonate',async()=>{if(!member('羅漢寺')){UI.toast('小沙彌：「施主的心意佛祖收下了。」（寺外的人捐香油不記功德）');return}
 const key='e2香油:'+mon(),done=+F(key)||0,left=500-done;if(left<=0){UI.toast('這個月捐香油的功德已經到上限（500）');return}
 const L=[['一百兩（功德 +10）',100],['五百兩（功德 +50）',500],['一千兩（功德 +100）',1000]].filter(x=>x[1]/10<=left).map(x=>[x[0],x[1],G.p.money<x[1]*1000]);
 const v=await UI.choose(`功德箱（這個月還能記 ${left} 功德）`,L);if(!v)return;if(G.p.money<v*1000){UI.toast('錢不夠');return}Pl.money(-v*1000);W(key,done+v/10);Fac.addC('羅漢寺',v/10,'香油錢')});
DB.hook('e2eBuyPill',async()=>{if(!member('羅漢寺')){UI.toast('藥房的老僧：「寺內藥房只賣給寺裡的人。」');return}
 const key='e2培元:'+mon(),n=+F(key)||0;if(n>=2){UI.toast('培元丹每月限買 2 顆');return}
 const ok=await UI.ask('寺內藥房',`<p>培元丹一顆 ${fmt(3000)}（外面藥鋪賣 ${fmt(5000)}）。這個月還能買 ${2-n} 顆。</p>`,[['買一顆',1],['算了',0]]);if(!ok)return;
 if(G.p.money<3000){UI.toast('錢不夠');return}Pl.money(-3000);Inv.give('peiyuan',1);W(key,n+1)});
/* 十八銅人巷：一段一段闖（每段地圖上的「銅人」）；第 6 段武僧、剃度；第 10 段出巷；倒下休養 3 天 */
DB.hook('e2eTongren',async n=>{n=+n||1;if(Idle.on)return;if(!member('羅漢寺')){UI.toast('羅漢堂的武僧攔住你：「寺外的人不能闖巷。」');return}
 if(!F('苦役完成')){UI.toast('先在火工院做完七天苦役（或持掛單牒入寺），才能闖銅人巷');return}
 const cur=+F('銅人巷段')||0;if(n<=cur){UI.toast(`第 ${n} 段已經闖過了`);return}if(n>cur+1){UI.toast(`要先闖過第 ${cur+1} 段`);return}
 const rest=+F('e2銅人休至')||0;if(G.cal.day<rest){UI.toast(`上次倒下的傷還沒養好（還要 ${rest-G.cal.day} 天）`);return}
 let mod=.8+.04*(n-1),pick=false;const cnt=n>=7?2:1;
 const L=[['硬扛（贏了外功熟練度大增）','hard']];if(Inv.pickMult()>0)L.push(['用鶴嘴鋤鑿銅人（有效，但會被記「不敬」）','pick']);L.push(['先不闖','no']);
 const c=await UI.choose(`十八銅人巷・第 ${n} 段（銅人 ${cnt} 具）`,L);if(!c||c=='no')return;pick=c=='pick';
 if(pick){mod*=.65;if(!F('銅人巷不敬')){W('銅人巷不敬',1);World.addFav('戒殊',-10);UI.toast('羅漢堂記你一筆「不敬」：師長好感 −10')}}
 const r=await Fight.start({id:'e2_銅人'+n,title:`十八銅人巷・第 ${n} 段`,enemies:Array(cnt).fill('銅人'),mod,lethal:false,flee:true,lose:'call e2eNoop',loseText:'銅人的拳頭砸在你胸口。醒來時，你已經被抬出了巷子。'});
 W('_勝',r.win?1:0);if(!r.win){if(!r.flee){W('e2銅人休至',G.cal.day+3);UI.toast('倒下了：休養 3 天再來')}return}
 W('銅人巷段',n);if(!pick)for(const a of Arts.list())if(a.d.type=='外功')Arts.gain(a.id,50*n);
 if(n==6&&!F('銅人巷六段')){W('銅人巷六段',1);if(Fac.rank('羅漢寺')<1)Fac.setRank('羅漢寺',1);await Dlg.run('d_e2_剃度');setTimeout(()=>Fac.checkJob(),600)}
 else if(n==10&&!F('銅人巷出巷')){W('銅人巷出巷',1);await UI.sys('你走出了十八銅人巷的第十段。巷口的老僧合十：「羅漢堂，有你一個位子了。」（功德 1500 就能申請羅漢堂弟子）')}
 else UI.toast(`第 ${n} 段過了。往前走，下一段的銅人在等你`,'gold')});
DB.hook('e2eTongSkip',()=>{if((+F('銅人巷段')||0)<2)W('銅人巷段',2)});
DB.hook('e2eTonsure',k=>{const s=Fac.st('羅漢寺');if(!s)return;s.monk=k=='出家'?'出家':'俗家';if(s.monk=='出家'){W('剃度',1);W('羅漢俗家',undefined)}else{W('羅漢俗家',1)}Fac.sync();UI.hud()});
DB.hook('e2eShouzuo',async()=>{if(F('羅漢俗家')){await Dlg.line('戒殊','俗家弟子，到羅漢堂為止。');return}
 const miss=[];if(Fac.contrib('羅漢寺')<8000)miss.push(`功德 ${Fac.contrib('羅漢寺')}/8000`);if(grade()<7)miss.push('七品');
 if(miss.length){await Dlg.line('戒殊',`還早。（還差：${miss.join('、')}）`);return}
 W('首座點頭',1);W('首座許可',1);await Dlg.line('戒殊','……你的功德、你的修為，戒律院都看在眼裡。去吧，真傳的位子給你；金剛明王功，可以申請了。')});

/* ════════ 每時辰：碑廊、觀星台、誦經的加成；書中自有；劍鳴 ════════ */
DB.on('hour',()=>{if(!G||!G.idle)return;const s=G.idle;
 if(s.kind=='read'&&s.e2first>0){s.e2first--;const x=Math.round(Recite.perHour(s.tier,s.hall)/2);Pl.gainExp(x,'讀書');s.g.exp+=x}
 if(s.e2k=='碑廊'&&s.art){const v=Arts.rate(s.art,'')*.1;Arts.gain(s.art,v);s.g.xp+=v}
 if(s.e2k=='觀星'&&s.art&&Clock.isNight()){Arts.gain(s.art,2);s.g.xp+=2}
 if(s.e2k=='誦經'&&s.art){const v=Arts.rate(s.art,s.room)*.2;Arts.gain(s.art,v);s.g.xp+=v}
 if((G.p.e2劍鳴||0)>G.t&&(s.kind=='skill'||s.kind=='outer')&&s.art&&(DB.T.art[s.art]||{}).sub=='劍'){const v=Arts.rate(s.art,s.room);Arts.gain(s.art,v);s.g.xp+=v}});

/* ════════ 每月：外務減半、回宗、配發丹藥、旁聽費、入股分紅 ════════ */
DB.on('month',()=>{if(!G||!G.fac)return;const L=[];
 const iron=member('鐵衣司');
 if(iron)for(const id of IDS){if(!member(id))continue;const d=DB.T.faction[id],r=d.ranks[Fac.rank(id)]||{};if(r.pay){const h=Math.floor(r.pay/2);G.p.money=Math.max(0,G.p.money-h);L.push(`${d.name}：你有鐵衣司官身，列為外務弟子，月錢減半（扣回 ${fmt(h)}）`)}}
 if(member('大衍劍宗')&&iron){const s=Fac.st('大衍劍宗'),last=+F('e2回宗日')||s.day;if(G.cal.day-last>30&&s.r>0){hook('e5demote','大衍劍宗',s.r-1);L.push('大衍劍宗：外務弟子一個月沒回宗，降一級')}}
 if(Fac.rank('大衍劍宗')>=3){const n=iron?1:2;Inv.give('yunling',n,true);L.push(`大衍劍宗真傳：蘊靈丹 ${n} 顆`)}
 if(Fac.rank('觀星書院')>=3){Inv.give('yunling',1,true);L.push('觀星書院廩生：蘊靈丹 1 顆')}
 if(member('觀星書院')&&Fac.rank('觀星書院')==0){if(G.p.money>=30000){G.p.money-=30000;L.push(`觀星書院旁聽費 ${fmt(30000)}`)}
  else{delete G.fac['觀星書院'];W('入門:觀星書院',undefined);W('職位:觀星書院',undefined);Fac.sync();L.push('觀星書院：旁聽費繳不出來，老門房把你的名字從名冊上劃掉了')}}
 if(Fac.rank('羅漢寺')>=2){Inv.give('peiyuan',1,true);Fac.st('羅漢寺').c=Math.max(0,Fac.contrib('羅漢寺')-100);L.push('羅漢堂弟子：培元丹 1 顆（扣功德 100）')}
 if(F('大衍入股')==1){G.p.money+=500000;L.push(`鑄劍堂分紅 ${fmt(500000)}`)}
 if(L.length)UI.sysQueue('每月結算（宗門）',L.join('\n'))});

/* ════════ 每天：洞中節點過期、假意答應的名單、帳本查出、杖傷 ════════ */
DB.on('day',d=>{if(!G)return;
 if(Ev.isDone('P2E11'))for(const id of['P2F衍04','P2F星04']){const s=G.ev[id],e=DB.T.event[id];if(e&&s&&(s.s=='待發生'||s.s=='預告'||s.s=='未到')&&member(e.fac)&&Ev.base(e)!=null)Ev.skip(id)}
 if(Ev.isDone('P2E11')&&F('觀星密令')=='假意'&&!F('觀星告發')){W('觀星告發',1);hook('e2eRep','清流派',30);UI.sysQueue('觀星書院','出洞之後，你把洞裡劫殺組的名單交給了鐵衣司。清流派的人私下向你點了點頭；經世派那邊，往後不會再把你當自己人。')}
 if(Ev.isDone('P2E13')&&F('經世派帳')=='鐵衣司'&&F('e2帳查')==null){const hit=Math.random()<.5;W('e2帳查',hit?1:0);
  if(hit&&member('觀星書院')){Fac.leave('觀星書院');W('觀星逐出',1);UI.sysQueue('觀星書院','顧濰州查出帳本是你交給鐵衣司的。洩漏書院內務——你被逐出了觀星書院。')}}
 const z=G.p.e2杖;if(z&&d>=z.until){G.p.hpx=(G.p.hpx||0)+z.n;delete G.p.e2杖;UI.toast('杖傷好了：生命上限恢復');UI.hud()}});
/* 入門時：外務弟子提示、大衍回宗起算、羅漢寺預記功德 */
DB.on('join',id=>{if(!IDS.includes(id))return;if(id=='大衍劍宗')W('e2回宗日',G.cal.day);if(id=='羅漢寺')setTimeout(()=>hook('e2eMeritPre'),300);
 if(member('鐵衣司'))UI.sysQueue(DB.T.faction[id].name,'你有鐵衣司官身，宗門把你列為「外務弟子」：月錢、賞賜減半。'+(id=='大衍劍宗'?'每個月至少回山一次，不然降一級。':''))});
/* 回大衍山一趟就算回宗 */
DB.on('enter',id=>{if(!G||!member('大衍劍宗'))return;const r=rg(id)||'';if(/^大衍/.test(r)||/^大衍/.test(id))W('e2回宗日',G.cal.day)});

/* ════════ 地圖互動點 ════════ */
const M=DB.map;
const fc=f=>'fac:'+f;
M({id:'劍爐',points:[{x:1000,label:'鍛劍（劍爐出力）',prop:'anvil',act:'call work e2鍛劍'}]});
M({id:'寒鐵坑一層',points:[{x:300,label:'交寒鐵（換劍功）',prop:'crate',act:'call e2eHantie'}]});
M({id:'劍冢',points:[{x:600,label:'悟劍（劍法 ×1.5，內門以上）',prop:'stele',act:'call e2eWujian'}]});
M({id:'演劍坪',points:[{x:400,label:'同門切磋（每天 3 場）',prop:'rack',act:'call e2eSpar'},{x:1200,label:'晨練點名（門內功課）',prop:'board',act:'call facDuty 大衍劍宗',cond:fc('大衍劍宗')}]});
M({id:'木人劍陣',points:[{x:1000,label:'木人劍陣練劍',prop:'rack',act:'call train 木人巷 fac:大衍劍宗'}]});
M({id:'藏劍閣',points:[{x:700,label:'藏劍閣（兌換功法）',prop:'rack',act:'call facMenu 大衍劍宗'}]});
M({id:'外務堂',points:[{x:800,label:'外務堂名冊（入門、門內事務）',prop:'desk',act:'call facMenu 大衍劍宗'}]});
for(let i=1;i<=5;i++)M({id:'藏書樓'+'一二三四五'[i-1]+'層',points:[{x:600,label:i>=4?'讀中階書':'讀書',prop:'desk',act:'call e2eRead '+i}]});
M({id:'藏書樓一層',points:[{x:1200,label:'抄書（文功）',prop:'desk',act:'call work e2抄書'}]});
M({id:'碑廊',points:[{x:600,label:'碑廊悟字（武技 ×1.3）',prop:'stele',act:'call e2eBeilang'}]});
M({id:'觀星台',points:[{x:700,label:'觀星夜修（夜間）',prop:'stele',act:'call e2eStar'}]});
M({id:'射圃',points:[{x:700,label:'射圃練習',prop:'rack',act:'call train 演武場 fac:觀星書院'}]});
M({id:'講堂',points:[{x:400,label:'晨讀點名（門內功課）',prop:'desk',act:'call facDuty 觀星書院',cond:fc('觀星書院')}]});
M({id:'明倫堂',points:[{x:500,label:'月考（每月一次）',prop:'desk',act:'call e2eMonthly'}]});
M({id:'火工院',points:[{x:400,label:'苦役（挑水、劈柴）',prop:'well',act:'call work e2苦役'}]});
for(let i=1;i<=10;i++)M({id:'十八銅人巷'+'一二三四五六七八九十'[i-1],points:[{x:900,label:`銅人（第 ${i} 段）`,prop:'boulder',act:'call e2eTongren '+i}]});
M({id:'十八銅人巷一',points:[{x:300,label:'挨打練功（武僧以上）',prop:'rack',act:'call work e2挨打'}]});
M({id:'羅漢鐘樓',points:[{x:600,label:'敲晨鐘一百零八響',prop:'incense',act:'call e2eBell'}]});
M({id:'羅漢大雄寶殿',points:[{x:500,label:'念經',prop:'incense',act:'call e2eChant'},{x:900,label:'早課（門內功課）',prop:'incense',act:'call facDuty 羅漢寺',cond:fc('羅漢寺')},{x:1300,label:'功德箱（捐香油錢）',prop:'crate',act:'call e2eDonate'}]});
M({id:'羅漢藏經閣一層',points:[{x:600,label:'誦經（羅漢普渡經 +20%）',prop:'desk',act:'call e2eSutra'}]});
M({id:'寺產礦洞一層',points:[{x:300,label:'交赤銅（換功德）',prop:'crate',act:'call e2eChitong'}]});
M({id:'羅漢堂演武場',points:[{x:700,label:'演武場練功',prop:'rack',act:'call train 演武場 fac:羅漢寺'}]});
M({id:'達摩院',points:[{x:800,label:'寺內藥房（培元丹）',prop:'counter',act:'call e2eBuyPill'}]});
M({id:'觀音堂',points:[{x:600,label:'念經',prop:'incense',act:'call e2eChant'}]});

/* ════════ NPC：補選項（插在「離開」前）；戒海出洞後回寺 ════════ */
const INJ={};const opt=(id,...L)=>{(INJ[id]=INJ[id]||[]).push(...L)};
opt('大衍知客弟子','? 拜山、試劍 {dialog d_e2_join衍} -> end');
opt('趙老栓','? 交寒鐵（換劍功） [?fac:大衍劍宗] {call e2eHantie} -> start','? 聽趙老栓講古 [?fac:大衍劍宗,flag:大衍入門=礦奴,!flag:趙老栓閒話] {dialog d_e2_趙老栓} -> start');
opt('老門房','? 旁聽登記、春試報名 {dialog d_e2_join星} -> end');
opt('了因','? 苦役的事 [?fac:羅漢寺,!flag:苦役完成] {dialog d_e2_苦役} -> end');
opt('戒殊','? 求首座點頭（真傳） [?facr:羅漢寺>=2,!flag:首座點頭] {call e2eShouzuo} -> start');
const AT=(map,x,h,c)=>Object.assign({h,map,x},c?{cond:c}:{});
if(DB.T.npc['戒海'])DB.npc({id:'戒海',sched:[AT('達摩院',700,[6,20],'node:P2E11'),AT('僧寮二',500,[20,6],'node:P2E11')]});
addEventListener('DOMContentLoaded',()=>{try{for(const id in INJ){const n=DB.T.npc[id];const d=n&&n.talk&&DB.T.dialog[n.talk];if(!d||typeof d.text!='string'){console.info('ev2_e：NPC '+id+' 沒有對話，略過選項');continue}
  const L=d.text.split('\n');const si=Math.max(0,L.findIndex(l=>l.trim()=='# start'));let k=-1;for(let i=si+1;i<L.length;i++){const t=L[i].trim();/* integ2 會在第一個選項前插「# _m」（閒聊講完回到選項用），那不是下一段，要跳過（代理回報 2026-12-08：五個人的選項因此沒插進去） */if(t=='# _m')continue;if(t.startsWith('#'))break;if(/^\?\s*(洞察|離開)/.test(t)){k=i;break}}
  if(k<0){console.info('ev2_e：'+id+' 的對話沒有「離開」選項');continue}L.splice(k,0,...INJ[id]);d.text=L.join('\n');d._p=null}}catch(e){console.error('ev2_e 選項',e)}});

return{grade,hasQuota,mp,BOOKS,QB}})();

/* ═════════════════════ 入門對話 ═════════════════════ */
/* 講話的人照在場的人換（代理回報 2026-12-08：外務堂名冊沒有知客弟子、明倫堂找沈青梧卻是老門房在回答） */
DB.hook('e2Spk',()=>{const at=id=>{const w=World.where(id);return w&&w.map==G.map};World.set('_衍講者',at('大衍知客弟子')?'知客弟子':'外務堂執事');World.set('_星講者',at('老門房')||!at('沈青梧')?'老門房':'沈青梧')});
DB.dialog('d_e2_join衍',`
# start
! call e2Spk
@if !flag:第1期結束 -> closed
@if fac:大衍劍宗 -> member
@if !huji -> nohuji
@if !e2可入:大衍劍宗 -> cant
{flag:_衍講者}：要入大衍劍宗？三條路。逢初十、二十、三十開山試劍；繳劍資直接列外門；或者先到寒鐵坑當雜役弟子。
? 參加試劍三關（溫府宴的案子了結以後，逢初十、二十、三十開考，一天只能考一次） [e2開山,!e2今日:試劍] -> exam
? 繳劍資兩千兩，直接列外門（聞人長老會看不起你） [money>=2000000] -> back
? 到寒鐵坑當雜役弟子（礦奴路） -> slave
? 問問宗門的規矩 -> rules
? 再想想 -> end
# closed
{flag:_衍講者}：大衍山這幾天不見外客。
-> end
# nohuji
{flag:_衍講者}：宗門只收有正式戶籍的人。先去辦了戶籍再來。
-> end
# cant
! call e2eWhy 大衍劍宗
-> end
# rules
{flag:_衍講者}：雜役弟子月錢一兩，挖寒鐵坑；外門弟子三兩，能學三流功法、能轉劍客；內門要劍功一千、九品、青鋒劍法融會貫通。
{flag:_衍講者}：門規四條：私賣宗門鐵料、同門相殘、帶劍出劍冢，還有——有官身的人入門算外務，月錢減半，每月得回山一趟。
-> start
# member
@if facr:大衍劍宗>=1 -> member2
{flag:_衍講者}：雜役也能試劍，過了就列外門。不想考的話，寒鐵交滿五百兩也行。
? 參加試劍三關 [e2開山,!e2今日:試劍] -> exam
? 改天 -> end
# member2
{flag:_衍講者}：{師兄姐}好。宗門的事找外務堂，或者找聞人長老、徐堂主。
-> end
# exam
! call e2eMark 試劍
旁白：第一關，負石登階。山門外三百級石階，每人背一塊百斤重的石頭走上去。
@if str>=15 -> ex1a
旁白：石頭比你想的沉。你分了三趟，才一點一點把它挪上去，日頭都偏了。
! time +120
-> ex2
# ex1a
旁白：你把石頭往背上一甩，一口氣走完三百級。回頭看，後面的人還在半山腰喘。
! time +40
-> ex2
# ex2
旁白：第二關，木人劍陣。三具木人圍住你，只會直刺、橫掃，可是它們不會累。撐到時限就算過。
! battle e2_木人劍陣
@if flag:_勝=1 -> ex3
{flag:_衍講者}：……倒了。這次先回去吧，下次開山再來。
-> end
# ex3
旁白：第三關，問心堂。一個老人坐在蒲團上，眼皮都沒抬。
問心長老：第一問。你為何學劍？
? 為了變強，不被人欺負 {fav 聞人折 +3} -> q2
? 為了名和利：上榜、發財 {fav 聞人折 -3} -> q2
? 劍就是劍，練了才知道 {fav 聞人折 +4} -> q2
# q2
問心長老：第二問。遇上打不過的強敵，你逃不逃？
? 逃。活著才有下一劍 {fav 聞人折 +2} -> q3
? 不逃。死也要出劍 {fav 聞人折 -2} -> q3
? 看身後有沒有要護的人 {fav 聞人折 +3} -> q3
# q3
問心長老：第三問。師門和官府起了衝突，你站哪一邊？
? 師門 {fav 聞人折 +3} -> pass
? 官府 {fav 聞人折 -5} -> pass
? 誰有理站誰 {fav 聞人折 +1} -> pass
# pass
問心長老：……行了。過關了。你怎麼答的，長老們會記著。去吧。
@if fac:大衍劍宗 -> pass_m
! call facJoin 大衍劍宗; flag 大衍外門; flag 大衍入門=試劍
! call facRank 大衍劍宗 1
{flag:_衍講者}：恭喜。從今天起，你是大衍劍宗的外門弟子。弟子房在東南邊，膳堂開飯別遲到。
-> end
# pass_m
! flag 大衍外門; call facRank 大衍劍宗 1
{flag:_衍講者}：雜役出身，試劍過關。你這一路算是熬出頭了。
-> end
# back
{flag:_衍講者}：兩千兩……{師兄姐}爽快。不過先說好，走這條路的人，聞人長老是看不起的。
? 繳劍資 {money -2000000; call facJoin 大衍劍宗; flag 大衍外門; flag 大衍入門=後門; fav 聞人折 -20; call facRank 大衍劍宗 1} -> back2
? 算了 -> end
# back2
旁白：知客弟子把銀票收進袖子，在名冊上添了一筆。路過的守劍弟子看了你一眼，沒說話。
-> end
# slave
{flag:_衍講者}：寒鐵坑缺人。雜役月錢一兩，管飯，睡柴房。寒鐵交滿五百兩，免考列外門。
? 就這麼辦 {call facJoin 大衍劍宗; flag 大衍入門=礦奴} -> slave2
? 再想想 -> end
# slave2
{flag:_衍講者}：去寒鐵坑找趙老栓，他會教你。鎬子自己備。
-> end
`);
DB.dialog('d_e2_趙老栓',`
# start
趙老栓：（往四周看了看）你在坑裡挖了這麼久，手上的繭跟我的一樣厚了。跟你說句實在話。
趙老栓：山上鑄劍堂這兩年收的料，不全是咱們坑裡出的。半夜有車從後山小道上來，卸的是烈金——官府封了的那種，連火漆印都沒有。
趙老栓：我什麼都沒說。你也什麼都沒聽見。
! flag 趙老栓閒話=1
-> end
`);
DB.dialog('d_e2_join星',`
# start
! call e2Spk
@if !flag:第1期結束 -> closed
@if facr:觀星書院>=1 -> mem
@if fac:觀星書院 -> mem0
@if !e2可入:觀星書院 -> cant
{flag:_星講者}：要讀書？兩條路：繳費旁聽，一個月三十兩；或者逢初三、十八考春試，考過了就是附生。
? 報名春試（名冊大抓捕結案以後，逢初三、十八；精神 12；沒有刑案在身） [e2春試,!e2今日:春試,spi>=12,!wanted] -> exam
? 登記旁聽（先繳一個月三十兩） [money>=30000,!wanted] -> audit
? 問問書院的規矩 -> rules
? 走了 -> end
# closed
{flag:_星講者}：書院這幾天不見客。
-> end
# cant
! call e2eWhy 觀星書院
-> end
# rules
{flag:_星講者}：旁聽只能進講堂和藏書樓一層。附生月錢二兩，能進一、二樓，能轉童生。增生要文功八百、九品；廩生文功三千、八品，月領蘊靈丹。
{flag:_星講者}：規矩嘛——尊師重道，不許私鬥，書院的事不許往外說。還有一條，記牢了：士子不跪衙差，只在書院裡頭算數。
-> start
# mem0
{flag:_星講者}：旁聽的也能考春試，考過了就是附生。
? 報名春試 [e2春試,!e2今日:春試,spi>=12,!wanted] -> exam
? 走了 -> end
# mem
{flag:_星講者}：{稱呼}回來了。書院的事找沈先生；我這裡只管登記。
-> end
# audit
! money -30000; call facJoin 觀星書院
{flag:_星講者}：記上了。講堂、藏書樓一層你可以進。每月初一我來收錢，繳不出來就劃名。
-> end
# exam
! call e2eMark 春試
旁白：明倫堂裡擺了幾十張書案。今天的考官是沈青梧。
沈青梧：先筆試。十題，答對六題就過。
@if has:薦書 -> exam_rec
! call e2eWritten
@if flag:_e2筆試>=6 -> ex2
沈青梧：差了一點。下次春試再來吧。
-> end
# exam_rec
沈青梧：你有薦書？……好，筆試免了。
! item 薦書 -1
-> ex2
# ex2
沈青梧：對策。流民打翻了縣衙的鳴冤鼓，縣令要杖責他。你說，該不該打？
? 該打。規矩不立，人人都去敲鼓，衙門還辦不辦事？ {flag 觀星派系=經世; fav 顧濰州 +10} -> ex3
? 不該打。鳴冤鼓本來就是給百姓敲的，先聽他喊什麼冤 {flag 觀星派系=清流; fav 沈青梧 +10} -> ex3
? 鼓錢照賠，板子免了，案子另派人查 {flag 觀星派系=中庸; fav 沈青梧 +3; fav 顧濰州 +3} -> ex3
# ex3
沈青梧：最後是射圃。連射十箭，中五箭就過；不會射箭的，也可以和護院過十招。
? 射箭 {call e2eArchery} -> ex3a
? 和書院護院過十招 {battle e2_書院護院} -> ex3b
? 繳學費五百兩，免射圃 [money>=500000] {money -500000} -> pass
# ex3a
@if flag:_e2射圃>=5 -> pass
沈青梧：差一點。下次春試再來。
-> end
# ex3b
@if flag:_勝=1 -> pass
沈青梧：……先去養傷吧。下次春試再來。
-> end
# pass
! call e2ePassSpring
沈青梧：恭喜。從今天起，你是觀星書院雲紋分院的附生。齋舍在東南邊，明天辰時講堂點名。
-> end
`);
DB.dialog('d_e2_join羅',`
# start
@if !flag:第1期結束 -> closed
@if fac:羅漢寺 -> mem
@if !e2可入:羅漢寺 -> cant
知客僧：施主要掛單？羅漢寺收人三條規矩：力量四十，或天生金鐘體；八品以上；心術不正的不收。
旁白：知客僧伸手按了按你的肩膀和脊梁。
! call e2eJzt
@if flag:掛單牒=1 -> die
@if has:掛單牒 -> die
? 掛單（正門：先在火工院苦役七天，再闖十八銅人巷） [str>=40,e2品>=4,karma>=-100｜e2金鐘體,e2品>=4,karma>=-100] -> jia
? 問問寺裡的規矩 -> rules
? 只是來進香 -> end
# closed
知客僧：山門未開，施主請回。
-> end
# cant
! call e2eWhy 羅漢寺
-> end
# rules
知客僧：火工僧管食宿，能下寺產礦一層。撐過銅人巷第六段是武僧，月錢五兩；出巷、功德一千五，是羅漢堂弟子。
知客僧：不殺生，不飲酒食肉，寺產不私吞，外功不外傳。犯了大罪的，押後山塔林。
@if sex=女 -> rules_f
-> start
# rules_f
知客僧：女施主入觀音堂，待遇和寺裡一樣。
-> start
# jia
知客僧：好。先去火工院找了因，苦役七天。七天之後，羅漢堂見。
! call facJoin 羅漢寺; flag 羅漢掛單; flag 羅漢寺路線=甲
@if sex=女 -> jia_f
-> end
# jia_f
知客僧：女施主的鋪位在觀音堂，苦役一樣去火工院。
-> end
# die
知客僧：（接過掛單牒看了看）戒海師叔的親筆。好，苦役免了，直接去羅漢堂闖銅人巷。
? 入寺掛單 [e2品>=4,karma>=-100] {call facJoin 羅漢寺; flag 羅漢掛單; flag 羅漢寺路線=乙; flag 苦役完成} -> end
? 改天再來 -> end
# mem
知客僧：師兄。寺裡的事，找戒律院或羅漢堂。
-> end
`);
DB.dialog('d_e2_苦役',`
# start
了因：做了 {flag:羅漢苦役天} 天了。一天做滿兩個時辰算一天，做滿七天就去羅漢堂。
? 去幹活（挑水、劈柴） {call work e2苦役} -> end
? 埋頭一口氣做完剩下的苦役（跳過剩下的天數） [!flag:羅漢苦役天>=7] {call e2eChoreSkip} -> end
? 回頭再說 -> end
`);
DB.dialog('d_e2_剃度',`
# start
@if sex=女 -> f
羅漢堂的老僧：撐過第六段，你有武僧的資格了。入寺要剃度。
羅漢堂的老僧：不想剃也行，做俗家弟子——只是職位到羅漢堂弟子為止，一流功法也別想。
? 剃度出家 {call e2eTonsure 出家} -> done
? 做俗家弟子 {call e2eTonsure 俗家} -> lay
# f
觀音堂的師太：撐過第六段，你有武僧的資格了。女施主入觀音堂，規矩和寺裡一樣：要嘛剃度，要嘛做俗家弟子。
? 剃度，入觀音堂 {call e2eTonsure 出家} -> done
? 做俗家弟子 {call e2eTonsure 俗家} -> lay
# done
旁白：剃刀貼著頭皮走過去，涼涼的。一縷一縷的頭髮落在青石地上。
旁白：從今天起，你是羅漢寺的武僧。
-> end
# lay
旁白：老僧點點頭，在名冊上你的名字旁邊，添了「俗家」兩個字。
-> end
`);

/* ═════════════════════ 大衍劍宗：勢力主線 ═════════════════════ */
/* 劇情線 2 方芸的劍穗（＝支線 P2Q19）：入門後　旗標：方芸劍穗、鑄劍堂記恨 */
E5.N({id:'P2F衍02',fac:'大衍劍宗',name:'方芸的劍穗',where:{map:'演劍坪',npc:'方芸',area:'大衍山・演劍坪（方芸，上午）'},when:'hour:6-12',whenText:'上午',
 join:'大衍劍宗弟子',stances:['替她出頭','勸她忍','向戒劍堂告狀'],start:'d_P2F衍02'});
DB.dialog('d_P2F衍02',`
# start
旁白：演劍坪邊上，方芸一個人對著木樁出劍，一劍比一劍狠。她劍柄上的劍穗被人扯斷了半截。
方芸：看什麼？……劍冢的名額，本來是我的。韓慎說內門弟子優先，把我的名字劃了。這劍穗，是他順手扯的。
? 替她出頭，找韓慎討個說法（要打一場；不管輸贏，方芸好感 +20，得罪徐堂主） -> fight
? 勸她忍一忍，來日方長（方芸好感 +5） -> calm
? 去戒劍堂告狀（記劍功 100，得罪徐堂主） -> report
# fight
旁白：韓慎正在劍爐邊和鑄劍堂的人說笑，看見你走過來，挑了挑眉。
! battle e2_內門師兄
@if flag:_勝=1 -> fight_w
旁白：你輸了，可你沒退。韓慎收劍的時候，臉色也不太好看。
-> fight_end
# fight_w
旁白：韓慎的劍被你挑飛，插在演劍坪的石縫裡，嗡嗡地響。
-> fight_end
# fight_end
! flag 方芸劍穗=出頭; fav 方芸 +20; flag 鑄劍堂記恨=1; fav 徐責罡 -10
方芸：……多管閒事。（她低頭把斷掉的劍穗重新打了個結。）謝了。
-> end
# calm
! flag 方芸劍穗=勸忍; fav 方芸 +5
方芸：忍？……行，我忍。等我追上去那天，他就知道了。
-> end
# report
! flag 方芸劍穗=告狀; call facContrib 大衍劍宗 100 告狀; flag 鑄劍堂記恨=1; fav 徐責罡 -10
旁白：戒劍堂把韓慎叫去問了話，劍冢的名額還給了方芸。
-> end
`);
/* 劇情線 3 水麒麟洞名額：P2E04e 完成後第 6 天，最晚 P2E08 之前　旗標：大衍名額、方芸入洞、大衍賄賂、名額:大衍劍宗 */
E5.N({id:'P2F衍03',fac:'大衍劍宗',name:'水麒麟洞名額',pre:'P2E04e',gap:6,wait:1,by:'P2E08',elig:'facr:大衍劍宗>=1',
 where:{map:'演劍坪',area:'大衍山・演劍坪（宗門比劍）'},when:'hour:7-19',whenText:'白天',join:'大衍劍宗外門以上',stances:['比劍','讓給方芸','買下名額'],
 start:'d_P2F衍03',def:'flag 大衍名額=無; flag 方芸入洞=1',defText:'大衍劍宗最後一個水麒麟洞名額比劍決定，方芸拿到了。'});
DB.dialog('d_P2F衍03',`
# start
旁白：演劍坪上掛出了紅榜：水麒麟洞，宗門十二個名額，十一個已經定了。
徐責罡：最後一個，外門內門都能上台，贏的人拿。拿到名額，才能跟宗門下水麒麟洞。
旁白：方芸站在人群最前面，手按在劍柄上，指節發白。
? 上台比劍（打輸名額就歸方芸） -> duel
? 把機會讓給方芸（方芸好感 +15） -> yield
? 私下找徐堂主「商量」（三千兩買名額；花錢買的事，難保哪天不被翻出來） [money>=3000000] -> bribe
? 不爭了 -> none
# duel
! battle e2_名額比劍
@if flag:_勝=1 -> win
旁白：你被逼下了台。最後一個名額，落到了方芸手裡。宗門這條路沒了，想進洞只能另找門路。
! flag 大衍名額=輸; flag 方芸入洞=1
-> end
# win
徐責罡：好。名額是你的。
! flag 大衍名額=比劍; call e2eQuota 比劍
-> travel
# yield
方芸：……你什麼意思？可憐我？
? 你比我更想進去 {fav 方芸 +15} -> yield2
# yield2
! flag 大衍名額=讓; flag 方芸入洞=1
方芸：……我會帶點東西回來還你。
-> end
# bribe
! money -3000000; flag 大衍賄賂=1; fav 徐責罡 +20; flag 大衍名額=買; call e2eQuota 買
徐責罡：（把銀票收進袖子）……你是個懂事的。往後有什麼事，直接來找我。
旁白：（三千兩是你親手塞的。這個把柄，從此握在徐責罡手上。）
-> travel
# travel
旁白：宗門安排名額持有者經亭江城坐船到長河，再換馬車到雲紋，趕在行宮比武之前到。
? 跟宗門的船走（直接到雲紋省府） {call e2eToYunwen} -> end
? 我自己想辦法 -> end
# none
! flag 大衍名額=無; flag 方芸入洞=1
旁白：你在台下看完了比劍。最後一個名額，是方芸的。
-> end
`);
/* 劇情線 4 洞中同門：水麒麟洞裡（洞日 2 之後），出洞前　旗標：洞中同門 */
E5.N({id:'P2F衍04',fac:'大衍劍宗',name:'洞中同門',pre:'P2E10',gap:0,by:'P2E13',elig:'e2有名額｜cave',
 where:{area:'水麒麟洞・雪谷一帶'},when:'cave,caveday>=2',whenText:'水麒麟洞裡（洞日 2 之後）',join:'入洞的大衍劍宗弟子',stances:['救同門','自保'],
 start:'d_P2F衍04',autoText:'大衍劍宗的小隊在雪谷中了觀星書院的絆馬索，幾個同門被搜走了收穫。'});
DB.dialog('d_P2F衍04',`
# start
旁白：雪谷的冰窟口，幾根細得幾乎看不見的絲索繃在半空。三個穿青衫的大衍劍宗弟子倒在雪地裡，小腿上都纏著索——索裡摻了赤金，越掙越緊。
旁白：雪坡上人影一閃，是穿儒衫的觀星書院弟子。他們在等你先動。
@if fac:觀星書院 -> both
? 衝上去救同門（打贏記劍功 500，打輸也記 100） -> fight
? 先顧自己，繞開（不記功） -> self
# both
旁白：你也是觀星書院的人。雪坡上的書院弟子認得你，朝你使了個眼色。
? 還是救大衍的同門（打贏記劍功 500，打輸也記 100） -> fight
? 裝作沒看見（不記功） -> self
# fight
! battle e2_雪谷伏擊
@if flag:_勝=1 -> saved
旁白：你被絆倒在雪裡。等你爬起來，觀星書院的人已經搜走了同門身上的東西，揚長而去。好在人都還活著。
! flag 洞中同門=救敗; call facContrib 大衍劍宗 100 洞中同門
-> end
# saved
旁白：書院的人退了。你用劍一根一根割斷絲索，同門的小腿上勒出了血痕，可是腿保住了。
! flag 洞中同門=救; call facContrib 大衍劍宗 500 救同門
@if flag:方芸入洞=1 -> fang
-> end
# fang
方芸：（從隊伍後頭擠過來，看了看你，又看了看地上的索）……欠你一次。
! fav 方芸 +5
-> end
# self
! flag 洞中同門=自保
旁白：你繞了遠路。走出很遠，還聽得見雪谷裡有人在喊救命。
-> end
`);
/* 劇情線 7 劍冢夜巡：沒入洞的外門以上弟子，P2E10 完成當天起，最晚 P2E13 之前　旗標：劍冢夜巡（臨時給 劍冢可進） */
E5.N({id:'P2F衍01',fac:'大衍劍宗',name:'劍冢夜巡',pre:'P2E10',gap:0,by:'P2E13',elig:'facr:大衍劍宗>=1,!e2有名額',
 steps:[{map:'大衍劍冢',npc:'聞人折',area:'大衍山・劍冢禁地（聞人折）',when:'hour:12-20',whenText:'午後到傍晚'},
  {map:'劍冢',area:'劍冢・外圍（巡三夜）',when:'night',whenText:'夜裡'}],
 join:'沒入洞的大衍劍宗外門以上弟子',stances:['報給聞人折','自己跟蹤','不管'],start:'d_P2F衍01',autoText:'劍冢夜巡排給了別的弟子。'});
DB.dialog('d_P2F衍01',`
# start
@if flag:步:P2F衍01>=1 -> night
聞人折：宗門的人都去天元河了，山上空。劍冢外圍，這幾夜你去巡。
聞人折：劍冢裡的劍不會跑。會跑的是人。看見什麼，回來告訴我。
! flag 劍冢可進; call e5next P2F衍01 1
-> end
# night
旁白：第一夜。劍冢外圍的石碑一排排立在月光裡，風從劍縫裡穿過去，嗚嗚地響。什麼也沒有。
! call e2eNight
旁白：第二夜。下了點雨，你在碑下躲了半宿。還是什麼也沒有。
! call e2eNight
旁白：第三夜，三更。一個黑影貼著碑林的陰面走，走幾步，蹲下來，用手量石碑之間的距離。
旁白：月光掃過他的臉——是外門的柳十七。
? 不驚動他，回去報給聞人長老（劍功 200；長老會出手，之後追他輕鬆些） -> report
? 悄悄跟上去（要跟一整夜，查出他躲在哪裡） -> tail
? 當沒看見 -> ignore
# report
聞人折：……柳十七。我記住了。
! flag 劍冢夜巡=報長老; call facContrib 大衍劍宗 200 劍冢夜巡; fav 聞人折 +10; call e2eEndPatrol
-> end
# tail
! time +240
旁白：你跟著他下了山，一路跟進蘇洋州府。天快亮的時候，他鑽進鐵匠巷最裡頭一間沒掛招牌的鋪子。
! flag 劍冢夜巡=跟蹤; call e2eEndPatrol
-> end
# ignore
! flag 劍冢夜巡=不管; call e2eEndPatrol
-> end
`);
DB.hook('e2eNight',()=>{const h=Clock.hour();Clock.skipTo(h<5?G.cal.day:G.cal.day+1,23);Pl.stamina(-10);UI.hud()});
DB.hook('e2eEndPatrol',()=>{if(Fac.rank('大衍劍宗')<2)World.set('劍冢可進',undefined)});
/* 劇情線 5 劍冢異動：P2E11 完成後第 1 天（第 3 期第一個世界節點之前）　旗標：柳十七傷、柳十七落網、寒蟬劍；小結局 P2S05 */
E5.N({id:'P2F衍05',fac:'大衍劍宗',name:'劍冢異動',pre:'P2E11',gap:1,
 steps:[{map:'大衍劍冢',npc:'聞人折',area:'大衍山・劍冢禁地（聞人折）',when:'hour:12-20',whenText:'午後到傍晚'},
  {map:'外務堂',area:'大衍山・外務堂（查名冊）'},
  {get map(){return E2E.mp('鐵匠巷','蘇洋鐵匠巷','蘇洋州府街')},area:'蘇洋州府・鐵匠巷'}],
 join:'大衍劍宗弟子',stances:['追回名劍','私吞名劍'],start:'d_P2F衍05'});
DB.dialog('d_P2F衍05',`
# start
@if flag:步:P2F衍05>=2 -> lane
@if flag:步:P2F衍05>=1 -> hall
@if flag:柳十七落網 -> caught
聞人折：劍冢少了一把劍。寒蟬。
@if flag:劍冢夜巡=報長老 -> st_rep
@if flag:劍冢夜巡=跟蹤 -> st_tail
聞人折：守冢的弟子說，那夜只有外門的柳十七在附近轉過。人已經不見了。去查。
! call e5next P2F衍05 1
-> end
# st_rep
聞人折：是柳十七，你上回報的那個。他翻出劍冢的時候挨了我一掌——跑不快。去把劍拿回來。
! flag 柳十七傷=1; call e5next P2F衍05 2
-> end
# st_tail
聞人折：柳十七。你知道他往哪跑？
我：蘇洋州府，鐵匠巷。
聞人折：去。
! call e5next P2F衍05 2
-> end
# hall
旁白：外務堂的名冊上，柳十七這半年請了十一次假，每次都說去蘇洋州府「採買」。採買單上蓋的，都是鐵匠巷同一家鋪子的戳。
! call e5next P2F衍05 2
-> end
# lane
@if flag:柳十七落網 -> caught
旁白：鐵匠巷最裡頭那間沒掛招牌的鋪子。柳十七坐在爐邊，膝上橫著一柄薄得透光的劍。
柳十七：……追來的是你？也好。寒蟬不是我偷的，是它自己選的主人。
! call e2eLiu
@if flag:_勝=1 -> win
旁白：柳十七一劍逼開你，撞破後窗跑了。他跑不遠——傷好了再來找他。
! call e5next P2F衍05 2
-> end
# win
旁白：柳十七倒在爐灰裡。寒蟬落在你腳邊，劍身映著爐火，一點聲音都沒有。
? 帶劍回山，交給聞人長老 -> back
? 這把劍……留給自己（二流輕劍，留下就能用；等於背叛大衍劍宗，會被追捕） -> keep
# back
! flag 柳十七落網; flag 寒蟬劍=歸還; call facContrib 大衍劍宗 800 追回寒蟬; fav 聞人折 +15
聞人折：（接過寒蟬，對著光看了很久）……劍回來了。
@if fav:聞人折>=80 -> stay
-> end
# stay
聞人折：劍冢缺一個守劍的人。你若願意，這把鑰匙給你。從此山下的事，與你無關。
? 留在劍冢（小結局：劍冢守劍人，本局到此為止） {ending P2S05} -> end
? 弟子山下還有事要做 -> end
# keep
! flag 柳十七落網; flag 寒蟬劍=玩家; item 寒蟬; call facBetray 大衍劍宗 私吞名劍
旁白：你把寒蟬收進行囊。從今天起，大衍劍宗會把你的名字刻在戒劍堂的石壁上。
-> end
# caught
@if has:寒蟬 -> caught_k
聞人折：寒蟬已經回來了。柳十七的事，辦得不錯。
-> end
# caught_k
聞人折：寒蟬在你身上。交出來。
? 交還 {call e2eReturnHanchan} -> end
? 不交（留著自己用；等於背叛大衍劍宗，會被追捕） {flag 寒蟬劍=玩家; call facBetray 大衍劍宗 私吞名劍} -> end
`);
DB.hook('e2eLiu',async()=>{const d=DB.T.enemy['柳十七'];const o=Object.assign({},d);if(World.flag('柳十七傷'))o.hp=Math.round((d.hp||1500)*.7);
 const r=await Fight.start({id:'e2柳十七',title:'鐵匠巷：柳十七'+(World.flag('柳十七傷')?'（挨過聞人折一掌，生命七成）':''),enemies:[o],lethal:false,flee:true,lose:'call e2eNoop',loseText:'柳十七的劍貼著你的脖子劃過去，留下一道血線。'});World.set('_勝',r.win?1:0)});
DB.hook('e2eReturnHanchan',async()=>{if(DB.T.hook.d2HanChan)return DB.T.hook.d2HanChan();World.set('柳十七落網',1);World.set('寒蟬劍','歸還');if(Inv.count('寒蟬'))Inv.take('寒蟬',1);Fac.addC('大衍劍宗',800,'追回寒蟬')});
/* 劇情線 6 鐵料的去向：P2E13 完成時（接第 3 期）　旗標：大衍告發、大衍入股、大衍鐵料 */
E5.N({id:'P2F衍06',fac:'大衍劍宗',name:'鐵料的去向',pre:'P2E13',gap:0,where:{map:'劍爐',npc:'徐責罡',area:'大衍山・劍爐（徐責罡）'},when:'hour:7-18',whenText:'白天',
 join:'大衍劍宗弟子',stances:['密報鐵衣司','入股','裝作不知'],start:'d_P2F衍06'});
DB.dialog('d_P2F衍06',`
# start
@if flag:大衍賄賂=1 -> invite
旁白：劍爐後頭的料房沒上鎖。一排排鐵料蓋著油布，掀開一角——不是寒鐵，是暗紅色的烈金，成色極好，沒有官府的火漆印。
旁白：帳本壓在料堆底下，買主那一欄只寫了一個字：「三」。
@if flag:趙老栓閒話 -> zhao
-> choose
# zhao
旁白：你想起趙老栓說過的話：半夜，後山小道，卸車。
-> choose
# invite
徐責罡：自己人，我就直說了。宗門最近收了一批烈金，來路你不用問。神兵閣那邊銷路是現成的，三皇子府上也有人照應。
徐責罡：兩千兩入一股，每月分你五百兩。
-> choose
# choose
? 寫信密報鐵衣司 [?!flag:大衍賄賂=1] -> tell
? 寫信密報鐵衣司（你塞過他三千兩，他會反咬你一口：扣劍功 500） [?flag:大衍賄賂=1] -> tell
? 入股（先出兩千兩，之後每月分紅五百兩） [?flag:大衍賄賂=1,money>=2000000] -> buy
? 裝作不知道 -> blind
# tell
! flag 大衍告發=1; call e2eRep 鐵衣司 15
旁白：你把看到的寫成一封信，託人送進了鐵衣司。
@if flag:大衍賄賂=1 -> tell_b
-> end
# tell_b
旁白：沒過多久，鐵衣司的人上了山。徐責罡被帶走前回頭看了你一眼，冷笑：「塞給我三千兩買名額的時候，你怎麼不嫌髒？」
旁白：行賄的事當著全宗的面抖了出來。
! call facContrib 大衍劍宗 -500 行賄被反咬; fav 聞人折 -10
-> end
# buy
! money -2000000; flag 大衍入股=1; fav 三皇子 +5
徐責罡：爽快。每月初一，分紅自己會到你手上。
-> end
# blind
! flag 大衍鐵料=不知
旁白：你把油布蓋回去，什麼也沒看見。
-> end
`);

/* ═════════════════════ 觀星書院：勢力主線 ═════════════════════ */
/* 劇情線 7 經世派的帳：沒入洞的書院弟子，P2E10 完成當天起，最晚 P2E13 之前　旗標：經世派帳 */
E5.N({id:'P2F星01',fac:'觀星書院',name:'經世派的帳',pre:'P2E10',gap:0,by:'P2E13',elig:'!e2有名額',
 steps:[{map:'星社社房',npc:'何書硯',area:'星垣山・星社社房（何書硯）',when:'hour:8-18',whenText:'白天'},{map:'紙坊',area:'文昌鎮・紙坊（後院帳房）'}],
 join:'沒入洞的觀星書院弟子',stances:['抄給沈青梧','留給鐵衣司','向顧濰州表忠心'],start:'d_P2F星01',
 def:'flag 經世派帳=燒',defText:'經世派的帳本在返程清算之後被燒掉了，沒有留下物證。',autoText:'書院小隊入洞的那段日子，星垣山上很安靜。'});
DB.dialog('d_P2F星01',`
# start
@if flag:步:P2F星01>=1 -> mill
何書硯：（把門掩上）書院小隊上船那天，顧先生自己回山了。這不稀奇。稀奇的是上個月。
何書硯：上個月某天三更，文昌鎮紙坊後門進了兩車貨，說是紙漿，車輪壓得比拉石頭還深。押車的，是顧先生的親傳。
何書硯：我只說到這裡。我什麼都沒說過。
! call e5next P2F星01 1
-> end
# mill
旁白：紙坊後院堆著漿池和曬紙架。帳房的抽屜沒鎖，帳本夾層裡還藏著一本小冊子。
旁白：「赤金絲三十斤」「絆索工錢」「天羅索料錢」……經手人那一欄，簽的是顧濰州親傳弟子的名字。
? 抄一份，交給沈青梧（沈先生好感 +10） -> qing
? 收好，等返程時交給鐵衣司（洩漏書院內務；有一半機會被查出來，會被趕出書院） -> iron
? 拿去給顧先生，表個忠心（文功 300，顧先生好感 +20） -> gu
# qing
! flag 經世派帳=清流; call e2eRep 清流派 20; fav 沈青梧 +10
沈青梧：（翻了兩頁，臉色沉下來）……這東西別再給第二個人看。你先回去，什麼都別說。
-> end
# iron
! flag 經世派帳=鐵衣司
旁白：你把小冊子原樣抄了一份，原本放回夾層。
-> end
# gu
! flag 經世派帳=顧濰州; call facContrib 觀星書院 300 表忠心; fav 顧濰州 +20
顧濰州：（看完，把冊子丟進火盆）……很好。書院記得你。
-> end
`);
/* 劇情線 4 洞中密令：洞日 3，出洞前　旗標：觀星劫殺、觀星密令、觀星告發（出洞後） */
E5.N({id:'P2F星04',fac:'觀星書院',name:'洞中密令',pre:'P2E10',gap:0,by:'P2E13',elig:'e2有名額｜cave',
 where:{area:'水麒麟洞（洞日 3 之後）'},when:'cave,caveday>=3',whenText:'水麒麟洞裡（洞日 3 之後）',join:'入洞的觀星書院弟子',stances:['執行劫殺','拒絕並退出小隊','假意答應'],
 start:'d_P2F星04',autoText:'洞裡書院小隊做了什麼，你沒有摻和。'});
DB.dialog('d_P2F星04',`
# start
旁白：營地外，書院小隊圍成一圈。顧先生的親傳師兄壓低了聲音。
師兄：先生交代的：洞裡收穫多的散人、小宗門，「沿途收集」。人別弄死，東西帶走。這是天羅索，一人一副。
旁白：索子在他手裡沙沙地響，裡頭摻著赤金絲。
? 照做（學到天羅索；壞事，返程時會被追究） -> rob
? 拒絕，退出小隊（之後在洞裡一個人走，凍昏了沒人把你拖回營地） -> refuse
? 假意答應，暗中記下名單（學到天羅索；出洞後名單交給鐵衣司，經世派從此不把你當自己人） -> fake
# rob
! art 天羅索; call e2eRob
@if flag:_勝=1 -> rob2
旁白：那個散人比你想的硬，掙脫了索子跑了。師兄瞪了你一眼。
! flag 觀星劫殺=1; karma -50
-> end
# rob2
旁白：你們在冰窟口截住了一個落單的散人。天羅索纏上他小腿的時候，他叫得很慘。
! flag 觀星劫殺=1; karma -50; item 劫來的藥草 2
-> end
# refuse
! flag 觀星密令=拒; cave solo
旁白：你把天羅索丟回去。從這一刻起，書院小隊沒有人再跟你說一句話。
-> end
# fake
! art 天羅索; flag 觀星密令=假意
旁白：你接過天羅索，點頭。誰負責哪一段、要劫誰，你一筆一筆記在心裡。出洞之後，這份名單會交到鐵衣司手上。
-> end
`);
DB.hook('e2eRob',async()=>{const s=Math.max(10,Math.round(Pl.st('str')*.7)),a=Math.max(10,Math.round(Pl.st('agi')*.7));
 const foe={id:'e2散人',name:'落單的散人',look:'thug',lv:G.p.lv,str:s,agi:a,spi:10,hp:s*10+a*2,skills:['e_hit','e_cut'],xh:.15};
 const r=await Fight.start({id:'e2劫殺',title:'冰窟口：劫殺落單的散人',enemies:[foe],lethal:false,flee:false,lose:'call e2eNoop'});World.set('_勝',r.win?1:0)});
/* 劇情線 5 返程追責：P2E13 第 1 天船上（P2E11 完成當天）　旗標：觀星頂罪、觀星追責 */
E5.N({id:'P2F星05',fac:'觀星書院',name:'返程追責',pre:'P2E11',gap:0,by:'P2E13',elig:'flag:觀星劫殺=1',where:{area:'返程的船上'},
 join:'參加過劫殺的書院弟子',stances:['替書院頂罪','當人證','推給死了的師兄'],start:'d_P2F星05',autoText:'返程的船上，四皇子追究洞裡的劫殺，觀星書院賠了錢了事。'});
DB.dialog('d_P2F星05',`
# start
旁白：返程的船上。四皇子把書院小隊叫上甲板，洞裡劫殺的事，有人告上去了。
四皇子：洞裡劫殺同行，是誰的主意？
? 替書院頂罪：「是我一個人幹的。」（坐三天牢、挨二十杖，之後七天生命上限 −20%；顧先生記你的情） -> take
? 當人證，把師兄供出來（顧先生會恨你） -> witness
? 推給洞裡已經死了的師兄（一半機會被看穿，四皇子會不高興） -> dead
# take
! call e2eJail
旁白：你在雲紋省府大牢關了三天，出獄前又挨了二十杖。牢門口，顧先生派來的人在等你。
! flag 觀星頂罪=1; fav 顧濰州 +30
-> end
# witness
! flag 觀星追責=人證; fav 顧濰州 -30; call e2eRep 觀星書院 -10
旁白：書院賠了錢。顧先生在船尾看了你很久，一句話都沒說。
-> end
# dead
! call e5roll _e2推諉 0.5
@if flag:_e2推諉=1 -> dead_ok
四皇子：死人不會自己拿索子。
旁白：說辭被當場識破。
! flag 觀星追責=識破; call e2ePrince -10
-> end
# dead_ok
! flag 觀星追責=推諉
旁白：死無對證。四皇子沒再追問，只把這筆帳記在了書院頭上。
-> end
`);
DB.hook('e2eJail',async()=>{await Fx.run('fade 雲紋省府大牢。三天。');Clock.advance(3*1440,'坐牢');const n=Math.round(Pl.hpMax()*.2);G.p.hpx=(G.p.hpx||0)-n;G.p.e2杖={n,until:G.cal.day+7};
 G.p.hp=Math.max(1,Math.round(Math.min(G.p.hp,Pl.hpMax())*.6));UI.toast('杖二十：之後 7 天生命上限 −20%');UI.hud()});
/* 劇情線 6 院主的信：P2E13 完成時（接第 3 期）　旗標：觀星院主信；小結局 P2S04 */
E5.N({id:'P2F星06',fac:'觀星書院',name:'院主的信',pre:'P2E13',gap:0,where:{map:'明倫堂',npc:'沈青梧',area:'星垣山・明倫堂'},when:'hour:7-19',whenText:'白天',
 join:'觀星書院弟子',stances:['應徵','拒絕','交給鐵衣司'],start:'d_P2F星06'});
DB.dialog('d_P2F星06',`
# start
沈青梧：京都總院來的信。院主要各分院薦人：會寫字、能說動流民的。說是要辦義學。
@if flag:觀星派系=清流 -> qing
-> opts
# qing
沈青梧：……義學是好事。可院主什麼時候關心過流民了？
-> opts
# opts
? 應徵 -> yes
? 婉拒 -> no
? 把信抄一份，交給鐵衣司 -> iron
? 不去了，留在書院苦讀，等明年省試（小結局：書院廩生） [?facr:觀星書院>=3,!flag:_入洞,facc:觀星書院>=3000] -> s04
# yes
! flag 觀星院主信=應徵
沈青梧：……那你自己多留個心眼。
-> end
# no
! flag 觀星院主信=拒絕
沈青梧：也好。
-> end
# iron
! flag 觀星院主信=鐵衣司; call e2eRep 鐵衣司 5
旁白：你把信的內容原樣抄了一份，託人送進了鐵衣司。
-> end
# s04
沈青梧：省試……也好。藏書樓的燈，我替你留著。
! ending P2S04
-> end
`);

/* ═════════════════════ 羅漢寺：勢力主線 ═════════════════════ */
/* 劇情線 8 戒海的考較（路線乙，返程船上；不是寺內弟子所以用訪客）　旗標：戒海考較、羅漢功德預記；救羅漢者補發掛單牒 */
DB.event({id:'P2F羅01',kind:'visit',name:'戒海的考較',pre:'P2E11',gap:0,hour:9,req:'flag:羅漢寺路線=乙,!fac:羅漢寺,!node:P2E13｜flag:救羅漢=1,!fac:羅漢寺,!node:P2E13',start:'d_P2F羅01'});
DB.dialog('d_P2F羅01',`
# start
旁白：返程的船上。戒海讓小沙彌把你叫上甲板。
@if flag:掛單牒=1 -> asked
@if has:掛單牒 -> asked
戒海：洞裡你救了寺裡的孩子們，老衲記著。這是掛單牒，回寺之後，直接去闖銅人巷。
! item 掛單牒; flag 掛單牒=1; flag 羅漢寺路線=乙; fav 戒海 +10
-> asked
# asked
戒海：洞日三那天，站起來的那三個弟子……你看見了。
@if flag:救羅漢=1 -> x_save
@if flag:掩飾投降=1 -> x_hide
@if flag:揭發投降=1 -> x_tell
戒海：你沒看見也好。
-> spar
# x_save
戒海：你沒讓他們跪下去。這個情，羅漢寺欠你。
! fav 戒海 +20
-> spar
# x_hide
戒海：可你替他們遮了。為什麼？
? 同門一時糊塗，給他們一條路 {fav 慧空 +10} -> x_hide2
? 我……沒看清 {fav 戒海 -10} -> spar
# x_hide2
戒海：……罷了。
-> spar
# x_tell
戒海：是你說出來的。寺裡規矩重，這份功德先記著，入寺之後入帳。
! flag 羅漢功德預記=200
-> spar
# spar
戒海：慧石，過來。你們兩個過三招。
慧石：（把胸口拍得啪啪響）來來來！
? 過三招（撐過時限，回寺闖銅人巷時前兩段免了） -> fight
? 傷還沒好，這三招就不接了 -> nospar
# nospar
戒海：（點點頭）也罷。回寺之後，照規矩從頭闖。
旁白：（你沒接慧石這三招，回寺闖銅人巷得從第一段闖起。）
-> end
# fight
! battle e2_慧石三招
@if flag:_勝=1 -> pass
戒海：……還差點火候。回寺之後，照規矩從頭闖。
-> end
# pass
! flag 戒海考較=過
戒海：撐住了。回寺闖銅人巷，第一、二段免了。到了羅漢城，拿著掛單牒去山門找知客僧。
-> end
`);
/* 劇情線 1 掛單苦役（路線甲）：火工院七天　旗標：苦役完成 */
E5.N({id:'P2F羅02',fac:'羅漢寺',name:'掛單苦役',req:'flag:羅漢寺路線=甲',
 steps:[{map:'火工院',npc:'了因',area:'羅漢山・火工院（了因）',when:'hour:4-20',whenText:'寅時到戌時'},
  {map:'火工院',npc:'了因',area:'羅漢山・火工院（苦役做滿七天後找了因）',when:'flag:羅漢苦役天>=7,hour:4-20',whenText:'苦役做滿七天之後'}],
 join:'掛單的火工僧',stances:['苦役七天'],start:'d_P2F羅02'});
DB.dialog('d_P2F羅02',`
# start
@if flag:步:P2F羅02>=1 -> done
了因：掛單的？……行，從今天起你歸火工院。挑水在井邊，劈柴在柴房，晨鐘四更敲。
了因：一天做滿兩個時辰算一天，做滿七天，你就能去羅漢堂闖銅人巷。嫌慢的話，也可以埋頭一口氣做完——日子照樣得過。
! call e5next P2F羅02 1
-> end
# done
了因：七天了。手上的繭硬了，人也沉了。去吧，羅漢堂在西邊。
! flag 苦役完成
-> end
`);
/* 劇情線 2 十八銅人巷：苦役做完或持掛單牒入寺　（之後在各段地圖找銅人闖關） */
E5.N({id:'P2F羅03',fac:'羅漢寺',name:'十八銅人巷',req:'flag:苦役完成',where:{map:'十八銅人巷一',area:'羅漢山・十八銅人巷（第一段）'},
 join:'苦役做完的掛單者',stances:['硬扛','用鶴嘴鋤'],start:'d_P2F羅03'});
DB.dialog('d_P2F羅03',`
# start
旁白：羅漢堂西側，一條窄巷用青石砌成，分成十段。每一段的暗處都站著銅人——不是雕像，是會動的。
羅漢堂武僧：撐到第六段，給你武僧的資格。走出第十段，你就是羅漢堂的人。中途倒下，回去養三天再來。
羅漢堂武僧：用鶴嘴鋤鑿銅人也不是不行……只是寺裡會記你一筆「不敬」。
@if flag:戒海考較=過 -> skip
-> go
# skip
羅漢堂武僧：戒海師叔交代過，你在船上撐過了慧石三招。第一、二段免了，從第三段開始。
! call e2eTongSkip
-> go
# go
旁白：（往巷子裡走，每一段都有銅人。站到銅人面前，就能挑戰那一段。）
-> end
`);
/* 劇情線 3 來路不明的真經：持金剛明王功者入寺後　旗標：羅漢真經；小結局 P2S09 */
E5.N({id:'P2F羅04',fac:'羅漢寺',name:'來路不明的真經',req:'flag:金剛明王功持有者=玩家,art:金剛明王功',
 where:{map:'羅漢戒律院大堂',npc:'戒殊',area:'羅漢山・戒律院大堂（戒殊）'},when:'hour:5-21',whenText:'卯時到亥時',
 join:'身懷金剛明王功的入寺者',stances:['坦白','謊稱奇遇','獻經求真傳'],start:'d_P2F羅04'});
DB.dialog('d_P2F羅04',`
# start
戒殊：入寺的人，戒律院都要過一遍。運一遍你的內功給我看。
! call e5roll _e2露光 0.6
@if flag:_e2露光=1 -> seen
旁白：你壓著內息，只運了三成。戒殊看了半晌，揮揮手讓你走了。
! flag 羅漢真經=未察覺
-> end
# seen
旁白：內息一轉，你皮膚底下透出一層淡淡的金光。戒律院大堂裡，所有人都站了起來。
戒殊：……金剛不壞體。金剛明王功。這東西，你從哪裡學來的？
? 坦白：是從苦覺寺流出去的那一本（戒殊好感 +10） -> confess
? 謊稱是奇遇所得（多半會被看穿；被看穿就得坐牢，或打出寺門叛寺） -> lie
? 把經獻給寺裡，求一個真傳的位子（直接升真傳） -> offer
# confess
! flag 羅漢真經=坦白; fav 戒殊 +10; call e2eRep 羅漢寺 20; call e2eRep 苦覺寺 -30; flag 苦覺寺結仇=1
戒殊：苦覺寺……當年就是那個老和尚。你說了實話，這件事寺裡自己會查。
-> end
# lie
! call e5roll _e2看穿 0.6
@if flag:_e2看穿=1 -> caught
! flag 羅漢真經=奇遇
戒殊：……奇遇。好，好一個奇遇。
旁白：他沒再問。
-> end
# caught
戒殊：一派胡言。拿下——盜經同黨，押後山塔林。
? 束手就擒（小結局：押進後山塔林，本局到此為止） -> jail
? 打出去，逃出羅漢寺（打贏就是叛寺，羅漢寺會派人追捕；打輸一樣押進塔林） -> flee
# jail
! ending P2S09
-> end
# flee
! battle e2_逃寺
@if flag:_勝=1 -> flee_ok
旁白：你沒能衝出山門。
! ending P2S09
-> end
# flee_ok
! flag 羅漢真經=逃寺; call facBetray 羅漢寺 盜經同黨
旁白：你撞開最後一個武僧，翻下千級石階。身後的鐘聲響了一百零八下——那是羅漢寺的追緝令。
-> end
# offer
! flag 羅漢真經=獻經; flag 首座點頭; flag 首座許可; flag 戒殊盯上=1; call e2eSetRank 羅漢寺 3
戒殊：（盯著你看了很久）……方丈准了。真傳的位子給你。
-> end
`);
/* 劇情線 4 戒海與覺明：覺明＝下獄，出洞後見到戒海（達摩院）　旗標：戒海求情 */
E5.N({id:'P2F羅05',fac:'羅漢寺',name:'戒海與覺明',req:'flag:覺明=下獄,node:P2E11',where:{map:'達摩院',npc:'戒海',area:'羅漢山・達摩院（戒海）'},when:'hour:6-20',whenText:'白天',
 join:'羅漢寺弟子',stances:['官方保釋','劫獄','拒絕'],start:'d_P2F羅05'});
DB.dialog('d_P2F羅05',`
# start
戒海：覺明那孩子，還關在鐵衣司的牢裡。你是寺裡的人了——替他走一趟。
? 走官方的路，去鐵衣司保釋（要跑一整天，記功德 300） -> bail
? 劫獄（會被官府通緝） -> raid
? 這事我不摻和 -> no
# bail
! flag 戒海求情=保釋; call e2eRep 鐵衣司 -5; call facContrib 羅漢寺 300 保釋覺明; time +480
旁白：文書、保金、見證人，一樣一樣跑下來。覺明出牢的時候瘦了一圈，朝你合了個十。
-> end
# raid
! flag 戒海求情=劫獄; bounty crime 鐵衣; call e2eRep 羅漢寺 30; camp 朝廷 -20; time +480
旁白：那一夜，大牢的後牆塌了半邊。覺明被你背出來的時候，還在念經。
-> end
# no
戒海：……罷了。
-> end
`);
/* 劇情線 6 銀三與金六：P2E11 完成後第 1 天（人在寺裡、做完苦役）　旗標：銀三、羅漢內奸（金六第 3 期） */
E5.N({id:'P2F羅06',fac:'羅漢寺',name:'銀三與金六',pre:'P2E11',gap:1,req:'flag:苦役完成',
 steps:[{map:'火工院',npc:'了因',area:'羅漢山・火工院（了因）',when:'hour:4-20',whenText:'寅時到戌時'},{map:'羅漢城',area:'羅漢城・千佛市',when:'night',whenText:'夜裡'}],
 join:'人在寺裡的羅漢寺弟子',stances:['交戒律院','交鐵衣司','勒索收買'],start:'d_P2F羅06'});
DB.dialog('d_P2F羅06',`
# start
@if flag:步:P2F羅06>=1 -> night
旁白：水麒麟洞的消息傳回寺裡：天狼衛的人說，羅漢寺裡有兩個內奸，代號「銀三」「金六」。
@if flag:P2Q20=跟蹤 -> lead
了因：送信的人……我只看見他翻後牆，往山下千佛市去。都是夜裡。
-> go
# lead
了因：你上回跟過的那個送信人——他每隔三夜下山一次。今夜就是。
-> go
# go
! call e5next P2F羅06 1
-> end
# night
旁白：千佛市的夜，香燭鋪都上了門板。一個穿灰僧衣的人從暗巷裡閃出來，把一封信塞進佛具攤的錢匣。
@if skill:洞察 -> eye
-> catch
# eye
系統：洞察：近三日，往天狼衛的聯絡點送過兩封信，信裡畫著藏經閣守夜的班次。
-> catch
# catch
! battle e2_銀三
@if flag:_勝=1 -> got
旁白：他的身手比你想的快，翻過屋脊就不見了。他還會再來。
! call e5next P2F羅06 1
-> end
# got
旁白：你扯下他的頭巾——是藏經閣守夜的武僧。他懷裡的銅牌上刻著「銀三」。
? 押回寺裡，交給戒律院（記功德兩千，戒殊好感 +30） -> jlz
? 交給羅漢城的鐵衣司（朝廷那邊記你一筆，寺裡會不高興） -> iron
? 放他一馬（不記功） -> buy
# jlz
! flag 銀三=戒律院; call facContrib 羅漢寺 2000 抓出內奸; fav 戒殊 +30
戒殊：……寺裡的醜事，寺裡自己了。金六，還沒露臉。
-> end
# iron
! flag 銀三=鐵衣司; camp 朝廷 +15; call e2eRep 羅漢寺 -20
旁白：羅漢城的三個捕快把人押走了。第二天，整座城都知道羅漢寺出了內奸。
-> end
# buy
! flag 銀三=收買; flag 羅漢內奸=收買
旁白：他跪在地上連連磕頭，連夜下山去了。
-> end
`);
/* 劇情線 7 礦脈之爭：P2E13 完成時（接第 3 期）　旗標：羅漢礦脈 */
E5.N({id:'P2F羅07',fac:'羅漢寺',name:'礦脈之爭',pre:'P2E13',gap:0,where:{map:'羅漢城礦區',area:'羅漢城・礦區'},when:'hour:7-19',whenText:'白天',
 join:'羅漢寺弟子',stances:['替寺方爭礦','調停','替鐵衣司說話'],start:'d_P2F羅07'});
DB.dialog('d_P2F羅07',`
# start
旁白：巨靈門案之後，幾座礦脈劃給了鐵衣司，礦幫只剩幾成股份。寺裡的礦務院派人來找你。
礦務院執事：鐵衣司的人來量地界了。你站在寺裡這邊說幾句話，就行。
? 替寺方爭礦 {flag 羅漢礦脈=爭; call facContrib 羅漢寺 500 爭礦; call e2eRep 鐵衣司 -10} -> after
? 兩邊調停 {flag 羅漢礦脈=調停; call e2eRep 羅漢寺 5; call e2eRep 鐵衣司 5} -> after
? 替鐵衣司說話 {flag 羅漢礦脈=鐵衣司; call e2eRep 羅漢寺 -20; call e2eRep 鐵衣司 10} -> after
# after
旁白：雙方吵到天黑，誰也沒鬆口。
-> end
`);
