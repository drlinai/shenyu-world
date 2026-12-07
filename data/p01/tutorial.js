'use strict';
/* ═══ 第一天新手引導（使用者 2026-12-06）═══
   開局第一天自動接下，是主線第 1 則：出力做到體力用完 → 買吃的 → 吃下去 → 再做到體力用完 → 回住處睡覺。
   每一步都有地圖追蹤點（track.js），左上一定顯示它。睡過一覺就完成，主線才換成第 2 則「活下去」（P1M00 系列，引導完成前先壓著不接）。
   使用者 2026-12-06：原本兩則一起出現、沒帶玩家去睡覺。 */
(()=>{
const TUT={
 礦區:{work:'鑿礦',food:'礦工村的乾糧鋪',bed:'礦工木屋的床',
  W:[{map:'vein',label:'礦脈（走到礦脈旁邊點一下鑿礦）'}],F:[{map:'village',x:1780,label:'乾糧鋪（買餅子）'}],B:[{map:'hut',x:360,label:'礦工木屋的床'}]},
 貧民巷:{work:'倒夜香、扛包或搬藥',food:'礦工客棧',bed:'爛泥巷草棚',
  W:[{map:'爛泥巷',x:900,label:'倒夜香',wid:'倒夜香'},{map:'州府南門碼頭',x:700,label:'扛包',wid:'州府扛包'},{map:'楚家藥倉一',x:600,label:'搬藥、搗藥',wid:'楚家藥倉'}],F:[{map:'礦工客棧',x:500,label:'礦工客棧（叫飯菜）'}],B:[{map:'爛泥巷草棚',x:500,label:'草棚裡的草堆'}]},
 漁村:{work:'補網',food:'漁村雜貨攤',bed:'漁家的草蓆',/* 釣魚不扣體力，做不到「體力用完」，引導只帶去補網（巡查 2026-12-07） */
  W:[{map:'蘆花灣',x:700,label:'補網'}],F:[{map:'蘆花灣',x:1100,label:'漁村雜貨攤（買餅子）'}],B:[{map:'蘆花灣漁家',x:400,label:'漁家的草蓆'}]},
 苦竹村:{work:'挑水上山或幫佃農插秧',food:'香客客棧',bed:'土地廟的草蓆',
  W:[{map:'千級石階',x:1200,label:'挑水上山'},{map:'苦竹寺田',x:900,label:'幫佃農插秧'}],F:[{map:'香客客棧',x:500,label:'香客客棧（叫飯菜）'}],B:[{map:'土地廟',x:500,label:'土地廟的草蓆'}]}};
const T=()=>TUT[G&&G.p&&G.p.birth]||TUT.礦區;
const MEALS=()=>Object.keys(DB.T.item).filter(k=>(DB.T.item[k].use||{}).meal);
const mealCnt=()=>MEALS().reduce((a,k)=>a+(G.inv[k]||0),0);
const fname=s=>(DB.T.item[s.food]||{}).name||'吃的';
DB.quest({id:'P1T引導',name:'第一天：先撐過今天',tab:'主線（開局目標）',pri:1,giver:'（新手引導）',
 get stages(){const t=T(),s=(G&&G.quests&&G.quests['P1T引導'])||{};return[
  `先去${t.work}，做到體力用完（左上角的體力歸零）。`,
  `體力用完了。到${t.food}買吃的（餅子 2 文一個）。`,
  `買到${fname(s)}了。打開右上角選單 →「行囊」，在${fname(s)}上按「使用」吃下去（一頓回體力，一天最多三頓）。`,
  `吃飽了，回去再${t.work}，做到體力又用完。`,
  `今天夠累了。回${t.bed}，走到床邊點一下就能睡，睡 8 小時，體力、生命全滿。`,
  '第一天撐過去了。']}});
/* 今天做滿的打工點不再當目標（測試總表 99：倒夜香做滿了，目標還一直指它）；全滿了就照舊全列 */
const full=w=>{const d=w.wid&&DB.T.work[w.wid];return!!d&&((G.daily.work||{})[w.wid]||0)>=(d.cap||6)-0.05};
const openW=L=>{const o=L.filter(w=>!full(w));return o.length?o:L};
Track.def('P1T引導',s=>{const t=T();return[openW(t.W),t.F,null,openW(t.W),t.B,null][Math.min(s.stage||0,5)]});
/* 漁村附近沒有賣吃的：補一個雜貨攤 */
DB.map({id:'蘆花灣',points:[{id:'t漁村攤',x:1100,label:'漁村雜貨攤（乾糧）',look:'小販',act:'shop bing'}]});
const live=()=>{const s=G&&G.quests&&G.quests['P1T引導'];return s&&s.s=='進行中'};
const pend=()=>TUT[G&&G.p&&G.p.birth]&&(!G.quests['P1T引導']||live());
window.P1T={pend};   // 兩把一樣的鎬子（P1Q04）等引導做完才出現
const M0=['P1M00','P1M00a','P1M00b','P1M00c'];
/* 引導還沒完成：「活下去」先記著，不接 */
const qa=Quest.act;Quest.act=function(id,op,...a){if(op=='start'&&M0.includes(id)&&G&&G.p&&pend()){G.flags._p1m=id;return}return qa.call(this,id,op,...a)};
const done=()=>{Quest.act('P1T引導','stage',5);Quest.act('P1T引導','done');const id=G.flags._p1m;if(id&&!G.quests[id]){G.flags._p1m=0;Quest.act(id,'start');UI.toast('主線換成下一則：「活下去」','gold')}Track.fresh();Ex.dirty();UI.hud();/* 兩把一樣的鎬子（P1Q04）等引導做完：馬上檢查一次，不用等下一個時辰才出現（使用者 2026-12-07 回報做完引導機緣是空的） */setTimeout(()=>{if(G&&typeof Ev!='undefined')Ev.check(false)},0)};
/* 睡覺（床、草堆）：引導進行中，睡一覺就完成 */
addEventListener('DOMContentLoaded',()=>{const sl=App.sleep;App.sleep=async function(...a){const r=await sl.apply(this,a);try{if(G&&live())done()}catch(e){console.error('引導 睡覺',e)}return r}});
const step=(s,n,msg)=>{Quest.act('P1T引導','stage',n);s.m0=G.daily.meal||0;s.f0=mealCnt();Track.fresh();Ex.dirty();UI.toast(msg,'gold');UI.hud()};
/* 每秒看一次：體力歸零、買了吃的、吃了東西 */
setInterval(()=>{if(typeof App=='undefined'||App.mode!='game'||!G||!G.p||!TUT[G.p.birth])return;
 /* 舊存檔：引導還沒完成卻已經接了「活下去」→ 先收起來，引導完成再接 */
 if(live())for(const id of M0)if(G.quests[id]&&G.quests[id].s=='進行中'){delete G.quests[id];G.flags._p1m=id;Track.fresh()}
 /* 開局目標（P1M00 系列）：撐過第一天 → 存錢辦戶籍；有戶籍 → 找門路轉職；轉職了就完成 */
 for(const id of M0){const q=G.quests[id];if(!q||q.s!='進行中')continue;const st=q.stage||0;
  if(G.p.job){Quest.act(id,'stage',2);Quest.act(id,'done');Track.fresh();Ex.dirty()}
  else if(st<2&&Cond.ok('huji')){Quest.act(id,'stage',2);Track.fresh();Ex.dirty();UI.toast('有戶籍了。下一步：升到 10 級，找門路轉職','gold')}
  /* 第一步（使用者巡查 2026-12-08：引導睡一覺就第 2 天，第一步沒人看得到）：礦區要真的交過一次礦才算；其他出生地在引導裡就領過工錢 */
  else if(st<1&&(id=='P1M00'?(G.p.oreTotal||0)>0:G.cal.day>1)){Quest.act(id,'stage',1);Track.fresh();Ex.dirty();if(id=='P1M00')UI.toast('交到礦換到錢了。下一步：存 5 兩買戶籍','gold')}}
 let s=G.quests['P1T引導'];
 if(!s){if(G.cal.day==1&&!G.flags._tut){G.flags._tut=1;Quest.act('P1T引導','start');s=G.quests['P1T引導'];s.d0=G.cal.day;s.m0=G.daily.meal||0;s.f0=mealCnt();Track.fresh();Ex.dirty()}
  /* 不是第一天開的局（或引導被跳過）：「活下去」直接接 */
  else if(G.flags._p1m&&!G.quests[G.flags._p1m]&&G.cal.day>1){const id=G.flags._p1m;G.flags._p1m=0;qa.call(Quest,id,'start')}return}
 if(s.s!='進行中')return;
 /* 兩天都沒睡（熬夜）也算撐過去了 */
 if(G.cal.day>=(s.d0||1)+2){done();return}
 const st=s.stage||0,stam=G.p.stam,meal=G.daily.meal||0,mc=mealCnt();
 if(st==0&&stam<=0)step(s,1,`體力用完了！到${T().food}買點吃的。`);
 else if(st==1&&meal>(s.m0||0))step(s,3,`吃飽了，回去再${T().work}，做到體力用完。`);
 else if(st==1&&mc>(s.f0||0)){s.food=MEALS().find(k=>(G.inv[k]||0)>0);step(s,2,`買到${fname(s)}了。打開選單的「行囊」，按「使用」吃下去。`)}
 else if(st==2&&meal>(s.m0||0))step(s,3,`吃飽了，回去再${T().work}，做到體力用完。`);
 else if(st==2&&mc<=0&&meal<=(s.m0||0)){Quest.act('P1T引導','stage',1);s.f0=0;Track.fresh();Ex.dirty();UI.hud()}
 else if(st==3&&stam<=0)step(s,4,`今天夠累了，回${T().bed}睡覺吧。`)},1000);
})();
