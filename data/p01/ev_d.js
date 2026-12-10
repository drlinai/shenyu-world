'use strict';
/* ═══ 第 1 期・支線、委託、通緝、小機緣再出現（設計書 c02 1.7、1.2.1、1.8.2；總覽 4.4）═══
   支線代理負責（DEV.md 16.1）。只改這個檔案；要碰別人的 NPC 對話時，開機（DOMContentLoaded）在對話裡插選項／插一行 call dScene，不改原檔。

   這個檔案登記的東西：
   ─ 支線 P1Q：P1Q01 王叔（礦工失蹤）、P1Q02 張偉瀕死（小機緣，第 5 天一天）、P1Q03 補「退貨」分歧、P1Q04 兩把鎬子（小機緣＋兩次再出現）、
     P1Q05 礦精怎麼處置、P1Q06 失蹤者名單、P1Q07 馬猴、P1Q10 芸娘的舊契紙、P1Q13 溫遊、P1Q14 鐵牛的好刀、P1Q16 黑水寨、
     P1Q17 苦竹村狼群、P1Q18 爛泥巷的孩子、P1Q19 楊家、P1Q20 湯告。
     （P1Q08 在 ev_b、P1Q09 在 ev_b 的 P1E07-a、P1Q11 在 ev_b／ev_e 的 P1E06-d、P1Q12 在 ev_c／ev_e、P1Q15 在 ev_e，這裡不重做）
   ─ 可重複委託（1.7.2）：P1委-…，DB.bounty kind:'委託'、repeat:1。
   ─ 黑榜通緝（1.7.3）：P1W01～P1W10（P1W04 分成 P1W04a 魏大、P1W04b 魏二）。抓人：跟出沒地的 NPC 說話，選「亮出通緝令」。
   ─ 小機緣再出現：P1E01-c-再1／再2（ev_a 的 1 號礦洞伏擊）、P1E02-b-再1／再2（ev_a 的 5 號礦洞礦蟲群）。
     原機緣寫 tries:[{}]（只有一次），所以用新 id，原機緣「沒機會」之後 20～40 天由這裡排上日期。

   寫的旗標（別人可以讀）：
     王叔進城、王叔證人、P1Q01=送走|報官|知情、王叔失蹤（P1E02 後第 9 天，沒送走才有）
     P1Q02=救|楊凌救、救張偉、張偉線=活|死、張偉死、楊凌救張偉
     P1Q03=退貨、礦洞地圖背熟　　P1Q04=撿漏|誠實|運氣|西市|貨車、精鋼鎬=玩家、楊凌精鋼鎬（楊凌第 12 天買走）、王鐵匠修鎬
     P1Q05=孫瘸子|吳缺|牛管事|埋、收贓、徐青注意、礦精埋藏　　P1Q06結、救援小組情報
     P1Q07=照做|教訓馬猴、馬猴小弟、礦工好感（數字）　　P1Q10=暗中|公開、巡查處人情
     P1Q13=原諒|掌嘴、世子幫耳目、溫遊衝突日　　P1Q14=刀|鶴嘴鋤|完成　　P1Q16=打寨|官兵|分成、亭江捕快名額、抓到黑水雙煞
     P1Q17=殺狼王|武僧堂　　P1Q18=救人|收錢　　P1Q19=承認|否認|反問、楊家子弟、洪坤城線　　P1Q20=安撫|趕走、赤金礦穩定度（數字）、湯告投楊志文
     通緝：<犯人名>落網（覺癡是 覺癡伏法）、<犯人名>死、苦覺寺盯上、知道鐵興虎要來、巨靈門暗樁、楊家少爺逃出、私藏百毒譜、秦五供出埋屍處
   讀的旗標：楊凌／楊凌死、五哥死、張豪死、張豪被抓、頂撞世子幫、山河監事、孫瘸子落網、覺癡伏法、史信大搜捕、吳缺死。 */
(()=>{
const F=k=>World.flag(k);
const yangDead=()=>F('楊凌')=='死'||!!F('楊凌死');
const doneDay=id=>Ev.isDone(id)&&G.ev[id]?G.ev[id].day:null;

/* ═══ 條件（只給這個檔案的對話用，名字都以 d 開頭）═══
   d後:節點+N   節點完成（或放棄）後第 N 天起
   d到:旗標     今天 ≥ 旗標裡記的天數
   d過:旗標>=N  旗標裡記的天數到今天，已經過了 N 天 */
Cond.add(/^d後:(.+)\+(\d+)$/,m=>{const d=doneDay(m[1]);return d!=null&&G.cal.day>=d+(+m[2])});
Cond.add(/^d到:(.+)$/,m=>{const v=+World.flag(m[1]);return!!v&&G.cal.day>=v});
Cond.add(/^d過:([^<>=]+)>=(\d+)$/,m=>{const v=World.flag(m[1]);return v!=null&&!isNaN(+v)&&G.cal.day-(+v)>=(+m[2])});

/* ═══ 共用掛勾 ═══ */
DB.hook('dAdd',(k,n)=>{World.set(k,(+World.flag(k)||0)+(+n||0))});
DB.hook('dDay',k=>{World.set(k,G.cal.day)});
DB.hook('dRoll',(p,k)=>{World.set(k,Math.random()*100<+p?1:0)});
/* 給一段經驗（升 n 級要的量，照目前等級算） */
DB.hook('dLv',n=>{n=+n||1;const p=G.p;let s=Math.max(0,Pl.need(p.lv)-p.exp);for(let i=1;i<n;i++)s+=Pl.need(p.lv+i);Pl.gainExp(s,'任務')});
/* 晚幾天才發生的事：call dLater 天數 種類 參數（escape 越獄、silence 滅口） */
DB.hook('dLater',(n,kind,...a)=>{const L=G.flags._D排程||(G.flags._D排程=[]);L.push({day:G.cal.day+(+n||1),kind,arg:a.filter(x=>typeof x=='string').join(' ')})});

/* ═══ 物品、功法、敵人 ═══ */
DB.item({id:'狼皮',name:'狼皮',price:300,desc:'苦竹村後山狼王的皮，毛又厚又亮。可以賣，也能做護具。'});
DB.item({id:'鐵刺蜘蛛毒囊',name:'鐵刺蜘蛛毒囊',price:50,desc:'從鐵刺蜘蛛身上割下來的毒囊。鐵牛要拿它淬火。'});
DB.item({id:'精鋼刀',name:'精鋼刀',price:30000,desc:'鐵牛用毒囊淬火、赤金包脊打出來的刀。力量 +6、攻擊 +28。',eq:{slot:'wield',str:6,atk:28,look:'blade'}});
DB.item({id:'百毒譜殘卷',name:'《百毒譜》殘卷',price:0,desc:'苗三娘從藥幫偷出來的毒經殘卷，只剩幾十頁，看不出門道。'});
DB.item({id:'孫瘸子帳簿',name:'孫瘸子的帳簿',price:0,desc:'吳缺的火晶岩怎麼從收購行地窖出去、交給哪些戎族人，一筆一筆都在上面。'});
DB.item({id:'焚岳心經',name:'《焚岳心經》殘本',price:0,desc:'一本燒焦了邊角的內功經書。力量、精神都到 10 才參悟得了；參悟後書會化成灰。',use:{fx:'call dFenyue'}});
DB.art({id:'焚岳心經',name:'焚岳心經',tier:'一流',type:'內功',req:'str>=10,spi>=10',boost:{all:[15,30,60,60,100]},pts:[5,10,20,40,100],hp:[100,200,500,0,0],qi:[30,50,100,1000,0],
 desc:'一流內功。火晶岩礦底下埋了不知多少年的殘本，心法以火煉骨，和金剛明王功同一個層次。'});
DB.hook('dFenyue',async mode=>{const fromItem=mode!=='now',back=()=>{if(fromItem)Inv.give('焚岳心經',1)};
 if(!(Pl.st('str')>=10&&Pl.st('spi')>=10)){await UI.ask('焚岳心經','<p>字都認得，連起來卻像一團火在紙上亂竄。</p><p class="mut">要力量、精神都到 10 才參悟得了。</p>',[['收起來',1]]);back();return}
 const inn=Arts.inner();if(inn&&!G.p.arts['焚岳心經']){await UI.ask('焚岳心經',`<p>你已經在修「${inn.d.name}」。早期一次只能修一門內功。</p>`,[['收起來',1]]);back();return}
 const c=await UI.ask('參悟經書','<p>參悟之後，殘本會化成灰，再也拿不出來。確定要參悟嗎？</p>',[['參悟',1],['再想想',0]]);if(!c){back();return}
 if(!fromItem)Inv.take('焚岳心經');Arts.learnNow('焚岳心經');
 await UI.ask('焚岳心經','<p>燒焦的書頁一頁頁捲起來，一股熱流從掌心竄進四肢百骸。</p><p>等你回過神，手裡只剩一撮灰。</p>',[['……',1]])});

DB.enemy({id:'孫老蔫',name:'孫老蔫',look:'m3',str:5,agi:3,hp:50,exp:60,skills:['e_hit']});
DB.enemy({id:'馬猴',name:'馬猴',look:'zei2',str:9,agi:9,hp:90,exp:260,skills:['e_hit','e_stab']});
DB.enemy({id:'馬猴跟班',name:'馬猴的跟班',look:'thug',str:6,agi:5,hp:55,exp:100,skills:['e_hit']});
DB.enemy({id:'水寨頭目',name:'水寨頭目「翻江鬼」',look:'江岸水匪頭',str:10,agi:7,hp:120,exp:700,skills:['e_cut','e_stab','e_charge'],drop:[['money',2000,1]]});
DB.enemy({id:'苦竹狼王',name:'狼王',look:'p_wolf',lv:10,str:8,agi:9,hp:150,exp:900,skills:['e_bite','e_claw','e_charge'],kind:'beast',boss:1});
DB.enemy({id:'人牙子',name:'人牙子',look:'手弩盜匪',str:9,agi:7,hp:100,exp:420,skills:['e_cut','e_stab'],drop:[['money',1500,1]]});
DB.enemy({id:'礦賊頭子',name:'礦賊頭子',look:'礦賊',str:10,agi:7,hp:100,exp:420,skills:['e_hit','e_cut','e_charge']});
DB.enemy({id:'鬥毆力工',name:'打紅了眼的力工',look:'m2',str:7,agi:5,hp:60,exp:90,skills:['e_hit']});
/* 通緝犯（1.7.3 的屬性：力／敏／精） */
DB.enemy({id:'張豪',name:'「囚人屠」張豪',look:'m3',str:9,agi:12,spi:3,hp:90,exp:1200,skills:['e_hit','k_zhangtui'],boss:1});
DB.enemy({id:'屠剛',name:'「血狼」屠剛',look:'流寇頭子',str:34,agi:20,spi:4,hp:340,exp:2200,skills:['e_cut','e_stab','e_charge'],boss:1});
DB.enemy({id:'柳無痕',name:'「白面郎」柳無痕',look:'書生2',str:22,agi:30,spi:8,hp:240,exp:2000,skills:['e_stab','e_cut'],boss:1});
DB.enemy({id:'魏大',name:'「黑水雙煞」魏大',look:'江岸水匪頭',str:28,agi:18,spi:4,hp:280,exp:1800,skills:['e_cut','e_charge'],boss:1});
DB.enemy({id:'魏二',name:'「黑水雙煞」魏二',look:'漕幫惡徒',str:28,agi:18,spi:4,hp:280,exp:1800,skills:['e_cut','e_stab'],boss:1});
DB.enemy({id:'苗三娘',name:'「毒娘子」苗三娘',look:'大嬸',str:18,agi:22,spi:12,hp:200,exp:1600,skills:['e_stab','e_poison'],boss:1});
if(!DB.T.enemy['覺癡'])DB.enemy({id:'覺癡',name:'惡僧覺癡',look:'hn',str:40,agi:22,hp:420,exp:2600,skills:['e_hit','e_charge','e_roar'],boss:1});   // 和 ev_e 同一份數值
DB.enemy({id:'拓跋烈',name:'「狼牙」拓跋烈',look:'天狼衛',str:38,agi:24,spi:6,hp:380,exp:2500,skills:['e_hit','e_charge','e_roar'],boss:1});
DB.enemy({id:'鄭大刀',name:'「屠戶」鄭大刀',look:'盜匪頭領',str:42,agi:18,spi:5,hp:420,exp:2400,skills:['e_cut','e_charge','e_roar'],boss:1});
DB.enemy({id:'孫瘸子',name:'「鬼手」孫瘸子',look:'老翁',str:10,agi:12,spi:6,hp:100,exp:500,skills:['e_hit','e_stab']});
DB.enemy({id:'秦五',name:'「斷刀」秦五',look:'礦賊',str:14,agi:10,spi:3,hp:140,exp:500,skills:['e_hit','e_cut']});

DB.battle({id:'P1Q04_流寇2',title:'翻倒的貨車',enemies:['w_bandit','w_bandit'],lethal:false,flee:true,loseText:'流寇把你踹進路溝，搶了點碎銀子跑了。'});
DB.battle({id:'P1Q07_老礦工',title:'教訓孫老蔫',enemies:['孫老蔫'],lethal:false,flee:true});
DB.battle({id:'P1Q07_馬猴',title:'教訓馬猴',enemies:['馬猴','馬猴跟班'],lethal:false,flee:true,loseText:'馬猴踩著你的手，笑得前仰後合。'});
DB.battle({id:'P1Q10_倉庫',title:'碼頭倉庫',enemies:['蛇幫打手','蛇幫打手'],lethal:false,flee:true,loseText:'你被兩個打手扔出了倉庫。'});
DB.battle({id:'P1Q13_打手',title:'世子幫打手',enemies:['世子幫打手','世子幫打手'],lethal:false,flee:true,loseText:'世子幫的打手把你按在地上，溫遊踩著你的背揚長而去。'});
DB.battle({id:'P1Q16_水寨',title:'黑水寨的快船',enemies:['黑水寨水匪','水寨頭目'],lethal:false,flee:true,loseText:'你被一槳打落江裡，好不容易才爬上岸。'});
DB.battle({id:'P1Q16_官兵',title:'黑水寨（捕快助陣）',enemies:['黑水寨水匪','水寨頭目'],lethal:false,flee:true});
DB.battle({id:'P1Q17_狼王',title:'苦竹林子：狼王',enemies:['苦竹狼王','w_wolf'],lethal:false,flee:true,loseText:'狼王一口咬在你肩上，你滾下山坡才逃過一劫。'});
DB.battle({id:'P1Q18_窩棚',title:'西郊：人牙子的窩棚',enemies:['人牙子',Object.assign({},DB.T.enemy['西郊盜匪'],{str:8,agi:6,hp:80})],lethal:false,flee:true,loseText:'你被打暈在窩棚外，醒來時人牙子已經換了地方。'});
DB.battle({id:'P1E01c再1',title:'溶洞裡的礦賊',enemies:['zei','zei','礦賊頭子'],lethal:false,flee:true});
DB.battle({id:'P1E01c再2a',title:'放哨的流寇',enemies:['w_bandit','w_bandit'],lethal:false,flee:true});
DB.battle({id:'P1E01c再2b',title:'流寇頭子',enemies:['bx_流寇頭子'],lethal:false,flee:true});
DB.battle({id:'P1E02b再1',title:'廢棄坑道的礦蟲巢',enemies:['礦蟲群',Object.assign({},DB.T.enemy.b_queen,{str:9,agi:7,hp:150})],lethal:false,flee:true});
DB.battle({id:'P1E02b再2',title:'搶書的流寇',enemies:['w_bandit','w_bandit'],lethal:false,flee:true});
DB.battle({id:'委_劫礦車',title:'劫礦車的流寇',enemies:['w_bandit','w_bandit'],lethal:false,flee:true,loseText:'流寇搶了些碎銀子就跑了，礦車倒是還在。'});
DB.battle({id:'委_押藥',title:'劫藥車的盜匪',enemies:['西郊盜匪','西郊盜匪'],lethal:false,flee:true,loseText:'盜匪搶了些碎銀子就跑了，藥車倒是還在。'});
DB.battle({id:'委_小偷',title:'抓扒手',enemies:['小偷'],lethal:false,flee:true});
DB.battle({id:'委_鬥毆',title:'平鬥毆',enemies:['鬥毆力工','鬥毆力工'],lethal:false,flee:true});

/* ═══ 任務日誌 ═══ */
DB.quest({id:'P1Q01',name:'礦工一個個不見了',tab:'支線',giver:'王叔',stages:['王叔說這兩個月礦上少了好幾個人。去亂葬崗（礦工村南）看看新墳，夜裡（戌時 PM 07:00～卯時 AM 05:00）到吳監事的院子附近聽聽動靜','兩條線索都有了，回去告訴王叔','王叔知道了真相，但不肯走。吳監事的人已經盯上他：主線「經書失竊」的隔天他就會出事，在那之前帶他離開礦場（給盤纏送他走，或帶他去青山城鐵衣司）','王叔已經離開礦場'],reward:'王叔活著：礦場與吳缺的情報；吳缺攤牌時多一名證人'});
DB.quest({id:'P1Q05',name:'火晶岩礦精的去處',tab:'支線',giver:'（自己）',stages:['賣給孫瘸子（青山城貧民區）、獻給吳監事，或交給牛管事；也可以先埋在礦工木屋的床底下，之後挖出來再決定','礦精有了去處'],reward:'孫瘸子出最高價一百兩（收贓，善惡 −10）；吳監事會看重你；交給牛管事拿二十兩賞錢，上頭也會注意到你；也可以先埋在床底下，之後再決定'});
DB.quest({id:'P1Q06',name:'失蹤者名單',tab:'支線',giver:'陳國慶',stages:['陳國慶已經找到陳旭，再找 4 個名單上的玩家（張偉、楊凌、林國梁、吳萌、王騰、李天野，問問他們；在哪裡看地圖上的標記）','找夠 5 個了，回去告訴陳國慶','名單上的人找到了'],reward:'陳國慶好感 +30；救援小組的情報'});
DB.quest({id:'P1Q07',name:'馬猴的礦位',tab:'支線',giver:'馬猴',stages:['馬猴要你去教訓占了他礦位的老礦工孫老蔫','事情了結'],reward:'孫老蔫簍子裡的礦，或礦工們的好感'});
DB.quest({id:'P1Q10',name:'芸娘的舊契紙',tab:'支線',giver:'林言',stages:['夜裡（戌時 PM 07:00～卯時 AM 05:00）到青山城碼頭倉庫，把勒索芸娘的人找出來','拿回契紙了，回去告訴林言','事情了結'],reward:'林言好感'});
DB.quest({id:'P1Q13',name:'世子幫的酒',tab:'支線',giver:'溫遊',stages:['和溫遊在武市起了衝突。過一天再去找他','事情了結'],reward:'溫遊好感，或溫空懸好感'});
DB.quest({id:'P1Q14',name:'真正的好刀',tab:'支線',giver:'鐵牛',stages:['帶 20 個鐵刺蜘蛛毒囊（赤金 2 號礦洞的鐵刺蜘蛛）和五十兩赤金去州府武市找鐵牛','鐵牛在打刀（或鶴嘴鋤），三天後去取','完成'],reward:'訂製精鋼刀，或打百鍊赤金鶴嘴鋤',prog:s=>F('P1Q14')=='接'?`鐵刺蜘蛛毒囊 ${Math.min(20,Inv.count('鐵刺蜘蛛毒囊')+Math.max(0,((G.stats.kills||{})['鐵刺蜘蛛']||0)-(+F('_P1Q14基準')||0)))}／20；赤金 ${Math.min(50,Inv.count('ore2'))}／50 兩`:F('P1Q14')=='刀'&&F('P1Q14取刀日')?/* 寫明哪天能取（測試總表 162） */`開服第 ${F('P1Q14取刀日')} 天起可以去武市找鐵牛取刀`:''});
DB.quest({id:'P1Q16',name:'黑水寨的水匪',tab:'支線',giver:'江伯',stages:['一個人打上水寨的快船（亭江城江邊沉船）、找總捕頭王世昌出兵，或跟水匪談分成','事情辦完了，回去告訴江伯','完成'],reward:'漁村好感、亭江捕快名額'});
DB.quest({id:'P1Q17',name:'後山的狼群',tab:'支線',giver:'田老漢',stages:['到苦竹村的林子（獵戶小屋那邊）找狼窩殺狼王，或去苦覺寺武僧堂請覺忘堂主幫忙','狼的事解決了，回去告訴田老漢','完成'],reward:'田老漢好感；苦覺寺的人記功德 +10（自己殺狼王的另得狼皮）'});
DB.quest({id:'P1Q18',name:'爛泥巷的孩子',tab:'支線',giver:'獨眼劉',stages:['追到州府西郊山谷，找人牙子的窩棚','孩子救回來了，帶回爛泥巷','完成'],reward:'州府名聲 +5；或 5 兩'});
DB.quest({id:'P1Q20',name:'湯告不服',tab:'支線',giver:'徐青',stages:['去赤金礦收礦廣場找湯告談','完成'],reward:'湯告好感，或把他趕出赤金礦'});

/* ═══════════════ P1Q01 王叔：礦工失蹤 ═══════════════
   開服就有。P1E02 完成的隔天前（原本 9 天，2026-12-07 天數盤點改成 1 天）把王叔帶離礦場，他就活下來（王叔證人：ev_a 的吳缺攤牌報官時功勞 +30）；不管就失蹤。 */
DB.event({id:'P1Q01-失蹤',kind:'notice',pre:'P1E02',gap:9,wait:1,req:'!flag:王叔進城',popup:false,ch:'傳聞',
 text:'礦工村又少了一個人：王叔。他的鎬子還靠在木屋門口，人卻再也沒回來。',fx:'flag 王叔失蹤; call dP1Q01fail'});
DB.hook('dP1Q01fail',()=>{const q=G.quests.P1Q01;if(q&&q.s=='進行中')Quest.act('P1Q01','fail');World.set('P1Q01結',1)});
DB.map({id:'qs9',points:[{id:'d王叔墳',x:1300,label:'沒立碑的新墳',prop:'grave',cond:'flag:P1Q01=查,!flag:P1Q01墳',act:'dialog d_P1Q01墳'}]});
DB.map({id:'qs1',points:[{id:'d王叔院',x:900,label:'院牆下的陰影',prop:'bush',cond:'flag:P1Q01=查,!flag:P1Q01院,night',act:'dialog d_P1Q01院'}]});
DB.dialog('d_P1Q01',`
# start
@if flag:P1Q01=知情 -> again
@if flag:P1Q01線索>=2 -> tell
@if flag:P1Q01=查 -> wait
王叔：（看看左右，把你拉到礦車後面）你發現沒有？這兩個月，礦上少了好幾個人。
王叔：老劉、啞巴孫、上個月才來的小錢……都說是受不了，連夜跑了。
王叔：可老劉的鋪蓋還在，錢袋還縫在枕頭裡。誰跑路不帶錢？
王叔：我一個人不敢查。你年輕，腦子靈，陪我看看？
? 我陪你查（期限：主線「經書失竊」的隔天之前） {quest P1Q01 start; flag P1Q01=查} -> yes
? 這種事少管為妙 -> no
# yes
王叔：好。亂葬崗那邊前陣子多了幾座新墳，連塊木牌都沒有。還有……吳監事院子裡那幾個護衛，半夜常扛著麻袋出去。
王叔：你小心點。被人看見了，咱倆都得進那個麻袋。
系統：要趕在主線「經書失竊」的隔天之前查完，帶王叔離開礦場；拖過了，吳監事的人會先動手。
-> end
# no
王叔：……也是。當我沒說。
-> end
# wait
王叔：查到什麼了嗎？亂葬崗、吳監事的院子，你去看過沒有？
-> end
# again
王叔：（壓低聲音）我想過了，我在這礦上十幾年，走了能去哪？我不說話就是了……
? 再勸勸他：今晚就走，去青山城避一避（給他 1 兩盤纏；善惡 +30；他會把藏了多年的一塊火晶岩礦精託給你） [money>=1000] {money -1000} -> send
? 帶他去青山城鐵衣司，把事情說出來（不用花錢；你會跟他一起到青山城；善惡 +10；鐵衣司記你一功） -> report
? 那你千萬別亂說話（主線「經書失竊」的隔天，吳監事的人就會動手） -> end
# tell
旁白：你把新墳裡看到的、院牆下聽到的，一五一十告訴王叔。
王叔：（臉一下子白了）吳、吳監事……那老劉他們……
王叔：我前幾天還跟老劉說，帳房那桿秤不對，要去找牛管事評理……
我：他們是說了不該說的話。王叔，你也說過。
王叔：（手在發抖）那我怎麼辦？我在這礦上十幾年了，除了挖礦，什麼都不會。
? 收拾東西，今晚就走，去青山城避一避（給他 1 兩盤纏；善惡 +30、王叔好感 +20；他會把藏了多年的一塊火晶岩礦精託給你；往後告吳監事多一個證人） [money>=1000] {money -1000} -> send
? 跟我去青山城鐵衣司，把這件事說出來（不用花錢，你會跟他一起到青山城；善惡 +10、王叔好感 +20；鐵衣司記你一功：鐵衣司的人功勞 +10，不是的話林捕頭好感 +5；往後告吳監事多一個證人） -> report
? 你先別聲張，裝作什麼都不知道（王叔留在礦上：主線「經書失竊」的隔天，吳監事的人就會動手） -> stay
# send
旁白：那天夜裡，王叔背著一個小包袱，跟著運礦的空車出了礦場大門。
王叔：（回頭看了一眼）我在城裡茶館有個老相識，先去那兒幫忙燒水。等這陣風過去……你自己也小心。
旁白：臨上車前，他從包袱底下摸出一塊用破布裹著的石頭，塞進你手裡。布一掀開，透出一片紅光。
王叔：這是我十幾年前在洞底撿的礦精，一直沒敢拿出來。我帶著是禍，你拿著，總有用得上的時候。
! flag P1Q01=送走; flag 王叔進城; flag 王叔證人; flag P1Q01結; npc 王叔 move 青山城茶樓 620; quest P1Q01 stage 3; quest P1Q01 done; fav 王叔 +20; karma +30; item kuangjing; mem 王叔 你救了他一命
旁白：（王叔在青山城的茶館落了腳，不會再回礦上。往後要是告吳監事，他就是一個活證人。）
-> end
# report
! call warp 青山城鐵衣司 700
林言：礦上死了人，埋在亂葬崗，你懷疑是吳監事的人幹的？
林言：（敲著桌子）吳缺是山河宗的監事。就憑一座新墳、幾句牆根底下聽來的話，我動不了他。
林言：不過人證要留著。這個老礦工，先在城裡找個地方住下，別回礦上了。等哪天有了真憑實據，他就是證人。
@if fac:鐵衣司 -> rep2
! fav 林言 +5
-> rep3
# rep2
! call facContrib 鐵衣司 +10 帶礦工報吳缺的案
# rep3
! flag P1Q01=報官; flag 王叔進城; flag 王叔證人; flag P1Q01結; npc 王叔 move 青山城茶樓 620; quest P1Q01 stage 3; quest P1Q01 done; fav 王叔 +20; karma +10; mem 王叔 你救了他一命; mem 林言 你帶礦工來報過吳缺的案
-> end
# stay
王叔：……對，對。裝作不知道。我什麼都沒聽過。
! flag P1Q01=知情; quest P1Q01 stage 2
-> end
`);
DB.dialog('d_P1Q01墳',`
旁白：亂葬崗角落有三座新堆的土包，連塊木牌都沒有。最邊上那座被野狗扒開了一角。
? 撥開土看看 -> dig
? 算了 -> end
# dig
旁白：土底下露出一隻手，手腕上綁著礦工的竹牌，刻著一個「劉」字。
旁白：你忍著噁心把土再撥開一點。老劉的脖子上沒有刀傷，喉頭卻塌下去一塊，像是被人一把捏碎的。
系統：線索：老劉不是跑了，是被人滅口的。下手的人練過武。
! flag P1Q01墳; call dAdd P1Q01線索 1; time +30
@if flag:P1Q01線索>=2 -> both
-> end
# both
! quest P1Q01 stage 1
系統：兩條線索都有了。回去告訴王叔。
`);
DB.dialog('d_P1Q01院',`
旁白：你貼著吳監事院子的後牆蹲下。牆裡有兩個護衛在說話，聲音壓得很低。
護衛甲：……老劉那個麻袋，埋得淺了，昨天野狗都刨出來了。
護衛乙：監事說了，秤的事知道的人不能留。礦工村那個姓王的老頭，嘴也碎，過些日子一起處理。
護衛甲：噓——外頭有動靜。
旁白：你屏住呼吸，等腳步聲走遠才敢站起來。
系統：線索：吳監事在滅口，下一個是王叔。
! flag P1Q01院; call dAdd P1Q01線索 1; time +30
@if flag:P1Q01線索>=2 -> both
-> end
# both
! quest P1Q01 stage 1
系統：兩條線索都有了。回去告訴王叔。
`);
DB.dialog('d_王叔進城',`
# start
王叔：（端著一壺熱水，看見你就笑了）來啦？坐，喝口茶，不收錢。
? 閒聊 {call chat 王叔} -> chat
? 礦上的事 -> mine
? 離開 -> end
# chat
王叔：茶館的活兒輕鬆多了，就是手閒得慌，老想找把鎬子。
-> start
# mine
@if flag:吳缺死 -> dead
王叔：吳監事的人來城裡打聽過我一回，掌櫃的說我回老家了。……你說，那個人什麼時候才遭報應？
-> start
# dead
王叔：聽說吳監事沒了。老劉他們，總算可以閉眼了。
-> start
`);

/* ═══════════════ P1Q02 張偉被打到瀕死（3 級出現，3 天後的那一天；使用者 2026-12-06 從第 9 天提前到第 5 天，後來改照等級）═══════════════
   不救：楊凌救他（照原樣）；楊凌已死：張偉第 6 天餓死（張偉線=死）。只有一次，不再出現（人救不救得活就這一天）。 */
DB.event({id:'P1Q02',kind:'chance',name:'張偉被打到瀕死',days:[5,5],tries:[{}],
 where:{map:'village',x:860,area:'礦工村',label:'倒在泥地上的張偉',look:'zw',ps:'down'},
 loud:'礦工村有人說，張偉交不夠定額，被打得趴在泥地上起不來了。',need:'金瘡藥，或分他幾兩火晶岩湊定額',
 get takenBy(){return yangDead()?null:'楊凌'},lost:()=>yangDead()?'張偉就沒救了':'楊凌會先把張偉救走',start:'d_P1Q02',onMiss:['call dP1Q02miss']});
/* 機緣開放期間，平常的張偉不出現（倒在泥地上那個才是他）；原本寫死第 5 天，改成等級制後跟著機緣（使用者 2026-12-07） */
DB.npc({id:'張偉',sched:[{h:[0,24],hide:1,cond:'chance:P1Q02=開放'}]});
DB.hook('dP1Q02miss',()=>{const f=G.flags;if(f.P1Q02)return;
 if(yangDead()){World.set('張偉線','死');World.set('張偉死',1);World.npcSet('張偉','dead');Ev.news('礦工村的張偉沒撐過去。他交不夠定額，被打得爬不起來，第二天早上就沒氣了。','傳聞');return}
 World.set('P1Q02','楊凌救');World.set('楊凌救張偉',1);World.set('張偉線','活');World.mem('張偉','楊凌救過他');if(f._P1Q02見過)World.mem('張偉','你從旁邊走過去');
 Ev.news('聽說楊凌把半死的張偉扶回了木屋，還分了他幾兩礦湊定額。','傳聞')});
DB.dialog('d_P1Q02',`
# start
! flag _P1Q02見過
旁白：礦工村的泥地上趴著一個人，背上全是鞭痕，嘴角的血已經乾了。是張偉。
張偉：（氣若游絲）……定額……還差三兩……牛管事說，明天再交不夠……就別想吃飯了……
? 給他用金瘡藥 [has:jcy] {item jcy -1; fav 張偉 +15; flag _P1Q02藥} -> med
? 把自己的礦分他三兩，幫他湊定額 [has:ore>=3] {item ore -3; fav 張偉 +15; flag _P1Q02礦} -> ore
? 不關我的事 -> leave
# med
旁白：你把藥粉撒在他背上。張偉疼得直抽氣，可呼吸慢慢平穩下來了。
@if flag:_P1Q02礦 -> saved
? 再分他三兩礦，湊夠定額 [has:ore>=3] {item ore -3; fav 張偉 +15; flag _P1Q02礦} -> saved
? 就這樣吧 -> saved
# ore
旁白：你把三兩火晶岩塞進他的礦簍。張偉愣愣地看著你，眼眶一下子紅了。
@if flag:_P1Q02藥 -> saved
? 再給他用金瘡藥 [has:jcy] {item jcy -1; fav 張偉 +15; flag _P1Q02藥} -> saved
? 就這樣吧 -> saved
# saved
張偉：……你、你為什麼要幫我？
我：你就當欠我一次。
張偉：嗯。我記著。
! flag P1Q02=救; flag 救張偉; flag 張偉線=活; mem 張偉 救過他; karma +20; chance P1Q02 done
-> end
# leave
旁白：你從他身邊走了過去。身後傳來一聲壓抑的咳嗽。
! mem 張偉 你從旁邊走過去
-> end
`);

/* ═══════════════ P1Q03 趙侯：補「退貨」分歧（買、殺價在 dialogs.js）═══════════════ */
for(const k of['cave1','cave2','cave5','3號礦洞','4號礦洞'])DB.map({id:k,lock:{cond:'has:map5｜flag:礦洞地圖背熟'}});
DB.dialog('d_P1Q03退貨',`
旁白：你把地圖攤開，從頭到尾看了三遍，把每一條岔路、每一個坑都記在腦子裡。
我：趙哥，這地圖我用不上了，退給你吧。
趙侯：退、退貨？你都看完了才說退？
我：沒折沒髒，你再賣給下一個人就是。給一百文就好。
趙侯：……（臉色鐵青地數了一百文）算我倒楣！以後別來找我！
! item map5 -1; money +100; fav 趙侯 -10; flag P1Q03=退貨; flag 礦洞地圖背熟; mem 牛管事 你退過趙侯的礦洞地圖; mem 趙侯 你看完地圖又退貨
旁白：遠處收礦台的牛管事抬頭看了這邊一眼。
`);

/* ═══════════════ P1Q04 兩把一樣的鎬子（小機緣；出現後第 11 天楊凌買走）═══════════════
   使用者 2026-12-07：排在「第一天：先撐過今天」（P1T引導）之後、礦洞地圖（P1Q03）之前：新手引導做完（睡過第一覺）那天才出現；沒有新手引導的出生地照舊。
   只在王鐵匠的鋪子。挑錯了（買到普通的那把），王鐵匠補一把新的精鐵鎬掛回去，照剩下天數再給機會，最多共 3 次；第 12 天楊凌買走就沒了。 */
DB.event({id:'P1Q04',kind:'chance',name:'兩把一樣的鎬子',days:[1,11],waitFor:()=>typeof P1T!='undefined'&&P1T.pend()?null:G.cal.day,
 where:{map:'village',npc:'王鐵匠',area:'礦工村・王鐵匠的鐵匠鋪'},need:'約 200 文；眼力好（精神 5）才看得出差別',takenBy:'楊凌',start:'d_P1Q04_0',
 onMiss:['flag 楊凌精鋼鎬; news 聽說楊凌在王鐵匠那兒花兩百文買了把精鐵鎬，回去一用才發現是精鋼的。'],tries:[{}]});
DB.dialog('d_P1Q04_0',`
# start
@if flag:_P1Q04補貨=1 -> again
王鐵匠：要打什麼？貨都在牆上，自己挑。
旁白：牆角靠著兩把鎬子，木柄、鎬頭一模一樣，掛著同一塊價牌：精鐵鎬，兩百文。
-> menu
# again
王鐵匠：上回那把好用吧？精鐵鎬又打了一把，掛回去了。
旁白：牆角又靠著兩把一模一樣的鎬子：一把是新打的，一把是上回剩下的。王鐵匠隨手一掛，已經分不出哪把是哪把了。
-> menu
# menu
? 仔細看看那兩把鎬子 -> look
? 看看其他貨 {shop smith} -> menu
? 閒聊 {call chat 王鐵匠} -> chat
? 離開 -> end
# chat
王鐵匠：鎬子要常磨。鈍了的鎬子，力氣全白費。
-> menu
# look
@if spi>=5 -> see
旁白：你拿起來掂了掂，兩把一樣重，一樣沉。看不出差別。
? 隨便挑一把（200 文） [money>=200] {money -200; call dRoll 50 _P1Q04運} -> pick
? 算了 -> menu
# pick
@if flag:_P1Q04運=1 -> lucky
旁白：你挑了右邊那把。回去鑿了幾下，就是一把普通的精鐵鎬。
! item pick2; flag _P1Q04補貨=1; chance P1Q04 fail 你挑到的是普通的那把
-> end
# lucky
旁白：你挑了左邊那把。回去鑿了幾下，鎬尖一點都沒捲——這不是精鐵，是精鋼！
! item pick3; flag P1Q04=運氣; flag 精鋼鎬=玩家; chance P1Q04 done
-> end
# see
旁白：左邊那把，鎬尖的紋路細密，敲起來聲音清脆——是精鋼。王鐵匠自己大概都沒發現。
系統：精鋼鎬子：鑿礦快兩成（精鐵鎬只快一成），力量 +3、攻擊 +8（精鐵鎬是力量 +2、攻擊 +1）。
? 不吭聲，照精鐵鎬的價錢買下（200 文） [money>=200] {money -200; item pick3; flag P1Q04=撿漏; flag 精鋼鎬=玩家; chance P1Q04 done} -> buy
? 告訴王鐵匠真相 -> truth
? 再想想 -> menu
# buy
王鐵匠：兩百文，收好。鎬子用壞了再來。
-> end
# truth
我：王師傅，左邊這把不是精鐵，是精鋼。
王鐵匠：（拿起來對著光看了半天）……還真是！前年給山河宗打的那批剩下的，怎麼混進來了。
王鐵匠：你這孩子實在。換了別人，早就揣著跑了。這樣，五百文賣你，以後鎬子鈍了拿來，我免費給你磨。
? 買下（500 文） [money>=500] {money -500; item pick3; flag P1Q04=誠實; flag 精鋼鎬=玩家; flag 王鐵匠修鎬; call dP1Q04truth; chance P1Q04 done} -> buy2
? 現在錢不夠，晚點再來 {call dP1Q04truth} -> keep
# buy2
王鐵匠：好好用。這把鎬子跟對人了。
-> end
# keep
王鐵匠：行，我給你留著。別讓我等太久啊。
旁白：（他嘴上說留著，鎬子其實還掛在牆上。機緣的期限一過，就會被別人買走。）
-> end
`);
DB.hook('dP1Q04truth',()=>{if(F('_P1Q04說破'))return;World.set('_P1Q04說破',1);World.addFav('王鐵匠',20);World.mem('王鐵匠','你老實告訴他鎬子是精鋼的')});
/* ═══════════════ P1Q05 火晶岩礦精怎麼處置（拿到礦精後自動開始）═══════════════ */
DB.map({id:'hut',points:[{id:'d埋礦精',x:700,label:'床底下的泥地',prop:'dug',cond:'has:kuangjing,!flag:P1Q05｜flag:礦精埋藏',act:'call dBuryJing'}]});
DB.hook('dBuryJing',async()=>{
 if(F('礦精埋藏')){const c=await UI.ask('床底下','<p>你埋礦精的地方還在。要挖出來嗎？</p>',[['挖出來',1],['算了',0]]);if(!c)return;Inv.give('kuangjing',1,true);World.set('礦精埋藏',undefined);Ex.dirty();return}
 const c=await UI.ask('床底下','<p>床底下的泥地可以挖個坑。要把火晶岩礦精埋起來，以後再拿出來用嗎？</p>',[['埋起來',1],['算了',0]]);if(!c)return;
 Inv.take('kuangjing',1);World.set('P1Q05','埋');World.set('礦精埋藏',1);Clock.advance(20,'埋東西');/* 埋起來＝之後再決定，任務維持進行中（測試總表 110） */UI.toast('你把礦精用破布包好，埋進床底下。想好了再挖出來處置','gold');Ex.dirty()});
DB.dialog('d_P1Q05孫',`
旁白：你把礦精往櫃檯上一放。孫瘸子的眼睛一下子亮了，又飛快地瞇起來。
孫瘸子：好東西……來路我不問。一百兩，現銀。這價錢，整個青山城沒人比我給得高。
? 成交 {item kuangjing -1; money +100000; karma -10; flag P1Q05=孫瘸子; flag 收贓; quest P1Q05 stage 1; quest P1Q05 done; mem 孫瘸子 賣過他火晶岩礦精} -> ok
? 不賣了 -> end
# ok
孫瘸子：爽快。以後有這種貨，還找我。
`);
DB.dialog('d_P1Q05吳',`
旁白：你雙手捧著礦精遞過去。吳缺接過來，在手裡掂了掂，臉上第一次有了笑意。
吳缺：5 號礦洞出來的？……好，很好。這東西交給我，比放在你身上安全。
吳缺：你是個懂事的。以後在礦上，有什麼難處來找我。
! item kuangjing -1; fav 吳缺 +20; flag 吳缺賞識; flag P1Q05=吳缺; quest P1Q05 stage 1; quest P1Q05 done; mem 吳缺 你把火晶岩礦精獻給他
`);
DB.dialog('d_P1Q05牛',`
旁白：牛管事看著櫃檯上的礦精，愣了好一會兒，才用布把它蓋住。
牛管事：這種東西，私藏是要掉腦袋的。你拿來交公……好，這件事我記著，也會讓上頭的人知道。
! item kuangjing -1; fav 牛管事 +15; flag 徐青注意; flag P1Q05=牛管事; money +20000; quest P1Q05 stage 1; quest P1Q05 done; mem 牛管事 你把火晶岩礦精交了公
旁白：牛管事從抽屜裡數出二十兩給你：「礦上的賞錢。拿著，別聲張。」
`);

/* ═══════════════ P1Q06 失蹤者名單（P1E02 完成後第 9 天起）═══════════════ */
const P1Q06L={
 張偉:'張偉？……對，是我。老家在南邊。是我家裡人在找我嗎？',
 陳旭:'陳旭……是我。名單上有我？我媽她……她還好嗎？',
 楊凌:'（停下鎬子，看了你很久）……是我。跟他們說，我很好。',
 林國梁:'林國梁？是我啊！有人來救我們了？太好了，那我還挖什麼礦！萌萌，萌萌你快來！',
 吳萌:'吳萌是我……國梁也在名單上嗎？我們是一起進來的。',
 王騰:'王騰！對對對，是我！哈，原來外面還有人記得我這號人物。',
 李天野:'李天野，是我。……替我跟外面說一聲，我在這裡過得不差。'};
DB.hook('dP1Q06',async id=>{if(F('P1Q06:'+id))return;World.set('P1Q06:'+id,1);const n=(+F('P1Q06數')||0)+1;World.set('P1Q06數',n);
 await Dlg.line(World.npcName(id),P1Q06L[id]||'……是我。');
 if(id=='林國梁'||id=='吳萌')World.set('P1Q06林吳',1);
 if(n>=5){Quest.act('P1Q06','stage',1);UI.toast('失蹤者名單：已經找到 5 個人，回去告訴陳國慶','gold')}else UI.toast(`失蹤者名單：找到 ${n}／5`,'gold')});
DB.dialog('d_P1Q06',`
# start
@if flag:P1Q06數>=5 -> done
@if flag:P1Q06=找 -> wait
陳國慶：（從懷裡掏出一張摺得很整齊的紙）有件事想請你幫忙。這是失蹤者名單，上面的人都是外面家屬報上來的。
陳國慶：我們救援小組想先確認，有多少人還……還好好的。名單上的陳旭我問過了，就是跟我在同一個礦脈挖礦的小夥子。
陳國慶：我們人手少，礦上的人又多。剩下的，你幫我問問？
? 幫他問 {flag P1Q06=找; flag P1Q06:陳旭; flag P1Q06數=1; quest P1Q06 start} -> yes
? 我自己都顧不上 -> end
# yes
陳國慶：謝謝。名單上的名字我抄一份給你。連陳旭湊滿五個人，就夠我們先報平安了。
-> end
# wait
陳國慶：找到幾個了？不急，慢慢來。
-> end
# done
陳國慶：五個人……都還活著。（他把名單按在胸口，閉了一下眼睛）
@if flag:P1Q06林吳 -> lw
-> news
# lw
陳國慶：林國梁和吳萌你也找到了？那兩個孩子……唉，家裡人託我一定要把他們帶回去。
# news
陳國慶：你幫了大忙，我也跟你說點外面的事。
陳國慶：外面已經過了兩個多月了。進遊戲的人，身體都被集中送到幾家醫院，有專人照護。
陳國慶：家屬天天在醫院外面等。上頭還在想辦法……可是這個世界，進得來，出不去。我們這批人，是自願進來的。
陳國慶：以後有什麼要幫忙的，儘管開口。
! fav 陳國慶 +30; flag 救援小組情報; flag P1Q06結; quest P1Q06 stage 2; quest P1Q06 done; mem 陳國慶 你幫他找過失蹤者名單上的人
`);

/* ═══════════════ P1Q07 馬猴的礦位 ═══════════════ */
DB.dialog('d_P1Q07',`
# start
馬猴：（勾住你的肩膀）兄弟，幫我個忙。東頭有個老東西叫孫老蔫，占了我看上的礦位，好說歹說就是不讓。
馬猴：你去教訓教訓他，讓他知道礦工村誰說了算。事成之後，他簍子裡那些礦歸你。
? 答應（打贏孫老蔫拿他的礦；善惡 −20，馬猴好感 +20） {quest P1Q07 start} -> do
? 反過來教訓馬猴（要打贏馬猴；善惡 +10，王叔、張偉、趙侯好感 +5） {quest P1Q07 start} -> rev
? 不幹 -> end
# do
旁白：孫老蔫正蹲在礦位上啃餅子。看見你走過來，他把鎬子攥緊了。
孫老蔫：又是馬猴叫你來的？這礦位我挖了八年……
? 動手 {battle P1Q07_老礦工} -> do2
? 下不了手 -> soft
# soft
旁白：你轉身走了。身後的孫老蔫愣了半天，才繼續啃他的餅子。
-> end
# do2
@if flag:_勝=0 -> end
旁白：孫老蔫被你推倒在礦渣上，礦簍滾出老遠。他爬起來，一句話也沒說，抱著鎬子走了。
馬猴：痛快！兄弟，夠意思。那老東西簍子裡的礦，你拎走，算我請的。
! flag P1Q07=照做; flag 馬猴小弟; flag 好礦位; karma -20; fav 馬猴 +20; item ore +30; quest P1Q07 stage 1; quest P1Q07 done; mem 孫老蔫 被你搶了礦位
-> end
# rev
我：孫老蔫挖了八年的礦位，憑什麼讓給你？
馬猴：喲，翅膀硬了？兄弟們，給他鬆鬆骨頭！
! battle P1Q07_馬猴
@if flag:_勝=1 -> rev2
旁白：你醒過來時，馬猴正蹲在旁邊剔牙。
馬猴：就這點本事，也學人出頭？孫老蔫的礦位歸我了，你往後少在我面前晃。
! flag P1Q07=反打輸; karma +5; fav 馬猴 -20; quest P1Q07 fail; mem 馬猴 把你打趴過
-> end
# rev2
旁白：馬猴捂著肚子跪在地上，他那兩個跟班早跑沒影了。圍觀的礦工裡，不知誰帶頭叫了一聲好。
孫老蔫：（遠遠地朝你拱拱手）小兄弟，謝了。
! flag P1Q07=教訓馬猴; call dAdd 礦工好感 15; fav 王叔 +5; fav 張偉 +5; fav 趙侯 +5; karma +10; quest P1Q07 stage 1; quest P1Q07 done; mem 馬猴 被你當眾打趴
`);

/* ═══════════════ P1Q10 芸娘的舊契紙（原創；P1E06-c 完成後第 6 天起）═══════════════ */
DB.map({id:'青山碼頭倉庫',points:[{id:'d芸娘倉庫',x:900,label:'倉庫深處的燈光',prop:'lamp',cond:'flag:P1Q10進度=1,night',act:'dialog d_P1Q10倉庫'}]});
DB.dialog('d_P1Q10',`
# start
林言：（揮手讓旁人退下，沉默了一會兒）有件私事……我不想讓衙門裡的人知道。
林言：我府上的芸娘，以前在青山城碼頭唱過曲。蛇幫有人手上還捏著她當年的一張身契。
林言：這幾天有人往院子裡丟紙條，要她拿我書房裡的公文去換那張紙。
林言：芸娘沒做錯什麼。我只想把那張紙拿回來，事情悄悄了結。
? 我去辦 {flag P1Q10進度=1; quest P1Q10 start} -> yes
? 這是林捕頭的家事，我不方便插手 {flag P1Q10=不管} -> no
# yes
林言：紙條上說，讓她夜裡把東西送到碼頭倉庫。拜託了。
-> end
# no
林言：……也是。當我沒說。
旁白：（林言沒再提起這件事。芸娘的身契，你從此插不上手了。）
`);
DB.dialog('d_P1Q10倉庫',`
# start
旁白：倉庫深處點著一盞油燈。兩個蛇幫打手坐在麻包上賭錢，桌上壓著一張發黃的紙。
打手甲：那娘們今晚要是不來，明天就把這張紙貼到林捕頭的衙門口去。
? 悄悄摸過去，拿回契紙，不留話柄 {battle P1Q10_倉庫} -> quiet
? 叫上巡夜的捕快，當場拿人 -> loud
? 先退出去 -> end
# quiet
@if flag:_勝=0 -> end
旁白：兩個打手倒在麻包堆裡。你把那張身契塞進懷裡，吹熄了油燈。
! flag P1Q10=暗中; flag P1Q10進度=2; quest P1Q10 stage 1
-> end
# loud
旁白：你跑去叫來巡夜的捕快，一群人舉著火把衝進倉庫，把兩個打手按在地上。
旁白：火把底下，桌上那張身契誰都看見了。圍觀的力工交頭接耳：「芸娘？林捕頭府上那個？」
! flag P1Q10=公開; flag P1Q10進度=2; quest P1Q10 stage 1
`);
DB.dialog('d_P1Q10回報',`
# start
@if flag:P1Q10=公開 -> loud
旁白：你把那張發黃的身契交給林言。他看了一眼，把它湊到燈上燒了。
林言：……謝謝。這份人情，我記著。
! fav 林言 +30; flag 巡查處人情; flag P1Q10進度=3; quest P1Q10 stage 2; quest P1Q10 done; mem 林言 你悄悄替芸娘拿回了身契
-> end
# loud
林言：人是抓到了。可整個碼頭都知道芸娘的事了。
林言：（苦笑）也好，省得以後再有人拿這個說事。……還是謝謝你。
! fav 林言 +10; flag 巡查處人情; flag P1Q10進度=3; quest P1Q10 stage 2; quest P1Q10 done; mem 林言 你當眾抓了勒索芸娘的人
! news 碼頭傳開了：林捕頭府上的芸娘，原來以前在碼頭唱過曲。
`);

/* ═══════════════ P1Q13 溫遊（要先在武市和溫遊起衝突）═══════════════ */
DB.dialog('d_P1Q13衝突',`
# start
我：路是你家開的？
溫遊：（愣了一下，隨即冷笑）在長河州府，還沒人敢這樣跟本少爺說話。給我打！
! flag 頂撞世子幫; call dDay 溫遊衝突日; quest P1Q13 start; battle P1Q13_打手
@if flag:_勝=1 -> win
! flag 溫遊衝突=敗
-> end
# win
! flag 溫遊衝突=勝
旁白：兩個打手躺在地上哼哼。溫遊的臉一陣青一陣白，丟下一句「你給我等著」，轉身走了。
`);
DB.dialog('d_P1Q13和解',`
# start
@if flag:溫遊衝突=敗 -> lost
溫遊：（遠遠就拱起手，滿臉堆笑）哎呀，可算等到你了！上回是我有眼不識泰山。
溫遊：今天我做東，在溫家的花廳擺了一桌。一杯酒，咱們把前帳一筆勾銷？
-> feast
# lost
溫遊：（搖著扇子走過來）喲，還認得本少爺吧？上回我的人下手重了點。
溫遊：本少爺不記仇。今天我做東，在溫家的花廳擺了一桌。一杯酒，咱們把前帳一筆勾銷？
# feast
旁白：席上，溫遊親手替你斟酒，一口一個「兄弟」，把世子幫在州府的門路吹得天花亂墜。
? 一笑泯恩仇，交他這個朋友 -> forgive
? 放下酒杯，當著眾人的面賞他一巴掌 -> slap
# forgive
溫遊：痛快！以後你就是我溫遊的朋友。
! flag P1Q13=原諒; flag 世子幫耳目; fav 溫遊 +20; quest P1Q13 stage 1; quest P1Q13 done; mem 溫遊 和你喝過和解酒
-> end
# slap
旁白：清脆的一聲。滿樓的人都安靜了。溫遊捂著臉，愣了半晌，居然站起來朝你作了個揖。
溫遊：是、是我不懂規矩。這一巴掌，我認。
旁白：隔天，治安處的溫空懸——溫遊的爹——派人捎來一句話：「我那兒子不成器，教訓得好。」
! flag P1Q13=掌嘴; fav 溫空懸 +10; mem 溫空懸 你當眾教訓過溫遊; mem 溫遊 被你當眾掌嘴; rep 長河州府 +5; quest P1Q13 stage 1; quest P1Q13 done
`);

/* ═══════════════ P1Q14 鐵牛的好刀 ═══════════════ */
DB.hook('dP1Q14base',()=>{World.set('_P1Q14基準',(G.stats.kills||{})['鐵刺蜘蛛']||0)});
DB.dialog('d_P1Q14',`
# start
鐵牛：（把鐵錘往砧子上一扔）好刀？我這輩子打了上千把刀，沒一把稱得上「好」。
鐵牛：缺的是料。鐵刺蜘蛛的毒囊拿來淬火，刀身才夠韌；再拿赤金包刀脊，砍到骨頭也不捲刃。
鐵牛：二十個毒囊，五十兩赤金。你要是弄得來，我給你打把刀；或者你想要礦上用的傢伙，我也接。
? 我去弄 {flag P1Q14=接; call dP1Q14base; quest P1Q14 start} -> yes
? 算了 -> end
# yes
鐵牛：鐵刺蜘蛛在赤金礦 2 號洞裡最多。小心點，那東西的毒不是鬧著玩的。
系統：接下之後殺的鐵刺蜘蛛，會自動割下毒囊放進行囊。
`);
DB.dialog('d_P1Q14交',`
# start
@if has:鐵刺蜘蛛毒囊>=20,has:ore2>=50 -> ok
鐵牛：料不夠。二十個毒囊、五十兩赤金，少一樣都不行。
-> end
# ok
鐵牛：（一個個捏過毒囊，又掂了掂赤金）好料。說吧，要刀，還是要鋤？
? 訂製精鋼刀（力量 +6、攻擊 +28，三天後取） {item 鐵刺蜘蛛毒囊 -20; item ore2 -50; flag P1Q14=刀; call dLaterDay 3 P1Q14取刀日; quest P1Q14 stage 1} -> blade
? 打百鍊赤金鶴嘴鋤（料交給他抵一半，再付一千兩，三天後取；鍛造台上買要兩千兩） [money>=1000000] {item 鐵刺蜘蛛毒囊 -20; item ore2 -50; money -1000000; flag P1Q14=鶴嘴鋤; call dLaterDay 3 P1Q14取刀日; quest P1Q14 stage 1} -> pick
# blade
鐵牛：三天。三天後來拿，少一天都不給。
-> end
# pick
鐵牛：毒囊拿來淬火，赤金摻進鋤刃，這些料抵掉一半。再收你一千兩工錢，三天後來拿。
`);
DB.hook('dLaterDay',(n,k)=>{World.set(k,G.cal.day+(+n||1))});
/* 選鶴嘴鋤：材料抵一半、再付一千兩（使用者 2026-12-08；原本材料退回、要另外付兩千兩，等於沒有獎勵） */
DB.dialog('d_P1Q14取鋤',`
鐵牛：（把一柄鋤頭往桌上一放，鋤刃泛著赤金色）拿去。鋤刃淬過毒囊的汁，礦石一鋤就開。
! item 百鍊赤金鶴嘴鋤; flag P1Q14=完成; quest P1Q14 stage 2; quest P1Q14 done; fav 鐵牛 +20
`);
DB.dialog('d_P1Q14取',`
鐵牛：（從牆上取下一把刀，刀身泛著暗青色的光）拿去。這是我這輩子打得最好的一把。
! item 精鋼刀; flag P1Q14=完成; quest P1Q14 stage 2; quest P1Q14 done; fav 鐵牛 +20
`);

/* ═══════════════ P1Q16 黑水寨的水匪（亭江）═══════════════ */
DB.map({id:'江邊沉船',points:[{id:'d水寨快船',x:1300,label:'黑水寨的快船',prop:'boat',cond:'flag:P1Q16進度=1',act:'dialog d_P1Q16快船'}]});
DB.dialog('d_P1Q16',`
# start
江伯：（蹲在船頭，網補了一半就停了手）黑水寨的水匪，每個月十五來一趟，把最好的漁獲全搬走。
江伯：上個月老鄭家不肯給，船都被鑿沉了。官府？王總捕頭手下就那麼幾個人……
? 我去會會他們 {flag P1Q16進度=1; quest P1Q16 start} -> yes
? 我也沒辦法 -> end
# yes
江伯：他們的快船就藏在江邊那艘沉船後頭。你一個人去太險了，找王總捕頭幫忙也行——不過那人得給點好處才肯動，而且他的人多半只在旁邊吆喝，真要動手的還是你。
`);
DB.dialog('d_P1Q16快船',`
# start
旁白：沉船後面的蘆葦叢裡藏著三條快船。幾個水匪正圍著火堆喝酒，頭目臉上一道疤從眉骨拉到嘴角。
水寨頭目：喲，打魚的派人來了？
? 動手 {battle P1Q16_水寨} -> fight
? 談：「漁獲分你兩成，以後別再上門搶。」（善惡 −10；漁村從此每月被抽兩成，王總捕頭不會記你的功） -> deal
? 先退回去 -> end
# fight
@if flag:_勝=0 -> end
旁白：頭目被你一腳踹進江裡，剩下的水匪划著船逃了。你把三條快船的纜繩全砍了。
! flag P1Q16=打寨; flag P1Q16進度=2; quest P1Q16 stage 1
-> end
# deal
水寨頭目：兩成？（他上下打量你）……行，看你有膽子一個人來。以後每月兩成，少一條魚都不行。
! flag P1Q16=分成; flag P1Q16進度=2; karma -10; quest P1Q16 stage 1
`);
DB.dialog('d_P1Q16官兵',`
# start
王世昌：黑水寨？（他慢悠悠喝了口茶）我手下就這麼幾個人，出去一趟，衙門誰看？
王世昌：……當然，弟兄們要是能喝上幾頓酒，腿腳也會快一點。
? 給五兩酒錢（敵人一樣多，還是你動手；買的是王世昌的交情：好感 +10。打輸錢不退） [money>=5000] {money -5000} -> go
? 算了 -> end
# go
王世昌：好！弟兄們，抄傢伙！
! battle P1Q16_官兵
@if flag:_勝=1 -> win
王世昌：撤撤撤！這幫水匪比我想的還狠。
-> end
# win
旁白：捕快們在一旁吶喊助威，真正動手的是你。水匪的快船燒了兩條，頭目被你打得翻下船去，趁亂跳江跑了。
王世昌：痛快！這功勞，我記你頭一份。
! flag P1Q16=官兵; flag P1Q16進度=2; fav 王世昌 +10; quest P1Q16 stage 1
`);
DB.dialog('d_P1Q16回報',`
# start
@if flag:P1Q16=分成 -> deal
江伯：（握著你的手直搖）他們真的不來了？好、好！今晚來家裡喝魚湯！
江小魚：我就說你行！
! fav 江伯 +20; fav 江小魚 +10; rep 亭江城 +5; flag 亭江捕快名額; flag 抓到黑水雙煞; flag P1Q16進度=3; quest P1Q16 stage 2; quest P1Q16 done
旁白：隔天，王總捕頭派人傳話：「黑水寨的事辦得漂亮。捕快房還有一個缺，十兩銀子，隨時來。」
-> end
# deal
江伯：兩成……（他嘆了口氣）總比全被搶了好。辛苦你了。
! fav 江伯 +5; flag P1Q16進度=3; quest P1Q16 stage 2; quest P1Q16 done
`);

/* ═══════════════ P1Q17 苦竹村的狼群 ═══════════════ */
DB.map({id:'苦竹林子',points:[{id:'d狼窩',x:1400,label:'狼窩',prop:'bones',cond:'flag:P1Q17進度=1',act:'dialog d_P1Q17狼窩'}]});
DB.dialog('d_P1Q17',`
# start
田老漢：（蹲在牛棚前，一口一口抽著旱菸）兩頭牛，一夜之間全沒了。後山的狼群，領頭的那隻大得跟小牛犢似的。
田老漢：沒了牛，秋天的地拿什麼犁？寺裡的田也耽誤了……
? 我去把狼王殺了 {flag P1Q17進度=1; quest P1Q17 start} -> yes
? 幫不上忙 -> end
# yes
田老漢：狼窩在林子裡，獵戶小屋再往裡走。你要是一個人不行，去寺裡武僧堂找覺忘堂主，他們不會不管。
`);
DB.dialog('d_P1Q17狼窩',`
# start
旁白：林子深處一片亂石，地上全是啃剩的骨頭。一隻灰背巨狼從石頭後面站起來，喉嚨裡滾著低吼。
? 動手 {battle P1Q17_狼王} -> after
? 先退 -> end
# after
@if flag:_勝=0 -> end
旁白：狼王倒在亂石堆裡，剩下的狼夾著尾巴逃進了深山。你剝下牠的皮。
! item 狼皮; flag P1Q17=殺狼王; flag P1Q17進度=2; quest P1Q17 stage 1
`);
DB.dialog('d_P1Q17武僧',`
# start
覺忘：苦竹村的狼？那是寺裡的佃戶，哪有不管的道理。
覺忘：明天我帶幾個弟子上山，兩天後就有結果。施主有心了。
系統：兩天後，再去苦竹村找田老漢。
! flag P1Q17=武僧堂; flag P1Q17進度=2; call dLaterDay 2 P1Q17狼解日; quest P1Q17 stage 1; time +60
`);
DB.dialog('d_P1Q17回報',`
# start
@if flag:P1Q17=武僧堂 -> monk
田老漢：（捧著狼皮看了又看）好傢伙，就是這畜生！你是苦竹村的恩人吶！
阿禾：爹，我就說吧！
! fav 田老漢 +20; fav 阿禾 +10; rep 苦竹村 +5; call facContrib 苦覺寺 +10 苦竹村除狼害; karma +10; flag P1Q17進度=3; quest P1Q17 stage 2; quest P1Q17 done
-> end
# monk
@if !d到:P1Q17狼解日 -> monkw
田老漢：武僧堂的師父們上山去了，昨天扛著幾張狼皮下來，狼群散了。多虧你跑這一趟。
! fav 田老漢 +10; call facContrib 苦覺寺 +10 苦竹村除狼害; flag P1Q17進度=3; quest P1Q17 stage 2; quest P1Q17 done
-> end
# monkw
田老漢：寺裡答應了？那就好……師父們還沒下山，再等兩天看看。
`);

/* ═══════════════ P1Q18 爛泥巷的孩子（原創）═══════════════ */
DB.map({id:'西郊山谷',points:[{id:'d人牙子',x:1500,label:'人牙子的窩棚',prop:'tent',cond:'flag:P1Q18進度=1',act:'dialog d_P1Q18窩棚'}]});
DB.dialog('d_P1Q18',`
# start
獨眼劉：（沒了平常那股橫勁，眼睛通紅）巷子裡的小石頭和丫丫，昨天傍晚被人拐了。
獨眼劉：有人看見一輛蓋著草蓆的板車往西城門去了。我一個要飯的頭子，帶著一群叫花子，追上去也是送死……
? 我去追 {flag P1Q18進度=1; quest P1Q18 start} -> yes
? 這種事找官府吧 -> end
# yes
獨眼劉：西城門出去，西郊山谷那邊有個窩棚，以前就是人牙子落腳的地方。拜託了！
`);
DB.dialog('d_P1Q18窩棚',`
# start
旁白：山谷裡搭著一個破窩棚，裡面傳出小孩壓著嗓子的哭聲。一個精瘦的漢子擋在門口，身後站著一個拿刀的盜匪。
人牙子：（打量你一眼，從懷裡摸出一錠銀子）朋友，路過的吧？這是五兩，當沒看見，大家都好。
? 動手救人 {battle P1Q18_窩棚} -> fight
? 收下銀子，轉身走人（善惡 −30；任務失敗，孩子會被賣掉；獨眼劉會知道） {money +5000; karma -30; flag P1Q18=收錢; quest P1Q18 fail} -> take
? 先退 -> end
# fight
@if flag:_勝=0 -> end
旁白：你砍斷繩子，窩棚角落裡縮著兩個孩子——小石頭和丫丫，丫丫還不到你的腰。小石頭一把抱住你的腿，哭得說不出話。
! flag P1Q18=救人; flag P1Q18進度=2; quest P1Q18 stage 1
-> end
# take
旁白：你收起銀子走了。走出很遠，好像還能聽見窩棚裡的哭聲。
! flag P1Q18進度=9; mem 獨眼劉 你收了人牙子的錢
`);
DB.dialog('d_P1Q18回報',`
# start
獨眼劉：（把兩個孩子摟在懷裡，用袖子胡亂抹臉）……我獨眼劉這輩子沒求過人，也沒謝過人。
獨眼劉：以後在爛泥巷，你就是我親兄弟。有什麼要打聽的，我讓整個南城的叫花子替你跑腿。
! fav 獨眼劉 +20; rep 長河州府 +5; karma +20; flag P1Q18進度=3; quest P1Q18 stage 2; quest P1Q18 done; mem 獨眼劉 你救回了爛泥巷的孩子
`);

/* 收了人牙子的錢：獨眼劉知道以後（測試總表 59） */
DB.dialog('d_P1Q18劉知',`
# start
獨眼劉：（擋在巷口，獨眼死死盯著你）有人看見你從西郊山谷回來，懷裡揣著銀子。
獨眼劉：小石頭和丫丫，再也回不來了。聽說是被賣去了北邊的礦上。
獨眼劉：滾出爛泥巷。往後別讓我在南城看見你。
! flag P1Q18劉知; fav 獨眼劉 -50; mem 獨眼劉 你收了人牙子的錢，害爛泥巷丟了兩個孩子
`);
/* ═══════════════ P1Q19 牛管事：「你是洪坤城楊家的人嗎？」（3 級起，第一次找他交礦時）═══════════════
   ev_a 選替死鬼時讀 P1Q19（不是「否認」就算被懷疑）和 楊家子弟。 */
DB.dialog('d_P1Q19',`
# start
牛管事：（收礦的手停了一下，盯著你的臉看了好一會兒）……你，是不是洪坤城楊家的人？
? 承認：「是又怎樣？」 -> yes
? 否認：「什麼楊家？沒聽過。」 -> no
? 反問：「楊家怎麼了？」 -> ask
# yes
牛管事：（把聲音壓得很低）果然……眉眼像。你放心，我跟楊家有舊。在這礦上，我能照應的地方，一定照應。
牛管事：不過這話別再對第二個人說。礦上，有人比我更想知道楊家還剩誰。
! flag P1Q19=承認; flag 楊家子弟; fav 牛管事 +15; mem 牛管事 你自稱是洪坤城楊家的人
旁白：（這話要是傳到吳監事耳裡，你在礦上就成了他的眼中釘。）
-> end
# no
牛管事：……也是，我看錯了。去交礦吧。
! flag P1Q19=否認
-> end
# ask
牛管事：你不知道？（他嘆了口氣）洪坤城鬧民變那年，一夥土匪趁亂衝進楊家，把一家老小全殺了。帶頭的叫鄭大刀，現在還占著楊家的老宅。
牛管事：楊家待我有恩……算了，跟你說這些做什麼。去交礦吧。
! flag P1Q19=反問; flag 洪坤城線; fav 牛管事 +5; mem 牛管事 你問過楊家的事
系統：「屠戶」鄭大刀在鐵衣司黑榜上（洪坤城廢墟・楊家舊宅），各城公告牆的通緝令接得到。
旁白：（你沒有一口否認。在牛管事眼裡，你多半還是楊家的人。這話要是傳到吳監事耳裡，你在礦上就成了他的眼中釘。）
`);

/* ═══════════════ P1Q20 湯告不服（P1E06-c 完成後第 4 天起，赤金礦監事或山河宗的人）═══════════════ */
DB.dialog('d_P1Q20',`
# start
徐青：吳嘯塵、陳旭他們當了管事，湯告那幾個老管事不服氣，帶著人在洞口磨洋工。
徐青：湯告在礦上待了十幾年，手底下有一批老礦工。怎麼處置，你去看著辦。
? 我去找他談 {flag P1Q20=接; quest P1Q20 start} -> end
? 這事我不管 -> end
`);
DB.dialog('d_P1Q20湯',`
# start
湯告：（雙手抱胸，眼皮都不抬）新管事？一群剛進來兩個月的毛頭小子，懂什麼赤金。
? 拿二十兩安撫他，讓他繼續帶老礦工（湯告好感 +20，老礦工照常下洞） [money>=20000] {money -20000} -> calm
? 把他趕出赤金礦（他會投到楊志文門下） -> out
? 再想想 -> end
# calm
湯告：（愣了一下，臉色緩下來）……監事肯給我這個面子，我湯告也不是不識抬舉的人。明天起，我讓老傢伙們照常下洞。
! flag P1Q20=安撫; flag 湯告礦股; call dAdd 赤金礦穩定度 10; fav 湯告 +20; quest P1Q20 stage 1; quest P1Q20 done
-> end
# out
湯告：好、好！你們等著！
旁白：當天下午，湯告帶著他的鋪蓋卷下了山。聽說他去了山河宗，投到楊志文門下。
! flag P1Q20=趕走; flag 湯告投楊志文; call dAdd 赤金礦穩定度 -5; npc 湯告 move 山河宗執事堂 1200; quest P1Q20 stage 1; quest P1Q20 done
`);

/* ═══════════════ 可重複委託（1.7.2）═══════════════ 公告牆：board 寫的是區（MAP[地圖].rg）。 */
const C=o=>DB.bounty(Object.assign({kind:'委託',auto:1,repeat:1,level:'不入品'},o));
const workH=(...ids)=>G=>{const w=G.daily.work||{};return ids.reduce((s,k)=>s+(w[k]||0),0)};
C({id:'P1委-交礦火晶岩',name:'交礦定額・火晶岩',giver:'火晶岩礦收礦台',board:['青山礦區'],desc:'礦上今天的定額還差一截，急收火晶岩十兩，照三倍價給三百文（牛管事平常一兩收十文）。',need:{item:['ore',10]},reward:{money:300,exp:'1h',fx:'fav 牛管事 +1'}});
C({id:'P1委-交礦赤金',name:'交礦定額・赤金',giver:'赤金礦帳房',board:['赤金礦'],desc:'帳房急收赤金五兩，給三兩銀子（管事桌平常一兩赤金收四十文，五兩才兩百文）。',need:{item:['ore2',5]},reward:{money:3000,exp:'1h'}});
C({id:'P1委-清礦鼠',name:'礦洞清怪・礦鼠',giver:'火晶岩礦管事',board:['青山礦區','青山城'],desc:'礦洞裡的礦鼠又多起來了，清掉四十隻。',need:{kill:['w_rat',40,'!赤金']},reward:{money:1000,exp:'1.5h'}});
C({id:'P1委-清礦蟲',name:'礦洞清怪・礦蟲',giver:'火晶岩礦管事',board:['青山礦區'],desc:'5 號礦洞的礦蟲爬到坑道口來了，清掉三十隻。',need:{kill:['scorp',30]},reward:{money:1500,exp:'2h'}});
C({id:'P1委-清赤金鼠',name:'礦洞清怪・赤金礦鼠',giver:'赤金礦帳房',board:['赤金礦'],desc:'赤金礦洞裡的礦鼠咬斷了好幾條繩梯，清掉四十隻（只算赤金礦打的）。',need:{kill:['w_rat',40,'赤金']},reward:{money:2000,exp:'1.5h',fac:['山河宗',3]}});
C({id:'P1委-清蜘蛛',name:'礦洞清怪・鐵刺蜘蛛',giver:'礦幫會館',board:['赤金礦','會館街'],level:'九品',desc:'赤金 2 號礦洞的鐵刺蜘蛛又結網了，清掉二十隻。',need:{kill:['鐵刺蜘蛛',20]},reward:{money:1000,exp:'2h',fac:['礦幫',5]}});
C({id:'P1委-清赤金螳',name:'礦洞清怪・赤金螳',giver:'山河宗',board:['赤金礦'],level:'九品',desc:'赤金 1 號礦洞深處的赤金螳又冒出來了，清掉二十隻。',need:{kill:['赤金螳',20]},reward:{money:3000,exp:'2h',fac:['山河宗',5]}});
const MARKS=['赤金3號礦洞','赤金4號礦洞','赤金5號礦洞','石家坳一號洞','石家坳二號洞'];
const markN=G=>MARKS.filter(m=>G.flags['_D標點:'+m]).length;
C({id:'P1委-標礦點',name:'礦洞標點',giver:'礦幫會館',board:['會館街','赤金礦'],desc:'礦點挖不了多久就空了，會館得一直找新的：到赤金 3～5 號礦洞、石家坳一二號洞找新礦點，標出三處，每處二兩。看得懂岩紋的才接（礦幫勘脈技能，或精神 12）。',
 need:{cond:G=>markN(G)>=3,get text(){return`已標 ${G?Math.min(3,markN(G)):0}／3 處`}},reward:{money:6000,fac:['礦幫',3]},onTake:'call dMarkReset'});
DB.hook('dMarkReset',()=>{for(const m of MARKS)delete G.flags['_D標點:'+m]});
for(const m of MARKS)DB.map({id:m,points:[{id:'d標點:'+m,x:1250,label:'可疑的岩紋',prop:'crystal',cond:`bounty:P1委-標礦點=接下,!flag:_D標點:${m}`,act:'call dMark '+m}]});
DB.hook('dMark',async m=>{if(!(Cond.ok('skill:勘脈')||Pl.st('spi')>=12)){UI.toast(`看不出哪條是新礦脈（要勘脈技能，或精神 12；你平時精神 ${Pl.st('spi')}${Pl.boost('spi')?'，功法加的只在戰鬥中算':''}）`);return}
 Clock.advance(60,'標礦點');World.set('_D標點:'+m,1);UI.toast(`在岩壁上刻下記號（已標 ${Math.min(3,markN(G))}／3 處）`,'gold');Ex.dirty()});
C({id:'P1委-護送礦車',name:'護送礦車',giver:'礦幫・山河宗',board:['赤金礦'],level:'九品',desc:'把一車赤金從赤金礦送到青山城運輸行，或州府會館街的車隊大院。押車要自己走過去，不能坐馬車、坐船。青山城外官道常有流寇劫車。',
 need:{cond:'flag:_D礦車到',text:'把礦車送到青山城運輸行或會館街車隊大院'},reward:{money:10000,exp:'1.5h',fac:['礦幫',3]},onTake:'unflag _D礦車到; unflag _D礦車劫; sys 礦車跟在你身後了。自己走到青山城運輸行，或州府會館街的車隊大院，找「交礦車」交車就算交差。押著車不能坐馬車、坐船。青山城外官道上常有流寇劫車。'});
C({id:'P1委-巡街',name:'巡街',giver:'鐵衣司',board:['青山城','長河州府內城'],cond:'fac:鐵衣司',desc:'今天巡街一個時辰（衙門的「巡街」出力），月俸外每次另給十文。',
 need:{cond:workH('巡街'),get text(){return'今天巡街一個時辰'}},reward:{money:10,fac:['鐵衣司',1,'功勞']}});
DB.T.bounty['P1委-巡街'].need.cond=G=>workH('巡街')(G)>=1;
C({id:'P1委-抓小偷',name:'抓小偷',giver:'青山府衙',board:['青山城'],desc:'東市一帶有扒手，偷了好幾家的錢袋。去東市把人抓住。',need:{kill:['小偷',1]},reward:{money:150,fac:['鐵衣司',1,'功勞']}});
C({id:'P1委-平鬥毆',name:'平鬥毆',giver:'州府府衙',board:['長河州府內城'],desc:'南門碼頭的力工為了搶活打起來了，去把帶頭的兩個撂倒。',need:{kill:['鬥毆力工',2]},reward:{money:200,fac:['鐵衣司',2,'功勞']}});
/* 尋人（使用者 2026-12-07：委託會一直重貼，不能每次都是同一個貨郎走失）：每次接下抽一個走失的人（貨郎、採藥人、砍柴少年、老獵戶），上一次的人不會連著再走失 */
const SEEK1={貨郎:['坐在樹下的貨郎','小販'],採藥人:['縮在山溝裡的採藥人','m1'],砍柴少年:['哭著的砍柴少年','np2'],老獵戶:['蹲在樹上的老獵戶','m3']};
C({id:'P1委-尋人',name:'尋人・城外走失的人',giver:'青山府衙',board:['青山城','長河州府內城','青山礦區'],level:'不入品',desc:'青山城外的荒野常有人走失：出城收貨的貨郎、上山的採藥人、砍柴的孩子……家裡人報到府衙，府衙人手不夠，貼出來找人幫忙。接下才知道這次是誰。',
 need:{cond:'flag:_D尋人',get text(){const w=G&&G.flags._D尋人誰;return w?`找到走失的${w}，帶他回城（青山城外荒野）`:'找到走失的人，帶他回城'}},reward:{money:3000,exp:'1h'},onTake:'unflag _D尋人; call dSeekPick'});
DB.hook('dSeekPick',()=>{const L=Object.keys(SEEK1).filter(k=>k!=G.flags._D尋人誰);World.set('_D尋人誰',L[Math.floor(Math.random()*L.length)])});
C({id:'P1委-採藥',name:'採藥・草藥',giver:'藥幫',board:['藥行街','槐陰鎮','青山城'],desc:'藥幫收草藥，交十把。',need:{item:['herb',10]},reward:{money:300,fac:['藥幫',2]}});
C({id:'P1委-採岩苔',name:'採藥・岩苔',giver:'藥幫',board:['藥行街','青山礦區'],desc:'岩苔做外傷藥用，交五片。',need:{item:['moss',5]},reward:{money:300,fac:['藥幫',2]}});
C({id:'P1委-押藥',name:'押藥',giver:'藥幫',board:['藥行街'],level:'九品',desc:'押一車藥材從州府藥行街送到槐陰鎮的藥材市場。押車要自己走過去，不能坐馬車、坐船。西郊山谷有盜匪劫車。',
 need:{cond:'flag:_D藥車到',text:'把藥車送到槐陰鎮藥材市場'},reward:{money:10000,exp:'2h',fac:['藥幫',5]},onTake:'unflag _D藥車到; unflag _D藥車劫; sys 藥車跟在你身後了。往北出城，經過西郊走到槐陰鎮的藥材市場，找「交藥車」交車就算交差。押著車不能坐馬車、坐船。西郊山谷有盜匪劫車。'});
C({id:'P1委-挑水',name:'挑水',giver:'苦覺寺',board:['苦覺山','苦竹村'],desc:'寺裡缺水，今天挑三擔上山（「挑水上山」出力三個時辰）。',need:{cond:'flag:_D不用',text:'今天挑水三擔'},reward:{money:3,fac:['苦覺寺',3,'功德']}});
DB.T.bounty['P1委-挑水'].need.cond=G=>workH('挑水')(G)>=3;
C({id:'P1委-法會',name:'法會幫手',giver:'苦覺寺',board:['苦覺山'],desc:'大雄寶殿要辦法會，缺人搬供桌、點燈、引香客，要兩個時辰。',need:{cond:'flag:_D法會',text:'到大雄寶殿幫忙兩個時辰'},reward:{fac:['苦覺寺',5,'功德'],fx:'karma +5',text:'善惡 +5'},onTake:'unflag _D法會'});
/* 碼頭扛包（使用者 2026-12-07：獎勵跟採藥對齊，300 文＋陳龍好感 2；蛇幫不能加入，沒有貢獻）。蛇幫抄掉以後碼頭歸力工自己管：韓烈貼、好感給韓烈 */
C({id:'P1委-扛包',name:'碼頭扛包',giver:'蛇幫・碼頭',board:['青山城','長河州府內城'],desc:'碼頭貨多，今天扛包兩個時辰（青山城碼頭或州府南門碼頭的「扛包」出力）。',need:{cond:'flag:_D不用',text:'今天扛包兩個時辰'},
 reward:{money:300,fx:'call dDockFav',get text(){return G&&F('蛇幫')=='覆滅'?'韓烈好感 +2':G&&F('陳龍死')?'':'陳龍好感 +2'}}});
DB.T.bounty['P1委-扛包'].need.cond=G=>workH('青山扛包','州府扛包')(G)>=2;
{const o=DB.T.bounty['P1委-扛包'],q=DB.T.quest['P1委-扛包'],gv=()=>G&&F('蛇幫')=='覆滅'?'碼頭・韓烈':'蛇幫・碼頭';
 Object.defineProperty(o,'giver',{get:gv,configurable:true});Object.defineProperty(q,'giver',{get:gv,configurable:true});Object.defineProperty(q,'reward',{get:()=>Bounty.rewardText(o),configurable:true})}
DB.hook('dDockFav',()=>{if(F('蛇幫')=='覆滅')World.addFav('韓烈',2);else if(!F('陳龍死'))World.addFav('陳龍',2)});
/* 新手打工委託（使用者 2026-12-07：讓人熟悉不同的經驗來源）：每張出力兩個時辰或交貨，300 文；出力經驗都是挖礦的一半 */
C({id:'P1委-拉風箱',name:'鐵匠鋪幫工',giver:'王鐵匠',board:['青山礦區'],desc:'礦工天天送鎬頭來修，王鐵匠一個人忙不過來：今天到礦工村的鐵匠鋪拉風箱兩個時辰。',need:{cond:'flag:_D不用',text:'今天拉風箱兩個時辰'},reward:{money:300,fx:'fav 王鐵匠 +2',text:'王鐵匠好感 +2'}});
DB.T.bounty['P1委-拉風箱'].need.cond=G=>workH('拉風箱')(G)>=2;
C({id:'P1委-補網',name:'蘆花灣補網',giver:'江伯',board:['亭江城'],desc:'江裡的江獺三天兩頭咬破漁網，江伯補不過來：今天到蘆花灣補網兩個時辰。',need:{cond:'flag:_D不用',text:'今天補網兩個時辰'},reward:{money:300,fx:'fav 江伯 +2',text:'江伯好感 +2'}});
DB.T.bounty['P1委-補網'].need.cond=G=>workH('補網')(G)>=2;
C({id:'P1委-採石',name:'採石場鑿青石',giver:'青石採石場',board:['亭江城'],desc:'青石採石場的石頭供不應求，天天缺人手：今天鑿青石兩個時辰。',need:{cond:'flag:_D不用',text:'今天鑿青石兩個時辰'},reward:{money:300}});
DB.T.bounty['P1委-採石'].need.cond=G=>workH('採石')(G)>=2;
/* 打工委託的進度寫「今天做了幾個時辰／要幾個」（測試總表 113：原本看不出做了多少） */
for(const[id,n,...ids]of[['P1委-巡街',1,'巡街'],['P1委-挑水',3,'挑水'],['P1委-扛包',2,'青山扛包','州府扛包'],['P1委-拉風箱',2,'拉風箱'],['P1委-補網',2,'補網'],['P1委-採石',2,'採石']]){const b=DB.T.bounty[id];if(b&&b.need)b.need.prog=()=>`今天做了 ${Math.min(n,Math.floor(workH(...ids)(G)*10)/10)}／${n} 個時辰`}
C({id:'P1委-交魚',name:'釣魚交貨',giver:'陳家藥行',board:['亭江城'],desc:'陳家藥行收鮮魚做藥引，用量大：到蘆花灣釣魚，交五條。',need:{item:['fish',5]},reward:{money:300}});
/* 委託要用的互動點 */
DB.map({id:'青山運輸行',points:[{id:'d交礦車1',x:600,label:'交礦車',prop:'cart',cond:'bounty:P1委-護送礦車=接下,!flag:_D礦車到',act:'call dCart 礦車'}]});
DB.map({id:'車隊大院',points:[{id:'d交礦車2',x:600,label:'交礦車',prop:'cart',cond:'bounty:P1委-護送礦車=接下,!flag:_D礦車到',act:'call dCart 礦車'}]});
DB.map({id:'藥材市場',points:[{id:'d交藥車',x:1700,label:'交藥車',prop:'cart',cond:'bounty:P1委-押藥=接下,!flag:_D藥車到',act:'call dCart 藥車'}]});
/* 交車：劫車改在路上（使用者 2026-12-10），交車點不再遇劫 */
DB.hook('dCart',async kind=>{const drug=kind=='藥車';
 World.set(drug?'_D藥車到':'_D礦車到',1);UI.toast((drug?'藥車':'礦車')+'送到了，'+Bounty.backTxt(drug?'P1委-押藥':'P1委-護送礦車'),'gold');Ex.dirty()});
/* ═══ 押車（使用者 2026-12-10：身邊看不到車，玩家不知道自己走過去就可以）═══
   接下委託後車跟在身後（跟靈寵同一套寫法），進屋時停在門口、出門再跟上；交車或放棄就消失。
   押車時不能坐馬車、坐船（Travel.block）。劫車在路上：第一次走進 robMap 時擲一次（礦車兩成、藥車一定），每趟最多一次。 */
const ESC=[{id:'P1委-護送礦車',done:'_D礦車到',rob:'_D礦車劫',prop:'cart',name:'礦車',robMap:'青山城外官道',p:.2,battle:'委_劫礦車',line:'官道旁的樹叢裡竄出兩個流寇，要劫礦車！'},
 {id:'P1委-押藥',done:'_D藥車到',rob:'_D藥車劫',prop:'coach3',name:'藥車',robMap:'西郊山谷',p:1,battle:'委_押藥',line:'山谷裡幾個蒙面盜匪從坡上衝下來，要劫藥車！'}];
const escNow=()=>G&&typeof Bounty!='undefined'?ESC.find(e=>Bounty.state(e.id)=='接下'&&!World.flag(e.done)):null;
if(typeof Travel!='undefined'&&Travel.block)Travel.block(()=>{const e=escNow();return e?`押著${e.name}沒辦法坐車、坐船，要自己走過去（放棄委託就能坐）`:''});
(()=>{let spr=null,last=0;
 function tick(t){requestAnimationFrame(tick);const dt=Math.min(60,t-last);last=t;try{
  const e=escNow(),sp=typeof Ex!='undefined'?Ex.sp:null;
  if(!e||App.mode!='game'||!Ex.map||!Ex.map.td||Ex.map.td.room){if(spr&&sp){const i=sp.indexOf(spr);if(i>=0)sp.splice(i,1)}spr=null;return}
  if(!spr||spr.prop!=e.prop)spr={id:'escort',prop:e.prop,s:e.prop=='cart'?.9:.62,X:G.px-80,Y:G.py+10};
  if(!sp.includes(spr)){spr.X=G.px-80;spr.Y=G.py+10;sp.push(spr)}
  const o={d:[0,-76],u:[0,70],l:[92,4],r:[-92,4]}[TD.dir]||[-80,8],tx=G.px+o[0],ty=G.py+o[1],k=Math.min(1,dt*.005),dx=tx-spr.X,dy=ty-spr.Y,m=Math.hypot(dx,dy);
  if(m>4){spr.X+=dx*k;spr.Y+=dy*k}if(m>360){spr.X=tx;spr.Y=ty}}catch(x){}}
 requestAnimationFrame(tick)})();
DB.on('enter',id=>{const e=escNow();if(!e||id!=e.robMap||World.flag(e.rob))return;World.set(e.rob,1);if(Math.random()>=e.p)return;
 const go=async()=>{if(Ev.running||Ex.busy||UI.modal()||BV.active){setTimeout(go,400);return}if(!escNow()||G.map!=id)return;Ev.running=true;try{await Dlg.line('旁白',e.line);await Fight.start(e.battle)}finally{Ev.running=false}Ex.dirty()};
 setTimeout(go,900)});
DB.map({id:'蛇幫宅邸門前',points:[{id:'d扒手',x:1500,label:'鬼鬼祟祟的人',look:'thug',cond:'bounty:P1委-抓小偷=接下,!bountyok:P1委-抓小偷',act:'call dFightPt 委_小偷 扒手撞了你一下，轉身就跑——就是他！'}]});
DB.map({id:'州府南門碼頭',points:[{id:'d鬥毆',x:1300,label:'打成一團的力工',look:'m2',cond:'bounty:P1委-平鬥毆=接下,!bountyok:P1委-平鬥毆',act:'call dFightPt 委_鬥毆 兩個力工打紅了眼，誰勸就打誰。'}]});
DB.hook('dFightPt',async(id,...t)=>{const s=t.filter(x=>typeof x=='string').join(' ');if(s)await Dlg.line('旁白',s);await Fight.start(id);if(typeof Ex!='undefined')Ex.build()/* 打完馬上重畫：目標達成的人當場消失（使用者 2026-12-06） */});
for(const k in SEEK1)DB.map({id:'青山城外荒野',points:[{id:'d尋人:'+k,x:1700,label:SEEK1[k][0],look:SEEK1[k][1],cond:`bounty:P1委-尋人=接下,!flag:_D尋人,flag:_D尋人誰=${k}`,act:'dialog d_委尋人'}]});
/* 沒抽過人的舊存檔：當作貨郎 */
DB.map({id:'青山城外荒野',points:[{id:'d貨郎',x:1700,label:'坐在樹下的貨郎',look:'小販',cond:'bounty:P1委-尋人=接下,!flag:_D尋人,!flag:_D尋人誰',act:'dialog d_委尋人'}]});
DB.dialog('d_委尋人',`
@if flag:_D尋人誰=採藥人 -> c2
@if flag:_D尋人誰=砍柴少年 -> c3
@if flag:_D尋人誰=老獵戶 -> c4
旁白：老樹底下坐著一個貨郎，腳踝腫得像饅頭，擔子倒在一邊。
貨郎：您、您是城裡來找我的？我崴了腳，躲了兩天野狗，乾糧都吃完了……
-> ask
# c2
旁白：山溝底下縮著一個採藥人，藥簍摔得稀爛，一條腿卡在石縫裡。
採藥人：總算有人來了！我爬了一天一夜，爬不上去……
-> ask
# c3
旁白：林子邊上，一個十來歲的少年抱著柴刀蹲在地上，臉上全是淚痕。
砍柴少年：我、我追一隻兔子，追著追著就找不到路了……
-> ask
# c4
旁白：一棵老樹的枝椏上蹲著一個老獵戶，樹下的泥地全是野狗的爪印。
老獵戶：狗群剛走。我在樹上蹲了兩夜，腿都麻了，下不來。
# ask
? 帶他回城（一個時辰） {time +60; stam -10; flag _D尋人} -> ok
? 等等再來 -> end
# ok
旁白：你一路扶著他走回城門口，他家裡人早就在那裡等著了。
! call warp as4 300
系統：回接委託的那面公告牆交差（青山城、長河州府內城、青山礦區都收）。
`);
DB.map({id:'大雄寶殿',points:[{id:'d法會',x:1100,label:'法會幫手',look:'hn',cond:'bounty:P1委-法會=接下,!flag:_D法會',act:'call dFahui'}]});
DB.hook('dFahui',async()=>{if(G.p.stam<40){UI.toast('體力不夠（要 40）');return}Clock.advance(120,'法會');Pl.stamina(-40);World.set('_D法會',1);await Dlg.line('旁白','你搬了兩個時辰的供桌，點了上百盞油燈。法會散了，知客僧遠遠朝你合十。');Ex.dirty()});
/* 青山城十字街和礦區收礦台的公告牆同步（使用者 2026-12-06）：同一份委託，哪邊接、哪邊交都可以 */
Bounty.link('青山城','青山礦區');
/* 各區的委託板（青山城十字街、州府衙門、赤金礦收礦廣場原本就有公告牆） */
for(const[m,x,rg,l]of[['vein',640,'青山礦區','收礦台告示板'],['會館執事院',420,'會館街','礦幫委託板'],['藥幫公所',420,'藥行街','藥幫委託板'],['苦覺客堂',420,'苦覺山','寺務告示'],
 ['苦竹村口',560,'苦竹村','村口告示'],['槐陰市集',600,'槐陰鎮','鎮公所告示'],['亭江城街',600,'亭江城','亭江告示牆']])
 DB.map({id:m,points:[{id:'d告示:'+m,x,label:l,prop:'board',act:'call board '+rg}]});

/* ═══════════════ 黑榜通緝（1.7.3）═══════════════
   抓人：接下（揭下畫像）後，到出沒地跟犯人說話，選「亮出通緝令」→ 打贏 → 押走／就地正法／放走（bounty.js）。交人在公告牆。 */
const W=o=>DB.bounty(Object.assign({kind:'通緝',list:'鐵衣司黑榜',auto:1},o));
W({id:'P1W01',name:'「囚人屠」張豪',rank:'不入品',crime:'劫囚車殺押解官差，滅一家七口',where:'火晶岩礦（混在礦工裡，白天在礦脈；被吳監事抓走以前）',money:100000,merit:50,enemy:['張豪'],city:'青山城',
 cond:'!node:P1E02,!flag:張豪死,!flag:張豪被抓',meet:'你喊出「張豪」兩個字，那個沉默寡言的礦工猛地轉過身，眼神一下子變了。',
 /* 交人後不跳彈窗：苦覺寺、慧能的事要到第 17 天 P1E02 才發生，事前不預告（使用者 2026-12-06） */
 give:{鐵衣司:'flag 苦覺寺盯上',府衙:'flag 苦覺寺盯上; call dLater 1 silence P1W01'},giveDead:{鐵衣司:'flag 苦覺寺盯上',府衙:'flag 苦覺寺盯上'}});
W({id:'P1W02',name:'「血狼」屠剛',rank:'九品中',crime:'鬼王寨強盜，滅一支商隊二十三人',where:'青山城往州府的官道（州府官道二，白天）',money:150000,merit:60,enemy:['屠剛'],city:'長河州府',
 meet:'屠剛把刀往肩上一扛：「通緝令？上一個拿這玩意兒找我的捕快，墳頭草都三尺高了。」',give:{府衙:'call dLater 10 escape P1W02'},warn:'府衙的大牢關不住他：交府衙的話，他可能越獄，通緝會重新貼出。'});
W({id:'P1W03',name:'「白面郎」柳無痕',rank:'九品下',crime:'採花賊，殺受害人全家滅口',where:'長河州府南城（南城貧民巷，入夜後）',money:120000,enemy:['柳無痕'],city:'長河州府',
 meet:'白衣公子收起摺扇，笑容一點一點冷下去：「可惜了，本想跟你交個朋友。」',
 give:{鐵衣司:'fav 雲若 +10; mem 雲若 你抓了採花賊柳無痕; sys 雲若親自審了柳無痕，一夜之間問出三樁舊案。她出來時只說了一句：「抓得好。」'},
 giveDead:{鐵衣司:'fav 雲若 +3; mem 雲若 你殺了採花賊柳無痕; sys 雲若看了一眼柳無痕的首級：「死了也好。只是他身上那幾樁舊案，再也問不出來了。」'}});
W({id:'P1W04a',name:'「黑水雙煞」魏大',rank:'九品下',crime:'劫江，滅蘆花灣一戶漁家',where:'亭江城江邊沉船（入夜後）',money:80000,city:'亭江城',
 battle:{id:'bounty_P1W04a',title:'通緝犯：魏大',enemies:['魏大','黑水寨水匪'],flee:true,lethal:false},meet:'魏大一腳踩在船舷上：「老二，又來了個送死的！」',give:{府衙:'call dLater 5 escape P1W04a'},warn:'府衙的大牢關不住他：交府衙的話，他可能逃回江上，通緝會重新貼出。'});
W({id:'P1W04b',name:'「黑水雙煞」魏二',rank:'九品下',crime:'劫江，滅蘆花灣一戶漁家',where:'亭江城江邊沉船（入夜後）',money:80000,city:'亭江城',
 battle:{id:'bounty_P1W04b',title:'通緝犯：魏二',enemies:['魏二','黑水寨水匪'],flee:true,lethal:false},meet:'魏二咧嘴一笑，從船底抽出一把魚叉。',give:{府衙:'call dLater 5 escape P1W04b'},warn:'府衙的大牢關不住他：交府衙的話，他可能逃回江上，通緝會重新貼出。'});
W({id:'P1W05',female:1,name:'「毒娘子」苗三娘',rank:'九品下',crime:'毒殺夫家滿門；藥幫叛徒',where:'槐陰鎮藥材市場（白天裝成藥販）、採藥山林的藏身處',money:150000,enemy:['苗三娘'],city:'槐陰鎮',
 meet:'藥販大嬸的笑容僵在臉上，手指悄悄摸向腰間的藥囊。',give:{鐵衣司:'fav 黃四海 +10; call facContrib 藥幫 +10 交出苗三娘; sys 藥幫的人聽說苗三娘落網，黃四海特地派人來道謝。'},
 giveDead:{鐵衣司:'fav 黃四海 +8; call facContrib 藥幫 +8 苗三娘伏法; sys 藥幫的人聽說苗三娘伏法，黃四海特地派人來道謝。'}});
W({id:'P1W06',name:'惡僧覺癡',rank:'下八品',crime:'苦覺寺叛僧，殺師、血洗一座禪院',where:'苦覺山後山・覺癡藏身洞',money:300000,merit:100,enemy:['覺癡'],city:'長河州府',cond:'!flag:覺癡伏法',
 meet:'覺癡緩緩站起來，骨節劈啪作響：「寺裡派你來的？還是官府？……都一樣。」',
 give:{鐵衣司:'fav 覺忘 -10; fav 慧遠 -5; sys 鐵衣司貼出告示：苦覺寺叛僧覺癡伏法。寺裡的人覺得家醜外揚，看你的眼神冷了幾分。'},
 giveDead:{鐵衣司:'fav 覺忘 -10; fav 慧遠 -5; sys 鐵衣司貼出告示：苦覺寺叛僧覺癡已被格殺。寺裡的人覺得家醜外揚，看你的眼神冷了幾分。'},
 warn:'交給鐵衣司或府衙，寺裡的人會覺得家醜外揚（覺忘好感 −10、慧遠 −5）。',
 extra:[{t:'交給苦覺寺（沒有賞金；寺裡的人記功德 80，不是寺裡的人改給免考入寺的推薦信）',fx:'call dJuechi'}]});
W({id:'P1W07',name:'「狼牙」拓跋烈',rank:'九品上',crime:'戎族巨靈門外圍，屠了赤金礦北山一個獵戶村',where:'城外破廟（深夜）、赤金礦北山',money:200000,enemy:['拓跋烈'],city:'青山城',
 meet:'拓跋烈用生硬的中原話說：「中原人，你一個人來？好膽。」',
 give:{鐵衣司:'flag 知道鐵興虎要來; flag 巨靈門暗樁; sys 鐵衣司連夜審了拓跋烈。他供出巨靈門在青山城的兩個暗樁，鐵衣司當夜就把人拿了。',府衙:'call dLater 1 silence P1W07'},warn:'交給鐵衣司能連夜審出他的同夥；府衙的大牢看不住他，交府衙可能什麼都問不出來。',
 giveDead:{鐵衣司:'sys 拓跋烈的首級驗明了正身。鐵衣司從他身上搜出一塊刻著巨人圖騰的銅牌，收進了卷宗。'}});
W({id:'P1W08',name:'「屠戶」鄭大刀',rank:'下八品',crime:'洪坤城民變時帶土匪洗劫楊家，滅門',where:'洪坤城廢墟・楊家舊宅',money:300000,merit:120,city:'長河州府',
 battle:{id:'bounty_P1W08',title:'通緝犯：鄭大刀',enemies:['鄭大刀','w_bandit'],flee:true,lethal:false},meet:'鄭大刀坐在楊家正堂的太師椅上，慢慢抽出那把剁骨刀。',
 give:{鐵衣司:'sys 鄭大刀在鐵衣司大牢裡把洗劫楊家的經過全招了，連同夥分贓的去處也一併吐了出來。洪坤城楊家的滅門案，卷宗上總算蓋了「結」字。'},
 giveDead:{鐵衣司:'sys 鄭大刀的首級驗明了正身。洪坤城楊家的滅門案主犯伏法，卷宗上蓋了「結」字。'}});
W({id:'P1W09',name:'「鬼手」孫瘸子',list:'府衙通緝',rank:'不入品',crime:'收贓，替吳缺把火晶岩賣給戎族',where:'青山城貧民區・孫瘸子收購行',money:50000,enemy:['孫瘸子'],city:'青山城',cond:'node:P1E01-e,!flag:孫瘸子落網',
 meet:'孫瘸子的拐杖往地上一頓，杖頭彈出一截刀刃：「官爺，咱們有話好說……」'});
W({id:'P1W10',name:'「斷刀」秦五',list:'府衙通緝',rank:'不入品',crime:'礦賊，五哥同夥的漏網之魚',where:'火晶岩礦 1 號礦洞深處',money:20000,enemy:['秦五'],city:'青山城',cond:'flag:五哥死,!flag:秦五落網',
 meet:'秦五縮在礦洞角落，手裡的斷刀抖個不停。',
 give:{鐵衣司:'call dQinwu',府衙:'call dQinwu'}});
const WANT={P1W01:'張豪',P1W02:'屠剛',P1W03:'柳無痕',P1W04a:'魏大',P1W04b:'魏二',P1W05:'苗三娘',P1W06:'覺癡',P1W07:'拓跋烈',P1W08:'鄭大刀',P1W09:'孫瘸子',P1W10:'秦五'};
const gotFlag=id=>id=='P1W06'?'覺癡伏法':WANT[id]+'落網';
DB.npc({id:'張豪',cond:'!flag:張豪死,!flag:張豪落網'});
/* 跟犯人說話 → 抓人 */
DB.hook('dCatch',async id=>{const o=DB.T.bounty[id],n=WANT[id];if(!o)return;
 if(id=='P1W05'&&!F('_D識破苗三娘')){if(!(Cond.ok('skill:辨藥')||Pl.st('spi')>=12)){await Dlg.line('旁白','她攤子上的藥看起來都很正常，說話也和氣。你拿不準是不是畫像上的人。（藥幫的辨藥技能，或精神 12，才看得穿她的偽裝）');return}
  await Dlg.line('旁白','你拈起一包「止咳散」聞了聞——裡面摻了斷腸草。這手法，跟藥幫通報的一模一樣。');World.set('_D識破苗三娘',1)}
 await DB.T.hook.bountyMeet(id);const s=Bounty.state(id);if(s!='已擒'&&s!='已殺')return;
 World.set(gotFlag(id),1);if(s=='已殺'){World.set(n+'死',1);World.set(n+'就地正法',1);World.npcSet(n,'dead')}
 if(id=='P1W04a'||id=='P1W04b'){if(s=='已擒')World.set('抓到黑水雙煞',1)}
 if(id=='P1W09'&&!F('史信大搜捕')){Inv.give('孫瘸子帳簿',1,true);await UI.ask('孫瘸子的帳簿','<p>收購行櫃檯底下的暗格裡，有一本帳簿：吳缺的火晶岩什麼時候進地窖、什麼時候從暗道運走、交給哪幾個戎族人，記得清清楚楚。</p>',[['收好',1]])}
 if(id=='P1W10'&&s=='已擒'){World.set('秦五供出埋屍處',1);await UI.ask('秦五招了','<p>秦五哆哆嗦嗦地招了：五哥這兩年在 1 號礦洞殺了四個人，屍體都埋在第三個岔口往左的廢坑裡。</p><p class="mut">交人的時候，這份口供會一起交上去。</p>',[['記下了',1]])}
 Ex.dirty()});
/* 秦五交人（P1W10，只有活捉才有口供）：衙役照口供起出屍骨 */
DB.hook('dQinwu',async()=>{if(!F('秦五供出埋屍處'))return;World.set('廢坑起屍',1);await Fx.run('sys 衙役照秦五的口供，到 1 號礦洞的廢坑裡起出四具屍骨，總算讓死者入土為安。')});
DB.hook('dJuechi',async()=>{World.set('覺癡伏法',1);World.set('覺癡交苦覺寺',1);await Fx.run('call facContrib 苦覺寺 +80 交出覺癡; fav 覺忘 +20; mem 覺忘 你把覺癡交給了寺裡');
 if(!Cond.ok('fac:苦覺寺')&&!Inv.count('tuijian')){Inv.give('tuijian',1,true);await UI.ask('交給苦覺寺',`<p>戒律院的老僧收下${F('覺癡就地正法')?'覺癡的屍首':'覺癡'}，替你寫了一封薦書：「此人${F('覺癡就地正法')?'誅殺':'擒回'}叛僧，入寺免考。」</p><p class="mut">（拿著信到苦覺寺客堂找慧遠，可以免考入寺。）</p>`,[['收下',1]])}
 else await UI.ask('交給苦覺寺',`<p>戒律院的老僧收下${F('覺癡就地正法')?'覺癡的屍首':'覺癡'}，朝你深深合十。寺裡記你一大功。</p>`,[['好',1]])});

/* ═══════════════ 小機緣再出現（tries）═══════════════
   原機緣是一次性的劇情場面（礦洞伏擊、礦蟲群），錯過後換成新的機緣再給兩次機會。原機緣狀態變「沒機會」（錯過或被搶走）那天起，20～40 天後開放（任務日誌會寫幾天後）；再錯過，再隔 20～40 天換下一個樣子。
   pre 寫一個不存在的節點，讓系統不要自己排日期，日期由下面的 day 掛勾填。 */
const RE=[{src:'P1E01-c',ids:['P1E01-c-再1','P1E01-c-再2']},{src:'P1E02-b',ids:['P1E02-b-再1','P1E02-b-再2']}];
const NOPRE='_d再出現排程';
DB.event({id:'P1E01-c-再1',kind:'chance',name:'礦賊餘黨（1 號礦洞伏擊・第 2 次機會）',pre:NOPRE,days:[0,6],tries:[{}],
 where:{map:'cave2',x:1600,area:'火晶岩礦・2 號礦洞的溶洞',label:'溶洞裡的火光'},need:'有礦洞地圖；身手要夠（比第一次更難打）',takenBy:'路過的玩家',
 rumor:'礦上有人說，2 號礦洞的溶洞裡夜裡常有火光，像是五哥那伙人留下的餘黨在分贓。',start:'d_P1E01c再1'});
DB.event({id:'P1E01-c-再2',kind:'chance',name:'荒野的流寇窩（1 號礦洞伏擊・第 3 次機會）',pre:NOPRE,days:[0,6],tries:[{}],
 where:{map:'青山城外荒野',x:1300,area:'青山城外荒野',label:'流寇的營火'},need:'要連打兩場',takenBy:'路過的玩家',
 rumor:'青山城外的荒野上，有一伙流寇劫了礦上的貨，營火就在林子邊上。',start:'d_P1E01c再2'});
DB.event({id:'P1E02-b-再1',kind:'chance',name:'廢棄坑道的礦蟲巢（5 號礦洞礦蟲群・第 2 次機會）',pre:NOPRE,days:[0,6],tries:[{}],
 where:{map:'cave_h',x:1500,area:'火晶岩礦・廢棄坑道',label:'坑道深處的紅光'},need:'打得過兩群礦蟲和礦蟲王',takenBy:'路過的玩家',
 rumor:'火晶岩礦的廢棄坑道裡又爬出了礦蟲，有人說深處有紅光，跟當初 5 號礦洞一模一樣。',start:'d_P1E02b再1'});
DB.event({id:'P1E02-b-再2',kind:'chance',name:'西市的舊書攤（5 號礦洞礦蟲群・第 3 次機會）',pre:NOPRE,days:[0,6],tries:[{}],
 where:{map:'as4',x:1300,area:'青山城・西市',label:'舊書攤'},need:'五十兩銀子，還要替攤主打發三個搶書的流寇',takenBy:'路過的玩家',
 rumor:'青山城西市來了個收破爛的，攤子上有本燒焦的舊書，聽說是從火晶岩礦底下挖出來的。',start:'d_P1E02b再2'});
for(const r of RE){let p=r.src;for(const id of r.ids){DB.T.event[p].next=id;p=id}}
/* 原機緣（或上一個再出現）一沒機會就排日期，任務日誌才能馬上寫「幾天後」 */
const reSched=day=>{for(const r of RE){let prev=r.src;for(const id of r.ids){const p=G.chance[prev];const c=Ev.cs(id);
   if(c.from==null&&c.s=='未開'&&p&&p.s=='沒機會'){const e=DB.T.event[id],gap=20+Math.floor(Math.random()*21);c.from=(p.day||day)+gap;c.to=c.from+Math.max(1,e.days[1]-e.days[0])/* 只有一天的至少開到隔天（使用者 2026-12-07） */}
   /* 系統只在第 2 次以後的 tries 發傳聞；這裡的再出現版是新 id（try 0），開放那天自己發 */
   if(c.s=='開放'&&!c._rum){c._rum=1;c.heard=1;c.seen=1;const e=DB.T.event[id];if(e.rumor)Ev.news(e.rumor,'傳聞')}
   prev=id}}};
DB.on('day',day=>{if(G)reSched(day)});
DB.on('chanceLost',()=>{if(G)reSched(G.cal.day)});
DB.dialog('d_P1E01c再1',`
# start
旁白：溶洞深處燒著一堆火，三個礦賊圍著火堆分贓，地上攤著好幾袋火晶岩。帶頭的那個，你在五哥身邊見過。
礦賊頭子：哪來的？……管他是誰，宰了！
? 動手 {battle P1E01c再1} -> after
? 先退 -> end
# after
@if flag:_勝=0 -> lose
旁白：礦賊倒了一地。火堆旁的麻袋裡是他們這半年偷藏的火晶岩，還有一包碎銀子。
! money +2400; item ore +40; call dLv 2; chance P1E01-c-再1 done; karma +10
-> end
# lose
旁白：你被打得滾出溶洞。等你回過神，裡面的火已經滅了。
! chance P1E01-c-再1 taken 被打出溶洞，裡面的人散了
`);
DB.dialog('d_P1E01c再2',`
# start
旁白：林子邊上燒著一堆營火，兩個流寇抱著刀放哨，再往裡是一頂破帳篷。
? 動手 {battle P1E01c再2a} -> b2
? 先退 -> end
# b2
@if flag:_勝=0 -> end
旁白：放哨的倒下了。帳篷簾子一掀，一個滿臉橫肉的大漢提著大刀走了出來。
流寇頭子：敢動老子的人？
! battle P1E01c再2b
@if flag:_勝=0 -> lose
旁白：流寇頭子倒在營火旁。帳篷裡堆著劫來的火晶岩和一箱銅錢。
! money +2400; item ore +40; call dLv 2; chance P1E01-c-再2 done; karma +10
-> end
# lose
旁白：你被一刀背砸暈。醒來時流寇已經拔營走了。
! chance P1E01-c-再2 taken 被打暈，流寇已經拔營走了
`);
DB.dialog('d_P1E02b再1',`
# start
旁白：廢棄坑道越往裡越熱。轉過一道彎，滿地都是礦蟲，蟲群後面的石縫裡透出一團紅光。
? 殺進去 {battle P1E02b再1} -> after
? 先退 -> end
# after
@if flag:_勝=0 -> lose
旁白：礦蟲王的殼裂成兩半。石縫裡卡著一顆拳頭大的火晶岩礦精，底下壓著一具不知死了多少年的白骨，懷裡抱著一本燒焦了邊角的經書。
! item kuangjing; item 焚岳心經; call dLv 2; chance P1E02-b-再1 done
系統：《焚岳心經》殘本：一流內功，和金剛明王功同一個層次。在行囊裡使用就能參悟（力量、精神都要 10）。
-> end
# lose
旁白：蟲群像潮水一樣湧上來，你連滾帶爬逃出了坑道。等你再回來，石縫已經被塌下來的碎石堵死了。
! chance P1E02-b-再1 taken 石縫被塌下來的碎石堵死了
`);
DB.dialog('d_P1E02b再2',`
# start
旁白：西市角落有個收破爛的老頭，攤子上堆著破碗、舊鞋，還有一本燒焦了邊角的經書，旁邊壓著一塊紅彤彤的石頭。
老頭：這書？從火晶岩礦廢坑道裡撿出來的，字我一個也不認得。五十兩，連那塊紅石頭一起拿走。
? 給五十兩 [money>=50000] {money -50000} -> paid
? 太貴了 -> end
# paid
旁白：你剛把書接到手，三個流寇就圍了上來。
流寇：老東西，這書我們老大昨天就看上了，你敢賣給別人？
! battle P1E02b再2
@if flag:_勝=0 -> lose
旁白：流寇罵罵咧咧地跑了。老頭拍著胸口：「拿去拿去，這東西邪門，早點脫手我早點安心。」
! item kuangjing; item 焚岳心經; call dLv 2; chance P1E02-b-再2 done
系統：《焚岳心經》殘本：一流內功，和金剛明王功同一個層次。在行囊裡使用就能參悟（力量、精神都要 10）。
-> end
# lose
旁白：你被打倒在地，流寇搶走了經書和那塊紅石頭，一溜煙跑了。老頭把五十兩塞回你手裡，直說對不住。
! money +50000; chance P1E02-b-再2 taken 流寇搶走了經書
`);

/* ═══════════════ 每天子時、每個整點、換地圖：同步狀態 ═══════════════ */
const failBounty=id=>{const b=G.bounty&&G.bounty.b[id];if(!b||['完成','失敗','已擒','已殺','放走'].includes(b.s))return;b.s='失敗';b.day=G.cal.day;const q=G.quests[id];if(q&&q.s=='進行中')Quest.act(id,'fail')};
function tickDay(day){
 /* 排程：越獄、滅口 */
 const L=G.flags._D排程||[];const keep=[];
 for(const t of L){if(day<t.day){keep.push(t);continue}const id=t.arg,n=WANT[id];
  if(t.kind=='escape'&&n){World.set(gotFlag(id),undefined);Bounty.post(id);Ev.news(id=='P1W02'?'府衙大牢走了犯人：「血狼」屠剛買通牢頭，越獄了。青山城到州府的官道上又出了劫案。':'府衙大牢走了犯人：關進去的黑水寨水匪買通牢頭，又回到了江上。','傳聞')}
  if(t.kind=='silence'&&n){World.set(n+'死',1);World.npcSet(n,'dead');Ev.news(id=='P1W01'?'府衙大牢裡的「囚人屠」張豪，一早被發現死在牢裡，喉骨碎成一片。':'府衙押解「狼牙」拓跋烈的囚車半路被人截了，拓跋烈死在車裡，一刀封喉。聽說是碼頭那邊的人幹的。','傳聞')}}
 if(keep.length)G.flags._D排程=keep;else delete G.flags._D排程;
 /* 頂撞過世子幫（出生地開場也算）：記下那天，P1Q13 隔天起溫遊來求和 */
 if(F('頂撞世子幫')&&F('溫遊衝突日')==null){World.set('溫遊衝突日',day);if(!G.quests.P1Q13)Quest.act('P1Q13','start')}}
function sync(){if(!G||!G.flags)return;
 /* 礦精到手：P1Q05 開始 */
 if(Inv.count('kuangjing')&&!F('P1Q05')&&!G.quests.P1Q05){Quest.act('P1Q05','start');/* 只列還找得到的人（使用者 2026-12-08：吳監事可能已經死了或逃了） */const ok=n=>{const N=DB.T.npc[n];return N&&!(G.npcs[n]||{}).dead&&(!N.cond||Cond.ok(N.cond))};const L=[ok('孫瘸子')&&'賣給收贓的孫瘸子',ok('吳缺')&&'獻給吳監事',ok('牛管事')&&'交給牛管事','先埋在木屋床底下'].filter(Boolean);UI.sysQueue('支線',`你手上有一顆火晶岩礦精。${L.slice(0,-1).join('、')}${L.length>1?'，還是':''}${L[L.length-1]}？`)}
 /* P1Q14：殺鐵刺蜘蛛 → 毒囊 */
 if(F('P1Q14')=='接'){const k=(G.stats.kills||{})['鐵刺蜘蛛']||0,b=+F('_P1Q14基準')||0;if(k>b){Inv.give('鐵刺蜘蛛毒囊',k-b,true);World.set('_P1Q14基準',k)}}
 /* 通緝犯已經被別人（劇情）處理掉 */
 if(G.bounty){if(F('張豪死')||F('張豪被抓')||Ev.isDone('P1E02'))failBounty('P1W01');if(F('孫瘸子落網'))failBounty('P1W09');if(F('覺癡伏法'))failBounty('P1W06')}}
DB.on('day',day=>{if(!G)return;tickDay(day);sync()});
DB.on('hour',()=>sync());
DB.on('enter',()=>sync());

/* ═══════════════ 開機：在別人的 NPC 對話裡插選項、插 call dScene（不改原檔）═══════════════
   選項插在每一個「? 離開」前面；dScene 插在 # start 後面（劇情要先跑的，在這裡接手）。 */
const INJ={};
const opt=(id,...L)=>{(INJ[id]=INJ[id]||{opts:[]}).opts.push(...L)};
const SCENE=new Set(['牛管事','溫遊','王叔','獨眼劉']);
opt('王叔','? 礦上那些不見了的人 [?!flag:王叔失蹤,!flag:王叔進城,!flag:P1Q01結,qlv:P1Q01] {dialog d_P1Q01} -> end');
opt('牛管事','? 把火晶岩礦精交給牛管事 [?has:kuangjing,!flag:P1Q05｜has:kuangjing,flag:P1Q05=埋] {dialog d_P1Q05牛} -> end');
opt('孫瘸子','? 出手一顆火晶岩礦精 [?has:kuangjing,!flag:P1Q05｜has:kuangjing,flag:P1Q05=埋] {dialog d_P1Q05孫} -> end');
opt('吳缺','? 把火晶岩礦精獻給監事大人 [?has:kuangjing,!flag:P1Q05｜has:kuangjing,flag:P1Q05=埋] {dialog d_P1Q05吳} -> end');
for(const id in P1Q06L)opt(id,`? 你在不在失蹤者名單上？ [?flag:P1Q06=找,!flag:P1Q06:${id},!flag:P1Q06數>=5] {call dP1Q06 ${id}} -> end`);
opt('陳國慶','? 你們在找什麼人？ [?d後:P1E02+9,!flag:P1Q06,qlv:P1Q06] {dialog d_P1Q06} -> end','? 失蹤者名單的事 [?flag:P1Q06=找,!flag:P1Q06結] {dialog d_P1Q06} -> end');
opt('馬猴','? 「一直朝我使眼色，找我有事？」 [?!flag:P1Q07,qlv:P1Q07] {dialog d_P1Q07} -> end');
opt('林言','? 林捕頭今天心不在焉 [?d後:P1E06-c+6,!flag:P1Q10,!flag:P1Q10進度,qlv:P1Q10] {dialog d_P1Q10} -> end','? 芸娘的事辦好了 [?flag:P1Q10進度=2] {dialog d_P1Q10回報} -> end');
opt('溫遊','? 頂回去：「路是你家開的？」（會跟他的兩個打手打起來；打輸會昏過去，被搜走身上一成的錢） [?!flag:頂撞世子幫,!flag:P1Q13,qlv:P1Q13] {dialog d_P1Q13衝突} -> end');
opt('鐵牛','? 你說的「真正的好刀」是什麼？ [?!flag:P1Q14,qlv:P1Q14] {dialog d_P1Q14} -> end','? 毒囊和赤金帶來了 [?flag:P1Q14=接] {dialog d_P1Q14交} -> end','? 來取刀 [?flag:P1Q14=刀,d到:P1Q14取刀日] {dialog d_P1Q14取} -> end','? 來取鶴嘴鋤 [?flag:P1Q14=鶴嘴鋤,d到:P1Q14取刀日] {dialog d_P1Q14取鋤} -> end');
opt('江伯','? 江伯，你在發什麼愁？ [?!flag:P1Q16進度,qlv:P1Q16] {dialog d_P1Q16} -> end','? 黑水寨的事辦完了 [?flag:P1Q16進度=2] {dialog d_P1Q16回報} -> end');
opt('王世昌','? 請總捕頭出兵黑水寨 [?flag:P1Q16進度=1] {dialog d_P1Q16官兵} -> end');
opt('田老漢','? 田大爺，怎麼愁眉苦臉的？ [?!flag:P1Q17進度,qlv:P1Q17] {dialog d_P1Q17} -> end','? 狼的事解決了 [?flag:P1Q17進度=2] {dialog d_P1Q17回報} -> end');
opt('覺忘','? 苦竹村後山的狼群，能請武僧堂幫忙嗎？ [?flag:P1Q17進度=1] {dialog d_P1Q17武僧} -> end');
opt('獨眼劉','? 劉老大今天怎麼沒去收錢？ [?!flag:P1Q18進度,qlv:P1Q18] {dialog d_P1Q18} -> end','? 孩子帶回來了 [?flag:P1Q18進度=2] {dialog d_P1Q18回報} -> end');
opt('徐青','? 湯告的事 [?d後:P1E06-c+4,!flag:P1Q20,flag:山河監事,qlv:P1Q20｜d後:P1E06-c+4,!flag:P1Q20,fac:山河宗,qlv:P1Q20] {dialog d_P1Q20} -> end');
for(const id of ['牛管事','徐青'])opt(id,`? 請你寫一封去鐵衣司的介紹信 [?fav:${id}>=25,!flag:介紹信,!has:jieshao,!fac:鐵衣司] {dialog d_介紹信${id}} -> end`);
opt('湯告','? 跟湯告談談礦上的事 [?flag:P1Q20=接] {dialog d_P1Q20湯} -> end');
for(const id in WANT)opt(WANT[id],`? 亮出通緝令：「${WANT[id]}，跟我走一趟。」 [?bounty:${id}=追緝] {call dCatch ${id}} -> end`);
/* 劇情要先跑的：P1Q19 牛管事問楊家、P1Q13 溫遊求和、P1Q01 王叔進城後 */
DB.hook('dScene',async id=>{const f=G.flags;
 if(id=='牛管事'&&!f.P1Q19&&G.p.lv>=3&&!Ev.isDone('P1E01-e')){await Dlg.run('d_P1Q19',id);return}
 if(id=='溫遊'&&f.頂撞世子幫&&!f.P1Q13&&Cond.ok('d過:溫遊衝突日>=1')){await Dlg.run('d_P1Q13和解',id);return'end'}
 if(id=='王叔'&&f.王叔進城){await Dlg.run('d_王叔進城',id);return'end'}
 if(id=='獨眼劉'&&f.P1Q18=='收錢'&&!f.P1Q18劉知){await Dlg.run('d_P1Q18劉知',id);return'end'}});
addEventListener('DOMContentLoaded',()=>{try{
 for(const id in INJ){const n=DB.T.npc[id];if(!n||!n.talk){console.warn('ev_d：沒有 NPC '+id+'，選項沒插進去');continue}const d=DB.T.dialog[n.talk];if(!d||typeof d.text!='string'){console.warn('ev_d：'+id+' 沒有對話 '+n.talk);continue}
  const L=d.text.split('\n');const si=L.findIndex(l=>l.trim()=='# start');let k=0;
  for(let i=L.length-1;i>si;i--)if(/^\?\s*離開/.test(L[i].trim())){L.splice(i,0,...INJ[id].opts);k++}
  if(!k)console.warn('ev_d：'+id+' 的對話找不到「離開」選項，選項沒插進去');
  if(SCENE.has(id))L.splice(si+1,0,'! call dScene '+id);
  d.text=L.join('\n');d._p=null}
 /* P1Q03：趙侯已經賣過地圖的那一段（# have）後面加「退貨」 */
 const z=DB.T.dialog.d_趙侯;if(z&&typeof z.text=='string'){const L=z.text.split('\n');const h=L.findIndex(l=>l.trim()=='# have');
  if(h>=0){let j=h+1;while(j<L.length&&L[j].trim()&&!L[j].trim().startsWith('#')&&!L[j].trim().startsWith('?'))j++;
   L.splice(j,0,'? 地圖我背下來了，退給你吧 [?has:map5,!flag:P1Q03,spi>=8] {dialog d_P1Q03退貨} -> end');/* 「離開」原本就有，不再多插一個（測試總表 162） */z.text=L.join('\n');z._p=null}
  else console.warn('ev_d：d_趙侯 找不到 # have，退貨選項沒插進去')}
}catch(e){console.error('ev_d：插入對話失敗',e)}});
})();
