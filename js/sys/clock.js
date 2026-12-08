'use strict';
/* ═══ 時間 Clock 與日曆 Cal ═══（設計書第 4 章）
   G.t＝遊戲總分鐘數（開服第 1 天 00:00 為 0）。
   現實 2 分鐘＝遊戲 1 小時 → 現實 1 秒＝遊戲 0.5 分鐘。
   會暫停：對話、選單、面板、過場、存讀檔、戰鬥（戰鬥打完照回合數扣）、標題畫面、分頁切到背景。
   閒置暫停：不在掛機中、3 分鐘沒有任何操作 → 停住，畫面顯示「暫停中」。
   所有地圖一律照現實時間走，走路、騎馬都不另外扣時間；馬車、商隊、坐船是付錢瞬間到，也不扣時間。 */
const Clock=(()=>{
 const RATE=0.5,IDLE_MS=180000;
 const SC=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
 const CN=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
 let lastInput=performance.now(),afk=false;
 const pauses=new Set();
 function pause(r){pauses.add(r)}
 function resume(r){pauses.delete(r)}
 function poke(){lastInput=performance.now();if(afk){afk=false;UI.hud()}}
 /* 為什麼現在沒在走（給 HUD 顯示用）；空字串＝正在走 */
 function why(){if(!G||App.mode!='game')return'標題';if(BV.active)return'戰鬥中';if(UI.modal())return'暫停';if(pauses.size)return'暫停';if(afk)return'暫停中';return''}
 function tick(dt){if(!G||App.mode!='game')return;
  if(!Idle.on&&performance.now()-lastInput>IDLE_MS&&!afk){afk=true;UI.hud()}
  if(why())return;
  const min=dt*RATE*api.mult*(Idle.on&&G.idle.x10?10:1);if(Idle.on)Idle.step(min);advance(min,'即時')}
 /* 往前推 min 分鐘；跨過整點、子時、卯時都會觸發日曆 */
 function advance(min,src){if(!G||!(min>0))return;const t0=G.t,t1=t0+min;G.t=t1;G.clk=G.t*2;
  const h0=Math.floor(t0/60),h1=Math.floor(t1/60);
  for(let h=h0+1;h<=h1;h++){const day=Math.floor(h/24)+1,hr=h%24;G.day=day;G.hour=hr;Cal.hourly(day,hr)}
  sync();if(h1>h0)UI.hud()}
 function sync(){G.day=Math.floor(G.t/1440)+1;G.hour=Math.floor((G.t%1440)/60)}
 /* 跳到某天某時（睡覺用）；中間每個整點照樣觸發日曆，但不跑掛機與遭遇 */
 function skipTo(day,hour){const t=(day-1)*1440+hour*60;if(t>G.t)advance(t-G.t,'跳過')}
 const hourF=()=>G?(G.t%1440)/60:12;
 const hour=()=>Math.floor(hourF());
 const isNight=()=>{const h=hour();return h<5||h>=19};
 const sc=h=>SC[Math.floor(((h+1)%24)/2)];
 function md(day){const m=Math.floor((day-1)/30)+1,d=(day-1)%30+1;return{m,d,txt:(CN[m]||m)+'月'+dayCN(d)}}
 function dayCN(d){if(d<=10)return'初'+['','一','二','三','四','五','六','七','八','九','十'][d];if(d<20)return'十'+CN[d-10];if(d==20)return'二十';if(d<30)return'廿'+CN[d-20];return'三十'}
 function hm(){const m=Math.floor(G.t%1440),h=Math.floor(m/60),mm=m%60,ap=h<12?'AM':'PM',h12=h%12==0?12:h%12;return ap+' '+String(h12).padStart(2,'0')+':'+String(mm).padStart(2,'0')}
 function display(){if(!G)return'';const d=G.cal.day;return`神域・開服第 ${d} 天（${md(d).txt}）　${sc(hour())}時　${hm()}`}
 /* 某個整點寫成「卯時 AM 06:00」（使用者 2026-12-06：有時段不要只寫時辰，後面都要加 AM/PM 時:分） */
 /* 時辰後半的整點（偶數點）寫「X時正」，跟文字裡自動補時間的規則一致（酉時＝PM 05:00、酉時正＝PM 06:00；測試總表 135） */const at=h=>{h=((h%24)+24)%24;const ap=h<12?'AM':'PM',h12=h%12==0?12:h%12;return sc(h)+(h%2==0?'時正 ':'時 ')+ap+' '+String(h12).padStart(2,'0')+':00'};
 /* 條件字串裡的時段（hour:a-b、night、day_time）→「卯時 AM 06:00～酉時 PM 06:00」；沒有時段就回傳空字串 */
 function span(c){if(!c||typeof c!='string')return'';for(const t of c.split(/[,，]/).map(x=>x.trim())){let m;if(m=t.match(/^hour:(\d+)-(\d+)$/))return at(+m[1])+'～'+at(+m[2]);if(t=='night')return at(19)+'～'+at(5);if(t=='day_time')return at(5)+'～'+at(19)}return''}
 /* 「X 個時辰」→ 分鐘 */
 const SH=120;
 /* 文字裡的時辰後面補「（AM/PM 時:分）」（使用者 2026-12-07：遊戲裡每個提到時辰旁邊都要有 AM/PM HH:MM）。
    時辰取開頭那個整點（子時 PM 11:00、辰時 AM 07:00；跟 sc() 的分法一樣）；「正」加一小時、「一～四刻」每刻 15 分鐘。
    已經寫了 AM/PM 的不動（「酉時正 PM 06:00」也算，不能退回只認「酉時」再補一次；代理回報 2026-12-08）。前一個字要像時間的說法（標點、空白、數字、到在於至等過約夜晚天早日每從近明今是了），
    避開「孩子時」「中午時分」「生辰時」「尚未時」這類；「日子時」「天子時」也不算。 */
 const ST={子:23,丑:1,寅:3,卯:5,辰:7,巳:9,午:11,未:13,申:15,酉:17,戌:19,亥:21};
 const RXT=/(^|[^\u4e00-\u9fff]|[到在於至等過約夜晚天早日每從近明今是了])([子丑寅卯辰巳午未申酉戌亥])時(初|正|[一二三四]刻)?(?!初|正|[一二三四]刻)(?![\s　]*[（(]?\s*[AP]M)/g;
 const fmt=min=>{min=((Math.round(min)%1440)+1440)%1440;const h=Math.floor(min/60),m=min%60,ap=h<12?'AM':'PM',h12=h%12==0?12:h%12;return ap+' '+String(h12).padStart(2,'0')+':'+String(m).padStart(2,'0')};
 function tag(s){if(typeof s!='string'||!/[子丑寅卯辰巳午未申酉戌亥]時/.test(s))return s;
  return s.replace(RXT,(all,p,z,x)=>{if(z=='子'&&(p=='日'||p=='天'))return all;let m=ST[z]*60;if(x=='正')m+=60;else if(x&&x[1]=='刻')m+=15*('一二三四'.indexOf(x[0])+1);return`${p}${z}時${x||''}（${fmt(m)}）`})}
 /* 遊戲分鐘數 → 「辰時 AM 07:23」 */
 const tm=t=>{const m=((Math.floor(t)%1440)+1440)%1440;return sc(Math.floor(m/60))+'時 '+fmt(m)};
 const api={mult:1,RATE,SH,tag,tm,pause,resume,poke,why,tick,advance,skipTo,hourF,hour,isNight,sc,at,span,md,hm,display,sync,get afk(){return afk},SC};return api})();

/* ═══ 日曆：換日、每月、現實日 ═══（主線進度看節點，見 events.js） */
const Cal=(()=>{
 function hourly(day,hr){
  if(hr==0&&day>G.cal.day)newDay(day);
  Ev.hourly(day,hr);
  World.hourly(day,hr);DB.emit('hour',day,hr)}
 /* 子時（00:00）換日 */
 function newDay(day){const c=G.cal,was=c.day;c.day=day;
  /* 每天重置（4.3） */
  G.daily={cult:0,inner:0,chat:{},gift:{},insight:0,vein:{}/* 使用者 2026-12-06：礦點產量每天全部恢復 */,chant:0,read:0,work:0,meal:0};
  /* 每月初一子時 */
  const m=Clock.md(day);if(m.d==1&&day>1){c.month=m.m;monthly(m.m)}
  realDay();
  Ev.newDay(day,was);
  World.newDay(day);DB.emit('day',day,was)}
 function monthly(m){G.monthly={dungeon:0,buy:{}};DB.emit('month',m);UI.toast(`${Clock.md(G.cal.day).txt}：每月配額與俸祿已重置`)}
 /* 現實日：電腦時間早上 6 點換日（副本次數）。同一遊戲月最多 3 次（之後副本系統用） */
 function realKey(){const d=new Date(Date.now()-6*3600e3);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
 function realDay(){const k=realKey();if(G.cal.realDay!=k){G.cal.realDay=k;G.dungeonToday=1}}
 return{hourly,newDay,realDay,realKey}})();
