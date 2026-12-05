'use strict';
/* ═══ 造冊考核 Exam ═══（設計書 8.4；第 1 期 1.9「造冊」、P1E08、1.5.0）
   考場資料：DB.exam({id:'九品',npc:'呂湛',str,agi,spi（考官運功後的數值）,fee:造冊銀（文）,bribe:賄賂（文）,moves:10})
   效果：exam 九品 ／ exam 八品　（P1E08 事件、常態造冊都只要呼叫這個）
   流程：條件（練過一門內功）→ 選立場（正面應考／奇招取勝／藏拙／賄賂考官／不考了）→ 繳造冊銀 → 十招試煉（招數條：每招選擋、閃、反擊）
   結果寫旗標：
     造冊品級＝下九品…上八品（面板「造冊品級」欄；和戰力評估的品級可以不一致）
     造冊九品＝1（判九品以上）、造冊八品＝1（判中八品以上，鐵衣司升八品要用）
     P1E08＝正考｜奇勝｜藏拙｜虛報（設計書 P1E08 的立場旗標；「黑戶」由事件自己寫）
     _造冊＝過｜不過｜沒考（給事件判斷這一次的結果） */
DB.T.exam={};DB.exam=o=>{DB.T.exam[o.id]=o;return o};
const Exam=(()=>{
 const esc=s=>UI.esc(s==null?'':s);
 const STEP=['不入品','下九品','中九品','上九品','下八品','中八品','上八品','下七品','中七品','上七品'];
 const idx=s=>Math.max(0,STEP.indexOf(s));
 const TIER={九品:1,八品:4,七品:7};
 /* 戰力評估的品級（Pl.rank）換成序號 */
 function actual(){const r=Pl.rank();if(r.n=='不入品')return 0;return TIER[r.n]+({下:0,中:1,上:2})[r.sub]}
 (()=>{const s=document.createElement('style');s.textContent=`.exm .bar{height:14px;background:#2a2320;border-radius:7px;overflow:hidden;margin:6px 0}.exm .bar u{display:block;height:100%;background:linear-gradient(90deg,#c0402a,#e2b340);transition:width .4s}
.exm .tel{font-size:20px;margin:10px 0;min-height:30px;letter-spacing:.06em}.exm .log{min-height:44px;color:#c9b99a;font-size:14px}.exm .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}`;document.head.append(s)})();
 /* 招式：best＝最好的應對，其他應對的傷害倍率 */
 const MOVES=[{n:'當頭重劈',hint:'他雙手舉刀過頂，腳下一沉',best:'閃',m:{擋:.75,反擊:1.35}},
  {n:'攔腰橫掃',hint:'他刀尖下垂，肩膀往後一擰',best:'擋',m:{閃:.85,反擊:1.35}},
  {n:'虛晃一刀',hint:'他刀勢輕飄，眼睛卻盯著你的腳',best:'反擊',m:{擋:.6,閃:.6}}];
 /* 十招試煉：回傳 {pass, left（剩下的穩），qi:奇勝} */
 function duel(cfg,stance){return new Promise(res=>{const pP=Math.max(1,Pl.power()),eP=cfg.str+cfg.agi,pAgi=Pl.st('agi')+Pl.boost('agi');
  const base=12*Math.pow(eP/pP,1.3);const clear=Math.max(.35,Math.min(.95,.4+.5*pAgi/cfg.agi+.02*(Pl.st('spi')-cfg.spi)));
  let hp=100,n=0,mv=null,seen=false,log='',qiUsed=false,ended=false;const N=cfg.moves||10;const exName=(DB.T.npc[cfg.npc]||{}).name||cfg.npc;
  const next=()=>{mv=MOVES[Math.floor(Math.random()*3)];seen=Math.random()<clear;draw()};
  const end=(pass,qi)=>{if(ended)return;ended=true;setTimeout(()=>{document.getElementById('pickbox').hidden=true;res({pass,left:hp,qi})},qi||!pass?900:600)};
  const act=a=>{if(ended)return;n++;let d=0,t='';
   if(a=='奇招'){qiUsed=true;const p=Math.max(.05,Math.min(.95,(pAgi-cfg.agi)/cfg.agi*1.5+.1));if(Math.random()<p){log=`你搶進一步，刀鋒停在${exName}的脖子上。院子裡一下子安靜了。`;draw();return end(true,true)}d=base*2;t=`搶攻落空，${exName}反手一刀砸在你肩上。`}
   else if(a==mv.best){d=a=='反擊'?0:base*.2;t=`${mv.n}——你${a}得正好。`+(a=='反擊'?`${exName}眉頭一挑。`:'')}
   else{d=base*(mv.m[a]||1);t=`${mv.n}——你選了${a}，硬吃了一下。`}
   d=Math.round(d*(.85+Math.random()*.3));hp=Math.max(0,hp-d);log=t+(d?`（穩 −${d}）`:'');
   if(hp<=0){log+=' 你被打得踉蹌退出圈外。';draw();return end(false)}
   if(n>=N){log+=` 十招已過，${exName}收刀。`;draw();return end(true)}next()};
  const draw=()=>{const b=UI.box(`造冊考核・${esc(cfg.id)}`,'');b.classList.add('exm');b.innerHTML+=`<p class="mut">考官：${esc(exName)}　第 ${Math.min(N,n+1)}／${N} 招　撐過 ${N} 招不倒、不出圈就算過</p><div>穩 ${hp}</div><div class="bar"><u style="width:${hp}%"></u></div><div class="tel">${ended?'':seen?`${esc(mv.hint)}……`:'他的起手太快，看不清……'}</div><div class="log">${esc(log)}</div>`;
   const r=document.createElement('div');r.className='acts';const B=[['擋','擋'],['閃','閃'],['反擊','反擊']];if(stance=='奇招'&&!qiUsed)B.push(['奇招：搶攻架刀','奇招']);
   for(const[t,v]of B){const x=document.createElement('button');x.className='btn '+(v=='奇招'?'red':'');x.textContent=t;x.disabled=ended;x.onclick=()=>act(v);r.append(x)}b.append(r)};
  next()})}
 async function run(id){id=String(id||'').trim();const cfg=DB.T.exam[id];if(!cfg){console.warn('沒有造冊考場 '+id);return}const out=v=>World.set('_造冊',v);
  if(!Arts.inner()){await UI.ask('造冊考核','<p>考官看了你一眼：「連一門內功都沒練過，造什麼冊？」</p><p class="mut">條件：練過一門內功（不入流也可以）。</p>',[['離開',1]]);return out('沒考')}
  const fee=cfg.fee||10000,bribe=cfg.bribe||500000,exName=(DB.T.npc[cfg.npc]||{}).name||cfg.npc;
  const st=await UI.ask(`造冊考核・${esc(id)}`,`<p>考官：${esc(exName)}。先繳造冊銀 ${Pl.fmtMoney(fee)}，撐過考官 ${cfg.moves||10} 招不倒就算${esc(id)}。</p><p class="mut">你的戰力評估：${Pl.rankTxt()}。${World.flag('造冊品級')?'目前造冊：'+esc(World.flag('造冊品級')):'還沒造冊。'}</p>`,
   [['正面應考',"正考",G.p.money<fee],['伺機用奇招取勝',"奇招",G.p.money<fee],['藏拙（故意只撐到第十招）',"藏拙",G.p.money<fee],[`私下塞錢給考官（${Pl.fmtMoney(bribe)}）`,"虛報",G.p.money<fee+bribe],['不考了',"no"]]);
  if(st=='no'){out('沒考');return}
  Pl.money(-fee);Clock.advance(60,'造冊');const lo=TIER[id]||1;let res;
  if(st=='虛報'){Pl.money(-bribe);Pl.karma(-30);const g=STEP[Math.min(STEP.length-1,Math.max(lo,actual()+1))];await UI.ask('造冊考核',`<p>${esc(exName)}把銀票收進袖子，提筆在名冊上寫了幾個字。</p><p class="systx">造冊品級：${g}</p><p class="mut">登記比實力高一階。往後會被派去超出實力的差事；被戳穿就革職。</p>`,[['……',1]]);return finish(g,'虛報',id)}
  const r=await duel(cfg,st);
  if(!r.pass){await UI.ask('造冊考核',`<p>沒撐過${cfg.moves||10}招。${esc(exName)}擺擺手：「下一個。」</p><p class="systx">造冊：落選</p>`,[['……',1]]);if(!World.flag('造冊品級'))World.set('造冊品級','不入品');return out('不過')}
  let g;if(r.qi)g=STEP[lo+2];else{const perf=lo+(r.left>=70?2:r.left>=40?1:0);g=STEP[st=='藏拙'?Math.max(lo,perf-1):perf]}
  await UI.ask('造冊考核',`<p>${r.qi?`${esc(exName)}愣了半晌，大笑：「好快的手！」提筆就寫。`:st=='藏拙'?'你剛好撐到第十招，氣喘吁吁地退開。考官在名冊上隨手記了一筆。':`${esc(exName)}點點頭，在名冊上寫下你的名字。`}</p><p class="systx">造冊品級：${g}</p>`,[['好',1]]);
  return finish(g,r.qi?'奇勝':st=='藏拙'?'藏拙':'正考',id,cfg)}
 function finish(g,how,id,cfg){const old=idx(World.flag('造冊品級')||'不入品');const k=idx(g);
  if(how=='藏拙'||k>=old||!World.flag('造冊品級'))World.set('造冊品級',g);
  if(k>=1)World.set('造冊九品',1);if(k>=5)World.set('造冊八品',1);World.set('P1E08',how);World.set('_造冊','過');
  if(how=='正考')Pl.fame('長河州府',5,'造冊考核');
  if(how=='奇勝'){Pl.fame('長河州府',15,'造冊時刀架考官脖子');const npc=(cfg&&cfg.npc)||'孫彪';if(DB.T.npc[npc])World.addFav(npc,20);World.set('雲若注意',1)}
  UI.hud()}
 Fx.add('exam',arg=>run(arg));
 return{run,STEP,actual}})();
