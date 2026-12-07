'use strict';
/* ═══ 第 2 期任務追蹤點（track.js；使用者 2026-12-06）═══ */
(()=>{
const D=Track.def;
/* 第 1 階段照案情走到哪一段，只標下一個地方 */
D('P2E04查案',[()=>{const k=G.flags['_a2段:P2E04a'];return k=='04c'?{map:'溫府宴廳',x:800,label:'溫府晚宴（第 2 天晚上）'}:k=='04b'?{map:'西郊山道',x:900,label:'西郊山道（第 2 天 11～15 點）'}:{map:'降龍幫總舵',x:800,label:'降龍幫大堂（第 1 天）'}},()=>{/* 宴會當晚還不能報案，隔天才指向雲若（測試總表 129） */const e=G.ev.P2E04a;return e&&e.day!=null&&G.cal.day<=e.day?null:{npc:'雲若',label:'雲若（治安處報案）'}},{map:'賀府屋頂',x:900,label:'夜探賀府（20～4 點）'},[{npc:'梁嶽'},{npc:'雲若'}]]);
D('P2Q01',[{npc:'張妍'}]);
D('P2Q02',[{npc:'羅宇'},{npc:'羅宇',label:'羅宇（護場）'}]);
D('P2Q03',[{npc:'溫遊'},{npc:'溫遊',label:'溫遊（出頭）'}]);
D('P2Q04',[{npc:'賀翔'}]);
{const has=()=>Inv.count('奇花異草')>0;D('P2Q05',[[{npc:'溫空懸',label:'溫空懸（交貨）',ready:has},{npc:'黃四海',label:'黃四海（交貨）',ready:has}]])}
D('P2Q06',[{map:'州府碼頭貨棧',pt:'d2曾記倉',x:1500,label:'曾記倉庫'}]);
D('P2Q08',[{npc:'鐵牛'},{npc:'鐵牛',label:'鐵牛（到期取刀）',ready:()=>G.cal.day>=(+G.flags.P2Q08取刀日||0)}]);
D('P2Q09',[{map:'鯰魚灣',pt:'d2鯰魚窩',x:1250,label:'河灣最渾的那一段'}]);
/* 先清二層（滿了回公告牆交差）→ 回公告牆接三層 → 清三層礦蟲 → 燒母巢 → 交差 */
const bq=id=>Bounty.state(id)=='接下',bok=id=>{try{return Bounty.progress(id).ok}catch(e){return false}};
D('P2Q10',[()=>bq('P2委-礦蟲二層')&&bok('P2委-礦蟲二層')?{back:1,label:'回公告牆交差'}:{map:'省府礦洞二層',label:'礦洞二層（礦蟲）'},
 ()=>!bq('P2委-礦蟲三層')?{back:1,label:'回公告牆接「礦蟲清剿・三層」'}:bok('P2委-礦蟲三層')?{back:1,label:'回公告牆交差'}:G.flags._d2母巢?{map:'省府礦洞三層',label:'礦洞三層（礦蟲）'}:{map:'省府礦洞三層',x:1600,label:'三層的母巢（礦蟲也要清）'}]);
D('P2Q11',[{npc:'曹俊雄'}]);
D('P2Q12',[{map:'出口寒潭',label:'出口寒潭'}]);
D('P2Q13',[{map:'老礦洞三層',pt:'d2綿正東',x:900,label:'綿正東和礦幫弟子'}]);
D('P2Q14',[{npc:'崔鶯'}]);
D('P2Q16',[{npc:'秦長老'}]);
D('P2Q15',[()=>null]);/* 李狩上門，一次對話就接下也了結，不用追蹤 */
D('P2Q17',[{npc:'李懷義'}]);
D('P2Q20',[{npc:'了因'}]);
D('P2委-收購死人谷',{npc:'秦長老',label:'秦長老（交奇花異草）',ready:()=>Inv.count('奇花異草')>0});
D('P2委-礦蟲二層',{map:'省府礦洞二層',label:'礦洞二層（礦蟲）'});
D('P2委-礦蟲三層',{map:'省府礦洞三層',label:'礦洞三層（礦蟲）'});
D('P2委-礦幫清剿',{mob:'scorp',label:'礦蟲出沒'});
D('P2W03',[{npc:'曾權',label:'曾權（收火油的人）'}]);
D('P2W07',[{npc:'柳十七'}]);
})();
