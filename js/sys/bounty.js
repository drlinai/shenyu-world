'use strict';
/* ═══ 委託板與黑榜通緝 Bounty ═══（設計書 16.4～16.6、20.4；第 1 期 1.7.2、1.7.3）
   格式見 DEV.md 16.5。資料：DB.bounty({...})，kind:'委託' 或 '通緝'。
   公告牆：互動點寫 act:'call board'（看目前所在的區）或 'call board 青山城'。
   同步的公告牆：Bounty.link('青山城','青山礦區')＝兩區的牆列同一份委託（狀態本來就共用，一邊接了另一邊就是「接下」，哪邊都能交）。
   效果：bounty post 委託id ／ bounty wanted 通緝id ／ bounty take id（直接接下）／ bounty done id（劇情裡完成委託）
         bounty catch id（劇情裡抓到）／ bounty give id 鐵衣司|府衙 ／ bounty crime 平民|鐵衣|滅門 [人數] ／ bounty clear（撤銷玩家的通緝）
   掛勾：call pk NPCid [平民|鐵衣|滅門]　對 NPC 動手（殺了就記罪）
   條件：bounty:id=狀態（貼出／接下／追緝／已擒／已殺／完成／失敗／放走）、wanted（玩家在黑榜上）
   存檔：G.bounty={b:{id:{s,day,base,n}},me:{lives,kinds,on,day,amount,hunt,pend}} */
DB.T.bounty={};
DB.bounty=o=>{if(!o||!o.id)throw Error('DB.bounty 需要 id');if(DB.T.bounty[o.id])console.warn('DB.bounty 重複 id：'+o.id);o.kind=o.kind||'委託';DB.T.bounty[o.id]=o;
 const rw=Bounty.rewardText(o);
 DB.quest({id:o.id,name:(o.kind=='通緝'?'通緝：':'委託：')+o.name,tab:'委託',giver:o.giver||(o.kind=='通緝'?(o.list||'黑榜')+'・'+(o.where||''):'公告牆'),
  stages:o.kind=='通緝'?[`${o.rank||''} ${o.crime||''}；出沒：${o.where||'不明'}`,'已經抓到，帶去公告牆交給鐵衣司或府衙','已經正法，帶首級去公告牆領一半賞金']:[o.desc||'',o.desc||''],reward:rw});
 if(o.at)DB.map({id:o.at.map,points:[{x:o.at.x,at:o.at.at,label:o.at.label||'通緝犯：'+o.name,prop:o.at.prop,act:'call bountyMeet '+o.id,cond:'bounty:'+o.id+'=追緝'}]});
 return o};
const Bounty=(()=>{
 const S=()=>G.bounty||(G.bounty={b:{},me:{lives:0,kinds:{},on:0}});
 const st=id=>S().b[id];
 const D=id=>DB.T.bounty[id];
 const esc=s=>UI.esc(s==null?'':s);
 const fm=w=>Pl.fmtMoney(w||0);
 /* 擊殺數：at＝只算地圖代號含這幾個字的（'!赤金'＝不算赤金礦的）；沒寫就是哪裡打的都算（測試總表 58） */
 function killN(k,at){if(!at)return(G.stats.kills||{})[k]||0;const neg=at[0]=='!',w=neg?at.slice(1):at,KA=G.stats.killsAt||{};let n=0;for(const m in KA)if(m.includes(w)!=neg)n+=KA[m][k]||0;
  if(neg){let all=(G.stats.kills||{})[k]||0,inW=0;for(const m in KA)if(m.includes(w))inW+=KA[m][k]||0;return all-inW}return n}
 function rewardText(o){if(o.kind=='通緝')return`賞金 ${fm(o.money)}（交鐵衣司全額＋功勞；交府衙多兩成、沒有功勞，活捉的另加名聲＋5）`;const r=o.reward||{},L=[];if(r.money)L.push(fm(r.money));if(r.exp)L.push('經驗 '+(/h$/i.test(String(r.exp))?'約 '+Pl.questH(parseFloat(r.exp))+' 個時辰的挖礦量'/* 顯示換算後的（使用者 2026-12-07 任務換算 ÷3） */:r.exp));if(r.fame)L.push(r.fame[0]+'名聲 +'+r.fame[1]);/* 門派貢獻：名稱照門派自己的叫法（藥行貢獻、宗門貢獻、功德、功勞）；不是成員拿不到，標出來（測試總表 50、162） */
  if(r.fac){const cn=r.fac[2]||(DB.T.faction[r.fac[0]]||{}).cname||'貢獻',lab=/貢獻$/.test(cn)&&cn!='貢獻'?cn:r.fac[0]+cn;L.push(lab+' +'+r.fac[1]+(typeof Fac=='undefined'||typeof G=='undefined'||!G||Fac.member(r.fac[0])?'':'（'+r.fac[0]+'的人才有）'))}if(r.text)L.push(r.text);return L.join('、')||'—'}
 /* 這個委託要給哪個區的公告牆看 */
 const LINK={};const regs=rg=>[rg,...(LINK[rg]||[])];
 const onBoard=(o,rg)=>!o.board||!rg||regs(rg).some(r=>[].concat(o.board).includes(r));
 function link(...L){for(const a of L)LINK[a]=[...new Set([...(LINK[a]||[]),...L.filter(b=>b!=a)])]}
 /* 同步的別區公告牆在哪（給任務追蹤「回公告牆交差」用）：[{map,x,label}] */
 function linkedBoards(map){const M=typeof MAP!='undefined'&&MAP[map];const rg=(M&&M.rg)||map,o=[];
  for(const r of LINK[rg]||[])for(const k in DB.T.map)for(const p of DB.T.map[k].points||[]){const a=p.act||'';const m=a.match(/^call board\s+(\S+)/);
   if(m?m[1]==r:(/^call board$|^dialog d_公告牆$/.test(a)&&(MAP[k]||{}).rg==r))o.push({map:k,x:p.x,pt:p.id||p.label,label:p.label||'公告牆'})}return o}
 /* 「回哪裡的公告牆交差」（使用者 2026-12-08：只寫「回公告牆」不知道是哪一面） */
 function backTxt(id){const o=D(id),L=o&&o.board?[...new Set([].concat(o.board))]:[];return L.length?`回${L.length>3?L.slice(0,3).join('、')+'等地':L.join('、')}的公告牆交差`:'回公告牆交差'}
 function region(){const m=typeof MAP!='undefined'&&MAP[G.map];return(m&&m.rg)||G.map}
 function set(id,s){const b=S().b[id]||(S().b[id]={n:0});b.s=s;b.day=G.cal.day;Ex.dirty();return b}
 /* ── 自動貼出（auto:1）── */
 /* 出現等級（data/lv.js，使用者 2026-12-06）：委託到了等級才貼出；黑榜通緝是 0，開服就貼 */
 function autoPost(){for(const id in DB.T.bounty){const o=D(id);if(!o.auto||st(id))continue;if(o.cond&&!Cond.ok(o.cond))continue;if(o.lv&&G.p.lv<o.lv)continue;set(id,'貼出')}
  for(const id in S().b){const b=S().b[id],o=D(id);if(o&&o.repeat&&(b.s=='完成'||b.s=='失敗')&&G.cal.day>b.day)b.s='貼出';if(o&&o.days&&b.s=='接下'&&G.cal.day>b.took+o.days){b.s='失敗';b.day=G.cal.day;Quest.act(id,'fail')}}}
 /* ── 貼出 ── */
 function post(id){const o=D(id);if(!o){console.warn('沒有委託 '+id);return}const b=st(id);if(b&&b.s!='完成'&&b.s!='失敗'&&b.s!='放走')return;set(id,'貼出');
  if(o.kind=='通緝')Ev.news(`${/^鐵衣司/.test(o.list||'')?o.list:'鐵衣司'+(o.list||'黑榜')}新增：${o.name}，${o.crime||''}，賞金 ${fm(o.money)}。`,'傳聞');else UI.toast(`公告牆貼出新委託：「${o.name}」`,'gold')}
 /* ── 接下 ── */
 function take(id){const o=D(id);if(!o)return;const b=set(id,o.kind=='通緝'?'追緝':'接下');b.took=G.cal.day;
  if(o.need&&o.need.kill){const k=[].concat(o.need.kill);b.base=killN(k[0],k[2])}
  if(G.quests[id])delete G.quests[id];Quest.act(id,'start');if(o.onTake)Fx.run(o.onTake)}
 /* ── 放棄（測試總表 51，使用者 2026-12-08 選甲）：委託退回公告牆，可以再接；任務日誌記「放棄」 ── */
 function abandon(id){const o=D(id),b=st(id);if(!o||!b||(b.s!='接下'&&b.s!='追緝'))return;
  UI.confirm(`放棄委託「${o.name}」？委託會退回公告牆，之後想接可以再接；已經做的進度不算。`,()=>{set(id,'貼出');const q=G.quests[id];if(q){q.s='放棄';q.day=G.cal.day}UI.toast(`放棄委託：「${o.name}」`);if(typeof Track!='undefined'&&Track.fresh)Track.fresh();if(UI.tab)UI.render()})}
 const canAbandon=id=>{const b=st(id);return!!(D(id)&&b&&(b.s=='接下'||b.s=='追緝'))};
 /* 委託完成了沒：{ok, txt} */
 function progress(id){const o=D(id),b=st(id),n=o.need||{};
  if(n.kill){const[k,c,at]=[].concat(n.kill);const got=killN(k,at)-(b.base||0);const nm=(DB.T.enemy[k]||{}).name||(typeof EN!='undefined'&&EN[k]?EN[k].n:k);return{ok:got>=c,txt:`${nm} ${Math.min(got,c)}／${c}`}}
  if(n.item){const[k,c]=[].concat(n.item);const h=Inv.count(k),it=DB.T.item[k]||{},u=it.unit||'';return{ok:h>=(c||1),txt:`${it.name||k}：要交 ${c||1}${u}，身上有 ${h}${u}`}}
  if(n.cond){let t=n.text||'';if(typeof n.prog=='function')try{t=n.prog()||t}catch(e){}return{ok:Cond.ok(n.cond),txt:t}}return{ok:false,txt:'要照劇情完成'}}
 async function finish(id){const o=D(id),r=o.reward||{};const n=o.need||{};if(n.item){const[k,c]=[].concat(n.item);Inv.take(k,c||1)}
  const b=set(id,'完成');b.n=(b.n||0)+1;Quest.act(id,'done');if(r.money)Pl.money(r.money);if(r.exp){const v=/h$/i.test(String(r.exp))?Pl.hourExp(Pl.questH(parseFloat(r.exp))):+r.exp;Pl.gainExp(v,'委託');UI.toast(`委託完成：經驗 +${Math.round(v)}`,'gold')}if(r.fame)Pl.fame(r.fame[0],r.fame[1],r.fame[2]||'');
  if(r.fac&&typeof Fac!='undefined'&&Fac.member(r.fac[0]))Fac.addC(r.fac[0],r.fac[1],o.name);if(r.fx)await Fx.run(r.fx);Snd.play('coin')}
 /* ── 通緝犯：在地圖上遇到 ── */
 DB.hook('bountyMeet',async id=>{const o=D(id);if(!o||!st(id)||st(id).s!='追緝')return;
  const c=await UI.ask('通緝犯：'+esc(o.name),`<p>${esc(o.meet||`畫像上的人就在眼前。${o.crime||''}`)}</p><p class="mut">${esc(o.rank||'')}　賞金 ${fm(o.money)}</p>`,[['動手',1],['先不要',0]]);if(!c)return;
  const r=await Fight.start(o.battle||{id:'bounty_'+id,title:'通緝犯：'+o.name,enemies:[].concat(o.enemy||'zei'),flee:true,lethal:false});
  if(!r.win)return;const k=await UI.ask('拿下了',`<p>${esc(o.name)}倒在地上，沒有還手之力。</p>`,[['押走（活捉，賞金最多）','catch'],['就地正法（首級只領一半賞金；善惡 −5）','kill'],[`放走${o.female?'她':'他'}（任務失敗；善惡 ${(o.freeKarma!=null?o.freeKarma:-10)>=0?'+':'−'}${Math.abs(o.freeKarma!=null?o.freeKarma:-10)}）`,'free']]);
  if(k=='catch'){set(id,'已擒');Quest.act(id,'stage',1);UI.toast('押著犯人，去公告牆交給鐵衣司或府衙','gold')}
  else if(k=='kill'){set(id,'已殺');Quest.act(id,'stage',2);Pl.karma(-5)}
  else{set(id,'放走');Quest.act(id,'fail');Pl.karma(o.freeKarma!=null?o.freeKarma:-10);if(o.freeFx)await Fx.run(o.freeFx)}});
 /* ── 交人 ── */
 async function give(id,to){const o=D(id),b=st(id);if(!o||!b||(b.s!='已擒'&&b.s!='已殺'))return;const live=b.s=='已擒';let m=o.money||0;if(!live)m=Math.round(m/2);
  if(to=='府衙'){m=Math.round(m*1.2);if(live)Pl.fame(o.city||region()||'青山城',5,'交通緝犯給府衙')}
  else if(live){const merit=o.merit!=null?o.merit:Math.round((o.money||0)/2000);if(typeof Fac!='undefined'&&Fac.member('鐵衣司'))Fac.addC('鐵衣司',merit,'擒獲通緝犯');const ms=(DB.T.faction['鐵衣司']||{}).master;if(ms)World.addFav(ms,5);World.set('黑榜擒獲',(+World.flag('黑榜擒獲')||0)+1)}
  World.set('抓到通緝犯',1);/* 林捕頭「抓個通緝犯來，什麼都不用談」：交給誰、死活都算 */
  const bb=set(id,'完成');bb.to=to;bb.dead=!live;Quest.act(id,'done');Pl.money(m);Snd.play('coin');
  await UI.ask('交人',`<p>${esc(o.name)}交給了${to}。</p><p>領到賞金 ${fm(m)}${!live?'（只有首級，賞金減半）':''}${to=='鐵衣司'&&live?'；犯人身上的武學照規矩上繳。':''}${to=='府衙'&&live?'；府衙多給兩成，但沒有功勞。':''}</p>`,[['好',1]]);
  /* 活捉才有審問、招供、越獄、滅口（give）；就地正法的只交首級，改用 giveDead（使用者 2026-12-06） */
  const fx=(live?o.give:o.giveDead||{})?.[to];if(fx)await Fx.run(fx)}
 /* ── 玩家的罪：殺無辜上黑榜（1.7.3）── */
 const RULE={base:100000,per:50000,civ:3};
 function crime(kind,n){n=+n||1;const me=S().me;me.lives=(me.lives||0)+n;me.kinds[kind]=(me.kinds[kind]||0)+n;
  const hit=kind=='滅門'||kind=='鐵衣'||(me.kinds.平民||0)>=RULE.civ;me.amount=RULE.base+RULE.per*Math.max(0,me.lives-1);
  if(!me.on&&hit){me.on=1;me.day=G.cal.day;me.hunt=0;me.pend=0;World.set('上黑榜',1);const why=kind=='滅門'?'滅門':kind=='鐵衣'?'殺害鐵衣':'殺害手無寸鐵的平民';
   const t=`鐵衣司黑榜新增：${G.p.sur+G.p.name}，${why}，賞金 ${fm(me.amount)}。`;Ev.news(t,'傳聞');UI.sysQueue('黑榜',t+'\n你的畫像貼上了各城的公告牆。鐵衣司每 10 天會派一次追捕隊，一次比一次強。')}
  else if(me.on)UI.toast(`你的黑榜賞金漲到 ${fm(me.amount)}`)}
 function clear(){const me=S().me;me.on=0;me.pend=0;World.set('上黑榜',undefined);UI.toast('你的通緝撤銷了','gold')}
 /* 追捕隊：上榜後每 10 天一支，九品 → 八品 → 七品 */
 DB.on('day',day=>{if(!G)return;autoPost();const me=S().me;if(me.on&&day>me.day&&(day-me.day)%10==0){me.hunt++;me.pend=1}});
 DB.on('enter',id=>{if(!G||!G.bounty)return;const me=S().me;if(!me.on||!me.pend)return;const M=MAP[id];if(!M||!M.td||M.td.room||M.td.dark)return;me.pend=0;
  const tier=Math.min(3,me.hunt),en=['追捕隊・九品鐵衣','追捕隊・八品鐵衣','追捕隊・七品鐵衣'][tier-1];
  setTimeout(async()=>{if(Ex.busy||Ev.running){me.pend=1;return}Ex.busy=true;try{await Dlg.line('旁白',`鐵衣司的追捕隊找上你了！（第 ${me.hunt} 支，${['九','八','七'][tier-1]}品）`);
   const r=await Fight.start({id:'hunt_me',title:'鐵衣司追捕隊',enemies:Array(tier==3?2:3).fill(DB.T.enemy[en]?en:'zei'),flee:true,lethal:false,loseText:'你被追捕隊打倒，鎖鏈扣上了脖子……'});
   if(r.win)Ev.news(`黑榜犯${G.p.sur+G.p.name}擊退了鐵衣司的追捕隊。`,'傳聞');else if(r.flee)me.pend=1;else{Ex.busy=false;await Fx.run('ending D-追捕')}}finally{Ex.busy=false}},900)});
 /* ── 對 NPC 動手：call pk NPCid [平民|鐵衣|滅門] ── */
 DB.hook('pk',async(id,kind)=>{const d=DB.T.npc[id];if(!d)return;const p=d.panel||{};if(typeof kind=='object')kind=null;
  const c=await UI.ask('動手',`<p>真的要對${esc(d.name)}下殺手？</p><p class="mut">殺害無辜（平民三人以上、鐵衣、滅門）會上鐵衣司黑榜。</p>`,[['動手',1],['算了',0]]);if(!c)return;
  const r=await Fight.start({id:'pk_'+id,title:'殺人：'+d.name,enemies:[{id:'pk_'+id,name:d.name,look:typeof d.look=='string'?d.look:'np',str:p.str||6,agi:p.agi||6,spi:p.spi||5,hp:(p.str||6)*10,exp:Math.round(((p.str||6)+(p.agi||6))*3)}],flee:true,lethal:false});
  if(!r.win)return;World.npcSet(id,'dead');World.set(id,'死');Pl.karma(-50);World.mem(id,'被玩家殺死');
  crime(kind||(p.faction=='鐵衣司'?'鐵衣':'平民'),1);Ev.news(`有人在${(DB.T.map[G.map]||{}).name||(MAP[G.map]||{}).n||'某處'}殺了${d.name}。`,'傳聞')});
 /* ── 公告牆 ── */
 function board(rg){return new Promise(res=>{rg=rg||region();autoPost();
  const pb=document.getElementById('pickbox'),close=()=>{pb.hidden=true;pb.innerHTML='';res()};
  const draw=()=>{const L=Object.values(DB.T.bounty);let h='';const me=S().me;
   if(me.on)h+=`<div class="card on"><b>黑榜：${esc(G.p.sur+G.p.name)}</b>　<span class="mut">賞金 ${fm(me.amount)}</span><small>這是你的畫像。追捕隊已經來過 ${me.hunt} 支。</small></div>`;
   if(rg&&LINK[rg])h+=`<p class="mut">這面牆和${esc(LINK[rg].join('、'))}的公告牆同步：委託是同一份，在哪邊接、哪邊交都可以。</p>`;
   const b=UI.box('公告牆'+(rg?'・'+esc((DB.T.place[rg]&&rg)||(MAP[G.map]||{}).n||rg):''),h);b.classList.add('wbox');
   {const x=document.createElement('button');x.className='pbx';x.setAttribute('aria-label','關閉');x.textContent='✕';x.onclick=close;b.prepend(x)}
   const sec=t=>{const e=document.createElement('h3');e.textContent=t;b.append(e)};
   /* 卡片排版（使用者 2026-12-07：接下和交付按鈕同顏色分不清楚）：右上角寫狀態；按鈕放右下——接下黑色、交付紅色、還交不了的淡框不能按；能交付的卡片左邊紅條、排最上面 */
   const TAG={可接:'var(--ink)',進行中:'#7a6a55',追緝中:'#7a6a55',可交付:'var(--cin)'};
   const card=(head,tag,body,btns)=>{const c=document.createElement('div');c.className='card'+(tag=='可交付'?' on':'');c.innerHTML=`<div class="row" style="justify-content:space-between;gap:6px"><b>${head}</b><span style="font-weight:700;font-size:15px;color:${TAG[tag]}">${tag}</span></div>${body}`;
    const r=document.createElement('div');r.className='row end';r.style.marginTop='8px';for(const[t,f,k]of btns){const x=document.createElement('button');x.className='btn sm'+(k=='give'?' red':k=='off'?' ln':'');x.textContent=t;x.disabled=k=='off';x.onclick=async()=>{await f();draw()};r.append(x)}if(btns.length)c.append(r);b.append(c)};
   const rk=t=>t=='可交付'?0:t=='進行中'||t=='追緝中'?1:2;
   const W=L.filter(o=>o.kind=='通緝'&&st(o.id)&&st(o.id).s!='完成'&&st(o.id).s!='放走'&&st(o.id).s!='失敗'&&onBoard(o,rg));
   sec('鐵衣司黑榜・府衙通緝');if(!W.length)b.append(Object.assign(document.createElement('p'),{className:'mut',textContent:'目前沒有貼出的通緝。'}));
   const wt=s=>s=='貼出'?'可接':s=='已擒'||s=='已殺'?'可交付':'追緝中';W.sort((a,c)=>rk(wt(st(a.id).s))-rk(wt(st(c.id).s)));
   for(const o of W){const s=st(o.id).s;const btn=[];if(s=='貼出')btn.push(['揭下畫像（接下）',()=>take(o.id),'take']);if(s=='已擒'||s=='已殺'){btn.push(['交給鐵衣司',()=>give(o.id,'鐵衣司'),'give']);btn.push(['交給府衙',()=>give(o.id,'府衙'),'give']);for(const x of o.extra||[])if(!x.cond||Cond.ok(x.cond))btn.push([x.t,async()=>{set(o.id,'完成');Quest.act(o.id,'done');await Fx.run(x.fx)},'give'])}
    card(esc(o.name),wt(s),`<small class="mut">${esc(o.list||'黑榜')}・${esc(o.rank||'')}${s=='已擒'?'・已擒':s=='已殺'?'・已殺':''}</small><small>${esc(o.crime||'')}；出沒：${esc(o.where||'不明')}</small><small>賞金 ${fm(o.money)}</small>${o.warn&&s!='已殺'?`<small class="mut">${esc(o.warn)}</small>`:''}`,btn)}
   const C=L.filter(o=>o.kind!='通緝'&&st(o.id)&&(st(o.id).s=='貼出'||st(o.id).s=='接下')&&onBoard(o,rg));
   sec('委託');if(!C.length)b.append(Object.assign(document.createElement('p'),{className:'mut',textContent:'今天沒有新的委託。'}));
   const ct=o=>{const s=st(o.id).s;if(s=='貼出')return'可接';let ok=false;try{ok=progress(o.id).ok}catch(e){}return ok?'可交付':'進行中'};C.sort((a,c)=>rk(ct(a))-rk(ct(c)));
   for(const o of C){const s=st(o.id).s,t=ct(o),btn=[];let pg='';if(s=='貼出')btn.push(['接下',()=>take(o.id),'take']);else{const q=progress(o.id);pg=q.txt?`<small>進度：${esc(q.txt)}</small>`:'';btn.push([q.ok?'交付':'交付（還沒完成）',()=>finish(o.id),q.ok?'give':'off'])}
    card(esc(o.name),t,`<small class="mut">${esc(o.giver||'')}${o.level?'・建議 '+esc(o.level):''}</small><small>${esc(o.desc||'')}</small><small>報酬：${esc(rewardText(o))}</small>${pg}`,btn)}
   const ft=document.createElement('div');ft.className='row end';const x=document.createElement('button');x.className='btn ln';x.textContent='離開';x.onclick=close;ft.append(x);b.append(ft)};/* 使用者 2026-12-06：右上角 ✕、接下後不跳回頂部、離開在右下 */
  draw()})}
 DB.hook('board',(rg,ctx)=>board(typeof rg=='string'?rg:null));
 /* ── 效果、條件 ── */
 Fx.add('bounty',async(arg,A)=>{const op=A[0],id=A[1];
  switch(op){case'post':case'wanted':return post(id);case'take':return take(id);case'done':if(D(id))return finish(id);return;
   case'catch':set(id,'已擒');Quest.act(id,'stage',1);return;case'give':return give(id,A[2]||'鐵衣司');
   case'crime':return crime(A[1]||'平民',A[2]);case'clear':return clear();default:console.warn('看不懂的 bounty：'+arg)}});
 Cond.add(/^bounty:([^=]+)=(.+)$/,m=>((G.bounty&&G.bounty.b[m[1]])||{}).s==m[2]);
 /* bountyok:委託id：完成條件已經達成（還沒交差）——打怪地點用它讓目標打完就消失（使用者 2026-12-06） */
 Cond.add(/^bountyok:(.+)$/,m=>!!(G.bounty&&G.bounty.b[m[1]]&&D(m[1])&&progress(m[1]).ok));
 Cond.add(/^wanted$/,()=>!!(G.bounty&&G.bounty.me&&G.bounty.me.on));
 return{post,take,give,crime,clear,board,finish,abandon,canAbandon,progress,rewardText,backTxt,link,linkedBoards,state:id=>(st(id)||{}).s||'',region,RULE}})();
