'use strict';
/* ═══ 任務追蹤 Track ═══（使用者 2026-12-06：任務、委託都要在地圖上有追蹤點，文字寫出在接任務地點的哪個方位）
   目標寫法（data/p0x/qtrack.js 用 Track.def）：
     {map:'地圖id', x:數字 | at:[格x,格y], label:'說明'}　地圖上的一點（pt:'互動點id' 可直接指到那個點）
     {npc:'NPC id', label}　跟著 NPC 的作息走（現在不在就標他平常在的地方）
     {map:'地圖id', label}　整張地圖（怪物出沒、大範圍）
     {back:1, label}　回接任務的地方
   Track.def(任務id, [第0階段目標, 第1階段目標, ...])；每階段可以是一個目標、陣列（幾個都標）、或函式 (狀態)=>目標。
   委託（DB.bounty）：完成條件達到就自動指回公告牆；互動點條件含「bounty:id」且成立的、通緝犯 NPC 也會自動標。
   標記（使用者 2026-12-07）：支線藍色、主線金色；新任務「！」、現在去就能推進或交付「？」、做到一半還交不了「灰色？」。
     同一個人身上只顯示一個：可交付？＞新任務！＞灰？；同一層主線蓋過支線。人這個時辰不在，什麼都不標。
     目標可以寫 ready:()=>布林（交付條件：要湊東西、等日子、等等級），不成立就是灰色？。
   任務日誌和左上提示寫「在接任務處（某地）的東北方」。 */
const Track=(()=>{
 const T={};
 const def=(id,st)=>{T[id]=st};
 /* ── 世界座標：WORLD 大區九宮格 → 區與區的連線 → 子地圖跟著父地圖 ── */
 let GP=null;
 function grid(){if(GP)return GP;GP={};if(typeof WORLD=='undefined'||typeof REG=='undefined')return GP;
  const V={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},reg={};
  for(const R in REG)REG[R].grid.forEach((r,j)=>r.forEach((k,i)=>{if(k)reg[k]=[R,i,j]}));
  const put=(k,p)=>{if(GP[k])return 0;const q=reg[k];if(q)REG[q[0]].grid.forEach((r,j)=>r.forEach((c,i)=>{if(c&&!GP[c])GP[c]=[p[0]+i-q[1],p[1]+j-q[2]]}));else GP[k]=p;return 1};
  /* WORLD 寫「長河州府」，地圖區叫「長河州府內城」：對不上時州府被連線推到西北，雲紋省府就變成在州府東南（使用者 2026-12-09 F1） */
  const RN=n=>!n?null:REG[n]?n:REG[n+'內城']?n+'內城':null;
  WORLD.forEach((r,wy)=>r.forEach((n0,wx)=>{const n=RN(n0);if(n)REG[n].grid.forEach((rr,j)=>rr.forEach((c,i)=>{if(c)GP[c]=[wx*3+i,wy*3+j]}))}));
  /* 沒有陸路相連的區（羅漢城只能坐船或騎驛馬）：直接釘在世界上的位置——長河州府東南方、天元河再往南 */
  for(const[n,p]of[['羅漢城',[13,13]]])if(REG[n]){const c=REG[n].grid.flat().find(Boolean);if(c&&!GP[c])put(c,p)}
  const L=TDGEN.links||{};let ch=1,it=0;
  while(ch&&it++<60){ch=0;for(const a in L){const[A,d]=a.split(':'),b=L[a];if(GP[A]&&!GP[b[0]]&&V[d])ch|=put(b[0],[GP[A][0]+V[d][0],GP[A][1]+V[d][1]])}
   for(const k in MAP){const M=MAP[k];if(!GP[k]&&M.par&&GP[M.par]){GP[k]=GP[M.par].slice();ch=1}if(GP[k])for(const e of M.exit||[])if(MAP[e[1]]&&!GP[e[1]])ch|=put(e[1],[GP[k][0]+(e[0]<(M.w||0)/2?-1:1),GP[k][1]])}}
  /* 夾在兩個大區中間的小區（例如青山城外荒野）：照所有連線取平均位置，整區一起移 */
  const anc={};WORLD.forEach(r=>r.forEach(n0=>{const n=RN(n0);if(n)REG[n].grid.forEach(rr=>rr.forEach(c=>{if(c)anc[c]=1}))}));if(REG['羅漢城'])REG['羅漢城'].grid.flat().forEach(c=>{if(c)anc[c]=1});
  const grp=k=>reg[k]?reg[k][0]:'@'+k,mem={};for(const k in GP)if(!anc[k]&&!MAP[k].par)(mem[grp(k)]=mem[grp(k)]||[]).push(k);
  for(let r=0;r<6;r++)for(const g in mem){let sx=0,sy=0,n=0;for(const k of mem[g])for(const d of'nsew'){const b=L[k+':'+d];if(!b||!GP[b[0]]||grp(b[0])==g)continue;sx+=GP[b[0]][0]-V[d][0]-GP[k][0];sy+=GP[b[0]][1]-V[d][1]-GP[k][1];n++}
   if(n>1&&(sx||sy))for(const k of mem[g]){GP[k][0]+=sx/n;GP[k][1]+=sy/n}}
  for(let r=0;r<4;r++)for(const k in MAP){const M=MAP[k];if(M.par&&GP[M.par]&&GP[k])GP[k]=GP[M.par].slice()}
  /* 還是沒位置的（劇情房間、父地圖不在連線裡）：沿父地圖往上找，再找名字開頭最像的地圖（例如羅漢火工院 → 羅漢城） */
  const keys=Object.keys(GP),pre=(a,b)=>{let i=0;while(i<a.length&&a[i]==b[i])i++;return i};
  for(const k in MAP){if(GP[k])continue;let q=k,n=0;while(q&&!GP[q]&&n++<8)q=MAP[q]&&MAP[q].par;if(q&&GP[q]){GP[k]=GP[q].slice();continue}
   let best=null,bl=1;for(const c of[k].concat(MAP[k].par?[MAP[k].par]:[]))for(const g of keys){const l=pre(c,g);if(l>bl){bl=l;best=g}}if(best)GP[k]=GP[best].slice()}
  return GP}
 const nm=k=>(DB.T.map[k]&&DB.T.map[k].name)||(MAP[k]&&MAP[k].n)||k;
 const DIR=['東','東南','南','西南','西','西北','北','東北'];
 /* from 地圖 → to 地圖 的方位文字 */
 function dir(from,to,who){if(!from||!to)return'';const g=grid(),a=g[from],b=g[to];const fn=who||nm(from);
  if(from==to)return`就在${fn}`;if(!a||!b)return'';const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<.3)return who?'就在你附近':`就在${fn}裡面或旁邊`;const i=(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8;
  return`在${fn}的${DIR[i]}方`+(d>=1.5?`，大約隔 ${Math.round(d)} 張地圖`:'')}
 /* NPC 在哪：現在不在就找他平常出現的地方 */
 function npcAt(id){const w=World.where(id);if(w&&w.map)return w;const n=DB.T.npc[id];if(!n||(G.npcs[id]||{}).dead)return null;if(n.cond&&!Cond.ok(n.cond))return null;
  for(const e of World.wake(n))if(!e.hide&&e.map&&(!e.cond||Cond.ok(e.cond)))return Object.assign({off:e.h},e);for(const e of World.wake(n))if(!e.hide&&e.map&&!e.cond)return Object.assign({off:e.h},e);return n.at&&n.at.map?n.at:null}
 /* 互動點：條件裡含某字串而且現在成立 */
 let PTS=null;
 function pts(key){if(!PTS){PTS=[];for(const k in DB.T.map)for(const p of DB.T.map[k].points||[])if(typeof p.cond=='string'&&/bounty:|flag:_/.test(p.cond))PTS.push([k,p])}
  const o=[];for(const[k,p]of PTS)if(p.cond.includes(key)&&Cond.ok(p.cond))o.push({map:k,x:p.x,at:p.at,pt:p.id||p.label,label:p.label});return o}
 /* 怪物出沒的地圖（離 from 最近的兩張） */
 function mobMaps(en,from){const g=grid(),L=[];for(const k in MAP){const M=MAP[k];const a=(M.td&&M.td.mobs)||M.mob||[];if(a.some(b=>b[0]==en||b[1]==en)&&(DB.T.map[k]||{}).mobs!==false)L.push(k)}
  const f=g[from];if(f)L.sort((a,b)=>{const p=g[a],q=g[b];return(p?Math.hypot(p[0]-f[0],p[1]-f[1]):99)-(q?Math.hypot(q[0]-f[0],q[1]-f[1]):99)});return L.slice(0,2).map(k=>({map:k}))}
 /* NPC 現在有沒有這個任務能講的（使用者 2026-12-06：有人但對話沒任務選項，卻有藍問號）：
    他的對話裡有提到這個任務的選項／分支，而現在一個都不成立（例如失蹤者名單已經問過的人），就不標。
    對話裡完全沒提到這個任務的（辦戶籍、交礦、入門這類一直都在的選項），照標。 */
 const RC=new Map();
 function npcLive(npc,qid){if(!qid)return true;const n=DB.T.npc[npc],d=n&&n.talk&&DB.T.dialog[n.talk];if(!d||typeof Dlg=='undefined')return true;if(!d._p)d._p=Dlg.parse(d.text);
  let L=RC.get(d._p);if(!L)RC.set(d._p,L={});const k=qid;if(!L[k])L[k]=d._p.L.filter(c=>(c.k=='opt'||c.k=='if')&&(c.cond||'').replace(/qlv:[^,｜\]\s]+/g,'')/* 接任務那句的 qlv 不算（接了以後它一定不成立） */.includes(qid));
  return!L[k].length||L[k].some(c=>Cond.ok(c.cond))}
 const live=(tg,qid)=>tg.filter(t=>!t.npc||npcLive(t.npc,qid));
 /* 規格 → [{map, w, npc, pt, label}] */
 function res(sp,from){const o=[];for(const s of[].concat(sp||[])){if(!s)continue;const n0=o.length;res1(s,from,o);let w=0;if(s.ready)try{w=!s.ready()}catch(e){}if(w)for(let i=n0;i<o.length;i++)o[i].wait=1}return o}
 function res1(s,from,o){
   if(s.back){if(from&&MAP[from]){const bp=(DB.T.map[from]&&DB.T.map[from].points||[]).find(p=>/^call board|^dialog d_公告牆$/.test(p.act||''));/* 接任務的地方沒有公告牆（例：漕幫總堂）：改指同一個地區的公告牆（測試總表 84） */let bf=bp?from:null,bq=bp;if(!bq){const rg=(MAP[from]||{}).rg;if(rg)for(const k in DB.T.map){if((MAP[k]||{}).rg!=rg)continue;const p=(DB.T.map[k].points||[]).find(p=>/^call board|^dialog d_公告牆$/.test(p.act||''));if(p){bf=k;bq=p;break}}}
    o.push({map:bf||from,bk:1,pt:bq?(bq.id||bq.label):null,w:bq?{x:bq.x,at:bq.at}:null,label:s.label||'回去交差'})/* pt：直接標在公告牆上，不要照座標貼到旁邊站著的人（使用者 2026-12-07：林國梁頭上有？卻沒任務） */}if(from&&typeof Bounty!='undefined'&&Bounty.linkedBoards)for(const q of Bounty.linkedBoards(from))if(q.map!=from)o.push({map:q.map,bk:1,pt:q.pt,w:{x:q.x},label:(s.label||'回去交差')+'（'+q.label+'）'});return}
   if(s.npc){const w=npcAt(s.npc);if(w)o.push({map:w.map,w:{x:w.x,at:w.at},npc:s.npc,label:(s.label||((DB.T.npc[s.npc]||{}).name||s.npc))+(w.off?`（${Clock.at(w.off[0])}～${Clock.at(w.off[1])} 在這裡）`:'')});return}
   if(s.mob){o.push(...mobMaps(s.mob,from).map(q=>Object.assign(q,{label:s.label||'怪物出沒'})));return}
   if(s.map&&MAP[s.map])o.push({map:s.map,w:s.x!=null||s.at?{x:s.x,at:s.at}:null,pt:s.pt,todo:s.todo,label:s.label||nm(s.map)})}
 /* 一個任務現在的目標規格 */
 function specOf(id,s){const t=T[id],B=DB.T.bounty&&DB.T.bounty[id];const tv=(...a)=>t?(typeof t=='function'?t(...a):t):null;
  if(B&&typeof Bounty!='undefined'){const b=(G.bounty&&G.bounty.b[id])||{};
   if(B.kind=='通緝'){if(b.s=='已擒'||b.s=='已殺')return{back:1,label:b.s=='已擒'?'押去公告牆交人':'帶首級回公告牆'};if(b.s!='追緝')return null;
    const o=pts('bounty:'+id+'=').concat(tv(s,b)||[]);if(o.length)return o;const n=[].concat(B.enemy||[])[0];if(n&&DB.T.npc[n])return{npc:n,label:n+'（亮出通緝令）'};if(B.at)return Object.assign({label:'通緝犯：'+B.name},B.at);return null}
   if(b.s!='接下')return null;let p={};try{p=Bounty.progress(id)}catch(e){}
   if(p.ok)return{back:1,label:Bounty.backTxt(id)};const o=pts('bounty:'+id+'=').concat(tv(s,b)||[]);if(o.length)return o;
   if(B.need&&B.need.kill)return{mob:[].concat(B.need.kill)[0],label:'怪物出沒'};return null}
  if(!t)return null;const st=typeof t=='function'?t(s):Array.isArray(t)?t[Math.min(s.stage||0,t.length-1)]:t;return typeof st=='function'?st(s):st}
 /* 進行中的追蹤：[{id, name, from, tg:[…]}] */
 let cA=null,cT=0,cG=null;
 function all(){const n=performance.now();if(cA&&cG===G&&n-cT<600)return cA;cA=all0();cT=n;cG=G;return cA}
 function all0(){const o=[];if(!G||!G.quests)return o;
  for(const id in G.quests){const s=G.quests[id];if(s.s!='進行中')continue;const q=DB.T.quest[id];if(!q)continue;let sp=null;try{sp=specOf(id,s)}catch(e){console.warn('追蹤 '+id,e)}const tg=live(res(sp,s.from),id);if(tg.length)o.push({id,name:q.name,from:s.from,tg,main:isMain(id)})}
  /* 追蹤中的小機緣 */
  for(const e of Object.values(DB.T.event)){if(e.kind!='chance')continue;const c=G.chance&&G.chance[e.id];if(!c||!c.track||(c.s!='開放'&&c.s!='進行中'))continue;const v=Ev.variant(e.id),w=v.where||{};/* 只寫了人（沒寫地圖）的機緣也要標（測試總表 72） */if(!w.map&&!w.npc)continue;
   const tg=w.npc?res({npc:w.npc,label:w.label||e.qt||e.name}):res({map:w.map,x:w.x,at:w.at,label:w.label||e.qt||e.name});if(tg.length)o.push({id:e.id,name:e.qt||e.name,tg,chance:1})}
  return o}
 /* 給文字用：「目標：XX（在接任務處某地的東北方）」 */
 function lines(id){const s=G.quests[id];if(!s)return[];let sp=null;try{sp=specOf(id,s)}catch(e){}const t0=res(sp,s.from),t1=live(t0,id),tg=t1.length?t1:t0;
  return tg.slice(0,3).map(t=>{/* 方位一律從玩家現在的位置算（測試總表 142：「在接任務處的東方」，睡覺時接的任務玩家不知道接任務處是哪） */const d=dir(G.map,t.map,'你現在的位置');return`目標：${t.label}${t.label.includes(nm(t.map))?'':'・'+nm(t.map)}${d?'（'+d+'）':''}`})}
 function short(id){const s=G.quests[id];if(!s)return'';let sp=null;try{sp=specOf(id,s)}catch(e){}const t0=res(sp,s.from),L=live(t0,id),c=L.length?L:t0;/* 好幾個目標任選一個（例：護送礦車兩個交車點）時，左上指離你最近的（使用者 2026-12-10） */const g=grid(),me=g[G.map],far=x=>{const b=g[x.map];return x.map==G.map?0:me&&b?Math.hypot(b[0]-me[0],b[1]-me[1]):1e9};const t=DB.T.bounty&&DB.T.bounty[id]?c.slice().sort((a,b)=>far(a)-far(b))[0]:c[0];/* 只有委託這樣排；任務的目標順序就是步驟順序，不動 */if(!t)return'';
  if(t.map==G.map)return/[（(]/.test(t.label)?`目標就在這張地圖：${t.label}`:`目標就在這張地圖（${t.label}）`;const d=dir(G.map,t.map,'你這裡'),m=d.match(/的(.+?)方/);return m?`往${m[1]}走到${nm(t.map)}`:`目標在${nm(t.map)}`}
 /* 這張地圖上的目標 */
 function on(map){const o=[];for(const q of all())for(const t of q.tg)if(t.map==map)o.push(Object.assign({qid:q.id,qn:q.name,main:q.main,chance:q.chance},t));return o}
 const isMain=id=>/^主線/.test((DB.T.quest[id]||{}).tab||'');
 /* 灰色？：任務做到一半、現在回去也交不了的人——發任務的人（giver）、下一階段要回報的人、（告示板不算） */
 function grayOf(id,s,tg){const o=[],q=DB.T.quest[id]||{},has=n=>tg.some(t=>t.npc==n&&!t.wait);
  const add=n=>{if(!n||!DB.T.npc[n]||has(n)||o.some(t=>t.npc==n))return;const w=npcAt(n);if(w&&w.map)o.push({map:w.map,w:{x:w.x,at:w.at},npc:n})};
  /* 公告牆的委託在公告牆交，發委託的人不掛灰？（使用者 2026-12-07：王鐵匠頭上有問號，應該是風箱上面有藍！） */
  if(!(DB.T.bounty&&DB.T.bounty[id]))for(const n of String(q.giver||'').split(/[、，,]/))add(n.trim());
  const t=T[id];if(Array.isArray(t))for(let i=(s.stage||0)+1;i<t.length;i++){const a=[].concat(t[i]||[]);if(a.length==1&&a[0]&&a[0].npc)add(a[0].npc);break}
  /* 告示板不掛灰？，只在可以交付時掛藍？（使用者 2026-12-07） */
  return o}
 let cR=null,cRT=0,cRG=null;
 function grays(){const n=performance.now();if(cR&&cRG===G&&n-cRT<600)return cR;cR=[];cRT=n;cRG=G;if(!G||!G.quests)return cR;
  for(const id in G.quests){const s=G.quests[id];if(s.s!='進行中'||!DB.T.quest[id])continue;let sp=null;try{sp=specOf(id,s)}catch(e){}const tg=live(res(sp,s.from),id);try{for(const t of grayOf(id,s,tg))cR.push(Object.assign({qid:id,main:isMain(id)},t))}catch(e){console.warn('灰？ '+id,e)}}
  return cR}
 const grayOn=map=>grays().filter(t=>t.map==map);
 /* 新任務！：NPC 對話裡接任務的選項（條件寫 qlv:任務id；只認這個，對話深處「接下」那一步不算），條件成立、任務還沒接 */
 let OFN=null;const OC=new Map();
 function offerOpts(npc){const n=DB.T.npc[npc],d=n&&n.talk&&DB.T.dialog[n.talk];if(!d||typeof Dlg=='undefined'||typeof d.text!='string')return[];if(!d._p)d._p=Dlg.parse(d.text);
  let L=OC.get(d._p);if(!L){L=[];for(const c of d._p.L){if(c.k!='opt')continue;const m=(c.cond||'').match(/qlv:([^,｜\]\s]+)/);if(m&&DB.T.quest[m[1]])L.push({c,q:m[1]})}OC.set(d._p,L)}return L}
 function offerOf(npc){if((G.npcs[npc]||{}).dead)return null;for(const{c,q}of offerOpts(npc)){if(G.quests[q])continue;if(!c.cond||Cond.ok(c.cond))return q}return null}
 function offers(map){if(!G||!G.quests)return[];if(!OFN)OFN=Object.keys(DB.T.npc).filter(n=>offerOpts(n).length);const o=[];
  for(const n of OFN){const w=World.where(n);if(!w||w.map!=map)continue;const q=offerOf(n);if(q)o.push({npc:n,qid:q,main:isMain(q),w:{x:w.x,at:w.at}})}return o}
 /* 標記等級：7 金？ 6 藍？ 5 金！ 4 藍！ 2 灰？ → [字, 場上顏色, 小地圖顏色] */
 const mkStyle=v=>v>=6?['？',v&1?'#f2c440':'#6fb8ff',v&1?'#c99a10':'#2f7fb5']:v>=4?['！',v&1?'#f2c440':'#6fb8ff',v&1?'#c99a10':'#2f7fb5']:['？','#b4b4b4','#8d8d8d'];
 /* 目標的格子位置；整張圖的目標（打怪、鑿礦、採藥）沒有位置，回傳 null */
 function posT(t,map){let p=null;if(t.w)p=Ex.posOf(t.w,map);if(!p&&t.pt){const sp=map==G.map&&Ex.sp.find(s=>s.id=='p_'+t.pt);if(sp)p=[sp.X/48,sp.Y/48];else{const q=((DB.T.map[map]||{}).points||[]).find(q=>q.id==t.pt||q.label==t.pt);if(q)p=Ex.posOf({x:q.x,at:q.at},map)}}return p}
 /* 小地圖：[格x,格y,字,顏色]。整張圖的目標不畫在正中間（使用者 2026-12-06：沒東西沒人卻有藍問號），改由區域地圖把那一格框起來 */
 function marks(map){const o=[],M=MAP[map];if(!M||!M.td)return o;const away=t=>t.npc&&(World.where(t.npc)||{}).map!=map/* 人這個時辰不在（下班、睡覺）：不標（使用者 2026-12-07） */;
  const put=(t,v)=>{if(away(t))return;const p=posT(t,map);if(!p)return;const k=mkStyle(v);o.push([p[0],p[1],k[0],k[2],v])};
  for(const t of on(map))if(t.npc||t.pt||t.bk)put(t,t.todo?4:t.wait?2:t.main?7:6);for(const t of grayOn(map))put(t,2);for(const t of offers(map))put(t,t.main?5:4);return o}
 /* 這張圖有沒有「整張圖」的目標 */
 function whole(map){const M=MAP[map];if(!M||!M.td)return false;return on(map).some(t=>!posT(t,map))}
 const fresh=()=>{cA=null;cR=null};
 return{fresh,def,T,grid,dir,nm,npcAt,all,on,grayOn,offers,mkStyle,isMain,marks,whole,lines,short,specOf,res,npcLive}})();
