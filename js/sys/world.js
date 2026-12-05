'use strict';
/* ═══ 世界狀態 World ═══（設計書 22.2、15、24）
   旗標 G.flags、好感 G.fav、NPC 記憶 G.mem、NPC 狀態 G.npcs、城市狀態 G.city、勢力狀態 G.factions、名聲 G.p.fame。
   NPC 的作息由 DB.npc 的 sched 決定；G.npcs[id] 可以覆蓋（死亡、搬家）。 */
const World=(()=>{
 /* ── 旗標 ── */
 const flag=k=>G.flags[k];
 /* 同義旗標：楊凌死亡有兩種寫法（flag:楊凌死、flag:楊凌=死），寫哪一個都會同步另一個 */
 function raw(k,v){if(v===undefined)delete G.flags[k];else G.flags[k]=v}
 function set(k,v){raw(k,v);
  if(k=='楊凌死')raw('楊凌',v?'死':undefined);
  else if(k=='楊凌'){if(v=='死')raw('楊凌死',1);else if(G.flags.楊凌死)raw('楊凌死',undefined)}
  Ex.dirty()}
 /* ── 好感（24.1）── */
 const fav=id=>G.fav[id]||0;
 function addFav(id,n){const v=Math.max(0,Math.min(100,fav(id)+n));G.fav[id]=v;mem(id,'見過');if(n)UI.toast(`${npcName(id)} 好感 ${n>0?'+':''}${n}（${favStage(id)}）`,n>0?'gold':'')}
 const STG=['相識','熟絡','曖昧','心動','戀人'];
 function favStage(id){const v=fav(id),i=Math.min(4,Math.floor(v/20)),n=DB.T.npc[id];if(!(n&&n.romance))return STG[Math.min(1,i)];return STG[i]}
 /* ── NPC 記憶（15.6）── */
 function mem(id,txt){const L=G.mem[id]||(G.mem[id]=[]);if(txt&&!L.includes(txt))L.push(txt)}
 const remembers=(id,txt)=>(G.mem[id]||[]).includes(txt);
 /* ── NPC 狀態：dead／alive／move 地圖 x ── */
 function npcSet(id,op,arg){const s=G.npcs[id]||(G.npcs[id]={});if(op=='dead')s.dead=1;else if(op=='alive')delete s.dead;else if(op=='move'){const[m,x]=arg.split(/\s+/);s.at={map:m,x:+x||null}}else if(op=='home')delete s.at;Ex.dirty()}
 const npcName=id=>(DB.T.npc[id]||{}).name||id;
 /* 現在這個 NPC 在哪：{map,x,at:[tx,ty]} 或 null */
 /* 作息（使用者 2026-12-06 定案）：白天上班的人至少 5～21 點醒著、找得到。睡覺的時段（不帶條件、隱藏）被壓到 21～5 點，
    原本 5 點後才起床的提早到 5 點（照起床後第一個去處），21 點前就睡的延到 21 點（照睡前最後一個去處）；本來就更晚睡的照舊。
    夜裡才出現的人（凌晨 2 點看得到）、只靠劇情條件出現的人、白天（8～17 點）都不露面的人不改。第一次查詢時算好，存在 n._sched。 */
 function wake(n){if(n._sched&&n._src===n.sched)return n._sched;const S=n.sched||[];n._src=n.sched;const inH=(e,h)=>{const[a,b]=e.h||[0,24];return a<=b?h>=a&&h<b:h>=a||h<b};
  const def=h=>S.find(e=>!e.cond&&inH(e,h))||null,hm=[];for(let h=0;h<24;h++)hm[h]=def(h);
  const vis=e=>e&&!e.hide,night=hm[2];
  if(!night||!night.hide||![8,9,10,11,12,13,14,15,16].some(h=>vis(hm[h])))return n._sched=S;
  let wk=2;while(!vis(hm[wk%24])&&wk<26)wk++;wk%=24;
  const nw=hm.slice();for(let h=5;h<21;h++)if(hm[h]&&hm[h].hide)nw[h]=h<wk?hm[wk]:nw[h-1];
  for(let h=21;h<24;h++)if(!vis(hm[h])&&hm[h]!==null)nw[h]=night;for(let h=0;h<5;h++)if(!vis(hm[h])&&hm[h]!==null)nw[h]=night;
  const seg=[];for(let i=0;i<24;i++){const h=(5+i)%24,e=nw[h];const l=seg[seg.length-1];if(l&&l.e===e)l.n++;else seg.push({e,a:h,n:1})}
  const out=seg.filter(q=>q.e).map(q=>Object.assign({},q.e,{h:q.n>=24?[0,24]:[q.a,(q.a+q.n)%24||24]}));
  const at=S.findIndex(e=>!e.cond);const r=[];S.forEach((e,i)=>{if(i==at)r.push(...out);if(e.cond)r.push(e)});return n._sched=r}
 function where(id){const n=DB.T.npc[id],s=G.npcs[id]||{};if(!n||s.dead)return null;if(n.cond&&!Cond.ok(n.cond))return null;if(s.at)return s.at;const h=Clock.hour();for(const e of wake(n)){const[a,b]=e.h||[0,24];if(a<=b?h>=a&&h<b:h>=a||h<b){if(e.cond&&!Cond.ok(e.cond))continue;return e.hide?null:e}}return n.at||null}
 function npcsOn(map){const o=[];for(const id in DB.T.npc){const w=where(id);if(w&&w.map==map)o.push([id,w])}return o}
 /* ── 名聲（15.1）：城→州府→省府→全國，每天把超過 30 的部分的一成往上傳（自訂）── */
 function layerOf(place){const p=DB.T.place[place];return p?p.layer:'城'}
 function fameOf(place){const f=G.p.fame,l=layerOf(place);if(l=='全國')return f.全國||0;return(f[l]||{})[place]||0}
 function addFame(place,n,why){const f=G.p.fame,l=layerOf(place);if(l=='全國')f.全國=(f.全國||0)+n;else{f[l]=f[l]||{};f[l][place]=(f[l][place]||0)+n}if(why){f.known=f.known||[];f.known.unshift({place,why,day:G.cal.day});f.known=f.known.slice(0,12)}UI.toast(`${place} 名聲 ${n>0?'+':''}${n}`)}
 function spreadFame(){const f=G.p.fame;for(const l of['城','州府','省府']){for(const pl in f[l]||{}){const v=f[l][pl],up=(DB.T.place[pl]||{}).up;if(v<=30)continue;const d=Math.max(1,Math.round((v-30)*.1));if(up){const ul=layerOf(up);if(ul=='全國'){f.全國=Math.min(v,(f.全國||0)+d)}else{f[ul]=f[ul]||{};f[ul][up]=Math.min(v,(f[ul][up]||0)+d)}}else f.全國=Math.min(v,(f.全國||0)+d)}}}
 /* ── 時間掛勾 ── */
 let lastH=-1;
 function hourly(day,hr){if(App.mode=='game')Ex.dirty()}
 function newDay(day){spreadFame()}
 return{flag,set,fav,addFav,favStage,STG,mem,remembers,npcSet,npcName,where,wake,npcsOn,fameOf,addFame,layerOf,hourly,newDay}})();
