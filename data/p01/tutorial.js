'use strict';
/* ═══ 第一天新手引導（使用者 2026-12-06）═══
   開局第一天自動接下：照出身去出力（挖礦、倒夜香、補網、挑水……）做到體力用完 → 買餅吃 → 再做到體力用完 → 回住處睡覺。
   每一步都有地圖追蹤點（track.js）。睡過一覺（過了一天）就結束。 */
(()=>{
const TUT={
 礦區:{work:'鑿礦',food:'礦工村的乾糧鋪',bed:'礦工木屋的床',
  W:[{map:'vein',label:'礦脈（走到礦脈旁邊點一下鑿礦）'}],F:[{map:'village',x:1780,label:'乾糧鋪（買餅子）'}],B:[{map:'hut',x:360,label:'礦工木屋的床'}]},
 貧民巷:{work:'倒夜香、扛包或搬藥',food:'礦工客棧',bed:'爛泥巷草棚',
  W:[{map:'爛泥巷',x:900,label:'倒夜香'},{map:'州府南門碼頭',x:700,label:'扛包'},{map:'楚家藥倉一',x:600,label:'搬藥、搗藥'}],F:[{map:'礦工客棧',x:500,label:'礦工客棧（叫飯菜）'}],B:[{map:'爛泥巷草棚',x:500,label:'草棚裡的草堆'}]},
 漁村:{work:'補網或釣魚',food:'漁村雜貨攤',bed:'漁家的草蓆',
  W:[{map:'蘆花灣',x:700,label:'補網'},{map:'蘆花灣',x:1500,label:'釣魚'}],F:[{map:'蘆花灣',x:1100,label:'漁村雜貨攤（買餅子）'}],B:[{map:'蘆花灣漁家',x:400,label:'漁家的草蓆'}]},
 苦竹村:{work:'挑水上山或幫佃農插秧',food:'香客客棧',bed:'土地廟的草蓆',
  W:[{map:'千級石階',x:1200,label:'挑水上山'},{map:'苦竹寺田',x:900,label:'幫佃農插秧'}],F:[{map:'香客客棧',x:500,label:'香客客棧（叫飯菜）'}],B:[{map:'土地廟',x:500,label:'土地廟的草蓆'}]}};
const T=()=>TUT[G&&G.p&&G.p.birth]||TUT.礦區;
DB.quest({id:'P1T引導',name:'第一天：先撐過今天',tab:'主線（開局目標）',pri:1,giver:'（新手引導）',
 get stages(){const t=T();return[
  `先去${t.work}，做到體力用完（左上角的體力歸零）。`,
  `體力用完了。到${t.food}買吃的（餅子一頓回 20 體力，一天最多吃三頓）。`,
  `吃飽了，回去再${t.work}，做到體力又用完。`,
  `今天夠累了。回${t.bed}睡覺，睡到隔天卯時，體力、生命全滿。`,
  '第一天撐過去了。']}});
Track.def('P1T引導',s=>{const t=T();return[t.W,t.F,t.W,t.B,null][Math.min(s.stage||0,4)]});
/* 漁村附近沒有賣吃的：補一個雜貨攤 */
DB.map({id:'蘆花灣',points:[{id:'t漁村攤',x:1100,label:'漁村雜貨攤（乾糧）',look:'小販',act:'shop bing'}]});
/* 每秒看一次：體力歸零、吃了東西、過了一天 */
const step=(s,n,msg)=>{Quest.act('P1T引導','stage',n);s.m0=G.daily.meal||0;Track.fresh();Ex.dirty();UI.toast(msg,'gold');UI.hud()};
setInterval(()=>{if(typeof App=='undefined'||App.mode!='game'||!G||!G.p||!TUT[G.p.birth])return;
 /* 開局目標（P1M00 系列）原本只有接下、沒有往下推：撐過第一天 → 存錢辦戶籍；有戶籍 → 找門路轉職；轉職了就完成 */
 for(const id of['P1M00','P1M00a','P1M00b','P1M00c']){const q=G.quests[id];if(!q||q.s!='進行中')continue;const st=q.stage||0;
  if(G.p.job){Quest.act(id,'stage',2);Quest.act(id,'done');Track.fresh();Ex.dirty()}
  else if(st<2&&Cond.ok('huji')){Quest.act(id,'stage',2);Track.fresh();Ex.dirty();UI.toast('有戶籍了。下一步：升到 10 級，找門路轉職','gold')}
  else if(st<1&&G.cal.day>1){Quest.act(id,'stage',1);Track.fresh();Ex.dirty()}}
 let s=G.quests['P1T引導'];
 if(!s){if(G.cal.day==1&&!G.flags._tut){G.flags._tut=1;Quest.act('P1T引導','start');s=G.quests['P1T引導'];s.d0=G.cal.day;s.m0=G.daily.meal||0;Track.fresh();Ex.dirty()}return}
 if(s.s!='進行中')return;
 if(G.cal.day>(s.d0||1)){Quest.act('P1T引導','stage',4);Quest.act('P1T引導','done');Track.fresh();Ex.dirty();return}
 const st=s.stage||0,stam=G.p.stam;
 if(st==0&&stam<=0)step(s,1,`體力用完了！到${T().food}買點吃的。`);
 else if(st==1&&(G.daily.meal||0)>(s.m0||0))step(s,2,`吃飽了，回去再${T().work}，做到體力用完。`);
 else if(st==2&&stam<=0)step(s,3,`今天夠累了，回${T().bed}睡覺吧。`)},1000);
})();
