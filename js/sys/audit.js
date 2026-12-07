'use strict';
/* ═══ 自動檢查 Audit（開發模式用；使用者 2026-12-07）═══
   網址加 ?dev=1 才會動（沿用 main.js 判斷開發模式的寫法），平常這個檔什麼都不做。
   主控台執行：Audit.run()　　掃全部已載入的內容
              Audit.run('p01') 只看第 1 期（data/p01 登記的）；Audit.run('p02') 第 2 期；Audit.run(['p01','p02']) 兩期一起
   會用 console.table 和文字列出問題，並回傳陣列 [{k 項目, p 期別, id, where 地點, msg 說明}]。
   檢查項目（說明也寫在 DEV.md「自動檢查 Audit」）：
     1 追蹤點　　任務、委託沒有追蹤點；追蹤點的 map／pt／npc 不存在
     2 打工 todo　打工類委託（出力）的追蹤點沒寫 todo:1；追蹤點指到打工點（call work）卻沒寫 todo:1
     3 灰色？　　發委託的 NPC 會掛灰色「？」
     4 寫死天數　對話、傳聞、委託文字裡的「明天」「後天」「N 天後」……（白名單 DAY_OK）
     8 開服天數　所有文字寫死開服第幾天、日期（「第 17 天」「開服第 30 天」「三月初五」）：等級制不看開服天數（使用者 2026-12-07；白名單 DATE_OK）
     5 重複的店　同一個城村同一種店兩間以上；裝飾房子（進不去的）畫成店
     6 門與地點　門的目的地不存在、門沒畫房子或被別的房子蓋住、門畫在圖外；互動點、NPC 站位指到不存在的地圖；TD.audit（目前這張圖）
     7 跳轉　　　對話跳到不存在的標籤（-> xxx、@if … -> xxx、goto xxx）、入門路的 at（ctx.at）、dialog／shop 指到不存在的對話或商店
   用到但沒定義的 hook、物品、只寫不讀的旗標，先略過。
   載入順序：index.html 裡放在 track.js 之後、data 之前，才記得到每筆資料是哪一期登記的。 */
const Audit=(()=>{
 const DEV=/[?&]dev=1/.test(location.search);
 if(!DEV)return{run:()=>{console.warn('Audit 只在開發模式（網址加 ?dev=1）能用');return[]}};

 /* ── 來源：每筆資料是哪一期（data/pNN）登記的 ── */
 /* index.html 的讀取畫面把每個檔抓下來、塞進 <script> 執行，檔名寫在程式最後一行的 //# sourceURL=… */
 const SRC={};const per=()=>{const c=document.currentScript,s=c?(c.src||String(c.text||'').slice(-300)):'';const m=s.match(/data\/(p\d\d)\//);return m?m[1]:null};
 const rec=(k,id)=>{if(id==null)return;const t=SRC[k]||(SRC[k]={});if(!(id in t))t[id]=per()};
 for(const k of['map','npc','dialog','event','quest','bounty','shop','work','hook','faction']){const f=DB[k];if(typeof f!='function')continue;DB[k]=function(a){rec(k,a&&typeof a=='object'?a.id:a);return f.apply(this,arguments)}}
 {const fi=TDGEN.inner,fr=TDGEN.region,fa=TDGEN.addDoor;
  TDGEN.inner=function(list){for(const q of list||[])rec('map',q[0]);return fi.apply(this,arguments)};
  TDGEN.region=function(n,rows){for(const r of rows||[])for(const c of r||[])if(c)rec('map',c[0]);return fr.apply(this,arguments)};
  TDGEN.addDoor=function(k,at,c){(SRC._door=SRC._door||[]).push([k,c,per()]);return fa.apply(this,arguments)}}
 {const fd=Track.def;Track.def=function(id){rec('track',id);return fd.apply(this,arguments)}}
 const pOf=(k,id)=>(SRC[k]||{})[id]||null;

 /* ── 白名單：使用者保留的寫死天數（出處見 C:\Claude\shenyu-world\保留天數清單.md「四、接在另一件事後面的固定天數」「六、不擋任務的等待」）──
    要加：寫進 {t:'台詞裡的一段原文', why:'為什麼保留、出處'}；只要那一行含有 t 就不列。 */
 const DAY_OK=[
  {t:'監事大人後天要進城辦事',why:'吳缺攤牌：吳缺上門邀約後 2 天，對話寫「後天」（ev_a.js；保留天數清單 四）'},
  {t:'錢掌櫃已經三天沒回家',why:'錢掌櫃失蹤傳聞 P1Q12-報案：對帳那晚後 3 天（ev_c.js；保留天數清單 四）'},
  {t:'錢掌櫃三天沒回家',why:'同上：P1Q12 任務名、楚家案略過時的說明（ev_c.js、ev_e.js）'},
  {t:'三天後來拿',why:'鐵牛打刀 P1Q14：工期三天（ev_d.js；保留天數清單 六）'}];
 /* 開服第幾天、日期（使用者 2026-12-07）。要保留的寫進 DATE_OK：{t:'原文一段', why:'理由'} */
 const DATE_OK=[];
 const DATE_RE=/第\s*[0-9０-９一二三四五六七八九十百兩]+\s*[天日]|開服|[正一二三四五六七八九十臘冬]+月(?:初|十|廿|二十|三十)[一二三四五六七八九十]?|[0-9]+\s*月\s*[0-9]+\s*日/;
 const DAY_RE=/大後天|後天|明天|明晚|明早|明兒|過幾天|過兩天|過些天|[一二三四五六七八九十兩\d]+\s*[天日]後|再過\s*[一二三四五六七八九十兩\d]+\s*[天日]/;

 /* ── 店的種類（照店名，認不出來再看用途的第一段）；同一個城村同一種只能一間 ── */
 const SHOP=[['當鋪',/當鋪|典當/],['鐵匠鋪',/鐵匠|鍛造|鐵器|打鐵/],['兵器鋪',/兵器|神兵閣/],['醫館',/醫館/],['藥鋪',/藥鋪|藥行|藥房|藥店|藥舖|藥材|丹藥鋪|收藥/],
  ['食鋪',/乾糧|包子|麵攤|食鋪|飯館|飯鋪|小吃|麵館/],['客棧',/客棧|旅店|驛館/],['酒樓',/酒樓|酒館|酒棚/],['茶館',/茶館|茶樓|茶棚|茶攤|茶寮/],
  ['雜貨鋪',/雜貨/],['布莊',/布莊|裁縫|成衣/],['書坊',/書坊|書肆|書鋪/],['車馬行',/車馬行/]];
 const NOSHOP=/丹藥坊|磨坊|作坊|工坊/;/* 打工的工坊不算店（丹藥坊：使用者 2026-12-07 定為打工地點） */
 const shopType=(...s)=>{if(s[0]&&NOSHOP.test(s[0]))return null;for(const x of s){if(!x)continue;for(const[t,re]of SHOP)if(re.test(x))return t}return null};
 /* 同一個城村：MAP.rg 是區；幾個區合起來算一個城的寫在這裡 */
 const CITY={長河州府內城:'長河州府',會館街:'長河州府',藥行街:'長河州府'};
 const SHOPB=new Set(['forge','yao','inn','hall','yamen','iron','tea']);/* 裝飾房子不能畫成這些（tdmaps2.js 的 DECO 以外） */
 const BLD=new Set(['hut','forge','yao','hall','house','stall','yamen','inn','mansion','daogong','yurt','temple','tea','iron','tent','mouth','dug','ship','gate','wallgate','paifang']);

 const nm=k=>(DB.T.map[k]&&DB.T.map[k].name)||(MAP[k]&&MAP[k].n)||k;
 const top=k=>{let q=k,n=0;while(q&&MAP[q]&&!MAP[q].rg&&MAP[q].par&&n++<12)q=MAP[q].par;return(MAP[q]&&MAP[q].rg)||null};
 const cityOf=k=>{const r=top(k);return r?(CITY[r]||r):null};
 const strip=s=>String(s).replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:'"`\\])\/\/[^\n]*/g,'$1');
 /* 函式原始碼裡的 {map:'..',pt:'..',npc:'..',todo:1} 目標 */
 function litSpecs(fn){const o=[],s=strip(fn.toString());for(const m of s.matchAll(/\{[^{}]*\}/g)){const b=m[0],g=re=>{const x=b.match(re);return x?x[1]:null};const sp={map:g(/\bmap:'([^']+)'/),npc:g(/\bnpc:'([^']+)'/),pt:g(/\bpt:'([^']+)'/),todo:/\btodo:1/.test(b)};if(sp.map||sp.npc)o.push(sp)}return o}
 /* 一個任務的追蹤規格攤平成目標清單 */
 function flat(t){const o=[];const add=x=>{if(!x)return;if(typeof x=='function'){o.push(...litSpecs(x).map(s=>Object.assign(s,{fn:1})));return}if(Array.isArray(x)){x.forEach(add);return}if(typeof x=='object')o.push(x)};add(t);return o}
 const ptOf=(map,pt)=>((DB.T.map[map]||{}).points||[]).find(q=>q.id==pt||q.label==pt);

 function run(want){
  const W=want==null?null:new Set([].concat(want).map(x=>typeof x=='number'?'p'+String(x).padStart(2,'0'):String(x)));
  const out=[];const add=(k,p,id,where,msg)=>{if(W&&!W.has(p))return;out.push({k,p:p||'',id:id||'',where:where||'',msg})};
  const B=DB.T.bounty||{},Q=DB.T.quest||{},TT=Track.T;
  const PTS=[];for(const k in DB.T.map)for(const q of DB.T.map[k].points||[])PTS.push([k,q]);
  const work=b=>{const c=b.need&&b.need.cond;return(typeof c=='function'&&/workH\(/.test(c.toString()))||/出力/.test(b.desc||'')};

  /* 1 追蹤點、2 打工 todo */
  for(const id in Q){const b=B[id],p=pOf('quest',id)||pOf('bounty',id)||pOf('track',id),t=TT[id];
   if(t==null){let ok=0;
    if(b&&b.kind=='通緝')ok=[].concat(b.enemy||[]).some(n=>DB.T.npc[n])||!!b.at||PTS.some(([,q])=>typeof q.cond=='string'&&q.cond.includes('bounty:'+id+'='));
    else if(b)ok=PTS.some(([,q])=>typeof q.cond=='string'&&q.cond.includes('bounty:'+id+'='))||!!(b.need&&b.need.kill);
    if(!ok)add('1 追蹤點',p,id,'',`${b?'委託':'任務'}「${Q[id].name||id}」沒有追蹤點（qtrack 沒有 Track.def，也找不到自動追蹤的互動點／通緝犯／要打的怪）`);
    if(b&&b.at&&b.at.map&&!MAP[b.at.map])add('1 追蹤點',p,id,b.at.map,`通緝犯出現的地圖 ${b.at.map} 不存在`);
    if(b&&work(b)&&!ok)add('2 打工 todo',p,id,'',`打工類委託「${b.name}」沒有追蹤點，也就沒有 todo:1`);continue}
   const L=flat(t);if(!L.length&&typeof t!='function')add('1 追蹤點',p,id,'','追蹤規格是空的');
   for(const s of L){if(s.back||s.mob)continue;
    if(s.map&&!MAP[s.map])add('1 追蹤點',p,id,s.map,`追蹤點的地圖 ${s.map} 不存在`);
    if(s.npc&&!DB.T.npc[s.npc])add('1 追蹤點',p,id,'',`追蹤的 NPC ${s.npc} 不存在`);
    if(s.map&&s.pt&&MAP[s.map]&&!ptOf(s.map,s.pt))add('1 追蹤點',p,id,s.map,`追蹤點 pt「${s.pt}」在 ${nm(s.map)} 找不到（互動點的 id 或 label）`);
    const q=s.map&&s.pt&&ptOf(s.map,s.pt);
    if(q&&/^call work\b/.test(q.act||'')&&!s.todo)add('2 打工 todo',p,id,s.map,`追蹤點指到打工點「${q.label}」卻沒寫 todo:1`);
    else if(b&&work(b)&&!s.todo)add('2 打工 todo',p,id,s.map||s.npc||'',`打工類委託「${b.name}」的追蹤點沒寫 todo:1`)}}
  for(const id in TT)if(!Q[id])add('1 追蹤點',pOf('track',id),id,'','qtrack 有這個 id 的追蹤，但沒有這個任務／委託');

  /* 3 灰色？：發委託的 NPC 不該掛灰色？（有存檔時照 track.js 實際算一次；沒開遊戲時只看規格） */
  for(const id in B){const b=B[id],p=pOf('bounty',id),gv=String(b.giver||'').split(/[、，,]/).map(s=>s.trim()).filter(n=>DB.T.npc[n]);if(!gv.length)continue;
   const t=TT[id];if(Array.isArray(t))for(let i=1;i<t.length;i++){const a=[].concat(t[i]||[]);if(a.length==1&&a[0]&&a[0].npc&&gv.includes(a[0].npc))add('3 灰色？',p,id,'',`委託「${b.name}」第 ${i} 階段只指向發委託的 ${a[0].npc}，前一階段時他會掛灰色？`)}
   if(typeof G=='undefined'||!G||!G.quests)continue;
   const keep=G.quests[id],n=Array.isArray(t)?t.length:1;
   try{for(let st=0;st<n;st++){G.quests[id]={s:'進行中',stage:st,from:G.map};Track.fresh();
     for(const g of gv){const w=Track.npcAt(g);if(w&&w.map&&Track.grayOn(w.map).some(x=>x.qid==id&&x.npc==g))add('3 灰色？',p,id,w.map,`委託「${b.name}」進行中（第 ${st} 階段）時，發委託的 ${g} 掛灰色？`)}}}
   finally{if(keep)G.quests[id]=keep;else delete G.quests[id];Track.fresh()}}

  /* 4 寫死天數 */
  const seen=new Set();
  const scan=(p,id,where,txt)=>{if(!txt)return;for(const line of String(txt).split(/\n|\\n/)){for(const[k,RE,OK]of[['4 寫死天數',DAY_RE,DAY_OK],['8 開服天數',DATE_RE,DATE_OK]]){const m=line.match(RE);if(!m)continue;if(OK.some(w=>line.includes(w.t)))continue;const i=line.indexOf(m[0]),sn=line.slice(Math.max(0,i-24),i+24).trim(),key=k+id+'|'+sn;if(seen.has(key))continue;seen.add(key);add(k,p,id,where,`「${m[0]}」：${sn}`)}}};
  const walk=(p,id,where,o,d=0)=>{if(!o||d>4)return;if(typeof o=='string'){scan(p,id,where,o);return}if(typeof o=='function'){scan(p,id,where,strip(o.toString()).match(/'[^'\n]*'|`[^`]*`|"[^"\n]*"/g)?.join('\n'));return}if(typeof o!='object')return;
   for(const k of Object.getOwnPropertyNames(o)){if(k[0]=='_')continue;const ds=Object.getOwnPropertyDescriptor(o,k);if(ds.get)walk(p,id,where,ds.get,d+1);else walk(p,id,where,ds.value,d+1)}};
  for(const id in DB.T.dialog)scan(pOf('dialog',id),id,'對話',strip(DB.T.dialog[id].text||''));
  for(const id in DB.T.event)walk(pOf('event',id),id,'事件／傳聞',DB.T.event[id]);
  for(const id in Q)if(!B[id])walk(pOf('quest',id),id,'任務',{name:Q[id].name,stages:Q[id].stages,desc:Q[id].desc});
  for(const id in B)walk(pOf('bounty',id),id,'委託',{desc:B[id].desc,meet:B[id].meet,where:B[id].where,need:B[id].need&&B[id].need.text});
  for(const id in DB.T.hook)walk(pOf('hook',id),id,'掛勾',DB.T.hook[id]);
  for(const id in DB.T.npc){const n=DB.T.npc[id];walk(pOf('npc',id),id,'NPC',{line:n.line,chat:n.chat,lines:n.lines})}
  /* 其他資料（物品說明、商店、打工、地圖互動點、勢力……）也掃一遍 */
  for(const cat in DB.T){if(/^(dialog|event|quest|bounty|hook|npc)$/.test(cat))continue;const T=DB.T[cat];if(!T||typeof T!='object')continue;for(const id in T)walk(pOf(cat,id),id,cat,T[id])}

  /* 5 重複的店、裝飾房子畫成店 */
  const C={};const put=(city,type,place,p)=>{if(!city||!type)return;const k=city+'|'+type;(C[k]=C[k]||{city,type,L:[],p:new Set()});if(!C[k].L.includes(place))C[k].L.push(place);if(p)C[k].p.add(p)};
  for(const q of TDGEN.inners()){const[k,,kind,o={}]=q;if(o.hidden||!MAP[k])continue;if(/^(洞|水洞|冰洞|骨洞|焰洞|水底|牢|庫|靜室|禪房|練功|客房|帳房|殿|宅|屋|大堂|林)$/.test(kind))continue;
   const u=String(o.u||'').split(/[；、（(：:]/)[0],ty=shopType(o.n||nm(k),u);if(ty&&MAP[k].par&&shopType(nm(MAP[k].par))==ty)continue;/* 同一間店的樓上、裡間（神兵閣二樓） */put(cityOf(k),ty,(o.n||nm(k))+`（${k}）`,pOf('map',k))}
  for(const k in MAP){const M=MAP[k];for(const s of M.spot||[])put(cityOf(k),shopType(s[2]),`${s[2]}（${k} 的舊地點）`,pOf('map',k));
   for(const q of (DB.T.map[k]||{}).points||[]){const m=String(q.act||'').match(/^shop\s+(\S+)/);if(!m)continue;const S=DB.T.shop[m[1]];if(!S)continue;if(top(k)==null)continue;
    /* 店裡的櫃檯（小地圖本身就是那間店）不另外算 */if(M.par&&shopType(nm(k)))continue;put(cityOf(k),shopType(S.name,q.label),`${S.name}（${k} 的櫃檯）`,pOf('map',k))}}
  for(const k in C){const c=C[k];if(c.L.length>1)for(const p of(c.p.size?c.p:[null]))add('5 重複的店',p,c.city,c.city,`${c.type} ${c.L.length} 間：${c.L.join('、')}`)}
  for(const k in MAP){const t=MAP[k].td;if(!t||!t.objs||t.room)continue;const kd=(TDGEN.inners().find(q=>q[0]==k)||[])[2],bad=t.objs.filter(o=>!o[4]&&SHOPB.has(o[0])&&!(o[0]=='tea'&&kd=='茶攤'));/* 茶攤小地圖的茶棚就是它自己 */
   if(bad.length)add('5 重複的店',pOf('map',k),k,nm(k),`裝飾房子（進不去）畫成店：${bad.map(o=>o[0]).join('、')}`)}

  /* 6 門與地點 */
  for(const k in MAP){const M=MAP[k],t=M.td;if(!t)continue;const p=pOf('map',k),Wd=t.W||40,Hd=t.H||30;
   for(const d of t.doors||[]){const to=d[2];if(!to)continue;if(!MAP[to]){add('6 門與地點',p,k,nm(k),`門「${d[3]||to}」通往不存在的地圖 ${to}`);continue}
    if(t.room||to==M.par||/^(出門|離開|出洞|往上|下船)$/.test(d[3]||'')||/^(潛入|潛出|出水)/.test(d[3]||''))continue;/* 潛水的入口畫成水面，不畫房子 */
    if(!t._tg&&!(SRC._door||[]).some(a=>a[0]==k&&a[1]==to))continue;/* 舊的手工圖：房子畫在 MAP.prop，只查 addDoor 加的門 */
    if((t.objs||[]).some(o=>o[0]=='ship'&&Math.hypot(o[1]-d[0],o[2]-d[1])<7))continue;/* 碼頭上船 */
    const o=(t.objs||[]).find(o=>BLD.has(o[0])&&Math.abs(o[1]-d[0])<.8&&d[1]-o[2]>-.3&&d[1]-o[2]<1.2);
    if(!o){add('6 門與地點',p,k,nm(k),`門「${d[3]||to}」（${d[0].toFixed(1)},${d[1].toFixed(1)}）沒有畫房子，看不出這裡有門`);continue}
    if(o[1]<1||o[1]>Wd-1||o[2]<1||o[2]>Hd-.5)add('6 門與地點',p,k,nm(k),`門「${d[3]||to}」畫在圖外（${o[1].toFixed(1)},${o[2].toFixed(1)}）`);
    const cov=(t.objs||[]).find(x=>x!==o&&BLD.has(x[0])&&!/^(dug|mouth)$/.test(x[0])&&Math.abs(x[1]-o[1])<3&&Math.abs(x[2]-o[2])<1.4&&x[2]>=o[2]-.2);
    if(cov)add('6 門與地點',p,k,nm(k),`門「${d[3]||to}」的房子被另一個 ${cov[0]}${cov[4]?'「'+cov[4]+'」':''} 蓋住`)}
   if(t.skip&&t.pos)for(const i of t.skip){const q=t.pos[i];if(q&&(t.doors||[]).some(d=>Math.abs(d[0]-q[0])<1.5&&Math.abs(d[1]-q[1])<2))add('6 門與地點',p,k,nm(k),`門畫在被 td.skip 藏起來的房子上（prop ${i}）`)}}
  for(const[k,c,p]of SRC._door||[]){if(!MAP[k])add('6 門與地點',p,k,'',`TDGEN.addDoor 的地圖 ${k} 不存在`);if(!MAP[c])add('6 門與地點',p,k,nm(k),`TDGEN.addDoor 的子圖 ${c} 不存在`)}
  for(const k in DB.T.map)if(!MAP[k]&&(DB.T.map[k].points||[]).length)add('6 門與地點',pOf('map',k),k,'',`互動點掛在不存在的地圖 ${k}：${DB.T.map[k].points.map(q=>q.label).join('、')}`);
  for(const id in DB.T.npc){const n=DB.T.npc[id];for(const e of n.sched||[])if(e.map&&!MAP[e.map])add('6 門與地點',pOf('npc',id),id,e.map,`NPC ${n.name||id} 的作息站在不存在的地圖 ${e.map}`)}
  if(typeof TD!='undefined'&&TD.on&&typeof G!='undefined'&&G)try{for(const b of TD.audit())add('6 門與地點',pOf('map',G.map),G.map,nm(G.map),`TD.audit：${b} 走不到`)}catch(e){console.warn('TD.audit',e)}

  /* 7 跳轉 */
  const fxRefs=(p,id,where,fx,labels)=>{if(!fx)return;for(const m of String(fx).matchAll(/(?:^|[;{])\s*goto\s+([^\s;}]+)/g))if(labels&&m[1]!='end'&&labels[m[1]]==null)add('7 跳轉',p,id,where,`goto ${m[1]}：沒有這個標籤`);
   for(const m of String(fx).matchAll(/(?:^|[;{])\s*dialog\s+([^\s;}]+)/g))if(!DB.T.dialog[m[1]])add('7 跳轉',p,id,where,`dialog ${m[1]}：沒有這個對話`);
   for(const m of String(fx).matchAll(/(?:^|[;{])\s*shop\s+([^\s;}]+)/g))if(!DB.T.shop[m[1]])add('7 跳轉',p,id,where,`shop ${m[1]}：沒有這個商店`)};
  for(const id in DB.T.dialog){const d=DB.T.dialog[id],p=pOf('dialog',id);if(typeof d.text!='string')continue;let P;try{P=Dlg.parse(d.text)}catch(e){add('7 跳轉',p,id,'',`對話解析失敗：${e.message}`);continue}
   const go=(to,how)=>{if(to&&to!='end'&&P.labels[to]==null)add('7 跳轉',p,id,'對話',`${how} -> ${to}：沒有這個標籤`)};
   for(const c of P.L){if(c.k=='opt'){go(c.go,'選項「'+c.t+'」');fxRefs(p,id,'對話',c.fx,P.labels)}else if(c.k=='go')go(c.to,'');else if(c.k=='if')go(c.to,'@if '+c.cond);else if(c.k=='fx')fxRefs(p,id,'對話',c.fx,P.labels)}}
  for(const[k,q]of PTS){const a=q.act;if(typeof a!='string')continue;if(/^[^\s;]+$/.test(a)&&!DB.T.dialog[a]&&!/^(sleep|end)$/.test(a))add('7 跳轉',pOf('map',k),k,nm(k),`互動點「${q.label}」的 act ${a} 不是效果也不是對話`);else fxRefs(pOf('map',k),k,nm(k),a)}
  for(const id in DB.T.npc){const n=DB.T.npc[id];if(n.talk&&typeof n.talk=='string'&&!DB.T.dialog[n.talk])add('7 跳轉',pOf('npc',id),id,'',`NPC ${n.name||id} 的對話 ${n.talk} 不存在`)}
  for(const id in DB.T.faction){const f=DB.T.faction[id],g=f.guide;if(!g||!g.paths)continue;let P=[];try{P=typeof g.paths=='function'?g.paths((f.enroll||[])[0]):g.paths}catch(e){continue}
   const ds=[f.joinDialog].concat(Object.values(f.enrollDlg||{})).filter(Boolean).map(x=>DB.T.dialog[x]).filter(Boolean),labels=ds.map(d=>Dlg.parse(d.text).labels);
   for(const q of P||[])if(q&&q.at&&!labels.some(l=>l[q.at]!=null))add('7 跳轉',pOf('faction',id),id,'',`入門路「${q.t}」的 at:'${q.at}'（ctx.at）在 ${[f.joinDialog].concat(Object.values(f.enrollDlg||{})).join('／')} 找不到`)}

  /* 輸出 */
  const K=['1 追蹤點','2 打工 todo','3 灰色？','4 寫死天數','5 重複的店','6 門與地點','7 跳轉','8 開服天數'];
  console.log(`%c自動檢查 Audit（${W?[...W].join('、'):'全部已載入'}）：共 ${out.length} 筆`,'font-weight:bold');
  for(const k of K){const a=out.filter(x=>x.k==k);console.log(`${k}：${a.length} 筆`+(a.length?'\n'+a.slice(0,10).map(x=>`　${x.id}${x.where?'（'+x.where+'）':''}：${x.msg}`).join('\n')+(a.length>10?`\n　……還有 ${a.length-10} 筆`:''):''))}
  if(out.length)console.table(out);
  return out}
 return{run,SRC,DAY_OK,DATE_OK,CITY,shopType}})();
