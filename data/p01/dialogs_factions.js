'use strict';
/* ═══ 第 1 期勢力入門對話（設計書 1.5 各勢力「入門條件與考核」）═══
   上司 NPC 的對話裡選「門內事務」→ call facMenu 勢力 → 不是成員就跑這裡的入門對話。台詞全部原創。 */
DB.battle({id:'鐵衣司考核',title:'考核：抓小偷',enemies:['小偷'],lethal:false,flee:false,loseText:'小偷鑽進人堆裡不見了。'});
DB.battle({id:'拔刀試',title:'拔刀試：和外門弟子過五招（撐過五招就算過）',enemies:['外門弟子'],survive:50,lethal:false,flee:false,loseText:'你被一刀背拍在地上。'});
DB.battle({id:'木人巷三關',title:'入寺第三關：木人巷',enemies:['木人','木人','木人'],lethal:false,flee:false,loseText:'木人的樁臂掃中你的腰，你摔出了巷子。'});
DB.battle({id:'亭江水匪',title:'抓黑水雙煞',enemies:['黑水寨水匪','黑水寨水匪'],lethal:false,flee:true});

/* ── 鐵衣司：青山城林捕頭 ── */
/* 介紹信：牛管事或徐青好感 ≥ 25 就能請他寫一封（使用者 2026-12-06）；整場只拿一封 */
DB.dialog('d_介紹信牛管事',`
# start
牛管事：介紹信？你要去吃官飯？
牛管事：……也好。你在礦上幹了這些日子，人怎麼樣，我心裡有數。這封信我還寫得出口。
旁白：他從帳本底下抽出一張紙，筆尖在硯台上舔了兩下，寫得歪歪扭扭，最後重重蓋上收礦台的印。
牛管事：拿去給林捕頭。別到了衙門裡丟我的臉。
! item jieshao +1
! flag 介紹信=牛管事
-> end
`);
DB.dialog('d_介紹信徐青',`
# start
徐青：鐵衣司？你想清楚了？進了衙門，就不好回頭了。
徐青：不過你做事踏實，這我看在眼裡。我寫一封，林捕頭多少會給山河宗幾分面子。
旁白：徐青借了紙筆，字寫得端正，末尾署上「山河宗 徐青」。
徐青：拿去。往後在城裡見了，別裝不認得我。
! item jieshao +1
! flag 介紹信=徐青
-> end
`);
DB.dialog('d_join_鐵衣司',`
# start
林捕頭：想吃鐵衣司這碗飯？青山城的缺不多，先說說你憑什麼。
? 我有戶籍、到了 10 級，還有介紹信 [huji,lv>=10,has:jieshao] -> exam
? 這是五兩，請捕頭關照（報出徐青或牛管事的名號） [money>=5000,fav:徐青>=15｜money>=5000,fav:牛管事>=15] {money -5000} -> exam
? 我抓到一名通緝犯，人已經交到衙門了 [?flag:抓到通緝犯] -> direct
? 楊捕頭說，要我來找他報到 [?node:P1E06-d宴,fav:楊凌>=30] -> yang
? 要什麼條件？ -> rule
? 我再想想 -> end
# rule
林捕頭：兩條路。一，有戶籍、到 10 級，再拿一封有分量的介紹信來。
林捕頭：介紹信嘛，礦上的牛管事、山河宗的徐青，跟他們混熟了，請他們寫一封就是。
林捕頭：二，五兩銀子打點，再加一個說得出口的名號——徐青、牛管事，都行。
林捕頭：當然，你要是能抓個通緝犯來，什麼都不用談。
-> start
# pay5
! money -5000
旁白：你把五兩銀子遞過去，報上名號。
-> exam
# exam
林捕頭：先別高興。衙門不養廢物。
林捕頭：十字街上有個慣偷，專摸外地人的錢袋。今天把他抓回來，我就給你發刀。
? 現在就去 {battle 鐵衣司考核} -> after
? 等一下再去 -> end
# after
@if flag:_勝=1 -> pass
林捕頭：讓一個小偷從手裡溜了？明天再來。
-> end
# pass
旁白：你揪著小偷的後領，把他丟在衙門口。
林捕頭：還算有兩下子。官刀、捕快服拿去，擒賊刀法自己琢磨。
林捕頭：規矩只有一條：該拿的錢拿，不該拿的別碰。
! call facJoin 鐵衣司
-> end
# direct
林捕頭：人是你抓的？好。鐵衣司不虧待有功的人，這個缺給你，一文錢都不用花。
! call facJoin 鐵衣司
-> end
# yang
林捕頭：楊凌推薦的人？他看人一向準。這個缺給你，一文錢都不用花。
! call facJoin 鐵衣司
`);
/* 亭江城：王世昌的一個缺 */
DB.dialog('d_join_鐵衣司_亭江',`
# start
王世昌：想當捕快？我這裡只有一個缺。十兩銀子，再把黑水雙煞其中一個抓來。
? 黑水雙煞抓到了，十兩也在這 [flag:抓到黑水雙煞,money>=10000] {money -10000} -> ok
? 我去抓黑水雙煞 {battle 亭江水匪} -> try
? 算了 -> end
# try
@if flag:_勝=1 -> got
王世昌：連他們的手下都打不過，還想抓正主？
-> end
# got
旁白：你打倒了水匪，從他嘴裡問出了魏二的落腳處，把人捆了回來。
! flag 抓到黑水雙煞
-> start
# ok
王世昌：痛快。從今天起，你就是亭江的捕快了。
! call facJoin 鐵衣司
`);

/* ── 苦覺寺：知客僧慧遠（入寺三關）── */
DB.dialog('d_join_苦覺寺',`
# start
! call p1Check
慧遠：阿彌陀佛。施主想入我苦覺寺？
@if flag:三關報名 -> progress
? 報名入寺三關 [?day=1｜day=15｜day=31｜day=45] -> sign
? 什麼時候開山門？ [?!day=1,!day=15,!day=31,!day=45] -> when
? 遞上寺裡長輩寫的推薦信 [?has:tuijian] -> direct
? 捐一百兩香油錢，做俗家弟子 [money>=100000] {money -100000; flag 三關挑水=30; flag 三關報名=99} -> rich
? 告辭 -> end
# when
慧遠：每月初一、十五開山門，當天報名，三天內過三關。下一次……施主記著日子就是。
-> end
# sign
慧遠：今天正好開山門。三關是這樣的：
慧遠：一，三天內挑三十擔水上山（千級石階，一擔一個時辰）。二，背出《苦覺心經》的序文。三，在木人巷撐過三個木人。
慧遠：流民也能考。過了關，寺裡發度牒，等於寺籍。
! call trialSign
-> end
# pay100
! money -100000; flag 三關挑水=30; flag 三關報名=99
旁白：你把一百兩香油錢交給慧遠。
-> rich
# rich
慧遠：施主心誠。第一關就免了，剩下兩關照考。
-> progress
# progress
@if flag:三關失敗 -> failed
慧遠：施主的三關：挑水 {flag:三關挑水}／30 擔。
? 我挑滿三十擔了 [?flag:三關挑水>=30,!flag:三關二過] -> q2
? 去木人巷闖第三關（要敏捷 6 或生命 80） [flag:三關二過,!flag:三關三過,agi>=6｜flag:三關二過,!flag:三關三過,hp>=80] -> q3
? 三關都過了 [?flag:三關三過] -> choose
? 我先去挑水 -> end
# q2
慧遠：好。背《苦覺心經》序文，錯三次就不算。第一句，「苦從何來」——
? 「從執念來。」 -> q2b
? 「從貪吃來。」 {call flagAdd 三關背錯 1} -> q2x
? 「從前世來。」 {call flagAdd 三關背錯 1} -> q2x
# q2x
@if flag:三關背錯>=3 -> fail
慧遠：不對。再想想。
-> q2
# q2b
慧遠：第二句，「覺從何來」——
? 「從吃苦來。」 -> q2c
? 「從睡覺來。」 {call flagAdd 三關背錯 1} -> q2y
? 「從讀經來。」 {call flagAdd 三關背錯 1} -> q2y
# q2y
@if flag:三關背錯>=3 -> fail
慧遠：差一點。
-> q2b
# q2c
慧遠：第三句，「苦盡之後」——
? 「是甘。」 {call flagAdd 三關背錯 1} -> q2z
? 「仍是苦，只是不再怕苦。」 -> q2ok
? 「就能下山了。」 {call flagAdd 三關背錯 1} -> q2z
# q2z
@if flag:三關背錯>=3 -> fail
慧遠：再想想師父平常怎麼說的。
-> q2c
# q2ok
慧遠：一字不差。第二關過了。
! flag 三關二過
-> progress
# q3
旁白：木人巷又窄又暗，三具木人的樁臂吱呀轉動。
! battle 木人巷三關
@if flag:_勝=1 -> q3ok
慧遠：起來吧，下次再來。
-> end
# q3ok
慧遠：三關都過了。善哉。
! flag 三關三過
-> choose
# choose
慧遠：施主是要落髮出家，還是做俗家弟子？
慧遠：出家拿全部的寺內待遇，但要守戒；俗家待遇少一半，往後要拜別的門派也不受限。
? 落髮出家 {call facJoin 苦覺寺 出家; call dudie} -> done
? 做俗家弟子 {call facJoin 苦覺寺 俗家; call dudie} -> done
# done
慧遠：度牒收好。往後就是苦覺寺的人了。
! unflag 三關報名
-> end
# direct
慧遠：師叔的信……好，免考。施主要出家，還是俗家？
-> choose
# fail
慧遠：三次了。這一回不算，下次開山門再來吧。
! flag 三關失敗
-> end
# failed
慧遠：這一回沒過，等下次開山門再來報名。
! unflag 三關報名; unflag 三關失敗; unflag 三關背錯
`);
/* 挑水算擔數；三天期限 */
DB.hook('trialWater',()=>{const d=World.flag('三關報名');if(!d||World.flag('三關失敗'))return;if(d!=99&&G.cal.day-d>2){World.set('三關失敗',1);UI.toast('入寺三關：三天期限過了');return}World.set('三關挑水',(World.flag('三關挑水')||0)+1);UI.toast(`入寺三關：挑水 ${World.flag('三關挑水')}／30 擔`,'gold')});
DB.hook('trialSign',()=>{World.set('三關報名',G.cal.day);World.set('三關挑水',0);World.set('三關背錯',0)});
DB.hook('flagAdd',(k,n)=>{World.set(k,(+World.flag(k)||0)+(+n||1))});
DB.hook('dudie',()=>{Inv.give('dudie',1,true);if(!G.p.id||G.p.id=='流民'){G.p.id='苦覺寺寺籍';World.set('戶籍',1);World.set('畫像',1)}});

/* ── 山河宗：執事堂李執事 → 宗主殿梁嶽 → 演武場拔刀試（使用者 2026-12-06：三條路都要上山見宗主、考拔刀試；沒過隔天再考） ──
   旗標：山河引見＝推薦｜捐｜天賦（見過李執事或徐青、王敬帶上山）、拔刀試敗日（數字，當天不能再考） */
DB.dialog('d_join_山河宗',`
# start
! call p1Check
@if flag:山河引見 -> sent
李執事：山河宗收人，看出身、錢財、天賦，三樣至少佔一樣。你佔哪一樣？
? 我在礦上立了功，有徐青師兄（或王敬管事）推薦 [flag:山河立功,fav:徐青>=20｜flag:山河立功,fav:王敬>=20] {flag 山河引見=推薦} -> see
? 王敬管事答應過給我外門弟子的名額 [?flag:山河宗外門資格] {flag 山河引見=推薦} -> see
? 我帶了三千兩 [money>=3000000] {money -3000000; flag 山河引見=捐} -> see
? 我的天賦夠（10 級，任一屬性底子 15 以上） [lv>=10,flag:_天賦=1] {flag 山河引見=天賦} -> see
? 有哪些路？ -> rule
? 打擾了 -> end
# rule
李執事：一，在火晶礦或赤金礦立大功——揭發礦賊、產量第一、阻止礦難——再找徐青或王敬推薦。
李執事：二，三千兩。認個乾爹也行，直接捐也行。
李執事：三，十級的時候任一項底子到十五。
李執事：不管走哪條路，都得上宗主殿讓宗主看一眼，再到演武場跟外門弟子過五招。
李執事：對了，鐵衣司有官身的，只能當客卿，學不到刀衛的本事。
-> start
# see
李執事：好。收不收，要宗主點頭。我這就帶你上宗主殿。
! call shanheSee
-> end
# sent
李執事：宗主等著見你。要我再帶你上宗主殿？
? 帶我過去 {call shanheSee} -> end
? 不用了 -> end
`);
DB.dialog('d_山河見宗主',`
# start
@if !flag:山河引見 -> none
@if flag:山河引見=推薦 -> rec
@if flag:山河引見=捐 -> gold
梁嶽：（打量你片刻）李執事說你底子不錯。底子是天給的，能走多遠，看你自己。
-> test
# rec
@if flag:山河立功 -> rec1
梁嶽：（打量你片刻）王敬說，他許過你一個外門的名額。名額是他給的，留不留得住，看你自己。
-> test
# rec1
梁嶽：（打量你片刻）聽說你在礦上立了功，有人替你說了話。
-> test
# gold
梁嶽：（打量你片刻）三千兩……山河宗收了。可錢買得到門，買不到刀。
-> test
# test
梁嶽：山河宗的規矩，不看嘴，看刀。去演武場，跟外門弟子過五招，撐得住就留下。
? 現在就去演武場 {call shanheTest} -> end
? 我先準備一下 -> later
# later
梁嶽：準備好了，自己到演武場找值守的弟子。
-> end
# none
梁嶽：入門的事，先去執事堂找李執事。
? 帶我去執事堂 {call shanheDesk} -> end
? 好 -> end
`);
const SH_AT=(m,x)=>async()=>{if(G.map!=m&&MAP[m]){await Ex.fadeOut();Ex.enter(m,x,true);await Ex.reveal()}};
/* 帶上宗主殿見梁嶽（瞬移，不花時間） */
DB.hook('shanheSee',async()=>{await Fac.goMeet('山河宗','梁嶽','d_山河見宗主')});
DB.hook('shanheDesk',async()=>{await Fac.goMeet('山河宗','李執事','d_join_山河宗')});
/* 拔刀試：演武場；輸了當天不能再考 */
DB.hook('shanheTest',async()=>{if(Fac.member('山河宗')||!World.flag('山河引見'))return;await SH_AT('山河宗演武場',700)();
 if(World.flag('拔刀試敗日')==G.cal.day){await Dlg.line('值守弟子','今天已經輸過一場了。明天再來。');return}
 await Dlg.line('值守弟子','宗主交代過了。拔刀試：跟我過五招，撐得住就算你過。');
 const r=await Fight.start('拔刀試',{});if(r.win){World.set('拔刀試敗日',undefined);await Dlg.line('值守弟子','五招撐下來了。去執事堂登記名冊，領弟子服吧——李執事那裡我替你報上去了。');World.set('山河引見',undefined);await Dlg.line('李執事','好。登記名冊，領弟子服。往後在宗門礦場挖礦，記得報山河宗的名號。');await Fx.run('call facJoin 山河宗')}
 else{World.set('拔刀試敗日',G.cal.day);await Dlg.line('值守弟子','五招都撐不住？回去練一練，明天再來。')}});
DB.map({id:'山河宗演武場',points:[{id:'拔刀試',x:1000,label:'拔刀試（找值守弟子）',prop:'rack',act:'call shanheTest',cond:'flag:山河引見,!fac:山河宗'}]});

/* ── 各勢力：誰能當面收人（enroll）、其他門人怎麼說明（guide）── */
/* 推薦：山河立功＋徐青或王敬好感 20；或王敬在 P1E02 收經書時許的外門名額（山河宗外門資格），找王敬就能帶上山 */
/* 徐青、王敬（使用者 2026-12-07：原本不管條件都能叫他帶去見李執事，變成免費傳送師）：三條路各一個選項，符合條件才能選；選了就帶你上宗主殿跑入門流程（見宗主 → 拔刀試） */
const SH_SEE=async()=>{await Fac.goMeet('山河宗','梁嶽','d_山河見宗主')};
const SH_GO=async()=>{World.set('山河引見','推薦');await SH_SEE()};
const SH_REC=w=>{if(DB.T.hook.p1Check)DB.T.hook.p1Check();const t=w=='徐青'?'師兄':'管事',go=`，請${t}帶我去見宗主（瞬移過去，不花時間）`;
 if(World.flag('山河引見'))return[['入門的路已經定了'+go,SH_SEE,false]];/* 跟李執事的「宗主等著見你」一樣：已經選過路（例如拔刀試沒過），再帶一次，不重收錢 */
 const ok=!!World.flag('山河立功')&&World.fav(w)>=20,L=[];
 if(w=='王敬'&&!ok&&World.flag('山河宗外門資格'))L.push(['管事答應過給我外門弟子的名額'+go,SH_GO,false]);
 else L.push([`我在礦上立了功（${w}好感 20）`+go,SH_GO,!ok]);
 L.push(['我帶了三千兩'+go,async()=>{if(G.p.money<3000000)return;Pl.money(-3000000);World.set('山河引見','捐');await SH_SEE()},G.p.money<3000000]);
 L.push(['我的天賦夠（10 級，任一屬性底子 15 以上）'+go,async()=>{World.set('山河引見','天賦');await SH_SEE()},!(G.p.lv>=10&&G.flags._天賦==1)]);
 return L};
DB.faction({id:'鐵衣司',enroll:['林言'],guide:{line:'想吃鐵衣司的飯，得青山城鐵衣司的林捕頭點頭，別人說了不算。',
 cond:'找青山城鐵衣司的林捕頭。路一：戶籍＋10 級＋介紹信（牛管事或徐青好感 25 可以請他寫）。路二：5 兩＋徐青或牛管事好感 15。抓過通緝犯直接收。考核：抓十字街的慣偷。',
 paths:[{t:'我有戶籍、到了 10 級，還有介紹信',cond:'huji,lv>=10,has:jieshao',at:'exam'},{t:'我帶了五兩打點，報得出徐青或牛管事的名號',cond:'money>=5000,fav:徐青>=15｜money>=5000,fav:牛管事>=15',at:'pay5'},
  {t:'我抓到一名通緝犯，人已經交到衙門了',hide:'flag:抓到通緝犯',at:'direct'},{t:'楊捕頭要我去找林捕頭報到',hide:'node:P1E06-d宴,fav:楊凌>=30',at:'yang'}]}});
DB.faction({id:'苦覺寺',enroll:['慧遠'],guide:{line:'想入寺，得找客堂的慧遠師兄。每月初一、十五開山門。',
 cond:'找苦覺山客堂的慧遠。每月初一、十五開山門報名，三天內過三關（挑水 30 擔、背《苦覺心經》序文、木人巷）。寺裡長輩的推薦信免考；捐 100 兩做俗家，免挑水。',
 paths:()=>World.flag('三關報名')?[{t:'我報名了入寺三關，想去客堂看看進度',at:'progress'}]:[{t:'我要報名入寺三關（初一、十五開山門那天才能報）',cond:'day=1｜day=15｜day=31｜day=45',at:'sign'},
  {t:'我有寺裡長輩寫的推薦信',hide:'has:tuijian',at:'direct'},{t:'我想捐一百兩香油錢，做俗家弟子',cond:'money>=100000',at:'pay100'}]}});
DB.faction({id:'山河宗',enroll:['李執事','梁嶽'],enrollDlg:{梁嶽:'d_山河見宗主'},guide:{line:'入門的事歸執事堂的李執事管，最後要宗主點頭。',
 cond:'三條路：礦上立大功＋徐青或王敬好感 20 推薦；3000 兩；10 級且任一屬性底子 15。不管哪條路，都要上宗主殿見梁宗主，再到演武場考拔刀試（撐過五招），沒過隔天再考。',
 opts:w=>w=='徐青'||w=='王敬'?SH_REC(w):[],meet:'梁嶽'}});
DB.faction({id:'礦幫',enroll:['會館執事'],guide:{line:'入會要到會館街的會館執事院，找會館執事辦。',
 cond:'找會館執事院的會館執事。要戶籍、累計交礦（五百兩火晶岩或一百兩赤金）、牛管事或石紅姑好感 10 推薦。考核：到石家坳挖一個時辰（力量 8）。',
 paths:[{t:'戶籍、交礦、推薦人都齊了（交過五百兩火晶岩或一百兩赤金，牛管事或石紅姑好感 10）',cond:'huji,flag:_交礦夠=1,fav:牛管事>=10｜huji,flag:_交礦夠=1,fav:石紅姑>=10',at:'exam'}]}});
DB.faction({id:'藥幫',enroll:['黃四海'],guide:{line:'藥行收人歸白馬藥行，黃東家那裡辦。',
 cond:'找白馬藥行的黃四海。藥童不用戶籍，做滿 10 天推薦考試；有戶籍、錢掌櫃／黃四海／陳老爺子好感 10，可以直接考藥徒（識藥 10 種認 8 種）。',
 paths:[{t:'我想進藥行做事，從藥童做起',at:'tong'},{t:'我有戶籍，想直接考藥徒（錢掌櫃、黃四海或陳老爺子好感 10 推薦）',cond:'huji,fav:錢掌櫃>=10｜huji,fav:黃四海>=10｜huji,fav:陳老爺子>=10',at:'exam0'}]}});

/* ── 礦幫：會館執事 ── */
DB.dialog('d_join_礦幫',`
# start
! call p1Check
會館執事：想入礦幫？戶籍、交過的礦、推薦人，一樣都不能少。
? 都齊了（戶籍、交過五百兩火晶岩或一百兩赤金、牛管事或石紅姑推薦） [huji,flag:_交礦夠=1,fav:牛管事>=10｜huji,flag:_交礦夠=1,fav:石紅姑>=10] -> exam
? 規矩是什麼？ -> rule
? 走了 -> end
# rule
會館執事：有戶籍。累計交過五十斤火晶岩，或十斤赤金。再找個礦頭推薦——牛管事、石家坳的石紅姑都行。
會館執事：齊了以後，到石家坳露天礦脈考一個時辰。
-> start
# exam
會館執事：去石家坳。一個時辰，挖夠三斤，我就給你腰牌。
? 我去考 -> dig
? 改天 -> end
# dig
! time +120
@if flag:_屬性夠=1 -> pass
旁白：一個時辰過去，你身邊的礦堆還不到一半。
會館執事：力氣不夠。練一練再來。（要力量 8 以上）
-> end
# pass
旁白：一個時辰過去，秤台上的指針穩穩停在三斤上面。
會館執事：行，手底下有活。這是腰牌，從礦丁做起。礦上給你分的是最爛的洞，別抱怨。
! call facJoin 礦幫
`);

/* ── 藥幫：黃四海、錢掌櫃、陳老爺子 ── */
DB.dialog('d_join_藥幫',`
# start
! call p1Check
旁白：藥行的管事上下打量你。
? 想進藥行做事（從藥童做起，不用戶籍） [?!fac:藥幫] -> tong
? 我有戶籍，想直接考藥徒（要推薦人：錢掌櫃、黃四海或陳老爺子好感 10） [huji,fav:錢掌櫃>=10｜huji,fav:黃四海>=10｜huji,fav:陳老爺子>=10] -> exam0
? 走了 -> end
# tong
管事：缺個跑腿搬藥的。管飯，一天十文。做滿十天，我替你寫推薦。
! call facJoin 藥幫
-> end
# exam0
! call facJoin 藥幫
-> exam
# exam
管事：識藥考試：十種藥材，認出八種就算過。
! call herbExam
`);
/* 識藥考試：十題選一；精神 ≥ 6 有提示 */
const P1_HERBS=[['黃連','味道苦得舌頭發麻，根是黃的'],['當歸','根粗、香氣濃，婦人常用'],['甘草','嚼起來甜絲絲的根'],['人參','根像小人，有鬚'],['金銀花','一根藤上開黃白兩色的花'],['薄荷','葉子一搓就有涼氣'],['枸杞','紅色小果子，曬乾了皺皺的'],['蒼耳','果子帶刺，會黏在衣服上'],['艾草','端午掛在門上的那種葉子'],['石斛','長在石頭縫裡，莖一節一節的'],['紅花','曬乾的紅色細花瓣，活血用'],['半夏','小小的白色塊莖，生的有毒']];
DB.hook('herbExam',async()=>{const L=P1_HERBS.slice().sort(()=>Math.random()-.5).slice(0,10);let ok=0;const hint=Pl.st('spi')>=6;
 for(let i=0;i<L.length;i++){const[a,d]=L[i];const opts=[a,...P1_HERBS.filter(h=>h[0]!=a).sort(()=>Math.random()-.5).slice(0,2).map(h=>h[0])].sort(()=>Math.random()-.5);
  const c=await UI.choose(`識藥考試 第 ${i+1}／10 題：${d}${hint?'':'（看不太出來）'}`,opts.map(o=>[o+(hint&&o==a?' <small>（你隱約覺得是這個）</small>':''),o]));if(c==a)ok++}
 if(ok>=8){World.set('識藥考過',1);await Dlg.line('管事',`${ok} 種都認對了。行，你就是藥徒了。`);if(Fac.member('藥幫')&&Fac.rank('藥幫')<1)Fac.promote('藥幫')}
 else await Dlg.line('管事',`才認對 ${ok} 種。回去多看看藥材，下次再考。`)});
/* 藥童做滿 10 天自動推薦 */
DB.on('day',()=>{if(!G||!Fac.member('藥幫')||Fac.rank('藥幫')>0||World.flag('藥童推薦'))return;const s=Fac.st('藥幫');if(G.cal.day-s.day>=10){World.set('藥童推薦',1);if(!World.flag('識藥考過'))UI.sysQueue('藥幫','你做滿十天藥童，管事替你寫了推薦。找藥行（黃四海、錢掌櫃、陳老爺子）的「門內事務」考識藥試，過了就是藥徒。')}});
DB.dialog('d_藥幫考試',`
# start
管事：要考識藥嗎？
? 考（要戶籍，或藥童做滿十天） [fac:藥幫,!flag:識藥考過,huji｜fac:藥幫,!flag:識藥考過,flag:藥童推薦] {call herbExam} -> end
? 不了 -> end
`);
