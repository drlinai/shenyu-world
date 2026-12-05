'use strict';
/* ═══ 靈寵 Pet ═══（設計書 18.3；第 1 期 1.9「靈寵卵」、P1E05 小白）
   本期範圍：拿到卵（綁定）→ 幾天後孵化 → 取名 → 出現在面板、吃掉卵殼 → 跟著你走。還不能戰鬥、不會成長。
   種類：DB.pet({id:'小白',kind:'大母赤金螳',egg:'大母赤金螳卵',hatch:3（帶在身上幾天孵化）,look:{beast:'mantis',col:'#ece6d6',s:.42},
                str,agi,spi（孵化時的三項）,skills:'尋金、夜視、看守（之後的期數開放）',desc})
   效果：pet egg 小白（給卵；名字要先用 DB.pet 登記，沒登記也能用，照預設）／ pet hatch（馬上孵化，劇情用）／ pet name 新名字
   條件：pet（有孵出來的靈寵）、pet:小白（拿到這隻，卵也算）
   存檔：G.pet={id,name,kind,egg:1|0,got,hatch,lv,str,agi,spi}；副職業寫在 G.p.sub（馴獸師）和旗標 副職業=馴獸師 */
DB.T.pet={};DB.pet=o=>{DB.T.pet[o.id]=o;return o};
const Pet=(()=>{
 const esc=s=>UI.esc(s==null?'':s);
 const def=id=>Object.assign({kind:'靈獸',egg:'靈獸卵',hatch:3,look:{beast:'mantis',col:'#ece6d6',s:.42},str:3,agi:5,spi:3},DB.T.pet[id]||{});
 async function egg(id){if(!id){console.warn('pet egg 要寫名字');return}if(G.pet&&!G.pet.gone){UI.toast('你已經有一隻靈寵了');return}const d=def(id);
  G.pet={id,name:id,kind:d.kind,egg:1,got:G.cal.day,hatch:G.cal.day+d.hatch,lv:1,str:d.str,agi:d.agi,spi:d.spi};
  await UI.ask('系統',`<p class="systx">獲得：${esc(d.egg)}</p><p class="systx">是否綁定？</p><p class="mut">卵已經和你綁定，只有你能孵化。帶在身上約 ${d.hatch} 天會孵出來。</p>`,[['綁定',1]]);UI.hud()}
 let hatching=false;
 async function hatch(){const p=G.pet;if(!p||!p.egg||hatching)return;hatching=true;try{const d=def(p.id);
  Snd.play('level');await UI.ask('孵化',`<p>懷裡的${esc(d.egg)}一陣發燙，殼上裂開一道細縫……</p><p>一隻${esc(d.kind)}的幼崽鑽了出來，歪著頭看你。</p>`,[['……',1]]);
  const n=await nameBox(p.name);p.name=n||p.name;p.egg=0;p.born=G.cal.day;G.p.sub=G.p.sub||'馴獸師';World.set('副職業','馴獸師');World.set('靈寵:'+p.id,p.name);
  await UI.ask('系統',`<p class="systx">靈寵「${esc(p.name)}」出現在你的面板上。</p><p>${esc(p.name)}把地上的卵殼啃得一乾二淨，爬到你腳邊。</p><p class="mut">副職業：馴獸師（排行榜不顯示）。${esc(d.skills||'能力之後的期數開放。')}</p>`,[['好',1]]);UI.hud();Ex.dirty()}finally{hatching=false}}
 function nameBox(def0){return new Promise(r=>{const b=UI.box('取名',`<p>替牠取個名字（1～4 個字）。</p>`);const i=document.createElement('input');i.maxLength=4;i.value=def0||'';i.setAttribute('aria-label','靈寵名字');i.style.cssText='font-size:20px;width:10em;margin:8px 0';const y=document.createElement('button');y.className='btn red';y.textContent='就叫這個';y.onclick=()=>{const v=i.value.trim();if(!v){UI.toast('名字不能空白');return}document.getElementById('pickbox').hidden=true;r(v)};b.append(i,y);setTimeout(()=>i.focus(),50)})}
 /* 帶在身上的天數到了就孵化（等沒有對話、戰鬥時） */
 setInterval(()=>{if(!G||!G.pet||!G.pet.egg||App.mode!='game'||BV.active||UI.modal()||Ex.busy||Ev.running)return;if(G.cal.day>=G.pet.hatch)hatch()},1500);
 /* ── 跟著你走：每一幀補一個沒有互動的精靈到地圖上，慢慢跟在身後 ── */
 let spr=null,last=0;
 function follow(t){requestAnimationFrame(follow);const dt=Math.min(60,t-last);last=t;try{
  if(!G||!G.pet||G.pet.egg||App.mode!='game'||!Ex.map||!Ex.map.td){spr=null;return}
  const sp=Ex.sp;if(!spr||spr.name!=G.pet.name){spr={id:'pet',pet:1,look:def(G.pet.id).look,sk:'_pet',label:G.pet.name,name:G.pet.name,X:G.px-40,Y:G.py+10,ph:0}}
  if(!sp.includes(spr)){if(Math.hypot(spr.X-G.px,spr.Y-G.py)>260){spr.X=G.px-40;spr.Y=G.py+10}sp.push(spr)}
  const d=TD.dir,o={d:[-30,-30],u:[30,30],l:[44,6],r:[-44,6]}[d]||[-40,8];const tx=G.px+o[0],ty=G.py+o[1];const k=Math.min(1,dt*.006);
  const dx=tx-spr.X,dy=ty-spr.Y,m=Math.hypot(dx,dy);spr.tx=m>6?1:null;spr.wf=dx<0?-1:1;if(m>4){spr.X+=dx*k;spr.Y+=dy*k}
  if(m>320){spr.X=tx;spr.Y=ty}}catch(e){}}
 requestAnimationFrame(follow);
 /* ── 角色分頁 ── */
 setTimeout(()=>{if(UI.addChar)UI.addChar(b=>{const p=G.pet;if(!p||p.gone)return;const d=def(p.id);const h=document.createElement('h3');h.textContent='靈寵';b.append(h);const c=document.createElement('div');c.className='card';
  c.innerHTML=p.egg?`<b>${esc(d.egg)}</b>　<span class="mut">已綁定</span><small>${G.cal.day>=p.hatch?'快孵出來了。':`還要約 ${p.hatch-G.cal.day} 天孵化。`}</small>`
   :`<b>${esc(p.name)}</b>　<span class="mut">${esc(d.kind)}・${p.lv} 級・跟著你</span><small>力量 ${p.str}　敏捷 ${p.agi}　精神 ${p.spi}</small><small class="mut">${esc(d.desc||'')}${d.skills?'　能力：'+esc(d.skills):''}　副職業：馴獸師（排行榜不顯示）</small>`;b.append(c)})},0);
 Fx.add('pet',async(arg,A)=>{const op=A[0];if(op=='egg')return egg(A[1]);if(op=='hatch'){if(G.pet&&G.pet.egg){G.pet.hatch=G.cal.day;return hatch()}return}if(op=='name'){if(G.pet&&A[1]){G.pet.name=A[1];UI.toast('靈寵改名：'+A[1])}return}console.warn('看不懂的 pet：'+arg)});
 Cond.add(/^pet$/,()=>!!(G.pet&&!G.pet.egg&&!G.pet.gone));
 Cond.add(/^pet:(.+)$/,m=>!!(G.pet&&G.pet.id==m[1]&&!G.pet.gone));
 return{egg,hatch,def}})();
