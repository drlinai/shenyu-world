'use strict';
/* ═══ 第 1 期整合補丁（主線程）═══ 各代理檔案之間的銜接放這裡，最後載入。 */

/* P1S07 礦賊王：接手吳缺的走私網後，史信大搜捕那天，沒有在鐵衣司裡協辦的人，網子會被抄掉 */
DB.event({id:'V走私網大搜捕',kind:'visit',pre:'P1E01-e',get gap(){return P1E06b_GAP()},wait:1,waitFor:'P1E06-a+1',hour:9,req:'flag:接手走私網,!flag:走私網落網',start:'d_V走私網大搜捕'});
DB.dialog('d_V走私網大搜捕',`
# start
@if flag:P1E06b=協辦 -> inside
旁白：一大早，消息從城裡傳來：史信帶人抄了廢坑和孫瘸子的地窖，抓了幾十個人。
旁白：你經手的那條線，斷了。好在帳冊上沒有你的名字，暫時還查不到你頭上。
! flag 走私網落網; news 鐵衣司抄了一條往北邊運火晶岩的走私網，抓了幾十人。
-> end
# inside
旁白：大搜捕的名單從你手上過。你把自己那條線的人，悄悄從名單上劃掉了。
! karma -10
-> end
`);

/* 精鋼鎬被你買走（P1Q04）：楊凌在 P1E01-e 之前的成長各晚 3 天（設計書 1.2.1 小機緣表；節點時間不動） */
DB.T.curve.楊凌.lag=()=>G.flags.精鋼鎬=='玩家'&&!Ev.isDone('P1E01-e')?3:0;

/* 張豪在被吳監事抓走以前就被你抓去領賞（P1W01）：礦上的傳聞改成這一版（原本是吳監事抓進柴房） */
/* 活捉、被殺兩版（使用者 2026-12-06）。只講已經發生的事，不預告之後的搜礦 */
DB.event({id:'P1E02-a2',kind:'notice',day:14,req:'flag:張豪落網,!flag:張豪死,!node:P1E02',popup:false,ch:'傳聞',
 text:'礦上傳開了：前幾天被人揭了畫像拿下的那個礦工，竟是黑榜通緝犯「囚人屠」張豪。'});
DB.event({id:'P1E02-a3',kind:'notice',day:14,req:'flag:張豪落網,flag:張豪死,!node:P1E02',popup:false,ch:'傳聞',
 text:'礦上傳開了：前幾天被人揭了畫像、丟了性命的那個礦工，竟是黑榜通緝犯「囚人屠」張豪。'});

/* 孫瘸子的帳簿（P1W09 提早抓到才有）：可以交給青山城鐵衣司 */
DB.map({id:'青山城鐵衣司',points:[{id:'交孫瘸子帳簿',x:1100,label:'交出孫瘸子的帳簿',prop:'board',act:'dialog d_交孫瘸子帳簿',cond:'has:孫瘸子帳簿'}]});
DB.dialog('d_交孫瘸子帳簿',`
# start
林言：（一頁頁翻著帳簿）吳缺的火晶岩，原來是從孫瘸子的地窖運出去的……這本東西，我收下了。
@if fac:鐵衣司 -> member
! item 孫瘸子帳簿 -1; money +20000; fav 林言 +10; flag 孫瘸子帳簿=交官; mem 林言 你交了孫瘸子的帳簿
-> end
# member
! item 孫瘸子帳簿 -1; call facContrib 鐵衣司 +20 孫瘸子的帳簿; fav 林言 +10; flag 孫瘸子帳簿=交官; mem 林言 你交了孫瘸子的帳簿
-> end
`);

/* 美術對應（2026-12-05）：徐青、張豪有專屬圖，原本用的是通用外觀 */
DB.npc({id:'徐青',look:'xq',port:'xq'});
DB.npc({id:'張豪',look:'hao',port:'hao'});
