'use strict';
/* ═══ 遊戲狀態 G 與存檔 Save ═══
   G 是整份存檔（JSON）。欄位說明見 DEV.md「存檔結構」。
   舊引擎（td.js）會直接讀寫 G.px、G.py、G.map、G.x、G.chest、G.vein、G.mobt、G.mobp、G.seen、G.bossk、G.clk、G.stats，名稱不要改。 */
let G=null;
const SAVE_VER=1;
const State={
 fresh(o){const b=DB.T.birth[o.birth]||{};
  G={v:SAVE_VER,mode:o.mode||'普通',createdAt:Date.now(),
   p:{sur:o.sur,name:o.name,sex:o.sex||'男',hair:o.hair|0,face:o.face|0,look:o.look|0,birth:o.birth,concern:o.concern||'沒有牽掛',
    str:5,agi:5,spi:5,hpx:0,hp:50,qi:0,qimax:0,stam:100,lv:1,exp:0,bank:0,pts:0,
    job:'',faction:'',id:'流民',regRank:'',money:b.money||30,wield:b.wield||null,
    arts:{},karma:0,camp:{朝廷:0,戎族:0,大夢:0,深淵獸窟:0,神仙教:0,修羅道:0,星海漁盟:0},
    fame:{城:{},州府:{},省府:{},全國:0,known:[]},
    priv:{freePts:1,viewPanel:1,mineExp:1},statExp:{},expDay:{},expSrc:{}},
   inv:Object.assign({},b.items||{}),
   t:(1-1)*1440+8*60,            /* 遊戲總分鐘數：開服第 1 天 00:00 起算；開場是辰時 08:00 */
   cal:{day:1,month:1,realDay:''},
   daily:{cult:0,inner:0,chat:{},gift:{},insight:0,vein:{}},
   flags:{},fav:{},mem:{},npcs:{},city:{},factions:{},yang:{alive:1,lv:1},version:'1.0',
   ev:{},chance:{},quests:{},news:[],seenTip:{},stats:{play:0,win:0,mine:0,turns:0,kills:{}},
   map:null,x:200,px:null,py:null,
   chest:{},vein:{},mobt:{},mobp:{},seen:{},known:[],bossk:{},clk:0,
   day:1,hour:8,
   idle:null,set:{bgm:.5,sfx:.7,spd:1,keepAuto:0},ch:1};
  Pl.syncHp(true);return G},
};
/* 存檔：6 個手動欄位＋3 代自動存檔（auto 最新、auto2 前一份、auto3 再前一份）。硬核模式只有一個自動存檔。
   自動存檔平常只覆蓋最新那格；距離這一代開始滿 2 個遊戲小時、或要開始任何事件（auto(1)）時，才把舊的往後推一代。 */
const Save=(()=>{
 const PFX='shenyuW1_',SLOTS=['1','2','3','4','5','6'],AUTOS=['auto','auto2','auto3'],GAP=120;
 const key=s=>PFX+s;
 function write(s){if(!G)return false;try{G.savedAt=Date.now();G.savedSlot=s;localStorage.setItem(key(s),JSON.stringify(G));return true}catch(e){console.error(e);return false}}
 function peek(s){try{const d=JSON.parse(localStorage.getItem(key(s)));return d&&d.v?migrate(d):null}catch(e){return null}}
 /* 之後加新期數時在這裡把舊存檔補齊新欄位 */
 function migrate(d){if(d.v<SAVE_VER){d.v=SAVE_VER}return d}
 let fresh=0;/* 讀了別的存檔（手動、前幾份、存檔碼）：下一次自動存檔推一代，不蓋掉原本最新那份 */
 function load(s){const d=peek(s);if(!d)return false;G=d;if(s!=='auto')fresh=1;return true}
 function meta(){try{return JSON.parse(localStorage.getItem(key('autometa')))||{}}catch(e){return{}}}
 function auto(gen){if(!G||App.mode!='game')return false;if(G.mode=='硬核')return write('hc');
  const m=meta(),t=G.t||0,has=localStorage.getItem(key('auto'))!=null;
  /* 推一代：還沒有自動存檔、事件開始、這一代已滿 2 個遊戲小時、或時間倒退（讀了較早的存檔／開了新遊戲）。
     同一個事件死了讀檔重來：讀回來的就是這一代的開頭（相差不到 10 遊戲分鐘），不再推，免得三份都變成同一刻 */
  const near=has&&m.t!=null&&t>=m.t&&t-m.t<10;
  if(!has||fresh||m.t==null||t<m.t||t-m.t>=GAP||(gen&&!near)){fresh=0;try{for(let i=AUTOS.length-1;i>0;i--){const v=localStorage.getItem(key(AUTOS[i-1]));if(v!=null)localStorage.setItem(key(AUTOS[i]),v)}localStorage.setItem(key('autometa'),JSON.stringify({t}))}catch(e){console.error(e)}}
  return write('auto')}
 function del(s){localStorage.removeItem(key(s))}
 function list(){return SLOTS.map(s=>({s,d:peek(s)}))}
 function info(d){if(!d)return'空';const p=d.p;return`${p.sur}${p.name}　Lv${p.lv}　${d.mode}<br>開服第 ${d.cal.day} 天 ${typeof Clock!='undefined'?Clock.sc(Math.floor(((d.t||0)%1440)/60))+'時':''}　${(DB.T.map[d.map]||{}).name||(typeof MAP!='undefined'&&MAP[d.map]?MAP[d.map].n:d.map)}<br><small>${new Date(d.savedAt||0).toLocaleString('zh-TW')}</small>`}
 function exportStr(){return btoa(unescape(encodeURIComponent(JSON.stringify(G))))}
 function importStr(t){try{const d=JSON.parse(decodeURIComponent(escape(atob(t.trim()))));if(!d||!d.v||!d.p)return false;G=migrate(d);fresh=1;return true}catch(e){return false}}
 const AUTO_NAME=['最新','前一份','再前一份'];
 return{write,peek,load,auto,del,list,info,SLOTS,AUTOS,AUTO_NAME,exportStr,importStr,key}})();
