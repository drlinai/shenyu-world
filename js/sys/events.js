'use strict';
/* ═══ 事件 Ev 與任務日誌 Quest ═══（設計書 4.4 主線節點制、22.3）
   事件全部是資料：DB.event({...})，寫法見 DEV.md 第 8 章。
   世界的進度看「主線做到哪個節點」，不看天數。介面只顯示開服第 N 天。

   共通的時間欄位：
     pre:'P1E02'          前置節點（陣列＝並列，要全部完成）；不寫＝從開服算（開服＝第 0 天）
     gap:12               前置節點完成後第幾天（完成那天算第 0 天）
   kind:'big'    世界主線節點：時間到了變「待發生」，等你到場；沒資格（elig 不符）的人時間到就自動照預設結果完成。
                 len:5 節點共幾天：選「不參加」或自動完成時，照原長度走完，完成日不提前。
   kind:'fac'    勢力主線節點：fac:'鐵衣司' 只有成員看得到；by:'P1E06-e' 最晚要在這個世界節點開始前處理完，
                 不然那個世界節點會等你（先去做，或選放棄）。加入時已經過期的，照預設結果。
   kind:'chance' 小機緣：pre 完成後 days:[開始,結束]（沒寫 pre 就是開服天數）；期限不等你。在期限內失手（chance X fail）：同一個地方再給機會，最多共 3 次，間隔＝（期限最後一天－今天）÷（剩下次數＋1）；過了期限或被搶走就沒了（有些機緣另有「再出現」的新機緣，寫 next）。
   kind:'notice' 公告：pre＋gap（或 day）到了自動發生，可再加 req。
   kind:'visit'  訪客：pre＋gap（或 day）＋hour，有人找上門（會打斷掛機）。 */
DB.T.quest={};DB.quest=o=>{DB.T.quest[o.id]=o;return o};
DB.T.curve={};DB.curve=o=>{DB.T.curve[o.id]=o;return o};
const Ev=(()=>{
 const E=()=>DB.T.event;
 const ofKind=k=>Object.values(E()).filter(e=>e.kind==k);
 const big=()=>ofKind('big');
 const st=id=>G.ev[id]||(G.ev[id]={s:'未到'});
 const DONE={完成:1,放棄:1,自動:1};
 const isDone=id=>{const s=G.ev[id];return!!(s&&DONE[s.s])};
 const state=id=>{const e=E()[id];if(!e)return'';if(e.kind=='chance')return cstate(id);return(G.ev[id]||{}).s||'未到'};
 /* 節點完成日（不參加的多天節點是「原本會結束的那天」，可能比今天晚） */
 const doneDay=id=>{const s=G.ev[id];return s&&DONE[s.s]?s.day:null};
 /* 前置都完成了嗎？完成的話回傳「起算日」（並列取最晚那個），否則 null */
 function base(e){if(!e.pre)return 0;const L=[].concat(e.pre);let d=0;for(const p of L){if(p=='開服')continue;const x=doneDay(p);if(x==null)return null;d=Math.max(d,x)}return d}
 /* 到期日；前置還沒完成就是 null */
 /* 世界日（wday）：照「世界主線節點等你」扣掉延後的天數，換回小說的參考日。NPC 作息、地點開放這類「照劇情時間」的條件用它，不要用 day。
    預定日＝前置節點的預定完成日＋gap；延後＝最近完成的世界主線節點「實際完成日－預定完成日」。 */
 const PLAN={};function plan(e){if(!e)return 0;if(PLAN[e.id]!=null)return PLAN[e.id];let d;if(!e.pre)d=e.day!=null?e.day:(e.gap||0);else{d=0;for(const p of[].concat(e.pre)){if(p=='開服')continue;const q=E()[p];d=Math.max(d,plan(q)+((q&&q.len)||1)-1)}d+=e.gap||0}return PLAN[e.id]=d}
 function wday(){let best=-1,delay=0;for(const id in G.ev){const e=E()[id];if(!e||e.kind!='big'||(e.line&&e.line!='世界主線'))continue;const dd=doneDay(id);if(dd==null)continue;const pd=plan(e)+(e.len||1)-1;if(pd>best){best=pd;delay=Math.max(0,dd-pd)}}return G.cal.day-delay}
 function due(e){if(e.day!=null&&!e.pre)return e.day;const b=base(e);return b==null?null:b+(e.gap||0)}
 const member=f=>typeof Fac!='undefined'&&Fac.member(f);
 const facNodes=()=>ofKind('fac').filter(e=>member(e.fac));
 const pendingBig=()=>big().filter(e=>st(e.id).s=='待發生');
 const pendingFac=()=>facNodes().filter(e=>st(e.id).s=='待發生');
 /* 擋住某個世界節點的勢力主線：by 是它、你是成員、還沒處理完 */
 const facBlockers=id=>facNodes().filter(f=>f.by==id&&!isDone(f.id));
 /* ── 每天子時、每個整點 ── */
 function newDay(day){check(true)}
 function hourly(day,hr){check(false);if(App.mode=='game')tryHere()}
 let checking=false;
 function check(daily){if(!G||checking)return;checking=true;try{
  const day=G.cal.day;
  for(const e of Object.values(E())){
   if(e.kind=='notice'){const s=st(e.id);const d=due(e);if(s.s=='未到'&&d!=null&&day>=d&&(!e.req||Cond.ok(e.req))){s.s='完成';s.day=day;news(Txt.fill(e.text),e.ch||'公告');if(e.fx)Fx.run(e.fx);if(e.popup!==false)UI.sysQueue('全服公告',Txt.fill(e.text))}continue}
   if(e.kind=='big'||e.kind=='fac'){nodeTick(e,day);continue}
   if(e.kind=='visit'){const s=st(e.id);if(s.s!='未到')continue;const N=due(e);if(N==null)continue;/* 當天要到那個時辰；被跳過的（睡過頭、閉關）隔天照樣上門，寫 late:0 的就算錯過 */if(day>N&&e.late===0){s.s='錯過';continue}if((day>N||day==N&&(!e.hour||Clock.hour()>=e.hour))&&(!e.req||Cond.ok(e.req))){s.s='待發生';Idle.stop('有人找上門');visitQ.push(e.id)}continue}
   if(e.kind=='chance')cTick(e,day)}
  if(daily){for(const e of pendingBig())if(st(e.id).since<day)UI.toast(`提醒：${placeName(e)}有事在等你。`,'gold');
   for(const e of big()){if(st(e.id).s=='等勢力'&&st(e.id).since<day){const f=facBlockers(e.id)[0];if(f)UI.toast(`提醒：世界主線快要有大事了，先到${placeName(f)}處理勢力主線，或在任務日誌選放棄。`,'gold')}}}
 }finally{checking=false}runVisits()}
 /* 世界、勢力節點的狀態推進 */
 function nodeTick(e,day){const s=st(e.id);if(DONE[s.s]||s.s=='進行中'||s.s=='待發生')return;
  if(e.kind=='fac'){if(!member(e.fac))return;/* 加入時已經過期：照預設結果 */if(e.by&&isDone(e.by)){auto(e,day,true);return}}
  if(e.req&&!Cond.ok(e.req))return;
  const d=due(e);if(d==null)return;
  if(s.s=='未到'&&e.notice&&day>=d-(e.notice.days||5)&&day<d){s.s='預告';s.day=day;if(e.notice.text)news(Txt.fill(e.notice.text),e.notice.ch||'傳聞')}
  if(day<d)return;
  s.due=d;
  /* 沒資格參加：時間到就照預設結果自動完成 */
  if(e.elig&&!Cond.ok(e.elig)){auto(e,day,false);return}
  if(e.kind=='big'&&facBlockers(e.id).length){if(s.s!='等勢力'){s.s='等勢力';s.since=day;const f=facBlockers(e.id)[0];UI.sysQueue('世界主線',`世界主線快要有大事了。開始之前，先到${placeName(f)}處理你的勢力主線，或在任務日誌選放棄。`);Idle.stop('世界主線在等你')}return}
  s.s='待發生';s.since=day;const L=e.kind=='fac'?'勢力主線':(e.line||'世界主線');{const z=lastDay(e),w=whenTxt(e);UI.sysQueue(L,`${placeName(e)}有事在等你前往。`+(z!=null?`
日期：${z==day?'只有今天':'到開服第 '+z+' 天為止（還剩 '+(z-day)+' 天）'}，過了就照預設結果發展。`:'')+(w?`
時段：${w}，其他時間去不會開始。`:''))}Idle.stop(L+'：有事在等你')}
 /* 自動完成（沒資格、過期）：照原長度走完 */
 async function auto(e,day,quiet){const s=st(e.id);s.s='自動';s.day=Math.max(day,(s.due||day)+(e.len||1)-1);if(e.def)await Fx.run(e.def,{ev:e.id});if(!quiet)news(Txt.fill(e.autoText||e.defText||`「${e.name}」照原本的樣子發展了。`),'傳聞');Ex.dirty();UI.hud()}
 /* 世界節點因為勢力主線而等待：勢力主線處理完，就放行 */
 function release(){for(const e of big()){const s=st(e.id);if(s.s=='等勢力'&&!facBlockers(e.id).length){s.s='未到';nodeTick(e,G.cal.day)}}}
 const visitQ=[];
 async function runVisits(){if(!visitQ.length||Ev.running||App.mode!='game'||BV.active||Ex.busy||UI.modal())return;const id=visitQ.shift(),e=E()[id];Save.auto(1);Ev.running=true;const g0=G;try{await run(e.start,{ev:id});if(G===g0&&G&&App.mode=='game'){st(id).s='完成';st(id).day=G.cal.day}}finally{Ev.running=false}}
 setInterval(()=>{if(G&&visitQ.length)runVisits()},700);
 /* 節點的時段（使用者 2026-12-06：任務只寫地點，第 8 天晚上去沒反應——要寫清楚哪個時段，時辰後面加 AM/PM 時:分） */
 const SHI='[子丑寅卯辰巳午未申酉戌亥]時',RX1=new RegExp('[（(]?'+SHI+'(?:到'+SHI+'|以後|以前)[）)]?','g'),RX2=new RegExp('到'+SHI,'g');
 function whenTxt(e){if(!e||!e.when)return'';const r=Clock.span(e.when);const l=(e.whenText||'').replace(RX1,'').replace(RX2,'').replace(/[（(]\s*[）)]/g,'').trim();if(!r)return l||'指定的時段';if(!l)return r;return/^[（(]/.test(l)?r+l:l+'，'+r}
 /* 待發生的節點最晚到哪天（過了就照預設結果）；e.stale＝到期後還等幾天，沒寫就是一直等你 */
 const lastDay=e=>{const d=due(e);return d!=null&&e.stale!=null?d+e.stale:null};
 function placeName(e){const w=e.where||{};return w.area||(DB.T.map[w.map]||{}).name||(typeof MAP!='undefined'&&MAP[w.map]?MAP[w.map].n:'某處')}
 /* ── 節點：走進地點就開始 ── */
 function tryHere(){if(Ev.running||!G||BV.active||Ex.busy||UI.modal())return;for(const e of pendingFac().concat(pendingBig())){const w=e.where||{};if(w.map&&w.map!=G.map)continue;if(e.when&&!Cond.ok(e.when))continue;startBig(e.id);return}}
 async function startBig(id){const e=E()[id],s=st(id);if(Ev.running||s.s!='待發生')return;if(e.when&&!Cond.ok(e.when)){UI.toast(`「${e.name}」要在${whenTxt(e)}才會開始`);return}Save.auto(1);Ev.running=true;s.s='進行中';Idle.stop();const g0=G;try{await run(e.start,{ev:id,lethal:e.lethal})}finally{Ev.running=false}/* 事件中死掉、讀檔或回標題：G 已經換掉，不要再記完成或存檔 */if(G!==g0||!G||App.mode!='game')return;if(st(id).s=='進行中'){st(id).s='完成';st(id).day=G.cal.day}if(e.after)await Fx.run(e.after);if(e.kind=='fac')release();UI.hud();Ex.dirty();Save.auto();check(false)}
 async function run(start,ctx){if(!start)return;if(typeof start=='string'&&DB.T.dialog[start])return Dlg.run(start,ctx.npc,ctx);if(typeof start=='function')return start(ctx);return Fx.run(start,ctx)}
 /* 不參加：照預設結果；多天的節點照原長度走完 */
 async function skip(id){const e=E()[id],s=st(id);if(!e||DONE[s.s])return;const day=G.cal.day;s.s='放棄';s.day=Math.max(day,(s.due||day)+(e.len||1)-1);if(e.def)await Fx.run(e.def,{ev:id});news(Txt.fill(e.defText||`你沒有參加「${e.name}」，事情照原本的樣子發展了。`),'傳聞');if(e.kind=='fac')release();UI.hud();Ex.dirty();check(false)}
 /* 效果 event ID done|skip|start */
 function act(id,op){const e=E()[id];if(!e){console.warn('沒有事件 '+id);return}if(op=='done'){st(id).s='完成';st(id).day=G.cal.day;if(e.kind=='fac')release()}else if(op=='skip')skip(id);else if(op=='start'){if((e.kind=='big'||e.kind=='fac')&&st(id).s=='待發生')startBig(id)}Ex.dirty()}
 /* ── 主線進度（任務日誌、HUD 用）── */
 function progress(){const W=big().filter(e=>(e.line||'世界主線')=='世界主線');let last=null,lastDay=-1;const next=[];
  for(const e of W){const s=st(e.id);if(DONE[s.s]){if(s.day>lastDay||s.day==lastDay&&last&&e.id>last.id){last=e;lastDay=s.day}}else if(base(e)!=null)next.push(e)}
  next.sort((a,b)=>(due(a)||0)-(due(b)||0));
  const n=next[0]||null,ph=x=>x&&+((x.id.match(/^P(\d+)/)||[])[1]||0);
  return{last,next:n,nextDue:n?due(n):null,phase:ph(n)||ph(last)||1,nextAll:next}}
 /* ── NPC 玩家的成長曲線：照節點寫，兩個節點之間照天數慢慢長，不超過下一個節點的數值 ──
    DB.curve({id:'楊凌',pts:[['開服',1,1],['P1E02',8,17],['P1E01-e',13,29],…]})　每點是 [節點, 數值, 參考日] */
 function curve(id){const c=DB.T.curve[id];if(!c)return null;const P=c.pts;let i=0;
  for(let k=1;k<P.length;k++){if(isDone(P[k][0]))i=k;else break}
  const [n0,v0,r0]=P[i];if(i==P.length-1)return v0;const [,v1,r1]=P[i+1];
  const d0=n0=='開服'?r0:doneDay(n0)||0;const rate=(v1-v0)/Math.max(1,r1-r0);
  const lag=c.lag?c.lag()||0:0;return Math.min(v1,Math.floor(v0+Math.max(0,G.cal.day-lag-d0)*rate))}
 /* ── 小機緣 ── */
 const cs=id=>G.chance[id]||(G.chance[id]={s:'未開',try:0,from:null,to:null,heard:0,track:0,log:[]});
 const cstate=id=>(G.chance[id]||{}).s||'未開';
 const variant=id=>{const e=E()[id],c=cs(id);return Object.assign({},e,e.tries&&e.tries[c.try]||{})};
 function cTick(e,day){const c=cs(e.id);if(c.s=='完成'||c.s=='沒機會'||c.s=='進行中')return;const v=variant(e.id);
  if(c.from==null){const b=base(e);if(b==null)return;c.from=b+v.days[0];c.to=b+v.days[1]}
  /* 先聽說、但離開始還遠的（使用者 2026-12-06：第 7 天就提示第 13 天的事）：到開始前 3 天才記進日誌 */
  if(c.hl&&day>=c.from-3){c.hl=0;if(!c.heard){c.heard=1;c.seen=1;UI.toast(`聽說了機緣：「${e.name}」（任務日誌・機緣）`,'gold')}}
  if(c.s=='未開'&&day>=c.from&&day<=c.to&&(!v.req||Cond.ok(v.req))){c.s='開放';c.why=null;if(v.loud&&!c.heard){c.heard=1;c.seen=1;news(Txt.fill(v.loud),'傳聞')}if(c.try>0&&v.rumor){news(Txt.fill(v.rumor),'傳聞');if(c.seen)c.heard=1}if(c.track){Idle.stop('追蹤中的小機緣開始：'+e.name);UI.toast(`追蹤中的機緣「${e.name}」開始了`,'gold')}Ex.dirty()}
  if((c.s=='開放'||c.s=='未開')&&day>c.to)miss(e.id,v.takenBy?`已被${v.takenBy}拿走`:'已過期')}
 function miss(id,why){const e=E()[id],c=cs(id);c.log.push({try:c.try,why,day:G.cal.day});c.try++;const n=(e.tries||[]).length||3;
  if(c.try>=Math.min(3,Math.max(n,1))){c.s='沒機會';c.why=why;c.day=G.cal.day;DB.emit('chanceLost',id)}else{c.s='未開';c.why=why;const gap=20+Math.floor(Math.random()*21);const v=variant(id);const len=(v.days?v.days[1]-v.days[0]:(e.days[1]-e.days[0]))||7;c.from=G.cal.day+gap;c.to=c.from+len;c.heard=0}
  if(e.onMiss)Fx.run(e.onMiss[c.try-1]||'');Ex.dirty();UI.hud()}
 /* 期限內失手：同一個地方、同一個樣子，照剩下的天數排下一次（使用者定案）；三次用完或來不及，就等期限到了被拿走 */
 function retry(id,why){const c=cs(id),day=G.cal.day;c.n=(c.n||0)+1;c.log.push({try:c.try,why,day,n:c.n});c.why=why;c.s='未開';
  const left=3-c.n,room=c.to==null?0:c.to-day;
  if(left<=0||room<1){c.end=left<=0?'用完':'來不及';c.from=(c.to==null?day:c.to)+1}
  else{c.from=day+Math.max(1,Math.floor(room/(left+1)));c.end=null}
  if(c.end)UI.toast(`「${E()[id].name}」${c.end=='用完'?'三次機會都用完了':'來不及再試了'}`);else UI.toast(`「${E()[id].name}」：下次機會在 ${c.from-day} 天後（開服第 ${c.from} 天）`,'gold');
  Ex.dirty();UI.hud()}
 /* 這個機緣沒了之後，接著出現的「再出現」機緣（next）：回傳 {e, c}；還沒排日期就是 c.from==null */
 function nextChance(id){let e=E()[id];while(e&&e.next){const n=E()[e.next];if(!n)return null;const c=cs(n.id);if(c.s!='沒機會')return{e:n,c};e=n}return null}
 function cact(id,op,why){const e=E()[id];if(!e){console.warn('沒有機緣 '+id);return}const c=cs(id);
  if(op=='heard'){if(!c.heard&&c.s=='未開'&&!c.why&&(c.from==null||c.from-G.cal.day>3)){c.hl=1}else{c.seen=1;if(!c.heard){c.heard=1;UI.toast(`聽說了機緣：「${e.name}」（任務日誌・機緣）`,'gold')}}}
  else if(op=='track'){c.track=c.track?0:1;UI.toast(c.track?`開始追蹤「${e.name}」`:'取消追蹤')}
  else if(op=='done'){c.s='完成';c.day=G.cal.day}
  else if(op=='start'){c.s='進行中'}
  else if(op=='taken'||op=='miss')miss(id,op=='taken'?`已被${variant(id).takenBy||'某人'}拿走`:'已過期');
  else if(op=='fail')retry(id,why||'沒把握住');
  Ex.dirty();UI.hud()}
 async function startChance(id){const c=cs(id),v=variant(id);if(Ev.running)return;Save.auto(1);Ev.running=true;const was=c.s;c.s='進行中';c.heard=1;c.seen=1;const g0=G;try{await run(v.start,{ev:id})}finally{Ev.running=false}if(G!==g0||!G||App.mode!='game')return;if(cs(id).s=='進行中')cs(id).s=was=='進行中'?'開放':was;Ex.dirty();UI.hud();Save.auto()}
 /* ── 公頻／傳聞 ── */
 function news(t,ch='公頻'){G.news.unshift({day:G.cal.day,ch,t});G.news=G.news.slice(0,60);UI.toast(`【${ch}】${t}`)}
 /* ── 地圖上要放的東西：節點（金色！）、小機緣（藍色？與互動點）── */
 function spots(map){const o=[];
  /* 只標「現在去就會發生」的（使用者 2026-12-06：五哥頭上有！，講話卻沒反應——那是明天才開始的預告）：
     待發生、而且在它要的時段內才掛金色！；預告、等勢力不標，也不放可點的點（點了只會說「約在第幾天」）。待發生但時段未到：點還在，不掛！。 */
  for(const e of big().concat(facNodes())){const s=st(e.id).s;if(s!='待發生')continue;const w=e.where||{};if(w.map!=map)continue;const now=!e.when||Cond.ok(e.when);o.push({kind:'big',id:e.id,w,label:w.label||(e.kind=='fac'?'勢力主線':'主線大事'),mark:now?'q':null,npc:w.npc})}
  for(const e of ofKind('chance')){const c=cs(e.id);if(c.s!='開放')continue;const v=variant(e.id),w=v.where||{};if(w.map!=map)continue;o.push({kind:'chance',id:e.id,w,label:w.label||e.name,mark:c.heard?'note':null,npc:w.npc})}
  return o}
 /* 區域地圖、小地圖：[格x,格y,字,顏色]；小機緣只標大概區域 */
 function mapMarks(map){const o=[];for(const s of spots(map)){if(!s.mark)continue;const p=Ex.posOf(s.w,map);if(!p)continue;o.push([p[0],p[1],s.mark=='q'?'！':'？',s.mark=='q'?'#c99a10':'#2f7fb5'])}return o}
 /* 舊介面相容：已經沒有「擋劇情日」這回事 */
 const blocking=()=>[];
 return{wday,plan,state,pendingBig,pendingFac,facBlockers,blocking,newDay,hourly,check,tryHere,startBig,skip,act,cstate,variant,cact,retry,nextChance,startChance,news,spots,mapMarks,placeName,whenTxt,lastDay,running:false,st,cs,miss,due,base,isDone,progress,curve}})();

/* ═══ 任務日誌 ═══ 分頁：主線（世界主線、勢力主線）、支線、機緣、委託 */
const Quest=(()=>{
 const TABS=['主線','支線','機緣','委託'];
 function act(id,op,arg){const q=DB.T.quest[id];if(!q){console.warn('沒有任務 '+id);return}const s=G.quests[id]||(G.quests[id]={s:'進行中',stage:0,day:G.cal.day});
  if(op=='start'){if(!s.from)s.from=G.map;if(s.s!='進行中'||s._new===undefined){s.s='進行中';s._new=0;UI.toast(`接下任務：「${q.name}」`,'gold')}}
  else if(op=='done'){s.s='完成';UI.toast(`完成任務：「${q.name}」`,'gold')}
  else if(op=='fail'){s.s='失敗';UI.toast(`任務失敗：「${q.name}」`)}
  else if(op=='stage'){s.stage=+arg||s.stage+1}
  /* 任務變了：追蹤點重算、地圖上人物頭頂的？重畫（使用者 2026-12-06：小地圖有藍問號、頭上卻沒有） */
  if(typeof Track!='undefined')Track.fresh();if(typeof Ex!='undefined')Ex.dirty();
  UI.hud()}
 const HID={未到:1,預告:1,待發生:1,等勢力:1};
 const soon=e=>{const d=Ev.due(e);if(d==null)return false;return G.cal.day>=d-Math.max(5,(e.notice&&e.notice.days)||0)};
 const when=e=>{const d=Ev.due(e);if(d==null)return'前一段主線完成後才會排定';const n=d-G.cal.day;return n>0?`開服第 ${d} 天開始（還有 ${n} 天）`:'時間已到'};
 /* 日期與時段（使用者 2026-12-06：「第 8 天前」看不懂是哪天要去；有時段要寫出來） */
 const dates=e=>{const d=Ev.due(e),z=Ev.lastDay(e),t=G.cal.day;if(d==null)return'';if(z==null)return t<d?'':`日期：開服第 ${d} 天起，一直等你到場`;if(z==d)return`日期：只有開服第 ${d} 天這一天，過了就照預設結果發展`;return`日期：開服第 ${d}～${z} 天`+(t>=d?`（${z-t<=0?'今天是最後一天':'還剩 '+(z-t)+' 天'}）`:'')+'，過了就照預設結果發展'};
 const hours=e=>{const w=Ev.whenTxt(e);return w?`時段：${w}，其他時間去不會開始`:''};
 /* 給面板用：分頁 → 條目 [{title, sub, lines[], state, buttons[]}] */
 function entries(tab){const o=[];
  if(tab=='主線'){
   /* 使用者 2026-12-06：第一天引導是主線第 1 則、活下去是第 2 則，再來才是世界主線 */
   for(const id of Object.keys(G.quests).filter(id=>{const q=DB.T.quest[id];return q&&/開局目標/.test(q.tab||'')}).sort((a,b)=>((DB.T.quest[a].pri||99)-(DB.T.quest[b].pri||99))))o.push(qEntry(id));
   /* 不劇透（使用者定案）：還沒經歷的節點不寫名稱、不寫立場；離發生 5 天內（有傳聞的照傳聞天數）才列出時間、地點、條件 */
   const P=Ev.progress();
   for(const e of Object.values(DB.T.event)){if(e.kind!='big'&&e.kind!='fac')continue;if(e.kind=='fac'&&!(typeof Fac!='undefined'&&Fac.member(e.fac)))continue;const s=Ev.st(e.id).s;if((s=='未到'||s=='預告')&&!(soon(e)&&(P.nextAll.includes(e)||e.kind=='fac'&&Ev.base(e)!=null)))continue;
    const hid=!!HID[s],sub=e.kind=='fac'?('勢力主線・'+(((DB.T.faction[e.fac]||{}).name)||e.fac)):(e.line||'世界主線');const L=[];
    /* 使用者 2026-12-06：勢力主線（例如山河宗「入門：誰帶你進門」）也要寫方位 */const dw=(()=>{const m=(e.where||{}).map;if(!m||typeof Track=='undefined')return'';if(m==G.map)return'（就在這張地圖）';const t=Track.dir(G.map,m,'你這裡').replace(/^在你這裡的/,'在你的');return t?'（'+t+'）':''})();
    if(s=='未到'||s=='預告')L.push(when(e)+'　地點：'+Ev.placeName(e)+dw);else L.push('地點：'+Ev.placeName(e)+dw);
    if(s=='未到'||s=='預告'||s=='待發生'){const a=dates(e),b=hours(e);if(a)L.push(a);if(b)L.push(b)}
    if(s=='預告'&&e.notice&&e.notice.text)L.push('傳聞：'+Txt.fill(e.notice.text));
    if(hid&&e.kind=='fac'&&e.by)L.push('要在下一件世界主線大事開始前處理');
    if(hid&&e.join)L.push('誰能參加：'+e.join);
    const btn=[];
    if(s=='待發生'){L.push('已在等你前往。');btn.push(['不參加',()=>UI.confirm('不參加這件事？事情會照預設結果發展。',()=>Ev.skip(e.id))])}
    if(s=='等勢力'){const f=Ev.facBlockers(e.id)[0];if(f)L.push(`要先到${Ev.placeName(f)}處理勢力主線，或選放棄。`)}
    if(s=='放棄')L.push('你沒有參加，照預設結果發展。');
    if(s=='自動')L.push('你沒有參加的資格，照預設結果發展。');
    o.push({title:hid?(s=='待發生'?'有事在等你':s=='等勢力'?'快要有大事':'近日有事'):e.name,sub,state:hid?(s=='未到'||s=='預告'?'近日':s):s,lines:L,btns:btn,t:Ev.due(e)||Ev.st(e.id).since||0})}
   for(const id in G.quests){const q=DB.T.quest[id];if(q&&/主線/.test(q.tab||'')&&!/開局目標/.test(q.tab||''))o.push(qEntry(id))}}
  else if(tab=='機緣'){const d=G.cal.day;for(const e of Object.values(DB.T.event)){if(e.kind!='chance')continue;const c=Ev.cs(e.id);if(!c.seen&&c.s!='完成')continue;if(c.s=='未開'&&!c.why&&c.from!=null&&c.from-d>3)continue;const v=Ev.variant(e.id),L=[],tb=v.takenBy||'別人';
    const wait=c.s=='未開'&&c.why&&!c.end;
    if(c.why&&c.s!='完成'){L.push(c.why+'。');
     if(wait){L.push(`下次機會：${Math.max(0,c.from-d)} 天後（開服第 ${c.from} 天）`+(c.n?'，同一個地方':'')+'。');if(c.n)L.push(`還有 ${3-c.n} 次機會；開服第 ${c.to+1} 天就會被${tb}拿走。`)}
     else if(c.s=='未開'&&c.end)L.push((c.end=='用完'?'三次機會都用完了':'來不及再試了')+`，開服第 ${c.to+1} 天會被${tb}拿走。`);
     else if(c.s=='沒機會'){const nx=Ev.nextChance(e.id);
      if(!nx)L.push('這個機緣已經沒有機會了。');
      else if(nx.c.s=='開放')L.push(`類似的機會已經出現了：「${nx.e.name}」，還剩 ${Math.max(0,nx.c.to-d)} 天。`);
      else if(nx.c.s=='完成')L.push(`類似的機會「${nx.e.name}」你已經拿到了。`);
      else if(nx.c.from!=null)L.push(`類似的機會：${Math.max(0,nx.c.from-d)} 天後（開服第 ${nx.c.from} 天）會在別處出現。`);
      else L.push('之後還會有類似的機會，到時候會有傳聞。')}}
    if(c.heard&&(c.s=='開放'||wait||c.s=='未開'&&!c.why)){L.push('區域：'+((v.where||{}).area||Ev.placeName(v)));/* 使用者 2026-12-06：「約第 13 天」看不懂是第 12 天去可不可以——寫成確切的哪幾天、還有幾天 */
     const span=c.from==c.to?`只有開服第 ${c.from} 天這一天`:`開服第 ${c.from}～${c.to} 天`,gone=`，過了就會被${tb}拿走`;
     if(c.s=='開放')L.push(c.to-d<=0?`時間：${c.from==c.to?'只有今天':'今天是最後一天'}${gone}`:`時間：到開服第 ${c.to} 天為止（還剩 ${c.to-d} 天）${gone}`);else if(c.from!=null&&!c.why)L.push(`時間：${span}（${c.from-d<=0?'今天':'還有 '+(c.from-d)+' 天'}），早去沒有用${gone}`);if(v.need)L.push('條件：'+v.need)}
    if(c.s=='完成')L.push('已經拿到。');
    const k=(c.n||0)+c.try,live=c.s=='開放'||wait;
    const btn=[];if(c.s=='開放'||c.s=='未開'&&!c.end)btn.push([c.track?'取消追蹤':'追蹤',()=>Ev.cact(e.id,'track')]);
    o.push({title:e.name+(live&&k?`（第 ${k+1} 次機會）`:''),sub:'小機緣',state:c.s=='未開'?(c.end?'錯過':c.why?'等下次機會':'未開始'):c.s,lines:L,btns:btn,track:c.track,t:c.from||0})}}
  else for(const id in G.quests){const q=DB.T.quest[id];if(q&&(q.tab||'支線')==tab)o.push(qEntry(id))}
  return o}
 /* 委託進度（使用者 2026-12-06：任務日誌、左上提示和公告牆同步） */
 const prog=(id,s)=>{if(!s||s.s!='進行中'||!DB.T.bounty||!DB.T.bounty[id]||typeof Bounty=='undefined')return'';const b=(G.bounty&&G.bounty.b[id])||{};if(b.s!='接下')return'';try{return Bounty.progress(id).txt||''}catch(e){return''}};
 function qEntry(id){const q=DB.T.quest[id],s=G.quests[id];const L=[];if(q.giver)L.push('委託人：'+q.giver);if(q.stages)L.push(q.stages[Math.min(s.stage,q.stages.length-1)]);{const pg=prog(id,s);if(pg)L.push('進度：'+pg)}if(s.s=='進行中'&&typeof Track!='undefined')L.push(...Track.lines(id));if(q.reward)L.push('獎勵：'+q.reward);return{title:q.name,sub:q.tab||'支線',state:s.s,lines:L,btns:[],t:s.day||0}}
 /* HUD 左上的目標提示：待發生的節點優先，其次等勢力、追蹤的機緣、進行中的任務，最後是下一個節點 */
 function focus(){/* 使用者 2026-12-06：第一天引導（pri:1）是主線第 1 則，左上一定先顯示它 */const qf=id=>{const s=G.quests[id],q=DB.T.quest[id],pg=prog(id,s);const tr=typeof Track!='undefined'?Track.short(id):'';return{t:q.tab||'支線',h:q.name,s:(pg?'進度 '+pg+'　':'')+(tr?tr+'　':'')+(q.stages?q.stages[Math.min(s.stage,q.stages.length-1)]:'')}};
  for(const id in G.quests)if(G.quests[id].s=='進行中'&&(DB.T.quest[id]||{}).pri==1)return qf(id);
  const dw=e=>{const m=(e.where||{}).map;return m&&typeof Track!='undefined'&&m!=G.map?'（'+Track.dir(G.map,m,'你這裡').replace(/^在你這裡的/,'')+'）':''};const tw=e=>{const w=Ev.whenTxt(e);return w&&e.when&&!Cond.ok(e.when)?'　時段：'+w:''};const f=Ev.pendingFac()[0];if(f)return{t:'勢力主線・待發生',h:'有事在等你',s:'地點：'+Ev.placeName(f)+dw(f)+tw(f)};
  const p=Ev.pendingBig()[0];if(p)return{t:(p.line||'世界主線')+'・待發生',h:'有事在等你',s:'地點：'+Ev.placeName(p)+dw(p)+tw(p)};
  for(const e of Object.values(DB.T.event)){if(e.kind=='big'&&Ev.st(e.id).s=='等勢力'){const b=Ev.facBlockers(e.id)[0];if(b)return{t:'先處理勢力主線',h:'到'+Ev.placeName(b),s:'處理完，世界主線的大事才會開始'}}}
  for(const e of Object.values(DB.T.event)){if(e.kind!='chance')continue;const c=Ev.cs(e.id);if(c.track&&c.s=='開放')return{t:'追蹤中的機緣',h:e.name,s:'區域：'+((Ev.variant(e.id).where||{}).area||'')+dw(Ev.variant(e.id))+`　剩 ${c.to-G.cal.day} 天`}}
  for(const id of Object.keys(G.quests).sort((a,b)=>(((DB.T.quest[a]||{}).pri||99)-((DB.T.quest[b]||{}).pri||99)))){const s=G.quests[id];if(s.s=='進行中')return qf(id)}
  const P=Ev.progress();if(P.next&&P.nextDue!=null&&soon(P.next)){const n=P.nextDue-G.cal.day;return{t:'主線・近日有事',h:'到'+Ev.placeName(P.next),s:n>0?`開服第 ${P.nextDue} 天（還有 ${n} 天）`:'時間已到'}}
  return null}
 return{TABS,act,entries,focus}})();

/* ── 期末保底（設計書 6.3，使用者定案）：親自完成了這一期一半以上的世界主線節點，期末等級不到楊凌的 1.1 倍就補到 1.1 倍 ──
   用法：call phaseFloor 1（參數＝期數；節點 id 以 P{期}E 開頭、kind:'big'、不是支線） */
DB.hook('phaseFloor',ph=>{const pre='P'+(+ph||1)+'E',L=Object.values(DB.T.event).filter(e=>e.kind=='big'&&e.id.startsWith(pre)&&(!e.line||e.line=='世界主線'));
 if(!L.length)return;const done=L.filter(e=>(G.ev[e.id]||{}).s=='完成').length;if(done/L.length<.5)return;
 const y=Ev.curve('楊凌');if(y==null||World.flag('楊凌死'))return;const goal=Math.ceil(y*1.1),p=G.p;if(p.lv>=goal)return;
 let s=Math.max(0,Pl.need(p.lv)-p.exp);for(let l=p.lv+1;l<goal;l++)s+=Pl.need(l);Pl.gainExp(s,'期末結算');UI.toast(`期末結算：等級補到 ${goal} 級（楊凌的 1.1 倍）`,'gold')});
