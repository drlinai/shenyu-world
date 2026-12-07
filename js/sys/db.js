'use strict';
/* 測試分頁不存檔（使用者 2026-12-07 同意開代理全面測試）：網址加 ?dev=1&sandbox=1，存檔只放在這個分頁的記憶體，一開始複製一份現有存檔進來（可讀），之後寫入都不會動到真正的存檔；關掉分頁就沒了。 */
if(/[?&]sandbox=1/.test(location.search)){const R=window.localStorage,M={};try{for(let i=0;i<R.length;i++){const k=R.key(i);M[k]=R.getItem(k)}}catch(e){}Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>k in M?M[k]:null,setItem:(k,v)=>{M[k]=String(v)},removeItem:k=>{delete M[k]},clear:()=>{for(const k in M)delete M[k]},key:i=>Object.keys(M)[i]??null,get length(){return Object.keys(M).length}}});console.log('沙盒模式：不會寫入真正的存檔')}
/* ═══ 資料註冊表 DB、條件 Cond、效果 Fx、文字變數 Txt ═══
   所有內容（地圖設定、NPC、對話、事件、戰鬥、物品、功法、出生地）都用 DB.xxx({...}) 登記，寫在 data/p01/ 裡。
   規則程式不寫死任何劇情內容。格式說明見 game/DEV.md。 */
const DB=(()=>{
 const T={map:{},npc:{},dialog:{},event:{},enemy:{},battle:{},item:{},art:{},birth:{},loot:{},hook:{},shop:{},place:{},faction:{},station:{},work:{}};
 const reg=(k)=>o=>{if(!o||!o.id)throw Error('DB.'+k+' 需要 id');if(T[k][o.id])console.warn('DB.'+k+' 重複 id：'+o.id);T[k][o.id]=o;return o};
 /* 會合併的表（地圖、NPC、商店、勢力、車站）：同一個 id 在不同檔案登記多次 → 合併。
    陣列欄位接在後面（points、ambush、items；NPC 的 sched 是接在前面，後登記的作息優先），物件欄位逐鍵合併（spot、panel），其他欄位後面的蓋過前面的。 */
 const merge=(k)=>o=>{if(!o||!o.id)throw Error('DB.'+k+' 需要 id');const a=T[k][o.id];if(!a){T[k][o.id]=o;return o}
  for(const f in o){const v=o[f],w=a[f];if(Array.isArray(v)&&Array.isArray(w))a[f]=f=='sched'?v.concat(w):w.concat(v);else if(v&&w&&typeof v=='object'&&typeof w=='object'&&!Array.isArray(v)&&!Array.isArray(w))a[f]=Object.assign({},w,v);else a[f]=v}return a};
 const MERGE={map:1,npc:1,shop:1,faction:1,station:1};
 const api={T};
 for(const k in T)api[k]=MERGE[k]?merge(k):reg(k);
 /* 世界事件掛勾：DB.on('day'|'month'|'hour'|'enter'|'level'|'join'|'jobchange'|'promote', fn) */
 const ON={};api.on=(e,f)=>{(ON[e]=ON[e]||[]).push(f)};api.emit=(e,...a)=>{for(const f of ON[e]||[]){try{f(...a)}catch(x){console.error('DB.on '+e,x)}}};
 /* 對話是文字腳本：DB.dialog('id',`...`) 或 DB.dialog({id,text}) */
 api.dialog=(id,text)=>{const o=typeof id=='object'?id:{id,text};T.dialog[o.id]=o;o._p=null;return o};
 /* 自訂 JS 掛勾：效果 call 名稱 會呼叫 DB.T.hook[名稱](參數...) */
 api.hook=(id,fn)=>{T.hook[id]=fn};
 /* 物品：同時寫進舊引擎的 IT（戰棋道具選單、圖示用同一張表） */
 api.item=o=>{T.item[o.id]=o;IT[o.id]=Object.assign(IT[o.id]||{},{id:o.id,n:o.name,k:o.use?'use':o.eq?'eq':'key',p:o.price||0,d:o.desc||''},o.battle||{});if(o.use&&o.use.hp)IT[o.id].hp=o.use.hp;if(o.use&&o.use.cleanse)IT[o.id].cleanse=1;return o};
 /* 敵人：同時寫進舊引擎的 EN，讓俯視地圖的遊蕩怪也能用 */
 api.enemy=o=>{T.enemy[o.id]=o;EN[o.id]=Object.assign(EN[o.id]||{},{id:o.id,n:o.name,look:o.look||'thug',str:o.str,agi:o.agi,hk:1,sk:o.skills||['e_hit'],mov:o.mov||4,tier:o.tier||'weak',kind:o.kind||'human'});return o};
 api.get=(k,id)=>T[k][id];
 return api})();

/* ═══ 文字變數 ═══ {稱呼}{姓}{名}{全名}{師兄姐}{公子姑娘}{兄弟姐妹}{他她}{開服天數}{下一個節點} */
const Txt={
 vars(){const p=G&&G.p;if(!p)return{};const m=p.sex=='女';return{姓:p.sur,名:p.name,全名:p.sur+p.name,稱呼:Pl.title(),師兄姐:m?'師姐':'師兄',公子姑娘:m?'姑娘':'公子',兄弟姐妹:m?'姐妹':'兄弟',他她:m?'她':'他',小兄弟:m?'小姑娘':'小兄弟',開服天數:G.cal.day,下一個節點:((Ev.progress().next)||{}).name||''}},
 fill(s){if(!s)return'';const v=this.vars();return String(s).replace(/\{([^{}]+)\}/g,(a,k)=>v[k]!=null?v[k]:k.startsWith('flag:')?(World.flag(k.slice(5))??0):a)}};

/* ═══ 條件 ═══
   字串寫法（逗號＝而且，｜＝或者）：
     str>=7  agi<10  spi>=10  lv>=5  money>=100（文）  stam>=20  karma>=0
     flag:新人稅=交   flag:問過戶籍   !flag:五哥死   fav:王叔>=10   has:ore>=3   has:pick3
     day>=8（開服天數）  node:P1E02（這個節點完成或放棄了）  hour:5-19（時，24 小時制）  night  day_time
     birth=礦區   sex=女   job=捕快   map=vein   ev:P1E01a=完成   chance:P1C01=進行中   art:崩山拳
   也可以直接給函式 (G)=>true/false，或物件 {all:[...]} {any:[...]} */
const Cond=(()=>{
 const cache={};
 /* 其他系統加條件：Cond.add(正規式, (比對結果,G)=>true/false)，例如 Cond.add(/^wanted$/,()=>…) */
 const EXT=[];
 const cmp=(a,op,b)=>op=='>='?a>=b:op=='<='?a<=b:op=='>'?a>b:op=='<'?a<b:op=='!='?a!=b:a==b;
 const num=v=>isNaN(+v)?v:+v;
 function one(t){t=t.trim();if(!t)return()=>true;let neg=false;if(t[0]=='!'){neg=true;t=t.slice(1)}let f=atom(t);return neg?()=>!f():f}
 function atom(t){let m;
  if(t=='night')return()=>Clock.isNight();
  if(t=='day_time')return()=>!Clock.isNight();
  if(m=t.match(/^hour:(\d+)-(\d+)$/)){const a=+m[1],b=+m[2];return()=>{const h=Clock.hour();return a<=b?h>=a&&h<b:h>=a||h<b}}
  if(m=t.match(/^flag:([^=<>!]+)(?:(>=|<=|!=|=|>|<)(.+))?$/)){const k=m[1],op=m[2],v=m[3];return op?()=>cmp(num(World.flag(k)),op,num(v)):()=>!!World.flag(k)}
  if(m=t.match(/^fav:([^<>=!]+)(>=|<=|!=|=|>|<)(-?\d+)$/)){const k=m[1],op=m[2],v=+m[3];return()=>cmp(World.fav(k),op,v)}
  if(m=t.match(/^has:([^<>=!]+)(?:(>=|<=|=|>|<)(\d+))?$/)){const k=m[1],op=m[2]||'>=',v=m[3]?+m[3]:1;return()=>cmp(Inv.count(k),op,v)}
  if(m=t.match(/^artr:([^<>=!]+)(>=|<=|=|>|<)(\d+)$/)){const k=m[1],op=m[2],v=+m[3];return()=>cmp(Arts.realm(k),op,v)}
  if(m=t.match(/^art:(.+)$/)){const k=m[1];return()=>!!G.p.arts[k]}
  if(m=t.match(/^node:(.+)$/)){const k=m[1];return()=>Ev.isDone(k)}
  if(m=t.match(/^ev:([^=]+)=(.+)$/)){const k=m[1],v=m[2];return()=>Ev.state(k)==v}
  if(m=t.match(/^chance:([^=]+)=(.+)$/)){const k=m[1],v=m[2];return()=>Ev.cstate(k)==v}
  if(m=t.match(/^(birth|sex|job|job2|map|faction|mode|id)(=|!=)(.+)$/)){const k=m[1],op=m[2],v=m[3];return()=>{const x=k=='map'?G.map:k=='mode'?G.mode:G.p[k];return op=='='?x==v:x!=v}}
  if(m=t.match(/^fac:(.+)$/)){const k=m[1];return()=>typeof Fac!='undefined'&&Fac.member(k)}
  if(m=t.match(/^(facr|facc):([^<>=!]+)(>=|<=|!=|=|>|<)(-?\d+)$/)){const k=m[2],op=m[3],v=+m[4],c=m[1]=='facc';return()=>typeof Fac!='undefined'&&Fac.member(k)&&cmp(c?Fac.contrib(k):Fac.rank(k),op,v)}
  if(t=='huji')return()=>G.p.id&&G.p.id!='流民';
  if(m=t.match(/^skill:(.+)$/)){const k=m[1];return()=>typeof Fac!='undefined'&&Fac.hasSkill(k)}
  if(t=='ride')return()=>typeof Travel!='undefined'&&Travel.mounted();
  if(m=t.match(/^(str|agi|spi|lv|money|stam|karma|wday|mday|day|hp|qi|pts)(>=|<=|!=|=|>|<)(-?\d+)$/)){const k=m[1],op=m[2],v=+m[3];return()=>cmp(Cond.val(k),op,v)}
  for(const[rx,fn]of EXT){const mm=t.match(rx);if(mm)return()=>fn(mm,G)}
  console.warn('看不懂的條件：'+t);return()=>false}
 function val(k){const p=G.p;switch(k){case'str':return Pl.st('str');case'agi':return Pl.st('agi');case'spi':return Pl.st('spi');case'lv':return p.lv;case'money':return p.money;case'stam':return p.stam;case'karma':return p.karma;case'day':return G.cal.day;case'mday':return Clock.md(G.cal.day).d;/* 每月第幾日（初一＝1、十五＝15）：照日曆重複的事用這個（使用者 2026-12-07：苦覺寺每月初一、十五開山門，原本只寫了第 1、15、31、45 天） */case'wday':return Ev.wday();case'hp':return p.hp;case'qi':return p.qi;case'pts':return p.pts}return 0}
 function compile(c){if(c==null||c==='')return()=>true;if(typeof c=='function')return()=>c(G);if(Array.isArray(c)){const L=c.map(compile);return()=>L.every(f=>f())}
  if(typeof c=='object'){if(c.all)return compile(c.all);if(c.any){const L=c.any.map(compile);return()=>L.some(f=>f())}return()=>true}
  if(cache[c])return cache[c];const ors=String(c).split('｜').map(o=>o.split(/[,，]/).map(one));return cache[c]=()=>ors.some(a=>a.every(f=>f()))}
 /* 把條件寫成給玩家看的短字，例如〔力量 7〕 */
 function label(c){if(!c||typeof c!='string')return'';const N={str:'力量',agi:'敏捷',spi:'精神',lv:'等級',money:'',stam:'體力'};
  const one=t=>{t=t.trim();const m=t.match(/^(str|agi|spi|lv|money|stam)(>=|>)(\d+)$/);if(m)return m[1]=='money'?(typeof Pl!='undefined'&&Pl.fmtMoney?Pl.fmtMoney(+m[3]):m[3]+' 文'):N[m[1]]+' '+m[3];if(t=='huji')return'戶籍';if(/^flag:|^!|^ev:|^chance:|^day|^birth|^job/.test(t))return'';const h=t.match(/^has:(.+?)(?:>=(\d+))?$/);if(h){const it=DB.T.item[h[1]]||{};return(it.name||h[1])+(h[2]?' '+h[2]+(it.unit||''):'')}const f=t.match(/^fav:(.+?)>=(\d+)$/);if(f)return((DB.T.npc[f[1]]||{}).name||f[1])+'好感 '+f[2];const fc=t.match(/^fac:(.+)$/);if(fc)return fc[1]+'成員';const sk=t.match(/^skill:(.+)$/);if(sk)return sk[1]+'技能';const su=t.match(/^sku:(.+)$/);if(su){const F=typeof Fac!='undefined'?Fac:null;const n=F&&F.uses?Math.max(0,F.uses(su[1])-((G&&G.daily['sk_'+su[1]])||0)):0;return su[1]+'（今天還剩 '+n+' 次）'}return''};
  const ors=c.split('｜').map(o=>o.split(/[,，]/).map(one).filter(Boolean).join('、')).filter(Boolean);return[...new Set(ors)].join('；或 ')}
 return{ok:c=>compile(c)(),compile,val,label,add:(rx,fn)=>{EXT.push([rx,fn])}}})();

/* ═══ 效果 ═══
   每條效果是一行字（陣列或用 ; 分隔）：
     flag 新人稅=交 / flag 問過戶籍 / unflag 某旗標
     fav 王叔 +10      karma +20      rep 青山城 +5      camp 朝廷 +10
     money +400（文，負數＝扣）  item ore +3  item pick3   art 崩山拳（學會）  artxp 崩山拳 +100
     exp 120（或 exp 2h＝挖 2 個時辰的經驗）  hp -50%  hp +10  stam +20  qi +10  pts +5  time +60（遊戲分鐘）
     battle 戰鬥id（結果寫進旗標 _勝=1/0；輸了會不會死看戰鬥資料的 lethal）
     event 事件id done|skip|start   chance 機緣id heard|track|done|taken   quest 任務id start|done|fail|stage 2
     news 文字（公告／傳聞）   toast 文字   sys 文字（系統彈窗）   say 名字|台詞
     dialog 對話id   shop 商店id   sleep   goto 標籤（只在對話裡）   call 掛勾名 參數…
     mem 王叔 救過他（NPC 記憶）  npc 王叔 dead|alive|move 地圖   end（結束對話） */
const Fx=(()=>{
 const sign=v=>{v=String(v).trim();return v.endsWith('%')?{pct:parseFloat(v)/100}:{n:parseFloat(v)}};
 function parse(list){if(!list)return[];if(typeof list=='string')list=list.split(/[;；\n]/);return list.map(s=>String(s).trim()).filter(Boolean)}
 async function run(list,ctx={}){for(const s of parse(list)){const r=await one(s,ctx);if(r==='end'||ctx.stop)return'end';if(r&&r.goto)return r}}
 async function one(s,ctx){const sp=s.indexOf(' '),op=sp<0?s:s.slice(0,sp),arg=sp<0?'':s.slice(sp+1).trim(),A=arg.split(/\s+/);
  switch(op){
  case'flag':{const i=arg.indexOf('=');if(i<0)World.set(arg,1);else World.set(arg.slice(0,i).trim(),arg.slice(i+1).trim());return}
  case'unflag':World.set(arg,undefined);return;
  case'fav':World.addFav(A[0],sign(A[1]).n);return;
  case'karma':Pl.karma(sign(A[0]).n);return;
  case'rep':Pl.fame(A[0],sign(A[1]).n,A.slice(2).join(' '));return;
  case'camp':Pl.camp(A[0],sign(A[1]).n);return;
  case'money':Pl.money(sign(A[0]).n);return;
  case'item':Inv.give(A[0],A[1]?sign(A[1]).n:1,true);return;
  case'art':Arts.learn(A[0]);return;
  case'artnow':Arts.learnNow(A[0]);return;/* 已經是在讀書本道具：直接學會 */
  case'artxp':Arts.gain(A[0],sign(A[1]).n);return;
  case'exp':{const a=String(A[0]);Pl.gainExp(/h$/i.test(a)?Pl.hourExp(Pl.questH(parseFloat(a))):+a,A[1]||'任務');return}
  case'hp':{const v=sign(A[0]);Pl.heal(v.pct!=null?Math.round(Pl.hpMax()*v.pct):v.n);return}
  case'stam':Pl.stamina(sign(A[0]).n);return;
  case'qi':Pl.addQi(sign(A[0]).n);return;
  case'pts':G.p.pts+=sign(A[0]).n;UI.toast('獲得自由屬性點 '+A[0],'gold');return;
  case'time':Clock.advance(sign(A[0]).n,'事件');return;
  case'battle':{const r=await Fight.start(A[0],{lethal:ctx.lethal});World.set('_勝',r.win?1:0);ctx.lastBattle=r;if(r.dead)return'end';return}
  case'event':Ev.act(A[0],A[1]||'done',A.slice(2).join(' '));return;
  case'chance':Ev.cact(A[0],A[1]||'heard',A.slice(2).join(' '));return;
  case'quest':Quest.act(A[0],A[1]||'start',A[2]);return;
  case'news':Ev.news(Txt.fill(arg));return;
  case'toast':UI.toast(Txt.fill(arg),'gold');return;
  case'sys':await UI.sys(Txt.fill(arg));return;
  case'say':{const[n,t]=arg.split('|');await Dlg.line(n,t);return}
  case'dialog':await Dlg.run(arg,ctx.npc);return;
  case'shop':await UI.shop(arg);return;
  case'sleep':await App.sleep();return;
  case'goto':return{goto:arg};
  case'end':return'end';
  case'mem':World.mem(A[0],A.slice(1).join(' '));return;
  case'npc':World.npcSet(A[0],A[1],A.slice(2).join(' '));return;
  case'heal':Pl.heal(9999);return;
  case'call':{const f=DB.T.hook[A[0]];if(!f){console.warn('沒有掛勾 '+A[0]);return}return await f(...A.slice(1),ctx)}
  default:if(EXT[op])return await EXT[op](arg,A,ctx);console.warn('看不懂的效果：'+s)}}
 /* 其他系統加效果：Fx.add('ending', async(整串參數, 參數陣列, ctx)=>{…})；回傳 'end' 會結束對話 */
 const EXT={};
 return{run,parse,one,add:(op,fn)=>{EXT[op]=fn}}})();
