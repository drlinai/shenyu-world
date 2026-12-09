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
   kind:'visit'  訪客：pre＋gap（或 day）＋hour，有人找上門（會打斷掛機；寫 quiet:1 的只是消息，不打斷）。 */
DB.T.quest={};DB.quest=o=>{DB.T.quest[o.id]=o;return o};
DB.T.curve={};DB.curve=o=>{DB.T.curve[o.id]=o;return o};
const Ev=(()=>{
 const E=()=>DB.T.event;
 const ofKind=k=>Object.values(E()).filter(e=>e.kind==k);
 const big=()=>ofKind('big');
 const st=id=>G.ev[id]||(G.ev[id]={s:'未到'});
 const DONE={完成:1,放棄:1,自動:1};
 const isDone=id=>{const s=G.ev[id];return!!(s&&DONE[s.s])};
 /* after:P1E06-c+4、after:P1E05-c&P1E06-a+2：那些節點都結束了、最晚的那個結束後過了 N 天（測試總表 47：NPC 照劇情進度搬家，不照開服天數） */
 /* met:人：打過交道（說過話、好感有變動、記憶裡有他）。第一次見面補自我介紹用（測試總表 163） */
 if(typeof Cond!='undefined'&&Cond.add)Cond.add(/^met:(.+)$/,m=>(G.mem[m[1]]||[]).length>0||(G.fav[m[1]]||0)!=0);
 if(typeof Cond!='undefined'&&Cond.add)Cond.add(/^after:([^+]+)\+(\d+)$/,m=>{const L=m[1].split('&');let d=-1;for(const id of L){const s=G.ev[id];if(!(s&&DONE[s.s]))return false;d=Math.max(d,s.day||0)}return G.cal.day>=d+(+m[2])});
 const state=id=>{const e=E()[id];if(!e)return'';if(e.kind=='chance')return cstate(id);return(G.ev[id]||{}).s||'未到'};
 /* 節點完成日（不參加的多天節點是「原本會結束的那天」，可能比今天晚） */
 const doneDay=id=>{const s=G.ev[id];return s&&DONE[s.s]?s.day:null};
 /* 前置都完成了嗎？完成的話回傳「起算日」（並列取最晚那個），否則 null */
 function base(e){if(!e.pre)return 0;const L=[].concat(e.pre);let d=0;for(const p of L){if(p=='開服')continue;const x=doneDay(p);if(x==null)return null;d=Math.max(d,x)}return d}
 /* 到期日；前置還沒完成就是 null */
 /* 世界日（wday）：照「世界主線節點等你」扣掉延後的天數，換回小說的參考日。NPC 作息、地點開放這類「照劇情時間」的條件用它，不要用 day。
    預定日＝前置節點的預定完成日＋gap；延後＝最近完成的世界主線節點「實際完成日－預定完成日」。 */
 const PLAN={};function plan(e){if(!e)return 0;if(PLAN[e.id]!=null)return PLAN[e.id];let d;if(!e.pre)d=e.day!=null?e.day:(e.gap||0);else{d=0;for(const p of[].concat(e.pre)){if(p=='開服')continue;const q=E()[p];d=Math.max(d,plan(q)+((q&&q.len)||1)-1)}d+=e.gap||0}return PLAN[e.id]=d}
 /* 改成照等級出現之後（使用者 2026-12-06），主線可能比小說早做完：世界日可以往前跑（延後是負的），但不會超過下一個還沒做完的世界主線節點的預定日 */
 function wday(){let best=-1,delay=0,nx=Infinity;for(const e of big()){if(e.line&&e.line!='世界主線')continue;const dd=doneDay(e.id);if(dd==null){if(e.id[1]<='2')nx=Math.min(nx,plan(e));continue}const pd=plan(e)+(e.len||1)-1;if(pd>best){best=pd;delay=dd-pd}}return Math.min(G.cal.day-delay,nx)}
 /* ═══ 出現等級（使用者 2026-12-06）：任務改用「主角幾級」決定什麼時候出現，不再看開服第幾天 ═══
    e.lv 在 data/lv.js 填。前置做完、等級也到了，那天就是「出現日」（記在 G.lvap）。
    gap、機緣 days（前置做完後第幾天）是故事裡的相對時間（隔天、三天沒回家……），照算（使用者定案：保留相對時間，只拿掉開服第幾天）。
    沒有 pre 的 day、沒有 pre 的機緣 days（開服第幾天）不再看，改由等級決定。
    e.dueFn:()=>日 的（楊凌哪天去拿機緣這種）照它算，不看等級。
    沒有 id 的臨時物件（排行榜的 until 之類）照舊算法。 */
 const lvOk=e=>!e||!e.lv||!G||G.p.lv>=e.lv;
 /* 實際要等的天數（使用者 2026-12-07 天數間隔盤點：保留的照舊，其他改成 1 天）：寫了 wait 就照 wait 等，gap 留著當小說參考日（世界日、出現等級照 gap 算）。
    waitFor：另外要等某件事（不要和事件本身的 after 效果欄位搞混），'P1E06-a+1'＝那個節點完成後隔天，或函式回傳日子（null＝還不能算）。 */
 const relG=(e,g)=>e.wait!=null?e.wait:(g||0);
 const aft=e=>{const x=e.waitFor;if(typeof x=='function')return x();const m=/^(.+)\+(\d+)$/.exec(x);const d=doneDay(m[1]);return d==null?null:d+ +m[2]};
 function apDay(e){const A=G.lvap||(G.lvap={});if(A[e.id]!=null)return A[e.id];if(base(e)==null||!lvOk(e))return null;/* 當天的時段已經過了才出現（例：晚上 8 點升到 22 級，溫遊來訪只到晚上 7 點）：改從隔天算，不然一出現就過期（測試總表 133） *//* 只看直接寫死的時段字串；用 getter 算的時段（例：名冊大抓捕）本身會回頭算出現日，讀了會無限遞迴 */const wd=Object.getOwnPropertyDescriptor(e,'when'),w0=wd&&!wd.get?wd.value:null;const h=e.kind!='chance'&&typeof w0=='string'?hrs(w0):null;return A[e.id]=G.cal.day+(h&&h[1]>h[0]&&Clock.hour()>=h[1]?1:0)}
 function due(e){if(!e.id){if(e.day!=null&&!e.pre)return e.day;const b=base(e);return b==null?null:b+(e.gap||0)}
  const b=base(e);if(b==null)return null;
  if(e.dueFn){const v=e.dueFn();if(v==null)return null;const a=apDay(e);return a==null?null:Math.max(b,a,v)}
  /* 預告全刪（使用者 2026-12-07）：不再提前放傳聞、不再多等那幾天；notice 欄位一律不看 */
  const a=apDay(e);if(a==null)return null;let r=e.pre?Math.max(a,b+relG(e,e.gap)):a;if(e.waitFor){const v=aft(e);if(v==null)return null;r=Math.max(r,v)}return r}
 /* 下一步目標：前置都做完、只差等級的任務裡，最低的出現等級（沒有就 null） */
 function nextLv(){if(!G)return null;let n=null;for(const e of Object.values(E())){if(!e.lv||lvOk(e)||e.id[0]=='P'&&e.id[1]>'2')continue;
   if(e.kind=='chance'){if(cs(e.id).from!=null&&cs(e.id).s!='未開')continue}else{const s=(G.ev[e.id]||{}).s;if(s&&s!='未到')continue;if(e.kind=='fac'&&!member(e.fac))continue;if(e.kind=='mark'||e.kind=='首達')continue}
   if(base(e)==null)continue;if(n==null||e.lv<n)n=e.lv}return n}
 /* 下一步目標（等天數）（使用者 2026-12-07：20 級了主線都沒出現）：等級都夠了、只差故事裡的相對時間（gap）的節點，最早哪天輪到你（只算世界主線、勢力主線，支線不算）。
    前置還沒做完的，照它預計哪天完成往後推；沒資格參加的節點（例如不是替死鬼的吳缺攤牌）時間到會自動完成，不算輪到你，但後面接的照推。 */
 function estDone(id,k){const e=E()[id];if(!e)return null;const dd=doneDay(id);if(dd!=null)return dd;const d=estDue(e,k);return d==null?null:d+((e.len||1)-1)}
 function estDue(e,k=0){if(k>8||!lvOk(e)||e.dueFn)return null;const s=G.ev[e.id];if(s&&s.due!=null)return s.due;let b=0;
  for(const p of[].concat(e.pre||[])){if(p=='開服')continue;const x=estDone(p,k+1);if(x==null)return null;b=Math.max(b,x)}
  const a=(G.lvap||{})[e.id],ap=a!=null?a:G.cal.day;let r=e.pre?Math.max(ap,b+relG(e,e.gap)):ap;
  if(e.waitFor){let v;if(typeof e.waitFor=='string'){const m=/^(.+)\+(\d+)$/.exec(e.waitFor);const d=estDone(m[1],k+1);v=d==null?null:d+ +m[2]}else v=e.waitFor();if(v==null)return null;r=Math.max(r,v)}return r}
 function nextDay(){if(!G)return null;const day=G.cal.day;let n=null;
  for(const e of Object.values(E())){if(e.id[0]!='P'||e.id[1]>'2'||(e.kind!='big'&&e.kind!='fac')||e.line=='支線'||isLim(e))continue;const s=(G.ev[e.id]||{}).s;if(s&&s!='未到'&&s!='預告')continue;
   if(e.kind=='fac'&&(!member(e.fac)||e.by&&isDone(e.by)))continue;if(e.elig&&!Cond.ok(e.elig))continue;if(e.req&&!(typeof e.req=='function'?e.req():Cond.ok(e.req)))continue;
   const d=estDue(e);if(d==null||d<=day)continue;if(n==null||d<n)n=d}return n}
 const member=f=>typeof Fac!='undefined'&&Fac.member(f);
 const facNodes=()=>ofKind('fac').filter(e=>member(e.fac));
 const pendingBig=()=>big().filter(e=>st(e.id).s=='待發生');
 const pendingFac=()=>facNodes().filter(e=>st(e.id).s=='待發生');
 /* 擋住某個世界節點的勢力主線：by 是它、你是成員、還沒處理完 */
 const facBlockers=id=>facNodes().filter(f=>f.by==id&&!isDone(f.id)&&(!f.elig||Cond.ok(f.elig)));
 /* ── 每天子時、每個整點 ── */
 function newDay(day){check(true)}
 function hourly(day,hr){check(false);if(App.mode=='game')tryHere()}
 let checking=false;
 function check(daily){if(!G||checking)return;checking=true;try{
  const day=G.cal.day;
  for(const e of Object.values(E())){
   if(e.kind=='notice'){const s=st(e.id);const d=due(e);if(s.s=='未到'&&d!=null&&day>=d&&(!e.req||Cond.ok(e.req))){s.s='完成';s.day=day;const tx=Txt.fill(e.text||'');if(tx)news(tx,e.ch||'傳聞');if(e.fx)Fx.run(e.fx);if(tx&&e.popup!==false)UI.sysQueue(e.ch=='公告'?'全服公告':'傳聞',tx);{const tp=e.tip?Txt.fill(typeof e.tip=='function'?e.tip():e.tip):'';if(tp)UI.sysQueue('提示',tp)}}continue}
   if(e.kind=='big'||e.kind=='fac'){nodeTick(e,day);continue}
   if(e.kind=='visit'){const s=st(e.id);if(s.s!='未到')continue;const N=due(e);if(N==null)continue;/* 當天要到那個時辰；被跳過的（睡過頭、閉關）隔天照樣上門，寫 late:0 的就算錯過 */if(day>N&&e.late===0){s.s='錯過';continue}if((day>N||day==N&&(!e.hour||Clock.hour()>=e.hour))&&(!e.req||Cond.ok(e.req))){/* quiet:1＝其實只是一則消息，沒人上門：直接發生，不打斷掛機 */if(e.quiet){s.s='完成';s.day=day;Promise.resolve(run(e.start,{ev:e.id})).catch(err=>console.error(err));continue}s.s='待發生';Idle.stop('有人找上門',1);visitQ.push(e.id)}continue}
   if(e.kind=='chance')cTick(e,day)}
  limTick();
  if(daily){for(const e of pendingBig())if(!isLim(e)&&st(e.id).since<day)UI.toast(`提醒：「${qt(e)}」在${placeName(e)}等你。`,'gold');
   for(const e of big()){if(st(e.id).s=='等勢力'&&st(e.id).since<day){const f=facBlockers(e.id)[0];if(f)UI.toast(`提醒：世界主線快要有大事了，先到${placeName(f)}處理勢力主線，或在任務日誌選放棄。`,'gold')}}}
 }finally{checking=false}runVisits()}
 /* 世界、勢力節點的狀態推進 */
 function nodeTick(e,day){const s=st(e.id);if(DONE[s.s]||s.s=='進行中'||s.s=='待發生')return;
  if(e.kind=='fac'){if(!member(e.fac))return;/* 加入時已經過期：照預設結果 */if(e.by&&isDone(e.by)){auto(e,day,true);return}}
  if(e.req&&!Cond.ok(e.req))return;
  const d=due(e);if(d==null)return;
  if(day<d)return;
  s.due=d;
  /* 世界節點：先等你的勢力主線（勢力主線可能正是發資格的，例如水麒麟洞名額；巡查 2026-12-08），做完再判資格 */
  if(e.kind=='big'&&facBlockers(e.id).length){if(s.s!='等勢力'){s.s='等勢力';s.since=day;const f=facBlockers(e.id)[0];UI.sysQueue('世界主線',`世界主線快要有大事了。開始之前，先到${placeName(f)}處理你的勢力主線，或在任務日誌按「不參加」。`,()=>st(e.id).s=='等勢力');Idle.stop('世界主線快到了，要先處理你的勢力主線',1)}return}
  /* 沒資格參加：時間到就照預設結果自動完成。
     勢力主線有 by（最晚要在哪個世界節點前做完）的，等到那個世界節點做完才算錯過，中間資格夠了照樣能做（使用者 2026-12-08：入寺當天功德還不夠，不該馬上判錯過） */
  if(e.elig&&!Cond.ok(e.elig)){if(e.kind=='fac'&&e.by)return;auto(e,day,false);if(e.autoPop)UI.sysQueue(e.line||'世界主線',Txt.fill(e.autoPop));return}
  s.s='待發生';s.since=day;if(isLim(e)){Ex.dirty();return}const L=e.kind=='fac'?'勢力主線':(e.line||'世界主線');{const z=lastDay(e),w=whenTxt(e);UI.sysQueue(L,`「${qt(e)}」：${placeName(e)}有事在等你前往。`+(z!=null?`
日期：${z==day?'只有今天':'到開服第 '+z+' 天為止（還剩 '+(z-day)+' 天）'}，過了就照預設結果發展。`:'')+(w?`
時段：${w}，其他時間去不會開始。`:''),/* 跳之前已經開始或做完（例如走進地點就自動開演）、或勢力主線已經換到下一步，就不跳（代理回報 2026-12-08：開荒做完才叫你前往；錢掌櫃那一步做完才跳、還跳兩次） */((k0)=>()=>st(e.id).s=='待發生'&&World.flag('步:'+e.id)===k0)(World.flag('步:'+e.id)))}Idle.stop(`${L}「${qt(e)}」可以開始了`,1)}
 /* 自動完成（沒資格、過期）：照原長度走完 */
 async function auto(e,day,quiet){const s=st(e.id);s.s='自動';s.day=Math.max(day,(s.due||day)+(e.len||1)-1);if(e.def)await Fx.run(e.def,{ev:e.id});if(!quiet&&!e.noNews)news(Txt.fill(e.autoText||e.defText||`「${e.name}」照原本的樣子發展了。`),'傳聞');Ex.dirty();UI.hud()}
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
 /* ═══ 限時任務（使用者 2026-12-06）：小機緣＋有期限的支線大事（line:'支線' 且有 stale）
    開始前 3 天自動出現在任務日誌「限時」分頁，不用先聽說；提示視窗跳 4 次：開始前 3 天、第 A 天時段開始、第 B 天（最後一天）時段開始、第 B 天時段結束（失敗）。
    過了最後一天的時段就算失敗（小機緣被拿走／過期；支線大事照預設結果），跟完成的放在一起，標「支線失敗」。
    小機緣的時段寫在 when（例如 'night'）；楊凌哪天來拿要看主線的，寫 until:()=>({day,hour})，這種不由時間判定失敗（劇情掛勾會收掉）。 ═══ */
 const isLim=e=>!!e&&(e.kind=='chance'||e.kind=='big'&&e.line=='支線'&&e.stale!=null);
 const TT=(d,h)=>(d-1)*1440+h*60;
 const hrs=w=>{if(!w||typeof w!='string')return null;for(const t0 of w.split(/[,，]/)){const t=t0.trim();let m;if(m=t.match(/^hour:(\d+)-(\d+)$/))return[+m[1],+m[2]];if(t=='night')return[19,5];if(t=='day_time')return[5,19]}return null};
 function limWin(e){let A,B,w,u=null;
  if(e.kind=='chance'){const c=cs(e.id),v=variant(e.id);if(c.from==null)return null;A=c.from;B=c.to;w=v.when;if(v.until){u=v.until();B=u?u.day:(B>=9000?null:B)}else if(B>=9000)B=null}
  else{A=due(e);if(A==null)return null;B=e.stale!=null?A+e.stale:null;w=typeof e.when=='string'?e.when:null}
  const h=hrs(w)||[0,24];let end=null;if(u)end=TT(u.day,u.hour);else if(B!=null)end=h[1]>h[0]?TT(B,h[1]):TT(B+1,h[1]);
  return{A,B,h,u,start:TT(A,h[0]),lastStart:B==null?null:TT(B,h[0]),end}}
 /* 現在要列出來的（還沒結束、離開始 3 天內、條件符合） */
 function limShow(e){const W=limWin(e);if(!W||G.t<W.start-3*1440)return false;
  if(e.kind=='chance'){const c=cs(e.id),v=variant(e.id);if(c.s=='完成'||c.s=='沒機會')return false;return!v.req||Cond.ok(v.req)}
  const s=st(e.id).s;if(DONE[s])return false;return(!e.req||Cond.ok(e.req))&&(!e.elig||Cond.ok(e.elig))}
 const LIM=()=>G.lim||(G.lim={});
 /* 沒寫時段的機緣：照那個人實際在場的時間寫（使用者 2026-12-08：不能寫「整天都行」人卻不在） */
 const npcWhen=n=>{const N=n&&DB.T.npc[n];if(!N||typeof World=='undefined')return'';const L=World.wake(N).filter(e=>!e.cond&&!e.hide);if(!L.length||L.some(e=>!e.h||e.h[1]-e.h[0]>=24))return'';
  return n+'在的時候：'+L.map(e=>Clock.at(e.h[0])+'～'+Clock.at(e.h[1])+(e.map?' 在'+((DB.T.map[e.map]||{}).name||e.map):'')).join('；')};
 const limWhen=e=>{const v=e.kind=='chance'?variant(e.id):e;return whenTxt(v)||npcWhen(v.where&&v.where.npc)||'整天都行'};
 /* 任務標題：還沒做完用不劇透的標題（data/qtitle.js 的 qt），做完才用原名 */
 const qt=e=>e.qt||e.name;
 /* 目的地在哪個方向（跟著你現在的地圖算） */
 function dirTxt(e){const m=(e.where||{}).map;if(!m||!G||typeof Track=='undefined')return'';if(m==G.map)return'就在這張地圖';return Track.dir(G.map,m,'你這裡').replace(/^在你這裡的/,'在你的')||''}
 function limDate(e,W,plain){const d=G.cal.day,A=W.A,B=W.B;
  /* 用事件而不是日子截止的機緣（第 2 期）：寫清楚到什麼時候為止（測試總表 82） */
  if(B==null&&e&&e.untilText)return`開服第 ${A} 天起，${e.untilText}為止`;
  if(B==null)return`開服第 ${A} 天起，沒有期限`+(!plain&&d<A?`（還有 ${A-d} 天開始）`:'');
  if(A==B)return`只有開服第 ${A} 天這一天`+(plain?'':d<A?`（還有 ${A-d} 天）`:'（今天）');
  return`開服第 ${A}～${B} 天`+(plain?'':d<A?`（還有 ${A-d} 天開始）`:d>=B?'（今天是最後一天）':`（還剩 ${B-d} 天）`)}
 /* 機緣失敗的後果（巡查 2026-12-08：不是每個機緣都是「被人拿走」）：lost:'錢掌櫃會被人帶走' 或函式；沒寫才用 takenBy */
 const lostOf=v=>{const x=typeof v.lost=='function'?v.lost():v.lost;return x||''};
 function limAfter(e,W){const v=e.kind=='chance'?variant(e.id):e;const L=e.kind=='chance'?lostOf(v):'';if(L)return W&&W.u?`開服第 ${W.B} 天${W.u.hour>=24?'一過完':Clock.at(W.u.hour)+'以後'}，${L}`:`過了期限，${L}`;if(W&&W.u)return W.u.hour>=24?`開服第 ${W.B} 天一過完，就會被${v.takenBy||'別人'}拿走`:`開服第 ${W.B} 天${Clock.at(W.u.hour)}，${v.takenBy||'別人'}就會去拿走`;return e.kind=='chance'?`過了就會被${v.takenBy||'別人'}拿走`:'過了就照預設結果發展'}
 /* 任務日誌用的欄位：{k 標籤, v 內容, h 小字補充}／{n 底部小字} */
 /* 資格（使用者 2026-12-06：「參加：人在火晶岩礦」看不懂）：標籤改叫「資格」，後來使用者要求跟小機緣的「條件」統一，名字叫「資格」；只寫「人在某地」的跟地點重複，不列；「人在某地（誰誰）」只留括號裡的人 */
 function joinTxt(e){const j=e&&e.join;if(!j)return'';if(/^人在(火晶岩礦|赤金礦|長河州府|青山城)$/.test(j))return'';const m=j.match(/^人在[^（）；，、]+（([^（）]+)）$/);return m?m[1]:j}
 function limRows(e,W){const ch=e.kind=='chance',v=ch?variant(e.id):e,L=[];/* bg：兩句背景，交代人和事（使用者 2026-12-09 E11） */if(v.bg)L.push({n:Txt.fill(v.bg)});L.push({k:'地點',v:(v.where||{}).area||placeName(v),h:dirTxt(v)});L.push({k:'日期',v:limDate(e,W,true)});L.push({k:'時段',v:limWhen(e)});const nd=ch?v.need:joinTxt(e);if(nd)L.push({k:'資格',v:nd});if(W.B!=null)L.push({n:limAfter(e,W)+'。'});return L}
 /* 提示視窗用的文字 */
 function limLines(e,W){const ch=e.kind=='chance',v=ch?variant(e.id):e,L=[];if(v.bg)L.push(Txt.fill(v.bg));L.push('地點：'+((v.where||{}).area||placeName(v)));L.push('日期：'+limDate(e,W));L.push('時段：'+limWhen(e));const nd=ch?v.need:joinTxt(e);if(nd)L.push('資格：'+nd);if(W.B!=null)L.push(limAfter(e,W)+'。');return L}
 function limTick(){if(!G)return;const L0=LIM();
  for(const e of Object.values(E())){if(!isLim(e))continue;const W=limWin(e);if(!W)continue;
   const ch=e.kind=='chance',c=ch?cs(e.id):null,s=ch?null:st(e.id);
   if(ch?(c.s=='完成'||c.s=='沒機會'||c.s=='進行中'):(DONE[s.s]||s.s=='進行中'))continue;
   /* 時間到：失敗 */
   if(W.end!=null&&!W.u&&G.t>=W.end){if(ch){const v=variant(e.id);miss(e.id,lostOf(v)?'時間過了，'+lostOf(v):(v.takenBy?`已被${v.takenBy}拿走`:'時間過了'))}else skip(e.id,'過期');continue}
   if(!limShow(e))continue;
   const L=L0[e.id]||(L0[e.id]={});const P=[['p3',W.start-3*1440],['pa',W.start],['pb',W.B!=null&&W.B>W.A?W.lastStart:null]];let pick=null;
   for(const[k,t]of P)if(t!=null&&G.t>=t&&!L[k]){L[k]=1;pick=k}
   if(!pick)continue;
   /* 內容等真的跳出來時才寫（睡覺跳時間時，排隊當下的日子還沒更新，會寫出「開始了」又「還有 1 天開始」；測試總表 65）；跳之前已經做完、失敗的不跳（測試總表 64） */
   const txt=()=>{const W2=limWin(e)||W,d=G.cal.day,head=pick=='p3'?(W2.A>d?`「${qt(e)}」再 ${W2.A-d} 天開始。`:`「${qt(e)}」今天開始。`):pick=='pa'?`「${qt(e)}」開始了${W2.B==W2.A?'，只有今天':''}。`:`「${qt(e)}」今天是最後一天。`;return head+'\n'+limLines(e,W2).join('\n')};
   const still=()=>{const c2=ch?cs(e.id):null,s2=ch?null:st(e.id);return!(ch?(c2.s=='完成'||c2.s=='沒機會'||c2.s=='進行中'):(DONE[s2.s]||s2.s=='進行中'))};
   UI.sysQueue(ch?'機緣':'支線',txt,still);if(pick!='p3')Idle.stop(`機緣「${qt(e)}」`+(pick=='pa'?'開始了':'今天是最後一天'),1);Ex.dirty()}}
 /* 失敗時跳一次（有列出來過的才跳） */
 function limFail(e,why){if(!G||!isLim(e))return;const L=LIM()[e.id];if(!L||L.pf)return;L.pf=1;const nx=e.kind=='chance'?nextChance(e.id):null;
  /* 標題照種類（機緣、支線）；原因不是字就寫「時間過了」（測試總表 66：印出「：0。」） */
  const w=typeof why=='string'&&why.trim()?why:'時間過了';
  UI.sysQueue(e.kind=='chance'?'機緣錯過':'支線失敗',`「${qt(e)}」：${w.replace(/[。．.]+$/,'')}。`+(nx?'\n之後還會有一次類似的機會，開始前 3 天會出現在任務日誌的「機緣」分頁。':''))}
 function placeName(e){const w=e.where||{};return w.area||(DB.T.map[w.map]||{}).name||(typeof MAP!='undefined'&&MAP[w.map]?MAP[w.map].n:'某處')}
 /* ── 節點：走進地點就開始 ── */
 function tryHere(){if(Ev.running||!G||BV.active||Ex.busy||UI.modal())return;for(const e of pendingFac().concat(pendingBig())){const w=e.where||{};if(w.map&&w.map!=G.map)continue;if(e.when&&!Cond.ok(e.when))continue;startBig(e.id);return}}
 async function startBig(id){const e=E()[id],s=st(id);if(Ev.running||s.s!='待發生')return;if(e.when&&!Cond.ok(e.when)){UI.toast(`「${qt(e)}」要在${whenTxt(e)}才會開始`);return}Save.auto(1);Ev.running=true;s.s='進行中';Idle.stop();const g0=G;try{await run(e.start,{ev:id,lethal:e.lethal})}finally{Ev.running=false}/* 事件中死掉、讀檔或回標題：G 已經換掉，不要再記完成或存檔 */if(G!==g0||!G||App.mode!='game')return;if(st(id).s=='進行中'){st(id).s='完成';st(id).day=G.cal.day}if(e.after)await Fx.run(e.after);if(e.kind=='fac')release();UI.hud();Ex.dirty();Save.auto();check(false)}
 async function run(start,ctx){if(!start)return;if(typeof start=='string'&&DB.T.dialog[start])return Dlg.run(start,ctx.npc,ctx);if(typeof start=='function')return start(ctx);return Fx.run(start,ctx)}
 /* 不參加：照預設結果；多天的節點照原長度走完 */
 async function skip(id,why){const e=E()[id],s=st(id);if(!e||DONE[s.s])return;const day=G.cal.day;s.s='放棄';if(why)s.why=why;if(why=='過期')limFail(e,Txt.fill(e.defText||'時間過了，照預設結果發展'));s.day=Math.max(day,(s.due||day)+(e.len||1)-1);if(e.def)await Fx.run(e.def,{ev:id});/* noNews：錯過了也不發傳聞 */if(!e.noNews)news(Txt.fill(e.defText||`你沒有參加「${e.name}」，事情照原本的樣子發展了。`),'傳聞');if(e.kind=='fac')release();UI.hud();Ex.dirty();check(false)}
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
  /* 出現日起算（使用者 2026-12-06「期限要改成出現那天起算幾天」；2026-12-07 定案 1A、2B）：
     等級到了（有前置的再加上原本的相對天數）當天就開始，不再提前 3 天預告；期限長度不變，
     但只有一天的機緣至少開到隔天結束（深夜才升級也來得及） */
  if(c.from==null){const b=base(e);if(b==null)return;const a=apDay(e);if(a==null)return;const d0=v.days[0];let w=0;if(e.waitFor){w=aft(e);if(w==null)return}/* 機緣也可以等另一件事（waitFor） */
   c.from=Math.max(e.pre&&e.pre!='開服'?Math.max(b+relG(e,d0),a):a,w);c.to=c.from+(e.exact?v.days[1]-d0:Math.max(1,v.days[1]-d0))}/* exact：劇情寫死「那一晚」的，不延到隔天 */
  /* 日期是別處排的（再出現的機緣）、到了等級卻還不夠：等到等級夠才開始，期限跟著往後挪 */
  if(c.s=='未開'&&c.from!=null&&day>=c.from&&!lvOk(e)&&c.to<9000){const L=c.to-c.from;c.from=day+1;c.to=c.from+L;c.heard=0}
  /* 先聽說、但離開始還遠的（使用者 2026-12-06：第 7 天就提示第 13 天的事）：到開始前 3 天才記進日誌 */
  if(c.hl&&day>=c.from-3){c.hl=0;if(!c.heard){c.heard=1;c.seen=1;UI.toast(`聽說了機緣：「${qt(e)}」（任務日誌・機緣）`,'gold')}}
  if(c.s=='未開'&&day>=c.from&&day<=c.to&&(!v.req||Cond.ok(v.req))){c.s='開放';c.why=null;if(v.loud&&!c.heard){c.heard=1;c.seen=1;news(Txt.fill(v.loud),'傳聞')}if(c.try>0&&v.rumor){news(Txt.fill(v.rumor),'傳聞');if(c.seen)c.heard=1}if(c.track){Idle.stop(`追蹤中的機緣「${qt(e)}」開始了`,1);UI.toast(`追蹤中的機緣「${qt(e)}」開始了`,'gold')}Ex.dirty()}
  /* 過期改由 limTick 照「最後一天的時段結束」判定（使用者 2026-12-06） */}
 function miss(id,why){const e=E()[id],c=cs(id);c.log.push({try:c.try,why,day:G.cal.day});c.try++;const n=(e.tries||[]).length||3;
  if(c.try>=Math.min(3,Math.max(n,1))){c.s='沒機會';c.why=why;c.day=G.cal.day;limFail(e,why);DB.emit('chanceLost',id)}else{c.s='未開';c.why=why;const gap=20+Math.floor(Math.random()*21);const v=variant(id);const len=(v.days?v.days[1]-v.days[0]:(e.days[1]-e.days[0]))||7;c.from=G.cal.day+gap;c.to=c.from+len;c.heard=0}
  if(e.onMiss)Fx.run(e.onMiss[c.try-1]||'');Ex.dirty();UI.hud()}
 /* 期限內失手：同一個地方、同一個樣子，照剩下的天數排下一次（使用者定案）；三次用完或來不及，就等期限到了被拿走 */
 function retry(id,why){const c=cs(id),day=G.cal.day;c.n=(c.n||0)+1;c.log.push({try:c.try,why,day,n:c.n});c.why=why;c.s='未開';
  const left=3-c.n,room=c.to==null?0:c.to-day;
  /* 三次都用完：直接算失敗（巡查 2026-12-08：原本留著等期限，任務日誌的日期變成倒過來） */
  if(left<=0){c.s='開放';miss(id,why||'三次機會都用完了');return}
  if(left<=0||room<1){c.end=left<=0?'用完':'來不及';c.from=(c.to==null?day:c.to)+1}
  else{c.from=day+Math.max(1,Math.floor(room/(left+1)));c.end=null}
  if(c.end)UI.toast(`「${E()[id].name}」${c.end=='用完'?'三次機會都用完了':'來不及再試了'}`);else UI.toast(`「${E()[id].name}」：下次機會在 ${c.from-day} 天後（開服第 ${c.from} 天）`,'gold');
  Ex.dirty();UI.hud()}
 /* 這個機緣沒了之後，接著出現的「再出現」機緣（next）：回傳 {e, c}；還沒排日期就是 c.from==null */
 function nextChance(id){let e=E()[id];while(e&&e.next){const n=E()[e.next];if(!n)return null;const c=cs(n.id);if(c.s!='沒機會')return{e:n,c};e=n}return null}
 function cact(id,op,why){const e=E()[id];if(!e){console.warn('沒有機緣 '+id);return}const c=cs(id);
  if(op=='heard'){if(!c.heard&&c.s=='未開'&&!c.why&&(c.from==null||c.from-G.cal.day>3)){c.hl=1}else{c.seen=1;if(!c.heard){c.heard=1;UI.toast(`聽說了機緣：「${qt(e)}」（任務日誌・機緣）`,'gold')}}}
  else if(op=='track'){c.track=c.track?0:1;UI.toast(c.track?`開始追蹤「${qt(e)}」`:'取消追蹤')}
  else if(op=='done'){c.s='完成';c.day=G.cal.day}
  else if(op=='start'){c.s='進行中'}
  /* chance X taken 理由：照劇情寫失手的原因（例如「石縫被碎石堵死了」） */
  else if(op=='taken'||op=='miss'){const v=variant(id);miss(id,why||lostOf(v)||(op=='taken'&&v.takenBy?`已被${v.takenBy}拿走`:'時間過了'))}
  else if(op=='fail')retry(id,why||'沒把握住');
  Ex.dirty();UI.hud()}
 async function startChance(id){const c=cs(id),v=variant(id);if(Ev.running)return;Save.auto(1);Ev.running=true;const was=c.s;c.s='進行中';c.heard=1;c.seen=1;const g0=G;try{await run(v.start,{ev:id})}finally{Ev.running=false}if(G!==g0||!G||App.mode!='game')return;if(cs(id).s=='進行中')cs(id).s=was=='進行中'?'開放':was;Ex.dirty();UI.hud();Save.auto()}
 /* ── 全服公告／傳聞（使用者 2026-12-08）：公告＝系統發給全服玩家；公頻＝玩家花錢喊話（系統不用）；傳聞＝各地的消息。沒寫頻道的一律算傳聞 ── */
 function news(t,ch='傳聞'){G.news.unshift({day:G.cal.day,ch,t});G.news=G.news.slice(0,60);UI.toast(`【${ch}】${t}`)}
 /* ── 地圖上要放的東西：節點（金色！）、小機緣（藍色？與互動點）── */
 function spots(map){const o=[];
  /* 只標「現在去就會發生」的（使用者 2026-12-06：五哥頭上有！，講話卻沒反應——那是明天才開始的預告）：
     待發生、而且在它要的時段內才掛金色！；預告、等勢力不標，也不放可點的點（點了只會說「約在第幾天」）。待發生但時段未到：點還在，不掛！。 */
  /* where 只寫 npc、沒寫 map（NPC 照時辰換地方，例如王二）：看他現在在哪張圖（使用者 2026-12-07：跟王二講話完全沒有劇情對話） */
  const onMap=w=>(w.map||(w.npc&&(World.where(w.npc)||{}).map))==map;/* 只看這個時辰：人不在就不列，免得地上多一個空點 */
  for(const e of big().concat(facNodes())){const s=st(e.id).s;if(s!='待發生')continue;const w=e.where||{};if(!onMap(w))continue;const now=!e.when||Cond.ok(e.when);o.push({kind:'big',id:e.id,w,label:w.label||(e.kind=='fac'?'勢力主線':'主線大事'),mark:now?'q':null,npc:w.npc})}
  for(const e of ofKind('chance')){const c=cs(e.id);if(c.s!='開放')continue;const v=variant(e.id),w=v.where||{};if(!onMap(w))continue;o.push({kind:'chance',id:e.id,w,label:w.label||qt(e),mark:!v.when||Cond.ok(v.when)?'note':null,npc:w.npc})}
  return o}
 /* 區域地圖、小地圖：[格x,格y,字,顏色]；小機緣只標大概區域 */
 /* 小地圖（使用者 2026-12-07）：主線金色！、機緣藍色！；掛在人身上而人這個時辰不在的不標 */
 function mapMarks(map){const o=[];for(const s of spots(map)){if(!s.mark)continue;if(s.npc&&DB.T.npc[s.npc]&&(World.where(s.npc)||{}).map!=map)continue;const p=Ex.posOf(s.w,map);if(!p)continue;o.push([p[0],p[1],'！',s.mark=='q'?'#c99a10':'#2f7fb5',s.mark=='q'?5:4])}return o}
 /* 舊介面相容：已經沒有「擋劇情日」這回事 */
 const blocking=()=>[];
 return{wday,plan,nextLv,nextDay,lvOk,state,pendingBig,pendingFac,facBlockers,blocking,newDay,hourly,check,tryHere,startBig,skip,act,cstate,variant,cact,retry,nextChance,startChance,news,spots,mapMarks,placeName,whenTxt,lastDay,isLim,limWin,limShow,limLines,limRows,limFail,qt,dirTxt,joinTxt,running:false,st,cs,miss,due,base,isDone,progress,curve}})();

/* ═══ 任務日誌 ═══ 分頁：主線、限時、支線、委託 */
const Quest=(()=>{
 function act(id,op,arg){const q=DB.T.quest[id];if(!q){console.warn('沒有任務 '+id);return}/* 記下剛交完任務的時間：感情劇情不緊接著播（測試總表 126） */if(op=='done')Quest._doneT=G.t;const s=G.quests[id]||(G.quests[id]={s:'進行中',stage:0,day:G.cal.day});
  if(op=='start'){if(!s.from)s.from=G.map;if(s.s!='進行中'||s._new===undefined){s.s='進行中';s._new=0;UI.toast(`接下任務：「${q.name}」`,'gold')}}
  else if(op=='done'){s.s='完成';UI.toast(`完成任務：「${q.name}」`,'gold')}
  else if(op=='fail'){s.s='失敗';UI.toast(`任務失敗：「${q.name}」`)}
  else if(op=='stage'){s.stage=+arg||s.stage+1}
  /* 任務變了：追蹤點重算、地圖上人物頭頂的？重畫（使用者 2026-12-06：小地圖有藍問號、頭上卻沒有） */
  if(typeof Track!='undefined')Track.fresh();if(typeof Ex!='undefined')Ex.dirty();
  UI.hud()}
 /* ═══ 任務日誌分頁（使用者 2026-12-06 定案）═══
    主線：世界主線、勢力主線——一定等你，只列「現在就能做」的（地點、時段），不寫日期、不提前列。
    限時：小機緣＋有期限的支線大事——開始前 3 天出現，寫開服第 A～B 天、時段；過了算「支線失敗」。
    支線：NPC 交給你的支線，和沒有期限、會等你的支線大事。　委託：公告牆。 */
 const TABS=['主線','支線','機緣','委託'];/* 使用者 2026-12-06：「限時」改叫「機緣」，順序 主線 支線 機緣 委託 */
 /* 條目格式：{title, tag 分類, org 勢力, state, badge 右上徽章, lines:[{k,v,h}｜{d 說明}｜{n 底部小字}｜字串], btns, t} */
 /* 會等你的節點（主線、勢力主線、沒有期限的支線大事） */
 /* 不參加會怎樣：有寫預設結果就照實講出來（使用者 2026-12-08） */
 const defTail=e=>{const t=e.defText?String(Txt.fill(e.defText)).trim():'';return t?'結果：'+t:'照預設結果發展。'};
 const skipAsk=e=>UI.confirm('不參加這件事？'+(e.defText?'不參加的話，'+defTail(e):'事情會照預設結果發展。'),()=>Ev.skip(e.id));
 function nodeEntry(e,named){const S=Ev.st(e.id),s=S.s;if(s=='未到'||s=='預告')return null;
  const fac=e.kind=='fac',tag=fac?'勢力主線':e.line=='支線'?'支線':'主線',org=fac?(((DB.T.faction[e.fac]||{}).name)||e.fac):'',L=[],btn=[],live=s=='待發生'||s=='等勢力'||s=='進行中';
  if(s=='等勢力'){const f=Ev.facBlockers(e.id)[0];if(f)L.push({d:`要先到${Ev.placeName(f)}處理勢力主線，或選不參加。`})}
  if(live){L.push({k:'地點',v:Ev.placeName(e),h:Ev.dirTxt(e)});const w=Ev.whenTxt(e);if(w)L.push({k:'時段',v:w,h:'其他時間去不會開始'});{const j=Ev.joinTxt(e);if(j)L.push({k:'資格',v:j})}if(e.note)L.push({n:e.note})}
  if(s=='待發生')btn.push(['不參加',()=>skipAsk(e)]);
  if(s=='放棄')L.push({d:S.why?Txt.fill(e.defText||'錯過了，照預設結果發展。'):'你選擇不參加。'+defTail(e)});
  /* 使用者 2026-12-08：「沒有參加的資格」聽起來像不夠格，其實多半是加入得太晚 */
  if(s=='自動')L.push({d:'這件事你沒趕上（加入門派前就過了，或不符合參加的條件）。'+defTail(e)});
  const state=s=='放棄'&&S.why?'錯過':s;
  return{title:named||!live?e.name:Ev.qt(e),tag,org,state,badge:s=='等勢力'?'先處理勢力':state,lines:L,btns:btn,t:S.since||Ev.due(e)||0}}
 /* 限時的一則 */
 function limEntry(e){const W=Ev.limWin(e),d=G.cal.day,ch=e.kind=='chance',c=ch?Ev.cs(e.id):null,v=ch?Ev.variant(e.id):e,s=ch?null:Ev.st(e.id),shown=!!(G.lim&&G.lim[e.id]);let state=null;
  if(ch){if(c.s=='完成')state='完成';else if(c.s=='沒機會')state=shown?'錯過':null;else if(Ev.limShow(e))state=c.s=='開放'||c.s=='進行中'?(G.t>=(W?W.start:0)?'期間中':'快開始'):c.why&&!c.end?'等下次機會':'快開始'}
  else{if(s.s=='完成')state='完成';else if(s.s=='放棄')state=s.why=='過期'?(shown?'支線失敗':null):s.why?'沒發生':'放棄';else if(s.s!='自動'&&Ev.limShow(e))state=s.s=='進行中'?'進行中':G.t>=(W?W.start:0)?'期間中':'快開始'}
  if(!state)return null;const L=[],btn=[];
  if(state=='完成')L.push({d:'已經完成。'});
  else if(state=='沒發生')L.push({d:typeof s.why=='string'&&s.why.length>2?s.why.replace(/[。．.]+$/,'')+'。':'這件事沒有發生。'});
  else if(state=='支線失敗'||state=='錯過'){L.push({d:String(ch?(typeof c.why=='string'&&c.why?c.why:'時間過了'):Txt.fill(e.defText||'時間過了，照預設結果發展')).replace(/[。．.]+$/,'')+'。'});if(ch){const nx=Ev.nextChance(e.id);if(nx&&nx.c.s!='完成'&&nx.c.s!='沒機會')L.push({n:'之後還會有一次類似的機會，開始前 3 天會出現在這裡。'})}}
  else if(state=='放棄')L.push({d:'你選擇不參加，照預設結果發展。'});
  else{if(W)L.push(...Ev.limRows(e,W));
   if(ch&&c.why&&!c.end&&c.n)L.push({n:`上一次${c.why}；還有 ${3-c.n} 次機會。`});
   if(ch)btn.push([c.track?'取消追蹤':'追蹤',()=>Ev.cact(e.id,'track')]);
   else if(s.s=='待發生')btn.push(['不參加',()=>skipAsk(e)])}
  const dd=W&&W.B!=null?W.B-d:null,badge=state=='期間中'?(dd==null?'期間中':dd<=0?'最後一天':`剩 ${dd} 天`):state=='快開始'&&W?`${W.A-d} 天後開始`:state;
  /* 使用者 2026-12-06「太破梗了」：還沒結束的機緣用不劇透的標題（data/qtitle.js），完成、失敗、放棄之後才顯示原本的名字 */
  return{title:/^(完成|支線失敗|錯過|放棄|沒發生)$/.test(state)?e.name:Ev.qt(e),tag:ch?'機緣':'支線',org:ch?'':'支線大事',state,badge,lines:L,btns:btn,track:ch&&c.track,t:W?W.A:0}}
 /* 給面板用：分頁 → 條目 [{title, sub, lines[], state, buttons[]}] */
 function entries(tab){const o=[],EV=Object.values(DB.T.event);
  if(tab=='主線'){
   {const r=idleLv();/* 自由活動時間（使用者 2026-12-07：不寫要達到幾級） */if(r&&r.lv)o.push({title:'自由活動時間',tag:'主線',org:'',state:'',lines:[{d:'可以去做任何你想做的事，或是練功升級，解鎖更多任務。'}],btns:[],t:1e9});
    if(r&&r.day){const n=r.day-G.cal.day;o.push({title:'下一步目標',tag:'主線',org:'',state:'',badge:`${n} 天後`,lines:[{d:`下一段劇情你的等級已經夠了，它照故事裡的時間走，要到開服第 ${r.day} 天才會發生（還有 ${n} 天）。可以睡覺、掛機打發時間，或是去做支線、委託。`},{k:'今天',v:`開服第 ${G.cal.day} 天`}],btns:[],t:1e9})}}
   /* 使用者 2026-12-06：第一天引導是主線第 1 則、活下去是第 2 則，再來才是世界主線 */
   for(const id of Object.keys(G.quests).filter(id=>{const q=DB.T.quest[id];return q&&/開局目標/.test(q.tab||'')}).sort((a,b)=>((DB.T.quest[a].pri||99)-(DB.T.quest[b].pri||99))))o.push(qEntry(id));
   /* 接了查案任務的節點只留任務那一筆（測試總表 98：同一個案子出現兩筆，還有「不參加」按鈕） */for(const e of EV){if(!(e.kind=='fac'&&typeof Fac!='undefined'&&Fac.member(e.fac)||e.kind=='big'&&e.line!='支線'))continue;if(G.quests[e.id+'查案'])continue;/* 門派劇情你從頭到尾不符合參加條件、自動結束的，不列（測試總表 81：大衍弟子看到從沒接過的「劍冢夜巡｜自動」） */if(e.kind=='fac'&&(G.ev[e.id]||{}).s=='自動'&&e.elig&&!Cond.ok(e.elig))continue;const r=nodeEntry(e,false);if(r)o.push(r)}
   for(const id in G.quests){const q=DB.T.quest[id];if(q&&/主線/.test(q.tab||'')&&!/開局目標/.test(q.tab||''))o.push(qEntry(id))}}
  /* 機緣分頁只放小機緣；有期限的支線大事放支線分頁（測試總表 66） */
  else if(tab=='機緣'){for(const e of EV){if(!Ev.isLim(e)||e.kind!='chance')continue;const r=limEntry(e);if(r)o.push(r)}}
  else if(tab=='支線'){for(const e of EV){if(e.kind=='big'&&e.line=='支線'){const r=Ev.isLim(e)?limEntry(e):nodeEntry(e,true);if(r)o.push(r)}}
   for(const id in G.quests){const q=DB.T.quest[id];if(q&&(q.tab||'支線')=='支線')o.push(qEntry(id))}}
  else for(const id in G.quests){const q=DB.T.quest[id];if(q&&(q.tab||'支線')==tab)o.push(qEntry(id))}
  return o}
 /* 委託進度（使用者 2026-12-06：任務日誌、左上提示和公告牆同步） */
 /* 打怪任務的擊殺進度（使用者 2026-12-06：「所有打怪任務都要寫現在打了幾隻 例如 3/6」）：任務資料寫 prog:s=>'礦蟲 3／6'，進行中才顯示 */
 const prog=(id,s)=>{const q=DB.T.quest[id];if(s&&s.s=='進行中'&&q&&typeof q.prog=='function'){try{const t=q.prog(s);if(t)return t}catch(e){}}if(!s||s.s!='進行中'||!DB.T.bounty||!DB.T.bounty[id]||typeof Bounty=='undefined')return'';const b=(G.bounty&&G.bounty.b[id])||{};if(b.s!='接下')return'';try{return Bounty.progress(id).txt||''}catch(e){return''}};
 function qEntry(id){const q=DB.T.quest[id],s=G.quests[id];const L=[];/* 做完的任務顯示最後一段（結果），不再顯示停在中途的那一步 */if(q.stages)L.push({d:q.stages[s.s=='完成'?q.stages.length-1:Math.min(s.stage,q.stages.length-1)]});/* 欄名「交辦人」：跟「委託」分頁同名會搞混；「（新手引導）」「（自己）」這類不是人的不顯示（使用者 2026-12-08） */if(q.giver&&!/^[（(]/.test(q.giver))L.push({k:'交辦人',v:q.giver});{const pg=prog(id,s);if(pg)L.push({k:'進度',v:pg})}
  if(s.s=='進行中'&&typeof Track!='undefined')for(const t of Track.lines(id)){const m=t.match(/^目標：(.*?)(?:（([^（）]*(?:（[^（）]*）[^（）]*)*)）)?$/);L.push(m?{k:'目標',v:m[1],h:m[2]||''}:t)}
  if(q.reward)L.push({k:'獎勵',v:q.reward});const tb=q.tab||'支線',m=tb.match(/^(.*?)（(.*)）$/);/* 委託可以放棄（測試總表 51） */const bt=s.s=='進行中'&&typeof Bounty!='undefined'&&Bounty.canAbandon&&Bounty.canAbandon(id)?[['放棄委託',()=>Bounty.abandon(id)]]:[];return{title:q.name,tag:m?m[1]:tb,org:m?m[2]:'',state:s.s,badge:s.s,lines:L,btns:bt,t:s.day||0}}
 /* HUD 左上的目標提示：待發生的節點優先，其次等勢力、追蹤的機緣、進行中的任務，最後是下一個節點 */
 function focus(){/* 使用者 2026-12-06：第一天引導（pri:1）是主線第 1 則，左上一定先顯示它 */const qf=id=>{const s=G.quests[id],q=DB.T.quest[id],pg=prog(id,s);const tr=typeof Track!='undefined'?Track.short(id):'';return{t:q.tab||'支線',h:q.name,s:(pg?'進度 '+pg+'　':'')+(tr?tr+'　':'')+(q.stages?q.stages[Math.min(s.stage,q.stages.length-1)]:'')}};
  for(const id in G.quests)if(G.quests[id].s=='進行中'&&(DB.T.quest[id]||{}).pri==1)return qf(id);
  /* 地點本身已經有括號時，方位改用逗號接，不要括號套括號（測試總表 67、142） */
  const dw=e=>{const m=(e.where||{}).map;if(!(m&&typeof Track!='undefined'&&m!=G.map))return'';const d=Track.dir(G.map,m,'你這裡').replace(/^在你這裡的/,'');return/）$/.test(Ev.placeName(e))?'，'+d:'（'+d+'）'};const tw=e=>{const w=Ev.whenTxt(e);return w&&e.when&&!Cond.ok(e.when)?'　時段：'+w:''};const f=Ev.pendingFac()[0];if(f)return{t:'勢力主線・待發生',h:Ev.qt(f),s:'地點：'+Ev.placeName(f)+dw(f)+tw(f)};
  /* 世界主線排在支線前面（測試總表 163：左上角優先顯示支線） */const PB=Ev.pendingBig().filter(e=>!Ev.isLim(e)),p=PB.find(e=>e.line!='支線')||PB[0];if(p)return{t:(p.line||'世界主線')+'・待發生',h:p.line=='支線'?p.name:Ev.qt(p),s:'地點：'+Ev.placeName(p)+dw(p)+tw(p)};
  /* 限時任務（期間中、有期限的）：最快結束的優先；今天或明天就到期的排在進行中的任務前面，其餘排在後面 */
  const LA=Object.values(DB.T.event).filter(e=>Ev.isLim(e)&&Ev.limShow(e)).map(e=>[e,Ev.limWin(e)]).filter(([e,W])=>W&&W.B!=null&&G.t>=W.start).sort((a,b)=>(a[1].end||1e12)-(b[1].end||1e12));
  const lf=([e,W])=>{const v=e.kind=='chance'?Ev.variant(e.id):e,n=W.B-G.cal.day;/* 剩幾天放最前面（使用者 2026-12-08：放句尾會被「…」切掉） */return{t:(e.kind=='chance'?'機緣':(e.line||'世界主線'))/* 限時的支線大事不寫成機緣（測試總表 133） */+'・'+(n<=0?'今天是最後一天':`還剩 ${n} 天`),h:Ev.qt(e),s:'地點：'+((v.where||{}).area||Ev.placeName(v))+dw(v)}};
  if(LA[0]&&LA[0][1].B-G.cal.day<=1)return lf(LA[0]);
  for(const e of Object.values(DB.T.event)){if(e.kind=='big'&&Ev.st(e.id).s=='等勢力'){const b=Ev.facBlockers(e.id)[0];if(b)return{t:'先處理勢力主線',h:'到'+Ev.placeName(b),s:'處理完，世界主線的大事才會開始'}}}
  for(const e of Object.values(DB.T.event)){if(e.kind!='chance')continue;const c=Ev.cs(e.id);if(c.track&&c.s=='開放'){const W=Ev.limWin(e),n=W&&W.B!=null?W.B-G.cal.day:null;return{t:'追蹤中的機緣',h:Ev.qt(e),s:'區域：'+((Ev.variant(e.id).where||{}).area||'')+dw(Ev.variant(e.id))+(n==null?'':n<=0?'　今天是最後一天':`　剩 ${n} 天`)}}}
  for(const id of Object.keys(G.quests).sort((a,b)=>(((DB.T.quest[a]||{}).pri||99)-((DB.T.quest[b]||{}).pri||99))||(/^主線/.test((DB.T.quest[a]||{}).tab||'')?0:1)-(/^主線/.test((DB.T.quest[b]||{}).tab||'')?0:1))){const s=G.quests[id];if(s.s=='進行中')return qf(id)}
  if(LA[0])return lf(LA[0]);
  {const r=idleLv();if(r)return r.day?{t:'下一步目標',h:`等 ${r.day-G.cal.day} 天（開服第 ${r.day} 天）`,s:'下一段劇情照故事時間走；可以睡覺、掛機，或做支線、委託'}:{t:'自由活動時間',h:'可以去做任何你想做的事',s:'或是練功升級，解鎖更多任務'}}
  return null}
 /* 下一步目標（使用者 2026-12-06）：完全沒有任務可做（沒有待發生的節點、進行中的任務、開放中的機緣）時，回傳下一個任務的出現等級 */
 function idleLv(){if(!G)return null;const EV=Object.values(DB.T.event);
  if(Ev.pendingBig().length||Ev.pendingFac().length)return null;
  if(EV.some(e=>e.kind=='big'&&Ev.st(e.id).s=='等勢力'))return null;
  /* 只看主線：手上有支線、委託、機緣，主線頁照樣寫下一步（左上提示本來就先顯示進行中的任務，不受影響） */
  for(const id in G.quests){const q=DB.T.quest[id];if(G.quests[id].s=='進行中'&&q&&/主線/.test(q.tab||''))return null}
  /* 等級和天數兩種都可能同時在等（例如 22 級才有的勢力任務、14 天後的世界主線），兩個都列 */
  const n=Ev.nextLv(),d=Ev.nextDay();return n||d?{lv:n,day:d}:null}
 return{TABS,act,entries,focus,idleLv}})();

/* ── 期末保底（設計書 6.3，使用者定案）：親自完成了這一期一半以上的世界主線節點，期末等級不到楊凌的 1.1 倍就補到 1.1 倍 ──
   用法：call phaseFloor 1（參數＝期數；節點 id 以 P{期}E 開頭、kind:'big'、不是支線） */
DB.hook('phaseFloor',ph=>{const pre='P'+(+ph||1)+'E',L=Object.values(DB.T.event).filter(e=>e.kind=='big'&&e.id.startsWith(pre)&&(!e.line||e.line=='世界主線'));
 if(!L.length)return;const done=L.filter(e=>(G.ev[e.id]||{}).s=='完成').length;if(done/L.length<.5)return;
 const y=Ev.curve('楊凌');if(y==null||World.flag('楊凌死'))return;const goal=Math.ceil(y*1.1),p=G.p;if(p.lv>=goal)return;
 let s=Math.max(0,Pl.need(p.lv)-p.exp);for(let l=p.lv+1;l<goal;l++)s+=Pl.need(l);Pl.gainExp(s,'期末結算');UI.toast(`期末結算：等級補到 ${goal} 級（楊凌的 1.1 倍）`,'gold')});
