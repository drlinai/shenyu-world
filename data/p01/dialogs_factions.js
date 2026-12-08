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
@if flag:_考鐵衣=2 -> pass
@if flag:_考鐵衣=1 -> going
林捕頭：想吃鐵衣司這碗飯？青山城的缺不多，先說說你憑什麼。
? 我有戶籍、到了 10 級，還有介紹信 [huji,lv>=10,has:jieshao] -> exam
? 銀子已經給過了，我來考核 [?flag:_鐵衣打點] -> exam
? 這是五兩，請捕頭關照（報出徐青或牛管事的名號） [money>=5000,fav:徐青>=15｜money>=5000,fav:牛管事>=15｜flag:_鐵衣打點] -> pay5
? 我抓到一名通緝犯，人已經交到衙門了 [?flag:抓到通緝犯] -> direct
? 楊捕頭說，要我來找他報到 [?node:P1E06-d宴,fav:楊凌>=30] -> yang
? 要什麼條件？ -> rule
? 當捕快有什麼好處、要守什麼規矩？ -> perk
? 我再想想 -> end
# perk
林捕頭：捕快月俸三兩，另外每個月有三到五兩外快。官刀、捕快服配給你，再教你擒賊刀法。轉職當上正式捕快後，每天能用一次「洞察」，看一個人近三天幹過什麼壞事。
林捕頭：每天到衙門點個卯，或上街巡一趟。連三天沒來，功勞扣 5。
林捕頭：規矩：在城裡私鬥、拒捕沒報上來，罰一個月月俸；收賄被巡查處查到，降一級，查到兩次就革職；殺良民、陷害無辜，革職下獄、上黑榜；私通戎族，抄家問斬。
-> start
# rule
林捕頭：兩條路。一，有戶籍、到 10 級，再拿一封有分量的介紹信來。
林捕頭：介紹信嘛，礦上的牛管事、山河宗的徐青，跟他們混熟了，請他們寫一封就是。
林捕頭：二，五兩銀子打點，再加一個說得出口的名號——徐青、牛管事，都行。
林捕頭：當然，你要是能抓個通緝犯來，什麼都不用談。
-> start
# pay5
@if flag:_鐵衣打點 -> exam
! money -5000; flag _鐵衣打點
旁白：你把五兩銀子遞過去，報上名號。
-> exam
# exam
林捕頭：先別高興。衙門不養廢物。
林捕頭：青山城十字街上有個慣偷，專摸外地人的錢袋。去把他抓住，押回來交給我，我就給你發刀。
! flag _考鐵衣=1; quest P1考鐵衣 start
系統：任務日誌的支線多了「鐵衣司考核：抓慣偷」。到青山城十字街找到慣偷，打贏他，再回來找林捕頭。
-> end
# going
林捕頭：慣偷抓到了沒？人就在青山城十字街。抓住了押回來交給我。
? 我這就去 -> end
? 當捕快有什麼好處、要守什麼規矩？ -> perk
# pass
旁白：你揪著小偷的後領，把他丟在衙門口。
林捕頭：還算有兩下子。官刀、捕快服拿去，擒賊刀法自己琢磨。
林捕頭：規矩只有一條：該拿的錢拿，不該拿的別碰。
! unflag _考鐵衣; quest P1考鐵衣 done; call facJoin 鐵衣司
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
王世昌：想當捕快？我這裡只有一個缺。十兩銀子，再替我收拾黑水寨的水匪——打掉江邊沉船後頭的水寨，或抓到黑水雙煞其中一個，都算。
? 黑水寨的水匪收拾了，十兩也在這 [flag:抓到黑水雙煞,money>=10000] {money -10000} -> ok
? 我現在就去江上找黑水雙煞 {battle 亭江水匪} -> try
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
! flag 鐵衣入職地=亭江; call facJoin 鐵衣司
`);

/* ── 苦覺寺：知客僧慧遠（入寺三關）── */
DB.dialog('d_join_苦覺寺',`
# start
! call p1Check
慧遠：阿彌陀佛。施主想入我苦覺寺？
@if flag:三關報名 -> progress
? 報名入寺三關 [?mday=1｜mday=15] -> sign
? 什麼時候開山門？ [?!mday=1,!mday=15] -> when
? 遞上寺裡長輩寫的推薦信 [?has:tuijian] -> direct
? 入寺有什麼好處、要守什麼戒？ -> perk
? 捐一百兩香油錢，免挑水這一關 [money>=100000] {money -100000; flag 三關挑水=24; flag 三關報名=99; quest P1苦覺三關 start} -> rich
? 告辭 -> end
# perk
慧遠：入寺發僧袍，傳羅漢拳。到了 10 級就能轉職武僧，不用等開山門，轉職後每天能靜坐「禪定」一次。寺裡不發月俸。
慧遠：每天卯時到大殿或講經堂做早課。連三天沒來，功德扣 5。
慧遠：寺規：戒殺，犯了功德扣 50、面壁三天（黑榜上的人、戎族、自衛不算）；出家的人另外戒酒肉、戒色，犯了杖責、功德扣 20；私傳寺裡的武學，逐出寺門；頂撞師長，面壁一天。
-> start
# when
慧遠：每月初一、十五開山門，當天報名，三天內過三關。下一次……施主記著日子就是。
-> end
# sign
慧遠：今天正好開山門。三關是這樣的：
慧遠：一，挑二十四擔水上山（到千級石階挑，一擔一個時辰，一天最多挑十二擔）。二，背出《苦覺心經》的序文。三，在木人巷撐過三個木人。
慧遠：三關都要在三天內過完，今天算第一天。序文沒背過的，先去講經堂請明心師兄講一遍。挑完水、背序文、闖木人巷，都回客堂找我。
慧遠：流民也能考。過了關，寺裡發度牒，等於寺籍。
系統：任務日誌的支線多了「入寺三關」，列著三關的進度和期限。
! call trialSign
-> end
# pay100
! money -100000; flag 三關挑水=24; flag 三關報名=99; quest P1苦覺三關 start
旁白：你把一百兩香油錢交給慧遠。
-> rich
# rich
慧遠：施主心誠。第一關就免了，剩下兩關照考，不限三天。序文沒背過的，先去講經堂請明心師兄講一遍。
-> progress
# progress
! call trialChk
@if flag:三關失敗 -> failed
! call trialInfo
? 背《苦覺心經》序文（第二關；錯三次這一回就不算） [?flag:三關挑水>=24,!flag:三關二過] -> q2
? 第三關要怎麼闖？ [?flag:三關二過,!flag:三關三過] -> q3
? 三關都過了 [?flag:三關三過] -> choose
? 我先去挑水 [?flag:三關挑水<24] -> end
? 告辭 [?flag:三關挑水>=24] -> end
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
@if flag:三關背錯>=1 -> q2ok2
慧遠：一字不差。第二關過了。
! flag 三關二過
-> progress
# q2ok2
慧遠：錯了幾回，總算背全了。第二關過了。
! flag 三關二過
-> progress
# q3
慧遠：到武僧堂後頭的木人巷，撐過三個木人（要敏捷 6 或生命 80）。過了，再回客堂找我。
-> end
# choose
@if flag:三關三過 -> choose0
-> choose1
# choose0
慧遠：木人巷那邊的師兄說，你撐過來了。三關都過了，善哉。
# choose1
慧遠：施主是要落髮出家，還是做俗家弟子？
慧遠：出家要守戒，不能談感情，也不能再入山河宗；俗家弟子守的戒少，往後要拜別的門派也行。
? 落髮出家 {call facJoin 苦覺寺 出家; call dudie} -> done
? 做俗家弟子 {call facJoin 苦覺寺 俗家; call dudie} -> done
# done
慧遠：度牒收好。往後就是苦覺寺的人了。
! unflag 三關報名; quest P1苦覺三關 done
-> end
# direct
慧遠：師叔的信……好，免考。施主要出家，還是俗家？
-> choose
# fail
慧遠：三次了。這一回不算，下次開山門（每月初一、十五）再來報名吧。
! flag 三關失敗; quest P1苦覺三關 fail
-> end
# failed
慧遠：這一回沒過，等下次開山門再來報名。
! unflag 三關報名; unflag 三關失敗; unflag 三關背錯
`);
/* 挑水算擔數；三天期限（報名當天算第一天）。
   測試總表 103（使用者 2026-12-08）：30 擔改 24 擔（三天各 8 擔，體力夠）；序文由講經堂的明心教；任務日誌加「入寺三關」列進度和期限 */
const TRIAL_N=24;
const trialLate=()=>{const d=World.flag('三關報名');return!!d&&d!=99&&G.cal.day-d>2&&!World.flag('三關三過')};
const trialFail=()=>{World.set('三關失敗',1);if(G.quests.P1苦覺三關&&G.quests.P1苦覺三關.s=='進行中')Quest.act('P1苦覺三關','fail')};
DB.hook('trialWater',()=>{const d=World.flag('三關報名');if(!d||World.flag('三關失敗'))return;if(trialLate()){trialFail();UI.toast('入寺三關：三天期限過了，下次開山門再報名');return}
 const n=(World.flag('三關挑水')||0)+1;World.set('三關挑水',n);if(n<TRIAL_N)UI.toast(`入寺三關：挑水 ${n}／${TRIAL_N} 擔`,'gold');else if(n==TRIAL_N)UI.toast(`入寺三關：挑滿 ${TRIAL_N} 擔了。回客堂找慧遠考第二關（背序文）`,'gold')});
DB.hook('trialSign',()=>{World.set('三關報名',G.cal.day);World.set('三關挑水',0);World.set('三關背錯',0);World.set('三關二過',undefined);World.set('三關三過',undefined);Quest.act('P1苦覺三關','start')});
DB.hook('trialChk',()=>{if(!World.flag('三關失敗')&&trialLate())trialFail()});
DB.hook('trialInfo',async()=>{const d=World.flag('三關報名'),w=Math.min(TRIAL_N,World.flag('三關挑水')||0);
 const t=`施主的三關：挑水 ${w}／${TRIAL_N} 擔；序文${World.flag('三關二過')?'過了':'還沒背'}；木人巷${World.flag('三關三過')?'過了':'還沒闖'}。`+(d&&d!=99?`期限到開服第 ${d+2} 天${G.cal.day>=d+2?'，就是今天':''}。`:'');
 await Dlg.line('慧遠',t)});
DB.quest({id:'P1苦覺三關',name:'入寺三關',tab:'支線',giver:'慧遠',stages:['三天內過完三關（報名當天算第一天）：①到千級石階挑水上山 24 擔（一擔一個時辰，一天最多 12 擔）；②回客堂找慧遠背《苦覺心經》序文（沒背過的先去講經堂請明心講一遍；錯三次這一回就不算）；③到武僧堂的木人巷，撐過三個木人（要敏捷 6 或生命 80）。三關都過，回客堂找慧遠選出家或俗家，就入寺了','入寺了'],reward:'入苦覺寺（度牒、僧袍、羅漢拳）',
 prog:()=>{const d=World.flag('三關報名');return`挑水 ${Math.min(TRIAL_N,World.flag('三關挑水')||0)}／${TRIAL_N}　序文${World.flag('三關二過')?'✓':'✗'}　木人巷${World.flag('三關三過')?'✓':'✗'}`+(d&&d!=99?`　期限：開服第 ${d+2} 天`:'')}});
DB.hook('flagAdd',(k,n)=>{World.set(k,(+World.flag(k)||0)+(+n||1))});
DB.hook('dudie',()=>{Inv.give('dudie',1,true);if(!G.p.id||G.p.id=='流民'){G.p.id='苦覺寺寺籍';World.set('戶籍',1);World.set('畫像',1)}});

/* ── 山河宗：執事堂李執事 → 宗主殿梁嶽 → 演武場拔刀試（使用者 2026-12-06：三條路都要上山見宗主、考拔刀試；沒過隔天再考） ──
   旗標：山河引見＝推薦｜捐｜天賦｜乾親（測試總表 104：經吳嘯塵牽線認白馬藥行大東家做乾爹）（見過李執事或徐青、王敬帶上山）、拔刀試敗日（數字，當天不能再考） */
DB.dialog('d_join_山河宗',`
# start
! call p1Check
@if flag:_山河待登記 -> reg
@if flag:山河引見 -> sent
李執事：山河宗收人，看出身、錢財、天賦，三樣至少佔一樣。你佔哪一樣？
? 我在礦上立了功，有徐青師兄（或王敬管事）推薦（要在礦上立過大功：舉報礦賊、阻止礦難，或當監事達成軍令；徐青或王敬好感 20） [flag:山河立功,fav:徐青>=20｜flag:山河立功,fav:王敬>=20] {flag 山河引見=推薦} -> see
? 王敬管事答應過給我外門弟子的名額 [?flag:山河宗外門資格] {flag 山河引見=推薦} -> see
? 我帶了三千兩 [money>=3000000] {money -3000000; flag 山河引見=捐} -> see
? 我的天賦夠（10 級，任一屬性底子 14 以上） [lv>=10,flag:_天賦=1] {flag 山河引見=天賦} -> see
? 我認了白馬藥行的大東家做乾爹 [?flag:乾親] {flag 山河引見=乾親} -> see
? 有哪些路？ -> rule
? 入門有什麼好處、要守什麼規矩？ -> perk
? 打擾了 -> end
# perk
李執事：外門弟子發弟子服，傳黑虎拳。攢夠貢獻升內門，就能學山河十二拳、山河心法，也能進靜室打坐。
李執事：每天到演武場或執事堂點名。連三天沒來，宗門貢獻扣 5。
李執事：門規：私傳宗門武學（黑虎拳不算），廢掉山河心法；吃裡扒外，逐出宗門、派人追殺；派給你的產業定額沒做到，罰貢獻、降職；同門私鬥，罰去礦場做十天苦工。
-> start
# rule
李執事：一，在火晶礦或赤金礦立大功——揭發礦賊、產量第一、阻止礦難——再找徐青或王敬推薦。
李執事：二，三千兩。認個乾爹也行，直接捐也行。想認乾爹的，去演武場問吳嘯塵，他就是這麼進來的。
李執事：三，十級的時候任一項底子到十五。
李執事：不管走哪條路，都得上宗主殿讓宗主看一眼，再到演武場跟外門弟子過五招。
李執事：對了，鐵衣司有官身的，只能當客卿，學不到刀衛的本事。
-> start
# see
李執事：好。收不收，要宗主點頭。我這就帶你上宗主殿。
! call shanheSee
-> end
# reg
李執事：值守的弟子說，你五招撐下來了。好，登記名冊，領弟子服。往後在宗門礦場挖礦，記得報山河宗的名號。
! unflag _山河待登記; quest P1考山河 done; call facJoin 山河宗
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
@if flag:山河引見=乾親 -> gan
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
# gan
梁嶽：（看完信，打量你片刻）白老爺的乾親……白家的面子，山河宗給。可面子買得到門，買不到刀。
-> test
# test
梁嶽：山河宗的規矩，不看嘴，看刀。去演武場的兵器架，跟值守的弟子過五招，撐得住就留下。
! quest P1考山河 start
系統：任務日誌的支線多了「山河宗入門：拔刀試」。走到山河宗演武場的兵器架，跟值守弟子過招；輸了隔天再考。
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
DB.hook('shanheTest',async()=>{if(Fac.member('山河宗')||!World.flag('山河引見'))return;
 if(World.flag('拔刀試敗日')==G.cal.day){await Dlg.line('值守弟子','今天已經輸過一場了。明天再來。');return}
 await Dlg.line('值守弟子','宗主交代過了。拔刀試：跟我過五招，撐得住就算你過。');
 const r=await Fight.start('拔刀試',{});if(r.win){World.set('拔刀試敗日',undefined);await Dlg.line('值守弟子','五招撐下來了。去執事堂找李執事登記名冊、領弟子服吧，我替你報上去。');World.set('山河引見',undefined);World.set('_山河待登記',1);if(G.quests.P1考山河)Quest.act('P1考山河','stage',1);UI.toast('拔刀試過了：回執事堂找李執事登記','gold')}
 else{World.set('拔刀試敗日',G.cal.day);await Dlg.line('值守弟子','五招都撐不住？回去練一練，明天再來。')}});
DB.map({id:'山河宗演武場',points:[{id:'拔刀試',x:1000,label:'拔刀試（兵器架，值守弟子在這裡等人過招）',prop:'rack',act:'call shanheTest',cond:'flag:山河引見,!fac:山河宗'}]});

/* ── 入門考核在現場做（測試總表 161，使用者 2026-12-08：原本對話一選完就在原地打完，改成真的走過去、在現場打）── */
DB.map({id:'青山城街',points:[{id:'考鐵衣慣偷',x:700,label:'慣偷（鐵衣司考核）',look:'thug',cond:'flag:_考鐵衣=1,!fac:鐵衣司',act:'call examTie'}]});
DB.hook('examTie',async()=>{if(World.flag('_考鐵衣')!=1)return;await Dlg.line('慣偷','（剛把手伸進一個貨郎的錢袋，一抬頭看見你）……看什麼看？');
 await Fx.run('battle 鐵衣司考核');if(World.flag('_勝')==1){World.set('_考鐵衣',2);if(G.quests.P1考鐵衣)Quest.act('P1考鐵衣','stage',1);await Dlg.line('旁白','你把慣偷按在地上，用麻繩捆了。押回去交給林捕頭吧。')}else await Dlg.line('旁白','慣偷鑽進人堆裡不見了。他跑不遠，過一會兒還會回這條街上。')});
DB.map({id:'石家坳',points:[{id:'考礦幫',x:900,label:'礦幫考核（挖一個時辰）',prop:'dug',cond:'flag:_考礦幫=1,!fac:礦幫',act:'call examKuang'}]});
DB.hook('examKuang',async()=>{if(World.flag('_考礦幫')!=1)return;const ok=await UI.ask('礦幫考核','<p>考官蹲在一旁抽旱菸：「挖一個時辰給我看。力氣不夠的，一個時辰挖不出幾斤。」（要力量 8）</p>',[['開始挖（一個時辰）',1],['等一下',0]]);if(!ok)return;
 Clock.advance(120,'礦幫考核');if(DB.T.hook.p1Check)DB.T.hook.p1Check();
 if(World.flag('_屬性夠')==1){World.set('_考礦幫',2);if(G.quests.P1考礦幫)Quest.act('P1考礦幫','stage',1);await Dlg.line('考官','行，手底下有活。回會館執事院找會館執事拿腰牌，我會捎話過去。')}
 else await Dlg.line('考官','一個時辰就這麼一點？力氣不夠。練一練再來。（要力量 8 以上）');UI.hud()});
DB.map({id:'木人巷',points:[{id:'入寺第三關',x:1000,label:'入寺第三關（撐過三個木人）',prop:'rack',cond:'flag:三關報名,flag:三關二過,!flag:三關三過,!flag:三關失敗',act:'call trialMuren'}]});
DB.hook('trialMuren',async()=>{await DB.T.hook.trialChk();if(World.flag('三關失敗')){await Dlg.line('武僧','三天的期限過了。這一回不算，等下次開山門再報名吧。');return}
 if(!((G.p.agi||0)>=6||Pl.hpMax()>=80)){await Dlg.line('武僧','你這身子骨，進去會被木人打散架。（要敏捷 6 或生命 80）');return}
 await Dlg.line('旁白','木人巷又窄又暗，三具木人的樁臂吱呀轉動。');await Fx.run('battle 木人巷三關');
 if(World.flag('_勝')==1){World.set('三關三過',1);await Dlg.line('武僧','撐過來了。回客堂找慧遠師兄吧。');UI.toast('入寺第三關過了：回客堂找慧遠，選出家或俗家','gold')}else await Dlg.line('武僧','起來吧。歇一歇，期限內可以再闖。')});
DB.quest({id:'P1考鐵衣',name:'鐵衣司考核：抓慣偷',tab:'支線',giver:'林捕頭',stages:['到青山城十字街找到慣偷，打贏他','把慣偷押回去交給林捕頭','當上捕快了'],reward:'入鐵衣司（官刀、捕快服、擒賊刀法）'});
DB.quest({id:'P1考礦幫',name:'礦幫考核：石家坳挖礦',tab:'支線',giver:'會館執事',stages:['到石家坳露天礦脈的考核點，當著考官挖一個時辰（要力量 8）','回會館執事院找會館執事拿腰牌','入了礦幫'],reward:'入礦幫（腰牌）'});
DB.quest({id:'P1考山河',name:'山河宗入門：拔刀試',tab:'支線',giver:'梁嶽',stages:['到山河宗演武場的兵器架，跟值守弟子過五招（輸了隔天再考）','回執事堂找李執事登記名冊','入了山河宗'],reward:'入山河宗（弟子服、黑虎拳）'});
/* ── 各勢力：誰能當面收人（enroll）、其他門人怎麼說明（guide）── */
/* 推薦：山河立功＋徐青或王敬好感 20；或王敬在 P1E02 收經書時許的外門名額（山河宗外門資格），找王敬就能帶上山 */
/* 徐青、王敬（使用者 2026-12-07：原本不管條件都能叫他帶去見李執事，變成免費傳送師）：三條路各一個選項，符合條件才能選；選了就帶你上宗主殿跑入門流程（見宗主 → 拔刀試） */
const SH_SEE=async()=>{await Fac.goMeet('山河宗','梁嶽','d_山河見宗主')};
const SH_GO=async()=>{World.set('山河引見','推薦');await SH_SEE()};
const SH_REC=w=>{if(DB.T.hook.p1Check)DB.T.hook.p1Check();const t=w=='徐青'?'師兄':'管事',go=`，請${t}帶我去見宗主（瞬移過去，不花時間）`;
 if(World.flag('山河引見'))return[['入門的路已經定了'+go,SH_SEE,false]];/* 跟李執事的「宗主等著見你」一樣：已經選過路（例如拔刀試沒過），再帶一次，不重收錢 */
 const ok=!!World.flag('山河立功')&&World.fav(w)>=20,L=[];
 if(w=='王敬'&&!ok&&World.flag('山河宗外門資格'))L.push(['管事答應過給我外門弟子的名額'+go,SH_GO,false]);
 else L.push([`我在礦上立了功（要立過大功：舉報礦賊、阻止礦難，或當監事達成軍令；${w}好感 20）`+go,SH_GO,!ok]);
 L.push(['我帶了三千兩'+go,async()=>{if(G.p.money<3000000)return;Pl.money(-3000000);World.set('山河引見','捐');await SH_SEE()},G.p.money<3000000]);
 L.push(['我的天賦夠（10 級，任一屬性底子 14 以上）'+go,async()=>{World.set('山河引見','天賦');await SH_SEE()},!(G.p.lv>=10&&G.flags._天賦==1)]);
 if(World.flag('乾親'))L.push(['我認了白馬藥行的大東家做乾爹'+go,async()=>{World.set('山河引見','乾親');await SH_SEE()},false]);
 return L};
/* 林言升官（P1E06-d）以後人在長河州府巡查處，說明跟著改（測試總表 47） */const LIN=()=>typeof Ev!='undefined'&&Ev.isDone('P1E06-d')?'長河州府巡查處的林言（原本的林捕頭）':'青山城鐵衣司的林捕頭';
DB.faction({id:'鐵衣司',enroll:['林言'],guide:{get line(){return`想吃鐵衣司的飯，得${LIN()}點頭，別人說了不算。`},
 get cond(){return`找${LIN()}。路一：戶籍＋10 級＋介紹信（牛管事或徐青好感 25 可以請他寫）。路二：5 兩＋徐青或牛管事好感 15。抓過通緝犯直接收。考核：抓十字街的慣偷。`},
 paths:[{t:'我有戶籍、到了 10 級，還有介紹信',cond:'huji,lv>=10,has:jieshao',at:'exam'},{t:'我帶了五兩打點，報得出徐青或牛管事的名號',cond:'money>=5000,fav:徐青>=15｜money>=5000,fav:牛管事>=15',at:'pay5'},
  {t:'我抓到一名通緝犯，人已經交到衙門了',hide:'flag:抓到通緝犯',at:'direct'},{t:'楊捕頭要我去找林捕頭報到',hide:'node:P1E06-d宴,fav:楊凌>=30',at:'yang'}]}});
DB.faction({id:'苦覺寺',enroll:['慧遠'],guide:{line:'想入寺，得找客堂的慧遠師兄。每月初一、十五開山門。',
 cond:'找苦覺山客堂的慧遠。每月初一、十五開山門報名，三天內過三關（挑水 24 擔、背《苦覺心經》序文〔講經堂的明心會教〕、木人巷）。寺裡長輩的推薦信免考；捐 100 兩香油錢，免挑水。',
 paths:()=>World.flag('三關報名')?[{t:'我報名了入寺三關，想去客堂看看進度',at:'progress'}]:[{t:'我要報名入寺三關（初一、十五開山門那天才能報）',cond:'mday=1｜mday=15',at:'sign'},
  {t:'我有寺裡長輩寫的推薦信',hide:'has:tuijian',at:'direct'},{t:'我想捐一百兩香油錢，免挑水這一關',cond:'money>=100000',at:'pay100'}]}});
DB.faction({id:'山河宗',enroll:['李執事','梁嶽'],enrollDlg:{梁嶽:'d_山河見宗主'},guide:{line:'入門的事歸執事堂的李執事管，最後要宗主點頭。',
 cond:'三條路：礦上立大功＋徐青或王敬好感 20 推薦；3000 兩；10 級且任一屬性底子 14。不管哪條路，都要上宗主殿見梁宗主，再到演武場考拔刀試（撐過五招），沒過隔天再考。',
 opts:w=>w=='徐青'||w=='王敬'?SH_REC(w):[],meet:'梁嶽'}});
DB.faction({id:'礦幫',enroll:['會館執事'],guide:{line:'入會要到會館街的會館執事院，找會館執事辦。',
 cond:'找會館執事院的會館執事。要戶籍、累計交礦（五百兩火晶岩或一百兩赤金）、牛管事或石紅姑好感 10 推薦。考核：到石家坳挖一個時辰（力量 8）。',
 paths:[{t:'戶籍、交礦、推薦人都齊了（交過五百兩火晶岩或一百兩赤金，牛管事或石紅姑好感 10）',cond:'huji,flag:_交礦夠=1,fav:牛管事>=10｜huji,flag:_交礦夠=1,fav:石紅姑>=10',at:'exam'}]}});
DB.faction({id:'藥幫',enroll:['黃四海'],guide:{line:'藥行收人歸白馬藥行，黃東家那裡辦。',
 cond:'找白馬藥行的黃四海。藥童不用戶籍，點貨滿 10 天推薦考試；有戶籍、錢掌櫃／黃四海／陳老爺子好感 10，可以直接考藥徒（識藥 10 種認 8 種）。',
 paths:[{t:'我想進藥行做事，從藥童做起',at:'tong'},{t:'我有戶籍，想直接考藥徒（錢掌櫃、黃四海或陳老爺子好感 10 推薦）',cond:'huji,fav:錢掌櫃>=10｜huji,fav:黃四海>=10｜huji,fav:陳老爺子>=10',at:'exam0'}]}});

/* ── 礦幫：會館執事 ── */
DB.dialog('d_join_礦幫',`
# start
! call p1Check
@if flag:_考礦幫=2 -> pass
@if flag:_考礦幫=1 -> going
會館執事：想入礦幫？戶籍、交過的礦、推薦人，一樣都不能少。
系統：你累計交過火晶岩 {flag:_交火}／500 兩、赤金 {flag:_交赤}／100 兩（兩樣有一樣夠數就行）。
? 都齊了（戶籍、交過五百兩火晶岩或一百兩赤金、牛管事或石紅姑推薦） [huji,flag:_交礦夠=1,fav:牛管事>=10｜huji,flag:_交礦夠=1,fav:石紅姑>=10] -> exam
? 入會的條件是什麼？ -> rule
? 入會有什麼好處、要守什麼規矩？ -> perk
? 走了 -> end
# perk
會館執事：發腰牌，礦幫各礦場的礦洞都能下；鐵牛鐵匠鋪買東西打九折。轉職當上礦師後，每天能「勘脈」一次，看出附近哪裡有礦。
會館執事：每天到秤房或會館登記交礦。連三天沒來，礦幫貢獻扣 5。
會館執事：規矩：把礦賣給外族，處死；搶別人先看到的礦，罰股；其他違規，罰股、逐出，交給鐵衣司。
-> start
# rule
會館執事：有戶籍。累計交過五百兩火晶岩，或一百兩赤金。再找個礦頭推薦——牛管事、石家坳的石紅姑都行。
會館執事：火晶岩交給青山礦區收礦台的牛管事，赤金交給赤金礦收礦廣場的管事桌；石家坳的收礦秤房兩樣都收。都記在同一本帳上。
會館執事：齊了以後，到石家坳露天礦脈考一個時辰。
-> start
# exam
會館執事：去石家坳的露天礦脈，當著考官的面挖一個時辰。力氣夠（力量 8），回來我就給你腰牌。
! flag _考礦幫=1; quest P1考礦幫 start
系統：任務日誌的支線多了「礦幫考核：石家坳挖礦」。到石家坳露天礦脈的考核點挖一個時辰，再回來找會館執事。
-> end
# going
會館執事：石家坳考過了沒？露天礦脈那邊有考官等著。（要力量 8 以上）
? 我這就去 -> end
? 入會有什麼好處、要守什麼規矩？ -> perk
# pass
會館執事：石家坳的考官捎了話，說你手底下有活。這是腰牌，從礦丁做起。礦上給你分的是最爛的洞，別抱怨。
! unflag _考礦幫; quest P1考礦幫 done; call facJoin 礦幫
`);

/* ── 藥幫：黃四海、錢掌櫃、陳老爺子 ── */
DB.dialog('d_join_藥幫',`
# start
! call p1Check
旁白：藥行的管事上下打量你。
? 想進藥行做事（從藥童做起，不用戶籍） [?!fac:藥幫] -> tong
? 我有戶籍，想直接考藥徒（要推薦人：錢掌櫃、黃四海或陳老爺子好感 10） [huji,fav:錢掌櫃>=10｜huji,fav:黃四海>=10｜huji,fav:陳老爺子>=10] -> exam0
? 進藥行有什麼好處、要守什麼規矩？ -> perk
? 走了 -> end
# perk
管事：藥童發一件藥行長衫，每天到藥倉或藥行點貨，點滿十天推薦去考識藥；考過、有戶籍就是藥徒，能轉職、學猿攀步和百草拳。轉職後看藥材丹藥一眼就知道真假好壞（辨藥）。
管事：每天到藥倉或藥行點一次貨。連三天沒來，藥行貢獻扣 5。
管事：規矩：賣假藥（殘次品沒標明），扣份例、逐出；管制的丹藥私下賣到城裡，送官；通敵，逐出、送官。
-> start
# tong
管事：缺個跑腿搬藥的。藥童沒有工錢，要錢就去楚家藥倉打工，照時辰算。每天來點一次貨，點滿十天，我替你寫推薦去考識藥。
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
  const c=await UI.choose(`識藥考試 第 ${i+1}／10 題：${d}${hint?'':'（看不太出來）'}`,opts.map(o=>[o+(hint&&o==a?' <small>（你隱約覺得是這個）</small>':''),o]));/* 按「取消」＝不考了，不算答錯（測試總表 161） */if(c==null){await Dlg.line('管事','不考了？行，想考再來。');return}if(c==a)ok++}
 if(ok>=8){World.set('識藥考過',1);if(!Cond.ok('huji'))await Dlg.line('管事',`${ok} 種都認對了，考過了。藥徒要有戶籍，等你辦好戶籍再來，就讓你當藥徒。`);else{await Dlg.line('管事',`${ok} 種都認對了。行，你就是藥徒了。`);if(Fac.member('藥幫')&&Fac.rank('藥幫')<1)Fac.promote('藥幫')}}
 else await Dlg.line('管事',`才認對 ${ok} 種。回去多看看藥材，下次再考。`)});
/* 藥童點貨滿 10 天自動推薦（只看日子的話一次貨都沒點也拿得到；測試總表 152。舊存檔沒有累計天數的，照入門天數算） */
window.P1C_yaoN=()=>{const s=Fac.st('藥幫');return!s?0:s.dutyN!=null?s.dutyN:Math.min(10,G.cal.day-s.day)};
DB.on('day',()=>{if(!G||!Fac.member('藥幫')||Fac.rank('藥幫')>0||World.flag('藥童推薦'))return;if(P1C_yaoN()>=10){World.set('藥童推薦',1);if(!World.flag('識藥考過'))UI.sysQueue('藥幫','你點貨滿十天，管事替你寫了推薦。找藥行的黃四海、錢掌櫃或陳老爺子說話，選「識藥考試」，過了就是藥徒。')}});
DB.dialog('d_藥幫考試',`
# start
管事：要考識藥嗎？
? 考（要戶籍，或藥童點貨滿十天） [fac:藥幫,!flag:識藥考過,huji｜fac:藥幫,!flag:識藥考過,flag:藥童推薦] {call herbExam} -> end
? 不了 -> end
`);
