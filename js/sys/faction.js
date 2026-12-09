'use strict';
/* 「你和別人不一樣」的說明：打工、挖礦，哪個先做就在哪個跳一次（測試總表 144：礦區出生只挖礦的人原本看不到） */
function privTip(lead){if(!G||G.flags.出力教學)return;G.flags.出力教學=1;UI.sysQueue('冰涼的氣息',lead+`，就有一絲冰涼的氣息鑽進身體——做工一樣會累，但這絲氣息會讓你一點一點變強。\n你發現自己和別人不一樣：\n一、還沒成為武者，就看得到自己的面板（別的玩家要成為武者才看得到，土著誰的都看不到）；\n二、精神比對方高，就能看見別人的面板；\n三、每升一級多一點屬性，可以自己決定加在哪裡（別的玩家是照平常做的事自己長）。`)}
/* ═══ 勢力 Fac ═══（設計書 1.5、第 10、13、14 章）
   資料寫在 data/pNN/factions.js：
   DB.faction({id,name,job（轉職後的職業）,kind,cname（貢獻的叫法：功勞／功德／貢獻／礦股貢獻／份例）,
     master（上司 NPC id）,hall（總部地圖 id）,joinDialog（入門對話 id）,
     enroll:[負責收人的 NPC id，第一個是帶路的目標],enrollDlg:{NPC id:這個人的入門對話},guide:{line（門人的話）,cond（條件說明）,opts(npc)→[[文字,函式,不能選]]},
     ranks:[{name,c（晉升要的貢獻）,cond（其他條件）,need（給玩家看的條件說明）,pay（月俸，文）,grey:[最少,最多]（灰色收入）,
             shares（礦股）,fen（份例）,give:[配發物品],arts:[配發功法],onJob（轉職時自動升到這一階）,cap（本期上限，不能再往上）}],
     jobRank（第幾階起可以轉職，預設 0）,skill:{id,name,desc,uses:[各階每天次數]},battle:[戰鬥招式 id],
     gear:[辭職要交還的物品],arts:[{art,r（最低職位）,c（兌換要的貢獻）}],
     duty:{name,desc,c（每天做一次的貢獻）,fav（上司好感）},rules:[[違規,懲罰]],betray:{do:[叛門行為],fx:'效果',hunt:'追捕隊名稱'}})
   存檔 G.fac[id]={r,c,day,job,duty,miss,left,enemy,monk,keqing,betrayDay}
   給事件用的旗標：入門:勢力、職位:勢力=職位名、轉職:職業、離開:勢力、叛門:勢力
   條件：fac:勢力（是成員）、facr:勢力>=2（職位序號）、facc:勢力>=100（貢獻）、skill:洞察、job=捕快、job2=武僧
   效果（對話裡 call）：facJoin 勢力 [出家|俗家]、facMenu 勢力、facJob、facContrib 勢力 +N、facPromote 勢力、facDuty 勢力、
     facLeave 勢力、facBetray 勢力、facRank 勢力 N（直接設職位，劇情用）、insight NPC、zen、kanmai */
const Fac=(()=>{
 const S=()=>G.fac||(G.fac={});
 const st=id=>S()[id];
 const D=id=>DB.T.faction[id];
 const member=id=>{const s=st(id);return!!(s&&!s.left&&!s.enemy)};
 const rank=id=>member(id)?st(id).r:-1;
 const contrib=id=>member(id)?st(id).c:0;
 const rankName=id=>{const s=st(id),d=D(id);return s&&d&&d.ranks[s.r]?d.ranks[s.r].name:''};
 /* 職缺（捕頭、主事……）：跟職位等級分開（使用者 2026-12-08），條件成立就掛著 */
 const post=id=>{const d=D(id);if(!member(id)||!d||!d.posts)return null;return d.posts.find(p=>typeof p.cond=='function'?p.cond():Cond.ok(p.cond))||null};
 /* 職位名本身有括號時用「・」接職缺（測試總表 142：「武僧（外院）（俗家）」） */const fullName=id=>{const p=post(id),r=rankName(id);return r+(p?(/）$/.test(r)?'・'+p.name:'（'+p.name+'）'):'')};
 const list=()=>Object.keys(S()).filter(member);
 const jobbed=()=>Object.keys(S()).filter(k=>st(k).job);
 function mainId(){for(const k of jobbed()){const d=D(k);if(d&&d.job==G.p.job)return k}return list()[0]||null}
 function jobTxt(){const p=G.p;if(p.job)return p.job+(p.job2?'（'+p.job2+'）':'');return Object.keys(p.arts||{}).length?'武者':'無'}
 /* 面板「勢力」欄、稱呼 */
 function sync(){const p=G.p,L=list();const m=mainId();p.faction=L.length?[m,...L.filter(k=>k!=m)].filter(Boolean).map(k=>D(k).name+'・'+fullName(k)).join('、'):''}
 function title(){const p=G.p,f=p.sex=='女';const m=mainId();if(!m)return'';const s=st(m),d=D(m);const r=Object.assign({},d.ranks[s.r]||{},(post(m)||{}).title?{title:post(m).title}:{});/* 只代換姓名：用 Txt.fill 會算 {稱呼}，又回頭呼叫這裡，造成無限遞迴 */if(r.title)return r.title.replace(/\{姓\}/g,G.p.sur).replace(/\{名\}/g,G.p.name);return''}
 /* ── 並列職業（1.5.6）── 主職 → 想並列的勢力：1 可以、0 不行、'俗家' 只能俗家、'客卿' 只能當客卿、'起疑' 可以但師長好感 −10 */
 const PAR={捕快:{苦覺寺:'俗家',山河宗:'客卿',礦幫:1,藥幫:1},武僧出家:{鐵衣司:1,山河宗:0,礦幫:1,藥幫:1},武僧俗家:{鐵衣司:1,山河宗:1,礦幫:1,藥幫:1},
  刀衛:{鐵衣司:'起疑',苦覺寺:0,礦幫:1,藥幫:1},礦師:{鐵衣司:1,苦覺寺:'俗家',山河宗:1,藥幫:1},藥徒:{鐵衣司:1,苦覺寺:'俗家',山河宗:1,礦幫:1}};
 const keyOf=k=>{const d=D(k),s=st(k);return d.job=='武僧'?'武僧'+(s.monk||'俗家'):d.job};
 /* 能不能加入：回傳 {ok, note, why} */
 function canJoin(id){const s=st(id);if(s&&s.wanted)return{ok:0,why:D(id).name+'正在通緝你'};if(s&&s.enemy)return{ok:0,why:'你是'+D(id).name+'的叛徒'};if(s&&s.left)return{ok:0,why:'你已經辭別過'+D(id).name+'，這一期回不去了'};if(member(id))return{ok:0,why:'已經是成員'};
  const L=list();if(L.length>=2)return{ok:0,why:'本期最多一個主職業加一個並列職業（已經有兩個勢力）'};
  let note='';for(const k of L){const r=PAR[keyOf(k)];const v=r?r[id]:1;if(v===0)return{ok:0,why:`${D(k).name}的人不能加入${D(id).name}`+(keyOf(k)=='武僧出家'?'（佛門不入他宗）':'')};if(typeof v=='string')note=v}
  /* 鐵衣司官身不能拜入山河宗（只能當客卿），不論先後 */
  if(id=='山河宗'&&member('鐵衣司'))note='客卿';
  return{ok:1,note}}
 /* ── 加入 ── */
 function join(id,opt){const d=D(id);if(!d){console.warn('沒有勢力 '+id);return false}const c=canJoin(id);if(!c.ok){UI.toast(c.why);return false}
  const s=S()[id]={r:0,c:0,day:G.cal.day,job:0,duty:G.cal.day,miss:0};
  if(id=='苦覺寺')s.monk=opt=='出家'?'出家':'俗家';if(c.note=='俗家')s.monk='俗家';if(c.note=='客卿'){s.keqing=1}
  if(c.note=='起疑'&&d.master)World.addFav(D(mainId()).master,-10);
  const r0=d.ranks[0];for(const it of r0.give||[])Inv.give(it,1,true);for(const a of r0.arts||[])if(!G.p.arts[a]&&!Inv.has(Arts.bookOf(a)))Arts.learn(a);
  World.set('入門:'+id,1);World.set('職位:'+id,s.keqing?'客卿':r0.name);sync();
  Snd.play('level');UI.sysPop(`加入${d.name}`,s.keqing?'客卿（不能轉職'+d.job+'，可以學准許外傳的武學）':r0.name+(s.monk?'（'+s.monk+'）':''));DB.emit('join',id);setTimeout(checkJob,600);UI.hud();return true}
 /* ── 轉職（1.5.0）：10 級＋勢力給的機會 → 跳出提示 ── */
 const cand=()=>list().filter(k=>{const d=D(k),s=st(k);if(s.job||s.keqing||!d.job)return false;if(s.r<(d.jobRank||0))return false;if(G.p.job&&G.p.job2)return false;if(G.p.job==d.job)return false;return true});
 let asking=false;
 async function checkJob(force){if(asking||!G||G.p.lv<10||Ex.busy||UI.modal()||(typeof BV!='undefined'&&BV.active))return;const L=cand();if(!L.length)return;
  for(const k of L){if(!force&&G.seenTip['jobAsk'+k]==G.cal.day)continue;asking=true;const d=D(k);const second=!!G.p.job;
   const c=await UI.ask('系統',`<p class="systx">轉職條件達成，轉職方向：${d.job}${second?'（並列職業）':''}，是否轉職？</p><p class="mut">${second?'並列職業拿得到專屬技能，但不再給自由點。':'轉職獎勵：5 自由點、專屬技能「'+(d.skill?d.skill.name:'')+'」。10 級後存起來的經驗一次結算。'}</p>`,[['轉職',1],['暫時不要',0]]);
   asking=false;if(!c){G.seenTip['jobAsk'+k]=G.cal.day;UI.toast('之後可以找'+((DB.T.npc[d.master]||{}).name||d.name)+'轉職，或明天再提示');continue}doJob(k);return}}
 function doJob(k){const d=D(k),s=st(k);const second=!!G.p.job;Pl.jobChange(d.job,second);s.job=1;
  d.ranks.forEach((r,i)=>{if(r.onJob&&s.r<i){s.r=i}});const r=d.ranks[s.r];for(const it of r.give||[])if(!Inv.has(it))Inv.give(it,1,true);for(const a of r.arts||[])if(!G.p.arts[a]&&!Inv.has(Arts.bookOf(a)))Arts.learn(a,1);
  World.set('轉職:'+d.job,1);World.set('職位:'+k,r.name);sync();if(d.skill)setTimeout(()=>UI.sysPop('專屬技能：'+d.skill.name,d.skill.desc),900);DB.emit('jobchange',k);UI.hud()}
 /* ── 貢獻、晉升 ── */
 function addC(id,n,why){if(!member(id))return;const s=st(id);s.c=Math.max(0,s.c+n);if(n)UI.toast(`${D(id).cname||'貢獻'} ${n>0?'+':''}${n}${why?'（'+why+'）':''}`,n>0?'gold':'')}
 function nextNeed(id){const d=D(id),s=st(id),n=d.ranks[s.r+1];if(!n)return{none:1,txt:'已經是最高職位'};if(d.ranks[s.r].cap)return{none:1,txt:'本期的上限就是「'+d.ranks[s.r].name+'」'};
  const miss=[];if(n.c&&s.c<n.c)miss.push(`${d.cname||'貢獻'} ${s.c}/${n.c}`);/* 還差只列沒做到的（測試總表 69）：condNeed 可以是字或函式；沒寫的話，need 開頭的貢獻那段已經另外列了，拿掉 */
  if(n.cond&&!Cond.ok(n.cond)){let t=typeof n.condNeed=='function'?n.condNeed(G):n.condNeed;if(!t){t=n.need||'還有條件沒達成';if(n.c&&t.includes('＋'))t=t.split('＋').slice(1).join('＋')}miss.push(t)}
  /* 轉職才升的那一階（苦覺寺武僧）：沒轉職不能靠「申請晉升」升上去（測試總表 39） */
  if(n.onJob&&!s.job)miss.push('要先轉職'+(d.job||''));if(n.job&&!s.job)miss.push('要先轉職'+d.job);if(s.keqing)miss.push('客卿不能晉升');return{n,miss,txt:`下一階「${n.name}」：${n.need||((d.cname||'貢獻')+' '+n.c)}`}}
 function promote(id,quiet){if(!member(id))return false;const q=nextNeed(id);if(q.none){if(!quiet)UI.toast(q.txt);return false}if(q.miss.length){if(!quiet)UI.ask('晉升',`<p>${UI.esc(q.txt)}</p><p class="mut">還差：${UI.esc(q.miss.join('、'))}</p>`,[['知道了',1]]);return false}
  setRank(id,st(id).r+1);return true}
 /* 跳級（劇情直接升好幾階）時，中間每一階配發的東西也補給（巡查 2026-12-08） */
 function setRank(id,r){const d=D(id),s=st(id);if(!s||!d.ranks[r])return;const r0=s.r;s.r=r;const R=d.ranks[r];for(let i=Math.min(r0+1,r);i<=r;i++){const Q=d.ranks[i];for(const it of Q.give||[])if(!Inv.has(it))Inv.give(it,1,true);for(const a of Q.arts||[])if(!G.p.arts[a]&&!Inv.has(Arts.bookOf(a)))Arts.learn(a)}
  World.set('職位:'+id,R.name);sync();Snd.play('level');UI.sysPop(`${d.name}：升任「${R.name}」`,R.perk||'');DB.emit('promote',id,r);UI.hud()}
 /* ── 門內功課：每天一次；連續三天沒做扣貢獻（13.3、13.4）── */
 function duty(id){if(!member(id)){UI.toast('你不是'+D(id).name+'的人');return}const d=D(id),u=d.duty;if(!u)return;if(G.daily['duty_'+id]){UI.toast('今天的「'+u.name+'」已經做過了');return}
  G.daily['duty_'+id]=1;const s=st(id);s.duty=G.cal.day;s.miss=0;/* 累計做了幾天（藥童點貨滿十天才推薦；測試總表 152） */s.dutyN=(s.dutyN||0)+1;addC(id,u.c||1,u.name);if(u.fav&&d.master)World.addFav(d.master,u.fav);if(u.time)Clock.advance(u.time,'功課');if(u.fx)Fx.run(u.fx)}
 DB.on('day',day=>{if(!G||!G.fac)return;/* 出公差（大事件、勢力節點進行中，或人在秘境）那幾天不算缺勤 *//* 主線任務進行中的日子（例如巨靈門案查案跨好幾天）也不算（測試總表 163，使用者 2026-12-08） */const mainQ=Object.keys(G.quests||{}).some(q=>{const Q=DB.T.quest[q];return Q&&G.quests[q].s=='進行中'&&/^主線/.test(Q.tab||'')&&!/開局目標/.test(Q.tab||'')});
 const busy=mainQ||Object.values(G.ev||{}).some(e=>e&&e.s=='進行中')||World.flag('_C2隨隊')||World.flag('_出差');for(const id of list()){const s=st(id),d=D(id);if(!d.duty)continue;if(busy){s.duty=Math.max(s.duty,day-1);continue}if(s.duty<day-1){s.miss=(s.miss||0)+1;if(s.miss>=3){s.miss=0;/* 貢獻不夠扣，照實際扣掉的寫（測試總表 161） */const lose=Math.min(5,s.c||0);addC(id,-5,'連續三天沒做'+d.duty.name);UI.sysQueue(d.name,`你已經連續三天沒有${d.duty.name}，`+(lose?`${d.cname||'貢獻'} −${lose}。`:`${d.cname||'貢獻'}已經是 0，沒得扣了。`))}}}
  /* 叛門的追捕隊：每 10 天一支，越來越強 */
  for(const id in S()){const s=st(id);if(s.enemy&&s.betrayDay&&(day-s.betrayDay)%10==0&&day>s.betrayDay){s.hunt=(s.hunt||0)+1;G.flags._追捕=id}}
  setTimeout(checkJob,1500)});
 /* ── 俸祿、礦股分紅、份例：每月初一 ── */
 DB.on('month',()=>{if(!G||!G.fac)return;const L=[];for(const id of list()){const d=D(id),s=st(id),r0=d.ranks[s.r]||{},P=post(id);let m=0;
   /* 有職缺的：月俸、灰色收入取職位和職缺裡較高的 */const r=P?Object.assign({},r0,{pay:Math.max(r0.pay||0,P.pay||0)},P.grey&&(!r0.grey||P.grey[1]>r0.grey[1])?{grey:P.grey}:{}):r0;
   if(r.pay){m+=r.pay;L.push(`${d.name}月俸 ${Pl.fmtMoney(r.pay)}`)}if(r.grey){const g=r.grey[0]+Math.floor(Math.random()*(r.grey[1]-r.grey[0]+1));m+=g;L.push(`灰色收入 ${Pl.fmtMoney(g)}`)}
   if(r.shares){const v=r.shares*(d.share||20000);m+=v;L.push(`礦股 ${r.shares} 股分紅 ${Pl.fmtMoney(v)}`)}if(r.fen){s.fen=(s.fen||0)+r.fen;L.push(`份例 +${r.fen}`)}
   if(s.fine){L.push(`${d.name}罰俸，這個月的俸祿沒了`);m=0;s.fine=0}if(m)G.p.money+=m}
  if(L.length)UI.sysQueue('每月結算',L.join('\n'))});
 DB.on('level',()=>setTimeout(checkJob,800));DB.on('promote',()=>setTimeout(checkJob,800));
 DB.on('enter',id=>{const h=G.flags._追捕;if(!h)return;const M=MAP[id];if(!M||!M.td||M.td.room||M.td.dark)return;delete G.flags._追捕;const d=D(h),s=st(h);const n=Math.min(4,1+s.hunt);const en=(d.betray&&d.betray.hunt)||'w_bandit';
  setTimeout(async()=>{if(Ex.busy)return;await Dlg.line('旁白',`${d.name}的追捕隊找上你了！（第 ${s.hunt} 支）`);await Fight.start({id:'hunt_'+h,title:d.name+'追捕隊',enemies:Array(n).fill(en),flee:true,lethal:false})},1200)});
 /* ── 辭別（和平離開）、叛門（1.5.6）── */
 function leave(id){const d=D(id),s=st(id);if(!member(id))return;s.left=1;for(const it of d.gear||[]){Gear.drop(it);if(Inv.count(it))Inv.give(it,-Inv.count(it),true)}
  if(d.master)G.fav[d.master]=Math.floor(World.fav(d.master)/2);World.set('離開:'+id,1);World.set('職位:'+id,undefined);sync();UI.sysPop((World.flag('逐出:'+id)?'被逐出':'辭別')+d.name,'已學的武學保留；配發的東西交還；'+(d.skill?'專屬技能「'+d.skill.name+'」保留但不再成長':''));DB.emit('leave',id);UI.hud()}
 function betray(id,why){const d=D(id),s=st(id)||(S()[id]={r:0,c:0,day:G.cal.day});s.enemy=1;s.left=1;s.betrayDay=G.cal.day;s.hunt=0;World.set('叛門:'+id,why||1);World.set('職位:'+id,undefined);
  for(const it of d.gear||[])if(Inv.count(it))Inv.give(it,-Inv.count(it));if(d.master)G.fav[d.master]=0;if(d.betray&&d.betray.fx)Fx.run(d.betray.fx);sync();UI.sysPop('叛出'+d.name,(d.betray&&d.betray.txt)||'');DB.emit('betray',id)}
 /* 沒加入過、卻被這個勢力通緝（例：叛出礦幫，鐵衣司連坐）：只派追捕隊，不算叛門、不扣叛門的名聲（測試總表 43） */
 function wanted(id){const s=st(id);if(s&&(s.enemy||member(id)))return;S()[id]={r:0,c:0,day:G.cal.day,enemy:1,wanted:1,left:1,betrayDay:G.cal.day,hunt:0}}
 /* ── 折扣（藥幫份例、叛門藥價翻倍）── */
 function disc(shop,item){let k=1;for(const id in S()){const d=D(id);if(!d||!d.disc)continue;const v=d.disc(st(id),shop,item,member(id));if(v)k*=v}return k}
 /* ── 專屬技能 ── */
 function skills(){const o=[];for(const k of jobbed()){const d=D(k);if(d.skill)o.push(Object.assign({fac:k},d.skill))}return o}
 const hasSkill=n=>skills().some(s=>s.name==n||s.id==n);
 function uses(n){const s=skills().find(q=>q.name==n);if(!s)return 0;const f=st(s.fac),u=s.uses||[1];const r=member(s.fac)?f.r:0;return u[Math.min(r,u.length-1)]}
 function useSkill(n){const k='sk_'+n;const u=uses(n);const used=G.daily[k]||0;if(used>=u){UI.toast(`「${n}」今天已經用了 ${used} 次（每天 ${u} 次）`);return false}G.daily[k]=used+1;return true}
 function battleSkills(){const o=[];for(const k of jobbed())for(const b of D(k).battle||[])o.push(b);return o}
 /* ── 勢力選單（上司 NPC 對話裡 call facMenu 勢力）── */
 /* 入門（使用者 2026-12-06）：只有負責收人的人（enroll）能當面辦；其他門人說明條件，再把你瞬移到負責人面前（不花時間），這樣也記得宗門在哪 */
 async function goMeet(id,E,dlg,at){const d=D(id),w=World.where(E),u=(typeof Track!='undefined'&&Track.npcAt(E))||{};const map=(w&&w.map)||u.map||d.hall;if(!map||!MAP[map])return;
  if(G.map!=map){await Ex.fadeOut();Ex.enter(map,(w&&w.x)||u.x||500,true);await Ex.reveal()}
  if(!w||w.map!=map){const n=(DB.T.npc[E]||{}).name||E;await Dlg.line('旁白',`${n}這個時辰不在。`+(u.h?`平常 ${Clock.at(u.h[0])}～${Clock.at(u.h[1])}在這裡。`:''));return}
  await Dlg.run(dlg||(d.enrollDlg&&d.enrollDlg[E])||d.joinDialog,E,at?{at}:{})}
 /* 負責人這個時辰在不在：在就回 null，不在回一句說明（使用者 2026-12-07：不在就灰掉，不要先傳過去才說不在、錢也先扣了） */
 function away(E){const w=World.where(E);if(w&&w.map)return null;const u=(typeof Track!='undefined'&&Track.npcAt(E))||{},n=(DB.T.npc[E]||{}).name||E;return`${n}這個時辰不在`+(u.h?`，平常 ${Clock.at(u.h[0])}～${Clock.at(u.h[1])}才在。`:'。')}
 async function guide(id,who){const d=D(id),g=d.guide||{},E=d.enroll[0],en=(DB.T.npc[E]||{}).name||E,me=(DB.T.npc[who]||{}).name||who;
  await Dlg.line(me,g.line||`入門的事，得找${en}，別人說了不算。`);
  /* 不再有不看條件的「帶我去見」（使用者 2026-12-07：門人變成免費傳送師）：
     paths：每條入門路一個選項 {t:文字, cond:條件（不成立就灰）, hide:條件（不成立就不顯示）, at:負責人對話從哪一段接}；選了才瞬移到負責人面前，直接接上那條路的下一步。
     opts(who)：自己組選項（山河宗）。meet：實際要見的人（預設 enroll 第一位），不在就全部灰掉 */
  if(DB.T.hook.p1Check)DB.T.hook.p1Check();const M=g.meet||E,mn=(DB.T.npc[M]||{}).name||M,off=away(M),go=`，帶我去見${mn}（瞬移過去，不花時間）`;
  const P=typeof g.paths=='function'?g.paths(who):g.paths||[];
  const B=(g.opts?g.opts(who):[]).map(o=>[o[0],o[1],o[2]||!!off]).concat(P.filter(p=>!p.hide||Cond.ok(p.hide)).map(p=>[p.t+go,async()=>goMeet(id,M,null,p.at),!!off||!!(p.cond&&!Cond.ok(p.cond))]));B.push(['我再想想',0]);
  const c=await UI.ask('想入'+d.name,`<p>${UI.esc(g.cond||'')}</p>`+(off?`<p>${UI.esc(off)}</p>`:''),B);
  if(typeof c=='function')await c()}
 async function menu(id,ctx){const d=D(id);if(!d)return;if(!member(id)){const c=canJoin(id);if(st(id)&&(st(id).left||st(id).enemy)){await Dlg.line((DB.T.npc[d.master]||{}).name||d.name,st(id).enemy?'叛徒還敢回來？滾！':'你已經不是我們的人了。');return}
  if(!c.ok){UI.toast(c.why||'不能加入');return}const who=ctx&&ctx.npc;
  if(d.enroll&&who&&!d.enroll.includes(who))return guide(id,who);
  const dlg=(d.enrollDlg&&who&&d.enrollDlg[who])||d.joinDialog;if(dlg)return Dlg.run(dlg,who||d.master);UI.toast('不能加入');return}
  for(;;){const s=st(id),q=nextNeed(id),L=[['職位與'+(d.cname||'貢獻'),'info']];
   if(cand().includes(id))L.push(['轉職：'+d.job,'job']);
   if(!q.none)L.push([`申請晉升「${q.n.name}」${q.miss.length?'<small>還差：'+UI.esc(q.miss.join('、'))+'</small>':''}`,'up']);
   if(d.duty&&d.duty.menu)L.push([`${d.duty.name}${G.daily['duty_'+id]?'（今天做過了）':''}`,'duty']);
   if((d.arts||[]).length)L.push(['兌換功法','arts']);
   const lack=(d.ranks[s.r].give||[]).filter(it=>!Inv.has(it));if(lack.length)L.push(['補領配發','gear']);
   L.push(['辭別（和平離開）','leave']);
   const c=await UI.choose(d.name+'・'+rankName(id)+'　'+(d.cname||'貢獻')+' '+s.c,L);if(c==null)return;
   if(c=='info')await UI.ask(d.name,infoHtml(id),[['好',1]]);
   if(c=='job'){doJob(id);return}
   /* 條件不夠：提示要停在畫面上等玩家按掉，不然馬上被下一輪選單蓋掉（測試總表 49） */
   if(c=='up'){const q2=nextNeed(id);if(!q2.none&&q2.miss.length)await UI.ask('晉升',`<p>${UI.esc(q2.txt)}</p><p class="mut">還差：${UI.esc(q2.miss.join('、'))}</p>`,[['知道了',1]]);else promote(id)}
   if(c=='duty')duty(id);
   if(c=='arts')await artsMenu(id);
   if(c=='gear'){for(const it of lack)Inv.give(it,1,true)}
   if(c=='leave'){const ok=await UI.ask('辭別',`<p>確定要離開${d.name}？</p><p class="mut">已學的武學保留；配發的東西要交還；${(DB.T.npc[d.master]||{}).name||'上司'}的好感減半；這一期不能再回來。</p>`,[['確定辭別',1],['再想想',0]]);if(ok){leave(id);return}}}}
 function infoHtml(id){const d=D(id),s=st(id);const rows=d.ranks.map((r,i)=>`<tr${i==s.r?' style="color:#c0392b;font-weight:700"':''}><td>${i==s.r?'▶ ':''}${UI.esc(r.name)}</td><td class="mut">${UI.esc(r.need||(r.c?(d.cname||'貢獻')+' '+r.c:'入門'))}</td><td class="mut">${UI.esc(r.perk||'')}</td></tr>`).join('');
  const P=post(id);
  return`<p>${UI.esc(d.name)}　${s.keqing?'客卿':UI.esc(rankName(id))}${s.monk?'（'+s.monk+'）':''}${P?'　職缺：'+UI.esc(P.name)+'（'+UI.esc(P.perk||'')+'）':''}　${UI.esc(d.cname||'貢獻')} <b>${s.c}</b>${s.fen?'　份例 '+s.fen:''}</p><table>${rows}</table>`+
   (d.duty?`<p class="mut">門內功課：${UI.esc(d.duty.name)}（${UI.esc(d.duty.desc||'')}）　今天${G.daily['duty_'+id]?'做過了':'還沒做'}</p>`:'')+/* 門規平常不會自動罰，標成劇情規矩（使用者 2026-12-09 D8） */(d.rules?`<p class="mut">門規（劇情規矩，犯了由劇情處理，平常不會自動罰）：${d.rules.map(r=>UI.esc(r[0]+'→'+r[1])).join('；')}</p>`:'')}
 async function artsMenu(id){const d=D(id),s=st(id);const L=(d.arts||[]).map(a=>{const A=DB.T.art[a.art];const have=!!G.p.arts[a.art]||Inv.has(Arts.bookOf(a.art));const ok=!have&&s.r>=(a.r||0)&&s.c>=(a.c||0)&&(!a.cond||Cond.ok(a.cond))&&!(s.keqing&&!a.out);
   return[`${A?A.name:a.art}　<small>${A?A.tier+'・'+A.type:''}　${have?(G.p.arts[a.art]?'已學會':'秘笈已經在身上（還沒學）'):`要「${d.ranks[a.r||0].name}」以上`+(a.c?`、${d.cname||'貢獻'} ${a.c}`:'')+(a.need?'、'+a.need:'')+(s.keqing&&!a.out?'（客卿不能學）':'')}</small>`,a.art,!ok]});
  const k=await UI.choose('兌換功法',L);if(!k)return;const a=d.arts.find(x=>x.art==k);if(a.c)addC(id,-a.c,'兌換'+((DB.T.art[k]||{}).name||k));Arts.learn(k)}
 /* ── 面板分頁「勢力」── */
 function tab(b){const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  b.append(el('p','',`職業：<b>${UI.esc(jobTxt())}</b>　身份：${UI.esc(G.p.id||'流民')}`));
  const L=list();if(!L.length)b.append(el('p','mut','還沒有加入任何勢力。10 級時要有勢力給的轉職機會才能轉職。可加入：鐵衣司（'+(typeof Ev!='undefined'&&Ev.isDone('P1E06-d')?'長河州府巡查處的林言':'青山城林捕頭')+'）、苦覺寺（初一、十五開山門）、山河宗（立功、錢財或天賦）、礦幫（州府礦幫會館）、藥幫（楚家藥行、白馬藥行）'+/* 第 2 期的門派也列出來（測試總表 116） */(typeof Phase!='undefined'&&Phase.cur()>=2?'；第 2 期起還有：大衍劍宗（大衍山，要有戶籍）、觀星書院雲紋分院（雲紋省府東門出去的書院）、羅漢寺（羅漢城，門檻很高）':'')+'。'));
  for(const id of L){const d=D(id),s=st(id),q=nextNeed(id);const c=el('div','card',`<b>${UI.esc(d.name)}</b>　${s.keqing?'客卿':UI.esc(fullName(id))}${s.monk?'（'+s.monk+'）':''}　<span class="mut">${UI.esc(d.cname||'貢獻')} ${s.c}${s.fen?'　份例 '+s.fen:''}　${s.job?'已轉職'+UI.esc(d.job):'未轉職'}</span><small>${UI.esc(q.txt)}${q.miss&&q.miss.length?'　還差：'+UI.esc(q.miss.join('、')):''}</small>${d.duty?`<small class="mut">功課：${UI.esc(d.duty.name)}　今天${G.daily['duty_'+id]?'✔ 做過了':'還沒做'}</small>`:''}<small class="mut">上司：${UI.esc((DB.T.npc[d.master]||{}).name||'—')}</small>`);b.append(c)}
  const K=skills();if(K.length){b.append(el('h3','','專屬技能'));for(const k of K){const c=el('div','card',`<b>${UI.esc(k.name)}</b>　<span class="mut">${/* 被動技能、戰鬥招式不寫每天次數（測試總表 158） */uses(k.name)>=99?'被動，一直有效':/戰鬥中/.test(k.desc||'')?'戰鬥招式（照冷卻回合）':`今天剩 ${Math.max(0,uses(k.name)-(G.daily['sk_'+k.name]||0))}/${uses(k.name)} 次`}</span><small>${UI.esc(k.desc||'')}</small>`);if(k.act){const x=el('button','btn sm red','使用');x.onclick=()=>{UI.close();Fx.run(k.act)};c.append(x)}b.append(c)}}
  const gone=Object.keys(S()).filter(k=>!member(k)&&!st(k).wanted);if(gone.length)b.append(el('p','mut','曾經待過：'+gone.map(k=>D(k).name+(st(k).enemy?'（叛門）':'（已辭別）')).join('、')));
  const wl=Object.keys(S()).filter(k=>st(k).wanted);if(wl.length)b.append(el('p','mut','通緝你的勢力：'+wl.map(k=>D(k).name).join('、')))}
 /* ── 掛勾 ── */
 DB.hook('facJoin',(id,opt)=>{join(id,opt)});
 DB.hook('facMenu',async(id,ctx)=>{await menu(id,ctx)});
 DB.hook('facJob',()=>checkJob(true));
 DB.hook('facContrib',(id,n,...w)=>{const c=w.filter(x=>typeof x=='string');addC(id,+n,c.join(' '))});
 DB.hook('facPromote',id=>{promote(id)});
 DB.hook('facRank',(id,r)=>{if(member(id))setRank(id,+r)});
 /* 任職（劇情用）：call facPost 勢力 職缺名。職缺本身看 posts 的條件，這裡只跳提示 */
 DB.hook('facPost',(id,name)=>{const d=D(id);if(!member(id)||!d||!d.posts)return;const P=d.posts.find(p=>p.name==name);if(!P)return;sync();Snd.play('level');UI.sysPop(`${d.name}：任職「${P.name}」`,P.perk||'');UI.hud()});
 DB.hook('facDuty',id=>{duty(id)});
 DB.hook('facLeave',id=>{leave(id)});
 DB.hook('facBetray',(id,...w)=>{betray(id,w.filter(x=>typeof x=='string').join(' '))});
 /* 洞察（捕快）：看 NPC 近三天做過的壞事（DB.npc 的 crime 欄，或旗標「洞察:NPC=文字」） */
 /* 條件 sku:技能＝會這個技能、今天還有次數；效果 call skUse 技能＝扣一次（對話裡「用洞察」的選項；測試總表 161） */Cond.add(/^sku:(.+)$/,m=>hasSkill(m[1])&&(G.daily['sk_'+m[1]]||0)<uses(m[1]));DB.hook('skUse',n=>{useSkill(n)});
 DB.hook('insight',async id=>{if(!hasSkill('洞察')){UI.toast('你不會洞察');return}if(!useSkill('洞察'))return;const n=DB.T.npc[id]||{};const t=World.flag('洞察:'+id)||(typeof n.crime=='function'?n.crime(G):n.crime);Snd.play('buff');
  await UI.ask('洞察：'+(n.name||id),`<p class="systx">${UI.esc(t?Txt.fill(t):'近三日：沒有作奸犯科的事。')}</p>`,[['收回目光',1]]);World.mem(id,'被洞察過');DB.emit('insight',id)});/* 劇情可以接「洞察了誰」（例如洞察王二＝盯上王二） */
 /* 禪定（武僧）：靜坐一個時辰，當天內功上限 +20% */
 DB.hook('zen',async()=>{if(!hasSkill('禪定')){UI.toast('你不會禪定');return}if(G.daily.zen){UI.toast('今天已經禪定過了');return}if(Idle.on)return;G.daily.zen=1;Idle.start({kind:'work',work:'禪定',min:Idle.SH,title:'禪定（靜坐一個時辰）'});UI.toast('禪定：今天的內功上限 +20%，恐懼、心魔一掃而空','gold')});
 /* 勘脈（礦師）：標出 20 格內的礦脈 */
 DB.hook('kanmai',()=>{if(!hasSkill('勘脈')){UI.toast('你不會勘脈');return}if(!useSkill('勘脈'))return;const V=Ex.sp.filter(s=>s.vein&&Math.hypot(s.X-G.px,s.Y-G.py)<20*TD.TS);for(const v of V)v.q=1;setTimeout(()=>{for(const v of V)v.q=0},30000);UI.toast(V.length?`勘脈：附近 20 格內有 ${V.length} 處礦脈（標上金色記號 30 秒）`:'勘脈：附近沒有礦脈','gold')});
 setTimeout(()=>{if(typeof UI!='undefined'&&UI.addTab)UI.addTab('勢力',tab,'任務')},0);
 return{member,rank,contrib,rankName,post,fullName,list,mainId,jobTxt,sync,title,canJoin,join,checkJob,doJob,addC,nextNeed,promote,setRank,duty,leave,betray,wanted,disc,skills,hasSkill,uses,useSkill,battleSkills,menu,goMeet,guide,tab,st,PAR}})();

/* ═══ 出力打工 Work ═══（設計書各地「練級點」：扛包、拉風箱、挑水、砍竹、補網、採石、搬藥……）
   DB.work({id,name,rate（經驗倍率：1.0＝在火晶岩礦表層挖一個時辰）,pay（每時辰工錢，文）,cut（被抽走的比例）,cap（每天最多幾個時辰）,
     fac（算哪個勢力的貢獻）,c（每時辰貢獻）,req（條件）,reqMsg,fav:[NPC,每時辰好感],first（第一次做完的效果）,fx（每時辰的效果）,hp（每時辰扣生命比例）})
   對話或地圖互動點：call work 工作id */
const Work=(()=>{
 const W=id=>DB.T.work[id];
 /* 抽成比例：數字，或函式（依旗標、天數變動） */const cutOf=w=>{try{return+(typeof w.cut=='function'?w.cut():w.cut)||0}catch(e){return 0}};
 async function begin(id){const w=W(id);if(!w){console.warn('沒有工作 '+id);return}if(Idle.on)return;if(w.req&&!Cond.ok(w.req)){UI.toast(Txt.fill(w.reqMsg||'你不能做這個工作'));return}
  const used=(G.daily.work||{})[id]||0,cap=w.cap||6,left=cap-used;if(left<=0.05){UI.toast(`「${w.name}」今天已經做滿 ${cap} 個時辰了`);return}
  /* 加 3 個時辰（測試總表 113：挑水委託要 3 擔） */const H=[1,2,3,4,6].filter(h=>h<=left+1e-6);if(!H.length)H.push(left);const per=Pl.hourExp(w.rate>0?.5:0);/* 顯示實際會拿到的（使用者 2026-12-07） */
  const L=H.map(h=>[`${h} 個時辰（現實約 ${Math.round(h*4)} 分鐘）`,h]);
  const h=await UI.choose(`${w.name}　每時辰經驗約 ${per}${w.pay?'、工錢 '+Pl.fmtMoney(w.pay):''}${cutOf(w)?'（被抽 '+Math.round(cutOf(w)*100)+'%）':''}${w.c&&w.fac&&Fac.member(w.fac)?'、'+((DB.T.faction[w.fac]||{}).cname||'貢獻')+' +'+w.c:''}　今天還能做 ${left.toFixed(1)} 個時辰`,L);if(!h)return;
  Idle.start({kind:'work',work:id,min:h*Idle.SH,title:w.name})}
 /* 每一輪（一個時辰）；fr＝中途停下的比例 */
 function round(s,fr=1){const w=W(s.work);if(!w){return}const g=s.g;G.daily.work=G.daily.work||{};G.daily.work[s.work]=(G.daily.work[s.work]||0)+fr;
  /* 打工經驗（設計書 6.2）：每時辰 0.5 個時辰當量（挖礦的一半）；輕活也一樣（使用者 2026-12-07：原本 rate 低於 0.6 照比例少）。rate 0（禪定）沒有 */const exp=Math.round(Pl.hourExp(((w.rate||0)>0?.5:0)*fr));if(exp){if(G.p.priv.mineExp)Pl.gainExp(exp,'出力');g.exp+=exp;privTip('每出一次力')}
  if(w.pay){const k=cutOf(w);let p=Math.round(w.pay*fr),c=Math.round(p*k);/* 抽成是動態的（例如一擔一文抽半文）：零頭記著，湊滿一文才算 */if(typeof w.cut=='function'&&k){G.workOdd=G.workOdd||{};const x=w.pay*fr*(1-k)+(G.workOdd[s.work]||0),net=Math.floor(x+1e-9);G.workOdd[s.work]=x-net;c=Math.max(0,p-net)}G.p.money+=p-c;g.pay=(g.pay||0)+p-c;if(c)g.cut=(g.cut||0)+c}
  if(w.c&&w.fac&&Fac.member(w.fac)){const n=Math.round(w.c*fr*10)/10;const s2=Fac.st(w.fac);s2.c=Math.round((s2.c+n)*10)/10;g.con=Math.round(((g.con||0)+n)*10)/10;g.conName=(DB.T.faction[w.fac]||{}).cname}
  if(w.fav&&fr>=1)World.addFav(w.fav[0],w.fav[1]);
  if(w.hp)Pl.heal(-Math.round(Pl.hpMax()*w.hp*fr));
  if(w.fx&&fr>=1){Fx.run(w.fx);/* 打工拿到的東西也列進結算（測試總表 162：砍苦竹沒列苦竹） */for(const m of String(w.fx).matchAll(/item\s+(\S+)\s+\+?(\d+)/g)){g.items=g.items||{};g.items[m[1]]=(g.items[m[1]]||0)+(+m[2])}}
  const cap=w.cap||6;if(G.daily.work[s.work]>=cap-1e-6&&G.idle&&fr>=1){setTimeout(()=>Idle.stop(`今天的「${w.name}」做滿了（每天 ${cap} 個時辰）`),0)}UI.hud()}
 function end(s){const w=W(s.work);if(!w)return;if(w.first&&!G.flags['做過:'+s.work]){G.flags['做過:'+s.work]=1;setTimeout(()=>Fx.run(w.first),600)}G.flags['做過:'+s.work]=1}
 DB.hook('work',id=>begin(id));
 /* 練功房：call train 房間名稱 [條件]（木人巷、演武場、練功房、靜室） */
 DB.hook('train',async(room,...c)=>{const cond=c.filter(x=>typeof x=='string').join(' ');if(cond&&!Cond.ok(cond)){UI.toast('這裡只給門內的人用');return}if(room=='木人巷'){if(G.p.hp<Pl.hpMax()*.3){UI.toast('傷太重，木人會打死你的');return}Pl.heal(-Math.round(Pl.hpMax()*.2));UI.toast('木人巷：生命 −20%，武技熟練度 ×1.5')}await UI.trainMenu(room)});
 DB.work({id:'禪定',name:'禪定',rate:0,cap:1});
 /* 會累的活（有經驗的出力活）：體力由 Idle 照分鐘扣 */
 const tires=s=>{const w=W(s.work);return !!(w&&(w.rate||0)>0)};
 return{begin,round,end,tires}})();
