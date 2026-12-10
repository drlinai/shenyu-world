'use strict';
/* ═══ 交通 Travel ═══（設計書 1.9、第 12 章）
   步行、騎馬：自己走地圖（騎馬在戶外畫面上快兩倍；室內、礦洞、DB.map 寫 noRide 的地方會自動下馬）。
   馬車、商隊、船：到車馬行或碼頭選目的地、付錢，瞬間到達，不花遊戲時間。
   資料寫在 data/pNN/travel.js：
   DB.station({id,name,map,x（演出線位置）或 at:[格x,格y],kinds:['車','商','船'],pos:[東西里,南北里（北為負）],caravan:'礦幫'|'藥幫'（商隊屬哪個勢力，成員免費）,cond（開放條件）,region（世界圖上的區名）})
   價錢：馬車 1.5 文／里（最少 30 文）；商隊 0.6 文／里，只在辰時到午時（6–12 點）出發，勢力成員坐自家商隊免費；船 1 文／里（最少 20 文）。
   馬：G.p.horse={own:1} 或 {rent:到第幾天為止}；G.p.mount＝騎在馬上。
   效果（對話裡 call）：travel 站id、buyHorse [價錢文]、rentHorse [每天文] [天數]、ride（上馬／下馬） */
const Travel=(()=>{
 const PRICE={車:[1.5,30],商:[.6,10],船:[1,20]};
 const KN={車:'馬車',商:'商隊',船:'坐船'};
 const S=id=>DB.T.station[id];
 const all=()=>Object.values(DB.T.station);
 const dist=(a,b)=>Math.round(Math.hypot(a.pos[0]-b.pos[0],a.pos[1]-b.pos[1])*1.15);  /* 路不是直的，多算一成五 */
 const ok=s=>!s.cond||Cond.ok(s.cond);
 /* 礦幫、藥幫成員從自家車馬行坐商隊免費（目的地都是驛車點，所以只看出發站） */
 function price(k,a,b){const[r,min]=PRICE[k];let p=Math.max(min,Math.round(dist(a,b)*r));if(k=='商'&&a.caravan&&typeof Fac!='undefined'&&Fac.member(a.caravan))p=0;return p}
 /* 馬車、商隊的目的地只列驛車點（data/p02/yiche.js，使用者 2026-12-07）；船照舊只在碼頭之間 */
 function dests(a,k){return all().filter(b=>b.id!=a.id&&ok(b)&&(b.kinds||[]).includes(k)&&MAP[b.map]&&(k=='船'||b.yiche))}
 /* ── 車馬行／碼頭選單 ── */
 /* 不能坐車的情況（使用者 2026-12-10：押車要自己走）：Travel.block(()=>'原因'|'')，回傳字串就擋下並提示 */
 const BLK=[];const block=f=>BLK.push(f);const blocked=()=>{for(const f of BLK){try{const m=f();if(m)return m}catch(e){}}return''};
 async function menu(id){const a=S(id);if(!a){console.warn('沒有車站 '+id);return}{const m=blocked();if(m){UI.toast(m);return}}
  const K=(a.kinds||[]).filter(k=>k!='馬');let k=K[0];
  /* 使用者 2026-12-08：馬車、商隊一樣快，寫實際差別；商隊時段外灰掉 */const off=q=>q=='商'&&(Clock.hour()<6||Clock.hour()>=12);
  if(K.length>1){k=await UI.choose(a.name,K.map(q=>[KN[q]+(q=='商'?'<small>只在'+Clock.at(6)+'～'+Clock.at(12)+'發車，比馬車便宜'+(a.caravan?'；'+a.caravan+'的人免費':'')+(off(q)?'　現在沒有車':'')+'</small>':q=='車'?'<small>一里一文半，隨時發車</small>':''),q,off(q)]));if(!k)return}
  if(k=='商'){const h=Clock.hour();if(h<6||h>=12){UI.toast(`商隊每天${Clock.at(6)}～${Clock.at(12)}出發，現在沒有車`);return}}
  /* 照遠近排；同一座城裡的寫「同城」 */const L=dests(a,k).map(b=>({b,d:dist(a,b)})).sort((x,y)=>x.d-y.d).map(({b,d})=>{const p=price(k,a,b);return[`${b.name}<small>${d<1?'同城':'約 '+d+' 里'}　${p?Pl.fmtMoney(p):'免費（自家商隊）'}${G.p.money<p?'　錢不夠':''}</small>`,b.id,G.p.money<p]});
  if(!L.length){UI.toast('這裡沒有車到別處');return}
  const t=await UI.choose(`${a.name}・${KN[k]}　身上 ${Pl.fmtMoney(G.p.money)}`,L);if(!t)return;go(k,a,S(t))}
 async function go(k,a,b){{const m=blocked();if(m){UI.toast(m);return}}const p=price(k,a,b);if(G.p.money<p){UI.toast('錢不夠');return}G.p.money-=p;G.p.mount=0;G.stats.travel=(G.stats.travel||0)+1;
  UI.toast(`${KN[k]}：${a.name} → ${b.name}${p?'，付了 '+Pl.fmtMoney(p):''}`,'gold');Snd.play(k=='船'?'page':'step');
  await Ex.fade(()=>{const M=MAP[b.map];if(b.at)Ex.enter(b.map,0,false,[b.at[0]*TS,b.at[1]*TS]);else Ex.enter(b.map,b.x==null?(M.td.in0==null?150:M.td.in0):b.x)});
  World.set('到過:'+b.id,1);DB.emit('travel',k,a.id,b.id);btn()}
 const TS=48;
 /* ── 馬 ── */
 const hasHorse=()=>{const h=G&&G.p.horse;if(!h)return false;if(h.own)return true;if(h.rent&&h.rent>=G.cal.day)return true;return false};
 const mounted=()=>!!(G&&G.p.mount&&hasHorse());
 function ride(){if(!hasHorse()){UI.toast('你沒有馬。車馬行可以買馬，驛站、馬廄可以租馬');return}const M=MAP[G.map];const md=DB.T.map[G.map]||{};
  if(!G.p.mount&&M&&M.td&&(M.td.room||M.td.dark||md.cave||md.noRide)){UI.toast('這裡不能騎馬');return}G.p.mount=G.p.mount?0:1;UI.toast(G.p.mount?'上馬（戶外移動速度 ×2）':'下馬');Snd.play('step');btn()}
 async function buyHorse(cost=5000){if(G.p.horse&&G.p.horse.own){UI.toast('你已經有一匹馬了');return}
  const c=await UI.ask('買馬',`<p>一匹溫順的黃驃馬，${Pl.fmtMoney(cost)}。</p><p class="mut">有了馬，在戶外按「騎馬」按鈕或 R 鍵上馬，移動快兩倍；進屋、下礦洞會自動下馬。馬車、商隊、坐船時馬寄放在車馬行，到了就在身邊。</p>`,[['買下',1],['算了',0]]);
  if(!c)return;if(G.p.money<cost){UI.toast('錢不夠');return}G.p.money-=cost;G.p.horse={own:1,name:'黃驃馬'};G.p.mount=0;UI.sysPop('得到一匹馬','黃驃馬。按 R 或右上角「騎馬」上馬');btn();UI.hud()}
 async function rentHorse(per=100,days){if(G.p.horse&&G.p.horse.own){UI.toast('你已經有自己的馬了');return}
  const n=days?+days:await UI.choose(`租馬　每天 ${Pl.fmtMoney(per)}`,[[`一天（${Pl.fmtMoney(per)}）`,1],[`三天（${Pl.fmtMoney(per*3)}）`,3],[`十天（${Pl.fmtMoney(per*10)}）`,10]]);if(!n)return;
  const cost=per*n;if(G.p.money<cost){UI.toast('錢不夠');return}G.p.money-=cost;const base=hasHorse()&&G.p.horse.rent?G.p.horse.rent:G.cal.day-1;G.p.horse={rent:base+n,name:'驛馬'};UI.toast(`租了驛馬，到第 ${base+n} 天為止`,'gold');btn();UI.hud()}
 DB.on('day',()=>{if(!G||!G.p.horse||G.p.horse.own)return;if(!hasHorse()){G.p.horse=null;G.p.mount=0;UI.sysQueue('租馬到期','租的驛馬到期了，驛站的人把馬牽了回去。');btn()}});
 DB.on('enter',id=>{if(!G||!G.p.mount)return;const M=MAP[id],md=DB.T.map[id]||{};if(M&&M.td&&(M.td.room||M.td.dark||md.cave||md.noRide)){G.p.mount=0;UI.toast('下馬，把馬拴在外頭')}btn()});
 /* 右上角的騎馬按鈕 */
 let B=null;function btn(){if(!B){const r=document.getElementById('hright');if(!r)return;B=document.createElement('button');B.id='hride';B.textContent='騎馬';B.style.cssText='display:block;margin-top:6px;padding:4px 10px;font:700 15px serif;border-radius:8px;border:2px solid #6b4a25;background:#f3e3bf;color:#4b3115;cursor:pointer';B.onclick=e=>{e.stopPropagation();ride()};r.append(B)}
  B.hidden=!(G&&hasHorse());B.textContent=mounted()?'下馬 R':'騎馬 R';B.style.background=mounted()?'#e0b860':'#f3e3bf'}
 document.addEventListener('keydown',e=>{if((e.key=='r'||e.key=='R')&&typeof App!='undefined'&&App.mode=='game'&&G&&!UI.modal()&&!Ex.busy&&hasHorse())ride()});
 /* ── 世界圖（地圖分頁下方）：各站的相對位置 ── */
 function worldMap(b){const L=all().filter(s=>s.pos&&ok(s));if(!L.length)return;const h=document.createElement('h3');h.textContent='長河州一帶（驛車、碼頭）';b.append(h);
  /* 四邊留固定的像素邊（代理回報 2026-12-08：最上面的名字被上緣切掉） */const W=560,H=420,PD=34,xs=L.map(s=>s.pos[0]),ys=L.map(s=>s.pos[1]),x0=Math.min(...xs),x1=Math.max(...xs)+1,y0=Math.min(...ys),y1=Math.max(...ys)+1,k=Math.min((W-PD*2)/(x1-x0),(H-PD*2)/(y1-y0));
  const c=document.createElement('canvas');c.width=W;c.height=H;c.style.cssText='width:100%;max-width:560px;background:#efe2c2;border-radius:8px;display:block';const x=c.getContext('2d');const P=s=>[(s.pos[0]-x0)*k+(W-(x1-x0)*k)/2,(s.pos[1]-y0)*k+(H-(y1-y0)*k)/2];
  /* 驛車點彼此都通，馬車、商隊的線不畫（會滿版）；只畫船線 */const seen=new Set();x.lineWidth=2;for(const a of L)for(const kk of a.kinds||[]){if(kk!='船')continue;for(const q of dests(a,kk)){const key=[a.id,q.id].sort().join('|')+kk;if(seen.has(key))continue;seen.add(key);const[p1,q1]=P(a),[p2,q2]=P(q);x.strokeStyle=kk=='船'?'#4a86b5':kk=='商'?'#a07a3a':'#8a6a4a';x.setLineDash(kk=='船'?[6,4]:kk=='商'?[2,4]:[]);x.beginPath();x.moveTo(p1,q1);x.lineTo(p2,q2);x.stroke()}}
  x.setLineDash([]);const here=all().filter(s=>s.map==G.map).map(s=>s.id);const done=new Set();
  /* 名字錯開放（代理回報 2026-12-08：雲紋省府、文昌鎮、觀星書院疊在一起）：先畫點，再替每個名字挑上、下、右、左裡第一個不跟別的名字、點重疊的位置 */
  const grp={};for(const s of L){const[p,q]=P(s);const nm=s.region||s.name;const g=grp[nm]||(grp[nm]={p:0,q:0,n:0,h:0});g.p+=p;g.q+=q;g.n++;if(here.includes(s.id))g.h=1}/* 同一個地方的幾個車站只畫一個點、一個名字（放在平均位置） */
  const pts=Object.entries(grp).map(([nm,g])=>[g.p/g.n,g.q/g.n,nm,g.h]);for(const[p,q,,h]of pts){x.fillStyle=h?'#c02a1a':'#5a3a1a';x.beginPath();x.arc(p,q,6,0,7);x.fill()}
  x.font='700 14px serif';x.textAlign='center';x.textBaseline='alphabetic';const box=[];for(const[p,q]of pts)box.push([p-6,q-6,p+6,q+6]);
  const ov=r=>box.reduce((a,b)=>a+Math.max(0,Math.min(r[2],b[2])-Math.max(r[0],b[0]))*Math.max(0,Math.min(r[3],b[3])-Math.max(r[1],b[1])),0)+(r[0]<2||r[2]>W-2||r[1]<2||r[3]>H-2?1e6:0);
  for(const[p,q,nm]of pts){const w=x.measureText(nm).width,hh=15;const C=[[p,q-10],[p,q+22],[p+10+w/2,q+5],[p-10-w/2,q+5],[p+8+w/2,q-9],[p-8-w/2,q-9],[p+8+w/2,q+19],[p-8-w/2,q+19],[p,q-26],[p,q+38]];let at=null,best=1e9;for(const c of C){const r=[c[0]-w/2-2,c[1]-hh+2,c[0]+w/2+2,c[1]+3],o=ov(r);if(o<best){best=o;at=c}if(o==0)break}box.push([at[0]-w/2-2,at[1]-hh+2,at[0]+w/2+2,at[1]+3]);x.lineWidth=4;x.strokeStyle='#fff6dc';x.strokeText(nm,at[0],at[1]);x.fillStyle='#3a2410';x.fillText(nm,at[0],at[1])}
  b.append(c);const lg=document.createElement('p');lg.className='mut';lg.innerHTML='有驛車的地方都能互相坐馬車、商隊（每個城村兩個驛車點）。虛線：船　紅點：你所在的車站。步行、騎馬就走官道和野外地圖，越遠的地方中間的地圖越多。';b.append(lg)}
 DB.hook('travel',id=>menu(id));
 const num=(v,d)=>typeof v=='string'||typeof v=='number'?+v:d;
 DB.hook('buyHorse',c=>buyHorse(num(c,5000)));
 DB.hook('rentHorse',(p,d)=>rentHorse(num(p,100),num(d,0)));
 DB.hook('ride',()=>ride());
 return{block,blocked,menu,go,price,dist,dests,mounted,hasHorse,ride,buyHorse,rentHorse,worldMap,btn}})();
