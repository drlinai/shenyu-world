'use strict';
/* ═══ 鍛造 Forge ═══（設計書 18.2；第 1 期 1.9「裝備鍛造」、P1Q14）
   鋪子：DB.smithy({id:'鐵牛',name:'鐵牛鐵匠鋪',npc:'鐵牛',open:'hour:7-20',closed:'打烊了'})
   配方：DB.recipe({id,name,at:['鐵牛'],need:{物品id:數量},money:工錢（文）,out:{物品id:數量},days:工期（天，0＝當場）,
                   rate:成功率 0～1 或 (次數)=>機率（失敗＝材料沒了，工錢照收）,cond:條件,desc,time:當場打要花的遊戲分鐘})
   效果：forge 鋪子id　打開鍛造介面（下訂、取貨都在這裡）
   存檔：G.forge={orders:[{r,at,ready}],n:{配方id:做過幾次}} */
DB.T.recipe={};DB.T.smithy={};
DB.recipe=o=>{if(DB.T.recipe[o.id])console.warn('DB.recipe 重複 id：'+o.id);DB.T.recipe[o.id]=o;return o};
DB.smithy=o=>{DB.T.smithy[o.id]=Object.assign(DB.T.smithy[o.id]||{},o);return o};
const Forge=(()=>{
 const F=()=>G.forge||(G.forge={orders:[],n:{}});
 const esc=s=>UI.esc(s==null?'':s);
 const nm=k=>{const it=DB.T.item[k];return it?it.name:k};
 const unit=k=>(DB.T.item[k]||{}).unit||'';
 const list=o=>Object.entries(o||{}).map(([k,n])=>`${nm(k)} ${n}${unit(k)}`).join('、');
 const times=id=>F().n[id]||0;
 const rateOf=r=>r.rate==null?1:typeof r.rate=='function'?r.rate(times(r.id)):r.rate;
 function lack(r){const L=[];for(const k in r.need||{})if(Inv.count(k)<r.need[k])L.push(`${nm(k)} ${Inv.count(k)}／${r.need[k]}${unit(k)}`);if(r.money&&G.p.money<r.money)L.push('工錢不夠');return L}
 function pay(r){for(const k in r.need||{})Inv.take(k,r.need[k]);if(r.money)Pl.money(-r.money)}
 function give(r){for(const k in r.out||{})Inv.give(k,r.out[k],true);F().n[r.id]=times(r.id)+1;Snd.play('level')}
 async function make(r,at){if(lack(r).length)return;const sm=DB.T.smithy[at]||{};
  const ok=await UI.ask('鍛造',`<p>打造「${esc(r.name)}」？</p><p class="mut">材料：${esc(list(r.need)||'無')}${r.money?'　工錢：'+Pl.fmtMoney(r.money):''}${r.days?`　工期 ${r.days} 天`:''}${rateOf(r)<1?`　成功率約 ${Math.round(rateOf(r)*100)}%`:''}</p>`,[['打造',1],['算了',0]]);if(!ok)return;
  pay(r);if(r.days){F().orders.push({r:r.id,at,ready:G.cal.day+r.days});UI.toast(`${sm.name||at}收下了材料，第 ${G.cal.day+r.days} 天來取「${r.name}」`,'gold');return}
  if(r.time)Clock.advance(r.time,'鍛造');Snd.play('pick');
  if(Math.random()<rateOf(r)){give(r);await UI.ask('鍛造',`<p>火候正好。得到：${esc(list(r.out))}</p>`,[['好',1]])}
  else{F().n[r.id]=times(r.id)+1;await UI.ask('鍛造',`<p>火候差了一點，材料燒成了廢渣……</p><p class="mut">熟練了一些，下次比較有把握。</p>`,[['唉',1]])}}
 function open(at){return new Promise(res=>{const sm=DB.T.smithy[at]?UI.hours5(DB.T.smithy[at]):{id:at,name:at};if(sm.open&&!Cond.ok(sm.open)){UI.toast(sm.closed||'鋪子打烊了');res();return}
  const draw=()=>{const b=UI.box(esc(sm.name||at),`<p>身上 <b>${Pl.fmtMoney(G.p.money)}</b></p>`);const add=(h,btn)=>{const c=document.createElement('div');c.className='card';c.innerHTML=h;if(btn){const x=document.createElement('button');x.className='btn sm '+(btn[2]?'ln':'red');x.textContent=btn[0];x.disabled=!!btn[2];x.onclick=async()=>{await btn[1]();draw()};c.append(x)}b.append(c)};
   /* 改裝備（使用者 2026-12-11，js/sys/gearx.js） */if(typeof GearX!='undefined')add('<b>改裝備</b>　<span class="mut">拆解、洗詞綴、升品質、注靈</span>',['改裝備',()=>GearX.refine(at)]);
   /* 取貨 */
   for(const o of F().orders.filter(o=>o.at==at)){const r=DB.T.recipe[o.r];if(!r)continue;const left=o.ready-G.cal.day;add(`<b>訂單：${esc(r.name)}</b>　<span class="mut">${left>0?`還要 ${left} 天（第 ${o.ready} 天取貨）`:'可以取貨了'}</span>`,['取貨',async()=>{F().orders.splice(F().orders.indexOf(o),1);give(r);await UI.ask('取貨',`<p>${esc(sm.name||at)}把東西交給你：${esc(list(r.out))}</p>`,[['好',1]])},left>0])}
   const R=Object.values(DB.T.recipe).filter(r=>[].concat(r.at||[]).includes(at)&&(!r.cond||Cond.ok(r.cond)||r.show));
   if(!R.length)b.append(Object.assign(document.createElement('p'),{className:'mut',textContent:'這裡沒有能打的東西。'}));
   for(const r of R){const L=lack(r),cnd=r.cond&&!Cond.ok(r.cond);const rt=rateOf(r);
    add(`<b>${esc(r.name)}</b>　<span class="mut">${r.money?Pl.fmtMoney(r.money):'不收工錢'}${r.days?`・工期 ${r.days} 天`:'・當場打'}${rt<1?`・成功率 ${Math.round(rt*100)}%`:''}</span><small>材料：${esc(list(r.need)||'無')}　→　${esc(list(r.out))}</small>${r.desc?`<small class="mut">${esc(r.desc)}</small>`:''}${L.length?`<small class="mut">還缺：${esc(L.join('、'))}</small>`:''}${cnd&&r.condText?`<small class="mut">${esc(r.condText)}</small>`:''}`,
     ['打造',()=>make(r,at),L.length||cnd])}
   const x=document.createElement('button');x.className='btn ln';x.textContent='離開';x.onclick=()=>{document.getElementById('pickbox').hidden=true;res()};b.append(x)};
  draw()})}
 Fx.add('forge',arg=>open(String(arg).trim()));
 return{open,times}})();
