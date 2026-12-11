'use strict';
/* ═══ 主程式 App：開機、主迴圈、輸入、新遊戲、讀檔、睡覺、死亡 ═══ */
const App={w:0,h:0,cv:null,x:null,dpr:1,mode:'title',
resize(){const d=Math.min(2,window.devicePixelRatio||1);this.w=innerWidth;this.h=innerHeight;const k=Math.min(d,2200/Math.max(this.w,this.h,1));this.dpr=Math.max(.6,k);this.cv.width=Math.round(this.w*this.dpr);this.cv.height=Math.round(this.h*this.dpr);BV.resize()},
start(){if(typeof TDGEN!='undefined')TDGEN.build();this.cv=document.getElementById('cv');this.x=this.cv.getContext('2d');Battle.widen();addEventListener('resize',()=>this.resize());UI.bind();Ex.bind();BV.bind();this.resize();this.input();UI.title();let last=performance.now();
 if(/[?&]dev=1/.test(location.search))document.body.classList.add('dev');
 const step=t=>{const raw=Math.min(1000,Math.max(0,t-last)),dt=Math.min(50,raw);last=t;if(G&&this.mode=='game'){G.stats.play+=raw/1000;try{Clock.tick(raw/1000)}catch(e){console.error(e)}}try{this.x.setTransform(this.dpr,0,0,this.dpr,0,0);if(BV.active)BV.draw(this.x,t,dt);else if(this.mode=='game')Ex.draw(this.x,t,dt);else UI.drawTitle(this.x,t)}catch(e){console.error(e)}requestAnimationFrame(step)};requestAnimationFrame(step)},
input(){const c=this.cv;const P=new Map();let st=null,mv=0,pd=0,joy=0;const poke=()=>{if(G)Clock.poke()};addEventListener('keydown',poke,true);addEventListener('pointerdown',poke,true);addEventListener('wheel',poke,{passive:true});
 c.addEventListener('pointerdown',e=>{Snd.init();P.set(e.pointerId,[e.clientX,e.clientY]);st=[e.clientX,e.clientY];mv=0;if(P.size==2){const[a,b]=[...P.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);mv=99}});
 c.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;poke();const o=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==2){const[a,b]=[...P.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(BV.active&&pd)BV.zoom(d/pd);pd=d;return}
  if(this.mode=='game'&&!BV.active&&TD.on&&st&&!Ex.digging&&!Idle.on&&e.pointerType!='mouse'){const ax=e.clientX-st[0],ay=e.clientY-st[1],n=Math.hypot(ax,ay);if(n>14||joy){joy=1;const k=Math.min(1,n/46)/(n||1);TD.setStick([ax*k,ay*k,st[0],st[1]])}}const dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=Math.abs(dx)+Math.abs(dy);if(BV.active&&mv>10)BV.pan(dx,dy)});
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(joy){joy=0;TD.setStick(null)}if(e.type=='pointerup'&&mv<12){if(BV.active)BV.tap(e.clientX,e.clientY);else if(this.mode=='game')Ex.tap(e.clientX,e.clientY)}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('wheel',e=>{if(BV.active)BV.zoom(e.deltaY<0?1.1:.9)},{passive:true});document.addEventListener('gesturestart',e=>e.preventDefault());
 /* 使用者 2026-12-06：手機點兩下不要放大畫面（iPhone 不理 user-scalable=no）。按鈕照常；其他地方 350ms 內的第二下不給瀏覽器當成放大手勢 */
 {let lt=0;document.addEventListener('touchend',e=>{const n=Date.now(),q=n-lt<350;lt=n;if(q&&e.cancelable&&!(e.target.closest&&e.target.closest('button,input,textarea,select,a,#say,#chap,.card')))e.preventDefault()},{passive:false});document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false})}
 /* iPhone 從背景回來、網址列伸縮後畫面可能被捲動或放大，點的位置會跑掉：回到前景、尺寸改變時歸位 */
 {const fix=()=>{if(window.scrollX||window.scrollY)window.scrollTo(0,0)};addEventListener('resize',fix);addEventListener('pageshow',fix);if(window.visualViewport)visualViewport.addEventListener('scroll',fix)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)Clock.pause('hidden');else{Clock.resume('hidden');if(window.scrollX||window.scrollY)window.scrollTo(0,0)}})},
/* 新遊戲：開場字卡 → 出生地開場 */
async newGame(o){State.fresh(o);G.p.qiFix=1;const b=DB.T.birth[o.birth];G.map=b.map;/* 出生帶的衣服、帽子這類防具直接穿上（測試總表 143） */for(const k in G.inv){const t=DB.T.item[k];const sl=t&&t.eq&&t.eq.slot;if(sl&&sl!='wield'&&sl!='acc'&&!G.p[sl])G.p[sl]=k}Pl.syncHp(true);await UI.card(b.cards||['歡迎進入神域','身份判定：流民']);
 await this.begin(()=>Ex.enter(b.map,b.x||300,false,b.pos?[b.pos[0]*TD.TS,b.pos[1]*TD.TS]:null));
 Ev.check(true);if(b.open){Ex.busy=true;try{await(DB.T.dialog[b.open]?Dlg.run(b.open):Fx.run(b.open))}finally{Ex.busy=false}}Save.auto();UI.hud()},
/* 拿掉的地圖：舊存檔剛好站在裡面，就放回外面那張圖 */
resume(){if(typeof GearX!='undefined')GearX.load();Arts.fixQi();if(typeof Boss!='undefined')Boss.fix();const GONE={筆墨鋪:'文昌書坊街'};if(!MAP[G.map]&&GONE[G.map]){G.map=GONE[G.map];G.x=300;G.px=G.py=null}this.begin(()=>Ex.enter(G.map,G.x,true,G.px!=null?[G.px,G.py]:null)).then(()=>{if(G.idle)UI.idleShow();Ev.check(false)})},
async begin(f){Ex.busy=true;await Ex.fadeOut();this.mode='game';UI.hideTitle();document.getElementById('create').hidden=true;Clock.resume('title');f();await Ex.reveal();Ex.busy=false;UI.hud()},
cont(s){if(!Save.load(s))return UI.toast('讀檔失敗');UI.hideSay();this.resume()},
toTitle(){if(G&&!Ex.busy&&!BV.active)Save.auto();if(G&&G.idle)G.idle=null;UI.idleHide();UI.hideSay();this.mode='title';Ex.stop();Ex.busy=false;UI.title()},
/* 睡覺（4.1.1）：使用者 2026-12-06「睡覺改成睡8小時，不要睡到固定時間」：從現在起睡 8 小時；體力、生命、氣血回滿；結算上次起床到現在的經驗；自動存檔
   （閉關的每日課表 Idle 另外照課表睡到卯時，不在這裡） */
async sleep(){if(Idle.on||this.sleeping)return;this.sleeping=true;try{const H=8,tot=Object.values(G.p.expSrc).reduce((a,b)=>a+b,0),exp=G.p.expWake==null?(G.p.expDay[G.cal.day]||0):tot-G.p.expWake;G.p.expWake=tot;
 await Ex.fadeOut();Clock.advance(H*60,'跳過');G.p.wakeDay=G.cal.day;Pl.stamina(100);Pl.heal(9999);G.p.qi=Pl.qiMax();Ex.build();await Ex.reveal();
 await UI.ask('睡醒了',`<p>睡了 ${H} 個小時。上次起床到現在的收穫：經驗 +${exp}</p><p class="mut">現在是開服第 ${G.cal.day} 天 ${Clock.sc(Clock.hour())}時 ${Clock.hm()}。體力、生命回滿。</p>`,[['起床',1]]);Save.auto();UI.hud()}finally{this.sleeping=false}},
async bedMenu(){const c=await UI.choose('床',[['睡 8 小時','sleep'],['練功（住處，不會被打斷）','train']]);if(c=='sleep')this.sleep();else if(c=='train')UI.trainMenu('住處')},
/* 死亡（25.1）：普通模式讀檔；硬核模式刪檔 */
async death(why){UI.hideSay();if(G.mode=='硬核'){Save.del('hc');await UI.ask('死亡',`<p>你死在「${UI.esc(why)}」。</p><p>硬核模式：存檔已刪除。</p>`,[['回標題',1]]);G=null;this.mode='title';Ex.stop();UI.title();return}
 const c=await UI.ask('死亡',`<p>你死在「${UI.esc(why)}」。</p>`,[...UI.autoBtns(),['回標題','title']]);if(c&&c!='title')this.cont(c);else{this.mode='title';Ex.stop();UI.title()}}};
addEventListener('DOMContentLoaded',()=>App.start());
addEventListener('pagehide',()=>{if(G&&App.mode=='game'&&!BV.active&&!Ex.busy)Save.auto()});

/* ═══ 開發用（網址加 ?dev=1 會出現按鈕；主控台也能直接用 Dev.xxx）═══ */
const Dev={
 speed(n){Clock.mult=n;UI.toast('時間倍速 ×'+n)},
 autoB:null,log:null,
 days(n){/* 一天一天跳；中途跳出對話、大事件、訪客就停下來 */for(let i=0;i<n;i++){Clock.skipTo(G.cal.day+1,Clock.hour());if(UI.modal()||Ev.running)break}UI.hud();Ex.dirty();return G.cal.day},
 hours(n){Clock.advance(n*60,'開發');Ex.dirty()},
 give(id,n=1){Inv.give(id,n,true)},
 art(id){Arts.learn(id)},
 exp(n){Pl.gainExp(n,'其他')},
 money(n){Pl.money(n)},
 go(map,x){Ex.fade(()=>Ex.enter(map,x||300))},
 state(){return{day:G.cal.day,progress:Ev.progress(),ev:G.ev,chance:G.chance}},
 /* 跳到第 n 期開頭：前一期的世界、勢力節點和公告全記成完成，設「第(n-1)期結束」；lv 有給就補到那一級（順便轉職成 job） */
 toPhase(n,lv,job){for(let k=1;k<n;k++){const P='P'+k;for(const id in DB.T.event){const e=DB.T.event[id];if(!id.startsWith(P)||!/big|fac|notice/.test(e.kind))continue;if(!(G.ev[id]&&/完成|自動|放棄/.test(G.ev[id].s)))G.ev[id]=Object.assign(G.ev[id]||{},{s:'完成',day:G.cal.day})}World.set('第'+k+'期結束',1)}
 if(lv){if(!G.p.job)Pl.jobChange(job||'刀衛');while(G.p.lv<lv){Pl.gainExp(Math.max(1,Pl.need(G.p.lv)-G.p.exp),'其他')}}Phase.sync();Ev.check(true);UI.hud();Ex.dirty();return Phase.cur()}};
