'use strict';
/* ═══ 探索 Ex ═══ 俯視地圖（td.js）上的一切互動：換地圖、NPC、事件標記、挖礦、遭遇。所有地圖的時間都照現實走（現實 2 分鐘＝遊戲 1 小時）。
   td.js 會呼叫這裡的：spotOk spotAct doorLock bossOk fightBoss mobOk regionLock loot mapMarks stones，
   以及 sp busy build enter pickup shk digging spk mark label grace faceV bar face ypose0 yangPose sparksDraw spkSp fightMob fade dig hitVein reveal hide。 */
const Ex=(()=>{
let m=null,sp=[],keys={},near=null,face=1,busy=false,digging=null,sparks=[],grace=0,spk=null,shk=0,ypose=null,T=0,swLock=0,fk=0,black=false,mapn='',dirtyF=0,lastP=null,manual=null;
const $=id=>document.getElementById(id);
const TS=48;
/* 開放的區（WORLD 裡的區名）。之後的期數在 data 裡加：Ex.OPEN.add('長河州府') */
const OPEN=new Set(['青山礦區','青山城']);
const md=k=>DB.T.map[k]||{};
/* 掛機每輪的遭遇機率：DB.map 的 danger（礦洞沒寫就是 0.15，其他沒寫就是 0） */
const danger=k=>{const d=md(k||G&&G.map);return d.danger!=null?d.danger:d.cave?.15:0};
/* ── 進場 ── */
function enter(id,x,quiet,pos){if(!MAP[id]){console.warn('沒有地圖 '+id);id='vein'}const was=G.map;G.map=id;m=MAP[id];G.x=x==null?200:x;G.mobt=G.mobt||{};if(!m.td){console.warn(id+' 不是俯視地圖');return}
 TD.enter(id,G.x,pos);if(!G.known.includes(id))G.known.push(id);ypose=null;manual=null;grace=performance.now()+1800;lastP=[G.px,G.py];Snd.bgm(md(id).bgm||m.bgm||'calm');build();mapn=quiet?'':(md(id).name||m.n);if(!black)showName();UI.hud();
 if(!busy&&was!=id){Save.auto()}if(was!=id)DB.emit('enter',id,was);setTimeout(()=>Ev.tryHere(),900)}
function showName(){if(!mapn)return;const t=$('mapname');t.innerHTML=`<b>${mapn}</b>`;mapn='';t.className='';void t.offsetWidth;t.className='show'}
const dirty=()=>{dirtyF=1};
/* ── 場上物件：地圖原有＋NPC＋事件 ── */
/* 頭上的標記等級（track.js mkStyle）：7 金？ 6 藍？ 5 金！ 4 藍！ 2 灰？；同一個人只留最高的 */
const setMk=(s,v)=>{if(v&&(!s.mk||s.mk<v))s.mk=v};
function build(){if(!m)return;dirtyF=0;const keep={};for(const s of sp)if(s.id)keep[s.id]=s;sp=[];TD.build(sp);
 const M=md(G.map),here=Ev.spots(G.map);
 /* NPC（依作息） */
 for(const[id,w]of World.npcsOn(G.map)){const d=DB.T.npc[id],nk=window.ART4K&&(ART4K.has(id)&&BODY[id]?id:ART4K.has(d.name)&&BODY[d.name]?d.name:null),lk=nk||(typeof d.look=='string'?d.look:null);const o={id:'n_'+id,npc:id,x:w.x!=null?w.x:400,look:lk?(LOOK[lk]||LOOK.np):(d.look||LOOK.np),sk:lk||'np',label:d.name,f:w.f,ph:Ink.hash(id)%900,act:()=>talkTo(id)};if(w.at){o.X=w.at[0]*TS;o.Y=w.at[1]*TS}if(w.ps)o.ps=w.ps;sp.push(o)}
 /* 地圖資料裡的互動點 DB.map({points:[{x 或 at, label, prop, act, cond}]}) */
 for(const p of M.points||[]){if(p.cond&&!Cond.ok(p.cond))continue;const o={id:'p_'+(p.id||p.label),x:p.x||0,label:p.label,prop:p.prop,s:p.s||1,act:()=>runAct(p.act,p)};if(p.at){o.X=p.at[0]*TS;o.Y=p.at[1]*TS}
  /* 人物互動點（使用者 2026-12-06：貨郎不要畫成墳）：look 寫 LOOK 或 BODY 的鍵 */
  if(p.look){const k=(window.BODY&&BODY[p.look])||LOOK[p.look]?p.look:'np';o.look=LOOK[k]||LOOK.np;o.sk=k;o.ph=Ink.hash(o.id)%900;o.prop=undefined;if(p.f)o.f=p.f}
  sp.push(o)}
 /* 事件標記（使用者 2026-12-07）：主線大事、勢力主線金色！，機緣藍色！；掛在人身上的，人這個時辰不在就不標 */
 for(const e of here){const w=e.w;const tgt=w.npc?sp.find(s=>s.npc==w.npc):null;
  if(tgt){if(e.mark=='q'){tgt.q=1;tgt.mk0=5}else if(e.mark=='note')tgt.mk0=Math.max(tgt.mk0||0,4);continue}
  const o={id:'e_'+e.id,x:w.x||0,label:e.kind=='big'?e.label:(e.mark?e.label:(w.label||'看看')),q:e.mark=='q'?1:0,mk0:e.mark&&!(w.npc&&DB.T.npc[w.npc])?(e.mark=='q'?5:4):0,prop:w.prop,act:()=>e.kind=='big'?bigHere(e.id):Ev.startChance(e.id)};if(w.at){o.X=w.at[0]*TS;o.Y=w.at[1]*TS}
  /* 事件地點畫人（使用者 2026-12-07：「躺在地上的張偉」畫面上是空的）：where 寫 look（LOOK／BODY 的鍵），ps:'down' 倒在地上 */
  if(w.look){const k=(window.BODY&&BODY[w.look])||LOOK[w.look]?w.look:'np';o.look=LOOK[k]||LOOK.np;o.sk=k;o.ph=Ink.hash(o.id)%900;o.prop=undefined;if(w.f)o.f=w.f;if(w.ps){o.ps=w.ps;o.pt=0}}
  sp.push(o)}
 TD.place(sp);applyMarks()}
/* 頭上的標記：建場景時算一次，之後每秒重算（使用者 2026-12-07：巡完街藍？還在巡街鐵衣頭上，要等到下一個整點才換到告示板）。
   小地圖的這張圖直接讀這裡的結果，跟畫面一定一樣（使用者 2026-12-07：小地圖要跟遊戲畫面同步）。
   「？」只掛在交付、回報的對象（使用者 2026-12-07：藍色問號是要交付的對象）：人、告示板、劇情互動點（寫了 pt 的）；
   打工點、打怪區、只寫座標的地方不掛。 */
let mkT=0;
function applyMarks(){mkT=performance.now();for(const s of sp)s.mk=s.mk0||0;if(typeof Track=='undefined')return;Track.fresh();
 for(const t of Track.on(G.map)){if(t.chance)continue;const s=t.npc?sp.find(o=>o.npc==t.npc):t.pt?sp.find(o=>o.id=='p_'+t.pt):null;if(s)setMk(s,t.todo?4:t.wait?2:t.main?7:6)}/* todo：委託要去做的打工點掛藍！（使用者 2026-12-07：風箱上面要有藍！，做完規定時辰公告牆才有藍？） */
 /* 灰色？（做到一半的發任務人、要回報的人、接了委託的公告牆）、新任務！ */
 for(const t of Track.grayOn(G.map)){const s=t.npc?sp.find(o=>o.npc==t.npc):t.pt?sp.find(o=>o.id=='p_'+t.pt):null;if(s)setMk(s,2)}
 for(const t of Track.offers(G.map)){const s=sp.find(o=>o.npc==t.npc);if(s)setMk(s,t.main?5:4)}
 /* 目標在屋裡（子地圖、子地圖的子地圖）時，標記也掛在通往它的那扇門上（代理回報 2026-12-08：楚家大宅、西郊槐樹林門口沒有標記，玩家站在門口找不到入口） */
 const here=inner(G.map);for(const s of sp){if(!s.door||here.includes(s.door))continue;for(const c of kids(s.door)){for(const t of Track.on(c))setMk(s,t.todo?4:t.wait?2:t.main?7:6);for(const t of Track.grayOn(c))setMk(s,2)}}}
/* 地圖往上的父地圖鏈（自己、父、祖父…）；某張地圖底下所有的子地圖（含自己） */
const inner=k=>{const L=[];let q=k,n=0;while(q&&n++<8){L.push(q);q=MAP[q]&&MAP[q].par}return L};
let KIDS=null;const kids=d=>{if(!KIDS){KIDS={};for(const k in MAP)for(const a of inner(k))(KIDS[a]=KIDS[a]||[]).push(k)}return KIDS[d]||[d]};
async function bigHere(id){const s=Ev.st(id).s;if(s=='待發生')return Ev.startBig(id);const e=DB.T.event[id];const d=Ev.due(e);UI.toast(d==null?`「${e.name}」要等前一段主線完成後才會排定`:`「${e.name}」約在開服第 ${d} 天發生`)}
async function runAct(a,p){if(!a)return;if(typeof a=='function')return a(p);if(DB.T.dialog[a])return Dlg.run(a);return Fx.run(a)}
/* ── 跟 NPC 說話：先看有沒有掛在他身上的事件 ── */
async function talkTo(id){if(busy)return;const d=DB.T.npc[id];spk='n_'+id;faceTo(sp.find(s=>s.npc==id));World.mem(id,'見過');busy=true;try{
  for(const e of Ev.spots(G.map)){if(e.w.npc!=id)continue;if(e.kind=='big'&&Ev.st(e.id).s=='待發生'){busy=false;await Ev.startBig(e.id);return}if(e.kind=='chance'){busy=false;await Ev.startChance(e.id);return}}
  if(d.talk)await Dlg.run(d.talk,id);else await Dlg.line(d.name,'……')}finally{busy=false;spk=null;build()}}
function faceTo(s){if(!s)return;const dx=s.X-G.px,dy=s.Y-G.py;face=dx>=0?1:-1;if(!TD.moving)TD.dir=Math.abs(dx)>=Math.abs(dy)*.8?(dx>0?'r':'l'):dy>0?'d':'u'}
/* ── td.js 的閘門 ── */
/* 上鎖的地點：鎖的條件不成立時，裡面有進行中的節點、開放中的機緣、或正面條件成立的互動點（懸賞目標、任務點）也放行 */
function lockOn(k){const L=md(k).lock;if(!L||Cond.ok(L.cond))return null;if(Ev.spots&&Ev.spots(k).length)return null;
 const P=(DB.T.map[k]||{}).points||[];if(P.some(p=>p.cond&&/(^|[,｜])(flag|bounty|chance|ev|node):/.test(p.cond)&&Cond.ok(p.cond)))return null;return L}
function spotOk(q){const k=q[1];if(MAP[k]){const L=lockOn(k);return!(L&&L.hide)}return true}
function spotAct(q,go){const k=q[1],H=(md(G.map).spot||{})[k];if(H)return runAct(H,q);if(MAP[k]){const L=lockOn(k);if(L)return UI.toast(Txt.fill(L.msg||'現在進不去'));return go(k)}
 const D=DEF_SPOT[k];if(D)return D(q);UI.toast(q[2]||'這裡沒什麼')}
const DEF_SPOT={bed:()=>App.bedMenu(),train:()=>UI.trainMenu('住處'),sell:()=>UI.toast('收礦台：找牛管事交礦'),yao:()=>UI.shop('yao'),bing:()=>UI.shop('bing')};
function doorLock(d){const L=lockOn(d[2]);if(L)return Txt.fill(L.msg||'門鎖著');return''}
function regionLock(n){return OPEN.has(n)?0:`「${n}」之後的期數才開放`}
/* 走過 TDGEN.link 的邊時：目標圖有 lock 就擋 */
function linkLock(k){const L=lockOn(k);if(L)return Txt.fill(L.msg||'過不去');return''}
/* 騎馬：室外 ×2（室內、礦洞、黑暗中不能騎） */
function speedMul(){if(!m||!m.td||m.td.room||m.td.dark||md(G.map).cave||md(G.map).noRide)return 1;return typeof Travel!='undefined'&&Travel.mounted()?2:1}
function bossOk(b){const L=md(G.map).boss;return L!==false}
/* 首領戰改由 boss.js 處理（強度照等級、專屬裝備、錢照等級；使用者 2026-12-11） */
async function fightBoss(b){if(busy)return;if(typeof Boss!='undefined'){busy=true;try{await Boss.fight(b)}finally{busy=false}build();UI.hud();return}const c=await UI.ask('首領：'+b.n,'<p>'+(b.d||'盤踞此地的首領。')+'</p>',[['挑戰',1],['離開',0]]);if(!c)return;busy=true;const r=await Fight.start({id:'boss_'+b.id,title:'首領：'+b.n,enemies:[b.en,...(b.adds||[])],flee:true,lethal:false});if(r.win){G.bossk[b.id]=[G.day,G.clk];const first=!G.flags['bk_'+b.id];G.flags['bk_'+b.id]=1;loot(first?'boss1':'boss','擊倒 '+b.n)}busy=false;build();UI.hud()}
function mobOk(b,i){const M=md(G.map);if(M.mobs===false)return false;return!!(DB.T.enemy[b[0]]||EN[b[0]])}
/* 寶物表（DB.loot）：[物品id 或 money／exp, 數量或[最少,最多], 機率] */
function loot(t,how){const L=DB.T.loot[t]||DB.T.loot.common;if(!L){UI.toast(how+'：空的');return}const got=[];for(const q of L.items||L){if(q[2]!=null&&Math.random()>q[2])continue;const n=Array.isArray(q[1])?q[1][0]+Math.round(Math.random()*(q[1][1]-q[1][0])):q[1];if(!n)continue;if(/^gear:/.test(q[0])){const t=+q[0].slice(5),id=GearX.drop(GearDrop.roll(t),t,'elite',0,[],'');got.push(GearX.tag(DB.T.item[id])+' '+DB.T.item[id].name)}else if(q[0]=='money'){G.p.money+=n;got.push(Pl.fmtMoney(n))}else if(q[0]=='exp'){Pl.gainExp(n,'其他');got.push('經驗 +'+n)}else if(DB.T.item[q[0]]){Inv.give(q[0],n);got.push(DB.T.item[q[0]].name+' ×'+n)}}Snd.play('gold');UI.toast(how+'：'+(got.join('、')||'空的'),'gold');UI.hud()}
/* 小地圖：[格x,格y,字,顏色,等級]；靠得很近的只留等級高的 */
function mapMarks(k){if(k==G.map&&m&&typeof Track!='undefined')return sp.filter(s=>s.mk&&s.X!=null).map(s=>{const y=Track.mkStyle(s.mk);return[s.X/TS,s.Y/TS,y[0],y[2],s.mk]});const L=Ev.mapMarks(k).concat(typeof Track=='undefined'?[]:Track.marks(k)).sort((a,b)=>(b[4]||0)-(a[4]||0)),o=[];for(const q of L)if(!o.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.2))o.push(q);return o}
/* 事件位置 → 格座標 */
function posOf(w,map){if(!w)return null;if(w.npc){const q=World.where(w.npc);return q&&q.map==map?posOf(q,map):null}if(w.at)return w.at;if(w.x!=null&&MAP[map]&&MAP[map].td){const p=TD.at(w.x,MAP[map]);return[p[0]/TS,p[1]/TS]}return null}
/* ── 採礦：第一次手動，一下一下鑿（教學）；之後可選手動或掛機 ── */
const SWING={'':[640,.5,'mine'],/* 使用者 2026-12-06：手動鑿礦、挖點一下都照挖礦動作圖 */blade:[560,.45,'slash'],fist:[480,.35,'punch'],steady:[620,.5,'guard'],throw:[560,.45,'cast']};
function spark(n,c){const o=TD.dir,X=G.px+(o=='l'?-36:o=='r'?36:0),Y=G.py-(o=='u'?58:o=='d'?8:34);for(let i=0;i<n;i++)sparks.push({x:X+(Math.random()-.5)*14,y:Y+(Math.random()-.5)*14,vx:(Math.random()-.5)*.42,vy:-.1-Math.random()*.3,t:0,c:c||(i%2?'#ffb04a':'#ff8a5a'),r:2+Math.random()*3.5})}
function swing(mode,hit,last){const now=performance.now();if(now<swLock)return false;const[d,k,ps]=SWING[mode||'']||SWING.blade;swLock=now+d;ypose={n:ps,t0:T,d};
 setTimeout(()=>{if(!m)return;Snd.play(mode=='steady'?'buff':mode=='fist'?'hit':last?'shatter':'pick');if(mode!='steady')shk=Math.max(shk,last?8:4);spark(mode=='steady'?4:last?26:9,mode=='steady'?'#ffe3a0':null);if(hit)hit()},d*k);return true}
const oreOf=()=>md(G.map).ore||m.td.ore||'ore';
const inCave=()=>!!(md(G.map).cave||m.cave||/洞|cave/.test(G.map));
async function hitVein(o){const v=G.vein[o.vein];if(!v)return;
 if(!Inv.pickMult()){UI.toast('手上沒有鎬子，挖不了礦（行囊裡裝備一把鎬）');return}
 const dx=o.X-G.px,dy=o.Y-30-G.py;TD.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):dy>0?'d':'u';face=dx>=0?1:-1;
 const tut=(G.flags.挖礦教學||0)<20;
 if(tut||manual==o.vein)return chisel(o,tut);
 const per=Mine.hitsPer(),L=[['手動鑿（一下一下，按一下鑿一下）','m']];for(const n of[1,2,4])L.push([`掛機挖 ${n} 輪（${n} 個時辰，現實約 ${n*4} 分鐘）`,n]);
 /* 使用者 2026-12-06：同一個礦點挖滿 4 輪後，選輪數的視窗就寫出產量剩幾成（不是挖完才說） */
 const dn=G.daily.vein[o.vein]||0,warn=dn>=4?`這個礦點今天已經挖了 ${dn} 輪，產量剩 ${Math.round(Math.pow(.75,dn-3)*10)} 成，換個礦點或明天再來。`:'';
 const c=await UI.choose(`採礦　每時辰約 ${per} 下　經驗每下 ${Mine.expPer(o.ore||oreOf(),inCave())}`,L,warn);if(c==null)return;
 if(c=='m'){manual=o.vein;UI.toast('手動模式：靠近礦脈按空白鍵（手機點一下）鑿一下，走開就結束');return chisel(o,false)}
 /* 隱藏礦脈（hidden.js）的 o.ore 比這張圖高一級 */const ore=o.ore||oreOf();Idle.start({kind:'mine',min:c*Idle.SH,spot:o.vein,ore,cave:inCave(),title:`挖礦（${(DB.T.item[ore]||{}).name||'礦'}）`})}
/* 鑿一下：給一下的經驗，扣這一下的遊戲時間（每時辰鑿擊數換算），礦石照比例累積 */
function chisel(o,tut){const k=o.vein,ore=o.ore||oreOf(),cave=inCave();return swing('',()=>{if(G.p.stam<=0){UI.toast('體力用完了，鑿不動了。先吃點東西或睡一覺');return}const per=Mine.hitsPer(),e=Mine.expPer(ore,cave);
  if(G.p.priv.mineExp)Pl.gainExp(e,'挖礦');Clock.advance(120/per,'挖礦');Pl.stamina(-20/per);G.stats.mine++;
  const v=G.vein[k];v.hits=(v.hits||0)+1;if(v.hits%per==0){G.daily.vein[k]=(G.daily.vein[k]||0)+1}
  const n=G.daily.vein[k]||0,f=n<4?1:Math.pow(.75,n-3);G.p.oreAcc=(G.p.oreAcc||0)+1.5/70*f*(cave?1.5:1);if(G.p.oreAcc>=1){const w=Math.floor(G.p.oreAcc);G.p.oreAcc-=w;Inv.give(ore,w,true);setTimeout(()=>Snd.play('coin'),200)}
  if(tut){G.flags.挖礦教學=(G.flags.挖礦教學||0)+1;const t=G.flags.挖礦教學;if(t==1)UI.toast('按一下鑿一下。每鑿一下就有一絲冰涼的氣息入體（經驗）');if(t==20){UI.sysPop('挖礦熟悉了','之後可以選擇手動鑿，或掛機挖礦（一輪＝一個時辰）');if(typeof privTip=='function')privTip('每鑿一下')}}
  v.hp=100-((v.hits%per)/per)*100;UI.hud()},false)}
/* 挖掘點、練功的一下一下（舊介面，留給事件用）：回傳鑿了幾下 */
function dig(title,btn,mode){return new Promise(r=>{const need=mode?9:Math.max(6,Math.round(13-(Pl.st('str')-5)*.5));digging={title,btn,mode,need,n:0,r};UI.hideSay(1)})}
function digHit(){const d=digging;if(!d||d.end)return;const last=d.n+1>=d.need;if(!swing(d.mode,()=>{d.n++;if(last)Snd.play('level')},last&&!d.mode))return;if(last){d.end=1;setTimeout(()=>{digging=null;d.r(d.n)},Math.max(300,swLock-performance.now()+120))}}
/* ── 遭遇 ── */
async function fightMob(s){if(busy)return;busy=true;Idle.stop('force');const r=await Fight.start({id:'mob_'+s.mob,title:(DB.T.enemy[s.en]||EN[s.en]).name||(EN[s.en]||{}).n,enemies:Array(s.n).fill(s.en),flee:true,lethal:false});
 if(r.win)TD.mobDead(s);else if(r.flee)TD.pushMob(s,performance.now());grace=performance.now()+2500;busy=false;build();UI.hud()}
/* 掛機中的遭遇（野外、礦洞）：從這張圖的路怪或 DB.map 的 ambush 抽 */
async function ambush(){if(busy||BV.active)return;const M=md(G.map),L=M.ambush||((m.td.mobs||[]).map(b=>b[0]));const en=L.length?L[Math.floor(Math.random()*L.length)]:'w_rat';busy=true;
 /* 精神感知（使用者 2026-12-07）：察覺埋伏的機率＝精神%（最多 90%），察覺了就換你先手 */
 const spi=Pl.st('spi'),seen=Math.random()<Math.min(.9,spi/100);if(seen)UI.toast(`精神感知：你先一步察覺埋伏的敵人（精神 ${spi}），由你先出手`,'gold');
 const r=await Fight.start({id:'amb',title:'遭遇：'+((DB.T.enemy[en]||{}).name||en),enemies:[en,en].slice(0,1+(Math.random()<.4?1:0)),flee:true,lethal:false,first:seen});busy=false;build()}
function talk(id){spk=id}
/* ── 轉場（黑幕）── */
const zz=ms=>new Promise(r=>setTimeout(r,ms));
async function reveal(){if(!black)return;const k=fk;await zz(160);if(k!=fk)return;black=false;fadeIn();showName();await zz(430)}
function fadeOut(){fk++;const f=$('fade'),d=.42;if(black&&f.className=='on')return Promise.resolve();f.style.transitionDuration=d+'s';f.className='on';return new Promise(r=>setTimeout(()=>{black=true;r()},d*1000+60))}
function fadeIn(){const k=++fk,f=$('fade');black=false;f.style.transitionDuration='.5s';requestAnimationFrame(()=>{if(k==fk)f.className=''})}
async function fade(f){if(black)return;busy=true;Clock.pause('fade');await fadeOut();f();await reveal();busy=false;Clock.resume('fade')}
/* ── 更新繪製 ── */
const bar=(x,X,Y,k)=>{x.fillStyle='rgba(15,10,8,.75)';x.fillRect(X-36,Y,72,9);x.fillStyle='#e2b340';x.fillRect(X-35,Y+1,70*Math.max(0,Math.min(1,k)),7)};
const tip=matchMedia('(pointer:coarse)').matches?'點一下':'空白鍵';
const POS={mine:1,idle:1,walk:1,guard:1};
/* 掛機時主角的動作（有動作圖就用，沒有退回舊姿勢） */
function idlePose(c){const k=c.kind;if(k=='mine'||k=='chant'||k=='read')return k;if(k=='inner'||k=='peiyuan'||k=='retreat')return'sit';if(k=='skill'||k=='outer')return'punch';
 if(k=='work'){const n=(c.title||'')+(c.work||'');if(/禪定/.test(n))return'sit';if(/扛|搬|貨|包|修屋/.test(n))return'carry';if(/挑|擔|夜香|田/.test(n))return'pole';if(/鐵|鍛|風箱/.test(n))return'ham';if(/砍|柴|竹/.test(n))return'axe';if(/礦|石|鑿/.test(n))return'mine';if(/搗|藥|晒|揀|網/.test(n))return'pound'}return'guard'}
function yangPose(t,mvg){if(Idle.on){const c=Idle.cur,pz=idlePose(c),k=Look.key();if(pz!='mine'&&pz!='punch'&&pz!='guard'&&!Spr.has(k+'_'+pz)&&!Spr.has(k+'_'+pz+'1'))return['guard',1];return[pz,pz=='punch'?((t*.001)%1):1]}let yp=mvg?'walk':'idle',yk=1;if(ypose&&!mvg){yk=POS[ypose.n]&&!ypose.d?1:Math.min(1,(t-ypose.t0)/(ypose.d||420));if(yk>=1&&ypose.n!='down')ypose=null;else yp=ypose.n}return[yp,yk]}
function sparksDraw(x,dt){for(const q of sparks){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=.0012*dt;x.globalAlpha=Math.max(0,1-q.t/620);x.fillStyle=q.c;x.fillRect(q.x,q.y,q.r,q.r)}x.globalAlpha=1;sparks=sparks.filter(q=>q.t<620)}
function update(dt,t){if(!m)return;T=t;if(dirtyF&&!busy)build();else if(performance.now()-mkT>(busy?300:1000))applyMarks();/* 對話中也重算（使用者 2026-12-07：任務解完問號要馬上消失，不是離開選單才消失） */const mv=!busy&&!UI.modal()&&!Idle.on&&performance.now()>=swLock&&!digging;
 TD.update(dt,t,keys,mv);if(!m)return;
 if(manual){const s=sp.find(q=>q.vein==manual);if(!s||Math.hypot(s.X-G.px,s.Y-G.py)>130){manual=null;UI.toast('結束手動採礦')}}
 near=mv?TD.nearest():null;const b=$('bubble');
 if(digging||near){const o=digging?{X:G.px,Y:G.py}:near,q=TD.scr(o.X,o.Y),hh=digging?150:o.look?Spr.topH(o.sk,.6)+34:o.prop&&o.prop!='none'?Math.min(120,Spr.propH(o.prop,(o.s||1)*.72)+18):46;b.hidden=false;
  b.textContent=digging?`${digging.btn}　${tip}　${digging.n}/${digging.need}`:(near.mk?Track.mkStyle(near.mk)[0]+' ':near.q?'！ ':'')+(near.vein&&(manual==near.vein||(G.flags.挖礦教學||0)<20)?'鑿一下':near.label||'查看')+'　'+tip;
  b.style.left=Math.max(90,Math.min(App.w-90,q[0]))+'px';b.style.top=Math.max(70,q[1]-hh*TD.zoom())+'px'}else b.hidden=true}
function draw(x,t,dt){update(dt,t);if(!m)return;TD.mini(t);TD.draw(x,t,dt)}
function mark(x,X,Y,t){x.fillStyle='#f3e9d3';for(let i=0;i<3;i++){x.beginPath();x.arc(X-11+i*11,Y+Math.sin(t*.008+i)*3,3.6,0,7);x.fill()}}
function label(x,X,Y,s,c){if(!s)return;x.font='700 17px KaiTi,"DFKai-SB","標楷體",serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=5;x.strokeStyle='rgba(8,6,5,.95)';x.strokeText(s,X,Y);x.fillStyle=c;x.fillText(s,X,Y)}
function pickup(s){if(busy||UI.modal()||Idle.on)return;if(s.act)s.act(s)}
function tap(sx,sy){if(digging)return digHit();if(busy||UI.modal()||!m||Idle.on)return;if(manual){const s=sp.find(q=>q.vein==manual);if(s&&Math.hypot(s.X-G.px,s.Y-G.py)<130)return hitVein(s)}TD.tap(sx,sy)}
function bind(){addEventListener('keydown',e=>{if(BV.active||App.mode!='game')return;const k=e.key.length==1?e.key.toLowerCase():e.key;keys[k]=1;if(digging){if(k==' '||k=='Enter'){e.preventDefault();if(!e.repeat)digHit()}return}
  /* M：打開選單的地圖頁；地圖頁開著再按一次就關掉（使用者 2026-12-07） */
  if(k=='m'&&!e.repeat&&!busy&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){if(UI.tab=='地圖'){UI.close();return}if(!UI.modal()||UI.tab){UI.open('地圖');return}}
  if(e.repeat&&(k==' '||k=='e'||k=='Enter'))return;if((k==' '||k=='e'||k=='Enter')&&!UI.modal()&&!busy&&m){e.preventDefault();if(near)pickup(near)}});
 addEventListener('keyup',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;keys[k]=0});addEventListener('blur',()=>keys={});$('bubble').onclick=()=>digging?digHit():near&&pickup(near)}
const api={OPEN,hide:false,stones:false,dig,get digging(){return digging},enter,build,dirty,draw,tap,bind,fade,reveal,fadeOut,fadeIn,get black(){return black},talk,talkTo,
 get busy(){return busy},set busy(v){busy=v},get map(){return m},get sp(){return sp},hitVein,fightMob,ambush,pickup,bar,label,mark,yangPose,sparksDraw,
 ypose0(){if(ypose&&performance.now()>=swLock)ypose=null},spkSp:()=>spk?sp.find(s=>s.id==spk):null,get spk(){return spk},get faceV(){return face},face(id,f){if(id=='yang')face=f||face},
 get grace(){return grace},set grace(v){grace=v},get shk(){return shk},set shk(v){shk=v},spotOk,spotAct,doorLock,regionLock,linkLock,speedMul,bossOk,fightBoss,mobOk,loot,mapMarks,posOf,danger,
 stop(){TD.cancel();TD.leave();m=null;spk=null;digging=null;swLock=0;black=false;fk++;$('fade').className='';manual=null}};
return api})();

/* ═══ 通用掛勾（對話裡用 call 名稱 參數）═══ */
/* 閒聊：每人每天一次，好感 +2（24.1） */
DB.hook('chat',(id,n)=>{if(G.daily.chat[id]){UI.toast(`今天已經和${World.npcName(id)}聊過了（閒聊加好感一天一次）`);return}G.daily.chat[id]=1;/* 鉤子最後一個參數是 ctx 物件，不是數字：只認數字，否則 +2（原本 +ctx 變成 NaN，好感一直是 0） */const v=World.fav(id),cap=typeof P1C!='undefined'&&P1C.favCap?P1C.favCap(id):100;/* 好感滿了或卡在感情線關卡：講清楚，不要沒反應 */
 if(v>=100){UI.toast(`${World.npcName(id)}和你已經無話不談了（好感已滿）`);return}if(v>=cap){UI.toast(`${World.npcName(id)}和你聊得挺投機，可你們之間好像還差了點什麼`);return}
 World.addFav(id,(typeof n=='number'||/^\d+$/.test(n))?+n:2)});
/* 偷看面板（5.4）：精神要高於對方，否則「？？？」；硬看會眩暈 */
DB.hook('view',async id=>{const d=DB.T.npc[id];if(!d)return;const pn=d.panel||{};const spi=pn.spi||5;
 if(!Pl.canView(spi)){const c=await UI.ask('查看面板',`<p>${d.name}的面板一片模糊：「？？？」</p><p class="mut">你的精神不夠高。硬要看會眩暈。</p>`,[['硬看',1],['算了',0]]);if(!c)return;Pl.stamina(-20);G.p.hp=Math.max(1,G.p.hp-5);await UI.ask('眩暈','<p>腦袋一陣劇痛，眼前發黑……（體力 −20、生命 −5）</p>',[['……',1]]);return}
 const rows=[['人物',pn.name||d.name],['職業',pn.job||'無'],pn.native?null:['等級',pn.lv||1],['力量',pn.str||5],['敏捷',pn.agi||5],['精神',spi],pn.native?null:['生命值',(pn.str||5)*10],['勢力',pn.faction||'無']].filter(Boolean);
 await UI.ask(d.name+'的面板',`<table>${rows.map(r=>`<tr><td class="mut">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>${pn.native?'<p class="mut">原住民沒有等級和生命值欄位。</p>':''}`,[['關閉',1]]);World.mem(id,'看過面板')});
/* 買賣：call sell 物品id 單價（文）→ 全部賣掉 */
DB.hook('sell',async(id,price)=>{const n=Inv.count(id);if(!n){UI.toast('身上沒有'+((DB.T.item[id]||{}).name||id));return}Inv.take(id,n);Pl.money(n*(+price));});
