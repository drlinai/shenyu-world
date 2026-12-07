'use strict';
/* ═══ 第 1 期對話 ═══ 寫法見 js/sys/dialog.js 開頭或 DEV.md。台詞全部是新寫的，不用小說原文。 */

/* ── 開場：青山城礦區 ── */
DB.dialog('d_open_礦區',`
旁白：顛簸。木輪輾過碎石，每一下都震得骨頭發疼。
旁白：你在一輛囚車裡醒來。手腕綁著粗麻繩，身邊擠著幾個跟你一樣茫然的人。
押車捕快：又是一車沒戶籍的。都下來！
旁白：囚車停在一片黑紅色的山壁前，空氣裡全是礦粉的味道。
牛管事：聽好了。這裡是火晶岩礦。一天交一兩礦，就有飯吃。
牛管事：交不出來？自己想辦法。
! item pick1 1; call equip pick1
旁白：一把鎬子被扔到你腳邊。鎬頭缺了一角，木柄上全是別人手汗留下的黑印。
系統：按 Tab（手機點左上角頭像或右上角選單）打開面板：屬性、功法、行囊、任務日誌都在裡面。
系統：時間一直在走：現實 2 分鐘＝遊戲 1 小時。對話、選單會暫停；3 分鐘沒操作也會自動暫停。
系統：先去挖礦。走到礦脈旁邊，按空白鍵（手機點一下）鑿一下。
! quest P1M00 start
`);
DB.dialog('d_open_暫代',`
旁白：你在一陣嘈雜的人聲中睜開眼睛。青石板路、叫賣聲、來來往往的人。
系統：你選的出生地，地圖還在建造中。這一版先把你安排在青山城。
系統：從青山城往西走 30 里，就是火晶岩礦。礦上有活幹、有飯吃。
! quest P1M00 start
`);
DB.quest({id:'P1M00',name:'活下去',tab:'主線（開局目標）',stages:['挖礦、交礦，先活下去（牛管事：一天交一兩）','存 5 兩買戶籍，脫離流民身份','升到 10 級並加入一個勢力（鐵衣司、苦覺寺、山河宗、礦幫、藥幫），就會跳出轉職提示']});
DB.quest({id:'P1Q03',name:'礦洞地圖',tab:'支線',giver:'趙侯',stages:['趙侯賣礦洞地圖，200 文'],reward:'礦洞地圖（1～5 號）'});

/* ── 牛管事：收礦台 ── */
DB.dialog('d_牛管事',`
# start
牛管事：有礦就交，沒礦就滾去挖。
? 交礦 -> sell
? 戶籍要怎麼辦？ -> huji
? 洞察 [?skill:洞察] {call insight 牛管事} -> start
? 偷看他的面板 {call view 牛管事} -> start
? 離開 -> end
# sell
! call sellOre
-> start
# huji
牛管事：去青山城府衙辦，五兩銀子。礦上不管這個。
-> start
`);
/* ── 王叔：示範用的對話 NPC（選項、條件、好感、旗標、傳聞、偷看面板）── */
DB.dialog('d_王叔',`
# start
! flag 認識王叔
@if night -> tired
王叔：{小兄弟}，新來的吧？手上的繭還沒磨出來呢。
? 閒聊 {call chat 王叔} -> chat
? 戶籍要怎麼弄？ -> huji
? 礦洞裡是什麼情形？ -> cave
? 最近礦上有什麼消息？ -> news
? 分他一個餅子 [?has:bing] {item bing -1; fav 王叔 +5; mem 王叔 分過他餅子} -> bing
? 洞察 [?skill:洞察] {call insight 王叔} -> start
? 偷看王叔的面板 {call view 王叔} -> start
? 離開 -> end
# chat
王叔：挖礦別用蠻力。順著岩紋下鎬，省一半力氣。
-> start
# huji
王叔：沒戶籍就是流民，誰都能踩你一腳。去青山城府衙辦，要五兩銀子。
王叔：五兩……一兩礦才換十文，你自己算算要挖多久。
-> start
# cave
王叔：礦洞裡的礦多三倍，可是有礦賊、有礦蟲。前陣子還有人進去就沒出來。
王叔：真要下去，先找趙侯買張地圖。
-> start
# news
@if ev:P1E01-a=待發生 -> wu5
@if chance:P1E01-c=開放 -> cave1
@if flag:張豪被抓,!node:P1E02 -> zh
王叔：沒什麼新鮮事。礦上的日子，一天跟一天一樣。
-> start
# wu5
王叔：……你小心點五哥。他這幾天到處放話，說新來的交得太少。
-> start
# cave1
王叔：五哥那伙人今天一早就鑽進 1 號礦洞了，到現在還沒出來。你千萬別往那邊去。
! chance P1E01-c heard
-> start
# zh
王叔：柴房裡關的那個張豪，聽說是從苦覺寺偷了東西逃出來的。和尚很快就要來了……這礦上，要不太平了。
-> start
# bing
王叔：哎，這怎麼好意思……那我就收下了。
-> start
# tired
王叔：天黑了，明天再說吧。早點睡，明天還得上工。
`);
/* ── 王鐵匠 ── */
DB.dialog('d_王鐵匠',`
# start
王鐵匠：要打什麼？貨都在牆上，自己挑。
? 看看貨 {shop smith} -> start
? 閒聊 {call chat 王鐵匠} -> chat
? 洞察 [?skill:洞察] {call insight 王鐵匠} -> start
? 偷看面板 {call view 王鐵匠} -> start
? 離開 -> end
# chat
@if flag:王鐵匠修鎬 -> fix
王鐵匠：鎬子要常磨。鈍了的鎬子，力氣全白費。
-> start
# fix
王鐵匠：鎬子拿來，我給你磨磨。不收錢，說好的。
-> start
`);
/* ── 新人稅（第 1 天，礦區出生）── */
DB.dialog('d_新人稅',`
# start
旁白：才挖沒多久，三個人晃了過來。為首的漢子又高又壯，額頭綁著布條。
五哥：新來的？我是五哥。礦上的規矩，聽好了。
五哥：第一，新人頭一個月，挖的礦交三成給我。
五哥：第二，天黑以後別讓我看見你還在礦上挖，那是搶兄弟們的飯碗。
五哥：第三——晚上來幫我洗腳。
? 乖乖交三成（往後 30 天，交礦都先被抽三成） -> pay
? 裝傻：「洗腳？這我拿手。」（照樣抽三成，身上的礦還當場被拿走三成；王叔、張偉會覺得你有意思） -> silly
? 「王叔說我是他遠房姪子。」（只抽兩成） [flag:認識王叔] -> uncle
? 動手（打贏不用交；打輸身上的礦全被拿走，照樣抽三成） [str>=7] -> fight
? 去找牛管事告狀（五哥會知道是你告的） -> report
? 不吭聲，打算半夜偷偷加班（不交新人稅；可往後每晚都可能被五哥的人撞見，招來麻煩） -> night
# pay
! flag 新人稅=交
五哥：懂事。
旁白：（從今天起 30 天，交礦時五哥的人都會先抽走三成。）
-> end
# silly
我：洗腳？這我拿手。我們村裡洗豬，都是找我。
旁白：兩個手下笑到蹲在地上。五哥的臉一陣紅一陣白。
五哥：你……身上的礦先拿三成走，當罰款！
! flag 新人稅=逗; fav 王叔 +5; fav 張偉 +5; call oreCut 0.3
旁白：遠處的礦工憋著笑，看你的眼神多了幾分親近。
旁白：（身上的礦被拿走三成。規矩照舊：從今天起 30 天，交礦時五哥的人還是會先抽走三成。）
-> end
# uncle
五哥：老王的姪子？……哼，賣他個面子，兩成。
! flag 新人稅=兩成; fav 王叔 +10
旁白：（看在王叔的面子上，從今天起 30 天，交礦時五哥的人只抽兩成。）
-> end
# fight
五哥：喲，還敢動手？上！
! battle 新人稅_動手
@if flag:_勝=1 -> won
! flag 新人稅=交; call oreCut 1
旁白：（打輸了，身上的礦全被拿走。從今天起 30 天，交礦時五哥的人還是會先抽走三成。）
-> end
# won
旁白：你一腳把一個手下踹出一丈多遠，另一個爬起來就跑。
五哥：好小子……咱們走著瞧。
! flag 新人稅=不交; flag 五哥記仇; fav 王叔 +10; fav 張偉 +10
旁白：（你不用交新人稅了。可五哥當眾丟了臉，記恨上你了。）
-> end
# report
旁白：你跑去收礦台。
牛管事：礦上的事，礦上解決。
旁白：牛管事頭也沒抬。可你注意到，他多看了你一眼。
! fav 牛管事 +3; flag 新人稅=交; flag 五哥記仇; mem 牛管事 來告過狀
旁白：你回到礦脈，五哥的人已經在等你了。告狀沒有用：新人稅照收，交礦時他們照樣先抽走三成，收滿 30 天為止。
旁白：（五哥知道你去告過狀，記恨上你了。）
-> end
# night
! flag 新人稅=加班
旁白：你點點頭，什麼也沒說。五哥以為你認了，滿意地走開。
旁白：（你沒真的交，交礦時五哥的人一時也沒發覺，不會被抽成。可要是半夜加班被他們撞見，就有麻煩了。）
`);
/* ── 其他礦區 NPC（d_五哥、d_吳缺 在 ev_a.js）── */
DB.dialog('d_楊凌',`
# start
@if fav:楊凌>=20 -> warm
楊凌：……挖你的。
? 閒聊 {call chat 楊凌} -> chat
? 洞察 [?skill:洞察] {call insight 楊凌} -> start
? 偷看他的面板 {call view 楊凌} -> start
? 離開 -> end
# chat
旁白：他沒抬頭，鎬子一下一下落在同一條岩縫上。
-> end
# warm
楊凌：又是你。……東邊那段岩紋比較鬆，好下鎬。
? 閒聊 {call chat 楊凌} -> end
? 離開 -> end
`);
DB.dialog('d_張偉',`
# start
張偉：唉，今天又沒挖夠……
? 閒聊 {call chat 張偉} -> chat
? 洞察 [?skill:洞察] {call insight 張偉} -> start
? 偷看面板 {call view 張偉} -> start
? 離開 -> end
# chat
張偉：你說，咱們這種沒戶籍的，是不是一輩子都得窩在這礦上？
`);
DB.dialog('d_趙侯',`
# start
@if has:map5 -> have
趙侯：要礦洞地圖嗎？一到五號礦洞，哪裡有礦、哪裡有坑，畫得清清楚楚。兩百文。
? 買一張 [money>=200] {money -200; item map5; quest P1Q03 done} -> bought
? 太貴了，一百五（省五十文，趙侯會不太高興） [money>=150] {money -150; item map5; fav 趙侯 -5; quest P1Q03 done} -> haggle
? 洞察 [?skill:洞察] {call insight 趙侯} -> start
? 偷看面板 {call view 趙侯} -> start
? 再說吧 [?!has:map5,qlv:P1Q03] {quest P1Q03 start} -> end
# bought
趙侯：爽快！
-> end
# haggle
趙侯：……行行行，算我倒楣。
-> end
# have
趙侯：地圖收好啊，丟了可不補。
? 洞察 [?skill:洞察] {call insight 趙侯} -> have
? 偷看面板 {call view 趙侯} -> have
? 離開 -> end
`);

/* ═══ 這一期用到的掛勾 ═══ */
DB.hook('equip',id=>{if(!Gear.worn(id))Inv.equip(id)});
/* 交礦：火晶岩一兩 10 文；新人稅（收稅那天起 30 天）、五哥（P1E01-a 順從）從中抽成 */
DB.hook('sellOre',async()=>{const n=Inv.count('ore');if(!n){await Dlg.line('牛管事','空著手來幹嘛？');return}
 /* 五哥活著時，順從他的人照他定的比例抽（P1E01-a，見 ev_a.js）；P1E04 搶礦後牛管事扣三天礦 */
 /* 使用者 2026-12-06：抽成要寫明原因和期限，不然一頭霧水 */
 /* 五哥死了、逃了（P1E01 舉報），或你入了他的夥（P1E01 礦賊）：新人稅和抽成都停 */const free=!!World.flag('五哥死')||['舉報','礦賊'].includes(World.flag('P1E01'));
 /* 新人稅從收稅那天（V新人稅）起算 30 天（使用者 2026-12-06：拿掉「開服第幾天」） */const t0=((G.ev||{})['V新人稅']||{}).day||1;const k1=G.cal.day<t0+30&&!free?({交:.3,逗:.3,兩成:.2}[World.flag('新人稅')]||0):0,k2=free?0:(+World.flag('五哥抽成')||0),k=Math.max(k1,k2);
 const pct=v=>({.2:'兩成',.3:'三成',.5:'一半'})[v]||Math.round(v*100)+'%',why=k2>=k1&&k2?`你答應五哥的${pct(k2)}，五哥不倒就一直抽`:`新人稅${pct(k1)}，收滿 30 天為止（還剩 ${t0+30-G.cal.day} 天）`;
 if(G.cal.day<=(+World.flag('扣礦至')||0)){Inv.take('ore',n);G.p.oreTotal=(G.p.oreTotal||0)+n;await Dlg.line('牛管事',`${n} 兩，收下了。在礦上鬧事的，這幾天一文錢都別想拿。`);return}
 const cut=Math.floor(n*k),pay=(n-cut)*10;
 Inv.take('ore',n);G.flags['交礦'+G.cal.day]=(G.flags['交礦'+G.cal.day]||0)+n;G.p.oreTotal=(G.p.oreTotal||0)+n;Pl.money(pay);
 await Dlg.line('牛管事',`${n} 兩。${cut?`五哥的人抽走 ${cut} 兩（${why}），`:''}給你 ${pay} 文。`)});
/* 被拿走礦：比例（1＝全部） */
DB.hook('oreCut',async f=>{f=+f;const n=Inv.count('ore');const c=f>=1?n:Math.ceil(n*f);if(c){Inv.take('ore',c);UI.toast(`被拿走 ${c} 兩火晶岩`)}else UI.toast('你身上沒有礦，他們啐了一口')});
