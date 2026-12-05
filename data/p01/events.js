'use strict';
/* ═══ 第 1 期事件 ═══ 欄位說明見 js/sys/events.js 開頭與 DEV.md。
   時間一律寫 pre（前置節點）＋gap（完成後第幾天）；開服前段沒有前置的寫 day。
   世界主線節點 big：pre、gap、len、elig、where{map,npc,x,area}、notice{days,text}、join、stances、start、def、defText、when
   勢力主線節點 fac：fac、pre、gap、by（最晚在哪個世界節點前）、其餘同 big
   小機緣 chance：pre＋days[開始,結束]（沒 pre＝開服天數）、where、need、takenBy、start、tries
   公告 notice：pre＋gap 或 day、req、text、fx
   訪客 visit：pre＋gap 或 day、hour、req、start
   第 1 期正式事件分在 ev_a.js～ev_e.js（分工見 DEV.md 第 16 節）；這裡只留開服公告和開場訪客。 */
DB.event({id:'P1N00',kind:'notice',day:1,text:'神域正式開服。數十萬人同時睜開眼睛，發現自己在一個陌生的世界裡。'});
DB.event({id:'V新人稅',kind:'visit',day:1,hour:10,req:'birth=礦區,map=vein',start:'d_新人稅'});
