'use strict';
/* ═══ 排行榜 Rank、首位達成、首達寶箱 ═══（設計書 21.3、21.4、18.4；第 1 期 1.8.4、1.9、P1E03）
   資料寫在 data/pNN/sys_pNN.js：
   ── NPC 玩家（上榜的人）──
   Rank.npc({id:'慧悟',name:'慧悟',fac:'苦覺寺',job:'武僧',on:{pre:'P1E02',gap:4},off:{pre:'P1E01-e',gap:8},req:條件})
     等級用 DB.curve({id:'慧悟',pts:[…]})（同一個 id）。on＝哪天轉職上榜（可以是陣列：第一個 req 成立的那個）；off＝哪天從榜上消失。
     cap:{before:'P1E05-c',lv:16}＝這個節點完成前最多幾級（曲線只能照節點寫，用這個壓住中間的時段）。
     旗標 `<id>=死`（例如 楊凌=死）或 NPC 死亡（npc 楊凌 dead）就從榜上除名。上榜的人等級至少 10。
   ── 首位達成 ──
   Rank.first({id,name,lv:10,job:1（要轉職才算）,ev:'P1E03'（達成時把這個事件記成完成）,open:'排行榜開放'（達成時設的旗標）,
     npc:[{who,pre,gap,req,lv（達成那天他至少幾級）}],text:'全服公告：{who}…',me:'玩家先達成時的效果',npcFx:'NPC 先達成時的效果',fx:'不管誰達成都跑'})
     玩家比 NPC 先到（等級、轉職都符合）就是玩家拿到。
   Rank.first({id,window:1,lv:10,until:{pre,gap},me:'名額內達成的效果',closeText:'名額滿的公告'})　限時名額（前三十位白箱）
   ── 寶箱 ──
   Rank.chest({id:'藍箱',pool:[['說明','效果'],…]} 或 {fixed:['說明','效果']})；物品本身用 DB.item({id:'藍箱',use:{fx:'call openChest 藍箱'}})。
   效果 call chestCondense 金箱：金箱要在地上凝聚半個時辰，玩家要守在同一張地圖。
   讀等級：Rank.lv('楊凌')（含 10 級保底與首達那天的等級）；Ev.curve('楊凌') 是曲線原值。
   存檔：G.rank={first:{id:{who,name,day,lv}},lvAt:{等級:到達的日子},top,in10,cond} */
DB.T.npcp={};DB.T.first={};DB.T.chest={};
const Rank=(()=>{
 const R=()=>G.rank||(G.rank={first:{},lvAt:{},top:null,in10:0,cond:null});
 const npc=o=>{DB.T.npcp[o.id]=o;return o};
 const first=o=>{DB.T.first[o.id]=o;return o};
 const chest=o=>{DB.T.chest[o.id]=o;return o};
 const esc=s=>UI.esc(s==null?'':s);
 const now=()=>G.cal.day+Clock.hourF()/24;
 /* {pre,gap,req} 或陣列 → 到期日（前置沒完成＝null） */
 function dueOf(s){if(!s)return null;for(const q of[].concat(s)){if(q.req&&!Cond.ok(q.req))continue;return Ev.due({pre:q.pre,gap:q.gap||0,day:q.day})}return null}
 const dead=id=>World.flag(id)=='死'||!!(G.npcs[id]&&G.npcs[id].dead);
 function visible(n){if(n.req&&!Cond.ok(n.req))return false;if(dead(n.id))return false;const on=dueOf(n.on);if(on==null||G.cal.day<on)return false;const off=dueOf(n.off);return!(off!=null&&G.cal.day>=off)}
 function lv(id){let v=Ev.curve(id);if(v==null)v=1;const n=DB.T.npcp[id];if(n)for(const c of[].concat(n.cap||[]))if(!Ev.isDone(c.before))v=Math.min(v,c.lv);if(n&&visible(n))v=Math.max(v,10);const F=R().first;for(const k in F)if(F[k].who==id&&F[k].lv)v=Math.max(v,F[k].lv);return v}
 /* NPC 是哪一天到這個等級的（同級時先到的排前面） */
 function reach(id,L){const c=DB.T.curve[id];let d=99999;
  if(c){const P=c.pts;let i=0;for(let k=1;k<P.length;k++){if(Ev.isDone(P[k][0]))i=k;else break}const[n0,v0,r0]=P[i];const d0=n0=='開服'?r0:((G.ev[n0]||{}).day||0);
   if(L<=v0)d=d0;else if(i<P.length-1){const[,v1,r1]=P[i+1];d=d0+(L-v0)/Math.max(.001,(v1-v0)/Math.max(1,r1-r0))}}
  const n=DB.T.npcp[id];if(n&&L<=10){const on=dueOf(n.on);if(on!=null)d=Math.min(d,on)}
  const F=R().first;for(const k in F)if(F[k].who==id&&F[k].lv>=L)d=Math.min(d,F[k].day);return d}
 function myFac(){if(typeof Fac=='undefined')return'無門無派';const m=Fac.list()[0];const L=Fac.list();for(const k of L){const d=DB.T.faction[k];if(d&&d.job==G.p.job)return d.name}return m?DB.T.faction[m].name:'無門無派'}
 const meOn=()=>!!G.p.job;
 /* 排行榜：只有轉職過的人能上榜；等級高的在前，同級先到的在前 */
 function board(){const L=[];for(const id in DB.T.npcp){const n=DB.T.npcp[id];if(!visible(n))continue;const v=lv(id);L.push({id,name:n.name||id,fac:n.fac||'？',job:n.job||'？',lv:v,t:reach(id,v)})}
  if(meOn()){const p=G.p,a=R().lvAt[p.lv];L.push({me:1,id:'me',name:p.sur+p.name,fac:myFac(),job:p.job,lv:p.lv,t:a!=null?a:now()})}
  return L.sort((a,b)=>b.lv-a.lv||a.t-b.t||(a.me?1:0)-(b.me?1:0))}
 const open=()=>!!World.flag('排行榜開放');
 function myRank(){if(!open()||!meOn())return 0;return board().findIndex(e=>e.me)+1}
 /* ── 首位達成 ── */
 function meOk(f){const p=G.p;return p.lv>=f.lv&&(!f.job||!!p.job)}
 let busy=false;
 function check(){if(!G||busy||App.mode!='game')return;busy=true;try{const S=R(),day=G.cal.day;
  for(const id in DB.T.first){const f=DB.T.first[id];if(S.first[id])continue;if(f.req&&!Cond.ok(f.req))continue;
   if(f.window){const u=dueOf(f.until);if(u!=null&&day>=u){S.first[id]={closed:1,day};if(f.closeText)Ev.news(Txt.fill(f.closeText),f.ch||'公告');if(f.closeFx)Fx.run(f.closeFx);continue}
    if(meOk(f)){S.first[id]={who:'me',day};if(f.me)Fx.run(f.me)}continue}
   if(meOk(f)){win(f,null);continue}
   for(const q of f.npc||[]){if(q.req&&!Cond.ok(q.req))continue;if(dead(q.who))continue;const d=Ev.due({pre:q.pre,gap:q.gap||0,day:q.day});if(d!=null&&day>=d)win(f,q);break}}
  top()}finally{busy=false}}
 function win(f,q){const S=R(),me=!q;const name=me?G.p.sur+G.p.name:((DB.T.npcp[q.who]||{}).name||q.who);
  S.first[f.id]={who:me?'me':q.who,name,day:G.cal.day,lv:me?G.p.lv:(q.lv||f.lv)};
  if(f.ev){const e=G.ev[f.ev]||(G.ev[f.ev]={});e.s='完成';e.day=G.cal.day}
  if(f.open)World.set(f.open,1);World.set(f.id,me?'玩家':name);
  const t=Txt.fill(String(f.text||'全服公告：「{who}」達成{name}。').replace(/\{who\}/g,name).replace(/\{name\}/g,f.name||f.id));
  if(f.popup!==false)UI.sysQueue('全服公告',t);Ev.news(t,'公告');
  if(me&&f.me)Fx.run(f.me);if(!me&&f.npcFx)Fx.run(f.npcFx);if(f.fx)Fx.run(f.fx);Ex.dirty();UI.hud()}
 /* 榜首易主、玩家上榜：公頻／提示 */
 function top(){if(!open())return;const S=R(),B=board(),t=B[0];if(t&&S.top!=t.id){if(S.top)Ev.news(`等級排行榜第一易主：${t.me?'你':t.name}（${t.fac}，${t.lv} 級）`,'公頻');S.top=t.id}
  const i=B.findIndex(e=>e.me);if(i>=0&&i<10&&!S.in10){S.in10=1;World.set('上榜',1);UI.sysQueue('排行榜',`你的名字出現在神域等級排行榜上：第 ${i+1} 名。從今天起，全服都知道你了。`)}}
 /* ── 寶箱 ── */
 DB.hook('openChest',async id=>{const c=DB.T.chest[id];if(!c){console.warn('沒有寶箱 '+id);return}const it=DB.T.item[id]||{};
  const q=c.fixed||c.pool[Math.floor(Math.random()*c.pool.length)];Snd.play('level');await UI.ask(esc(it.name||id),`<p>寶箱打開，光芒散去……</p><p class="systx">恭喜你獲得：${esc(q[0])}</p>`,[['收下',1]]);await Fx.run(q[1]);World.set('首達寶箱數',(+World.flag('首達寶箱數')||0)+1)});
 DB.hook('chestCondense',id=>{const S=R();S.cond={item:id,map:G.map,left:30,lastT:G.t,warn:0};UI.sysPop(`${(DB.T.item[id]||{}).name||id}正在地上凝聚`,'約半個時辰，要守在這張地圖')});
 setInterval(()=>{if(!G||App.mode!='game'||!G.rank||!G.rank.cond)return;const c=G.rank.cond,dt=G.t-c.lastT;c.lastT=G.t;if(G.map==c.map){c.left-=dt;c.warn=0}else if(!c.warn){c.warn=1;UI.toast('寶箱還在原地凝聚，回去守著才會繼續')}
  if(c.left<=0){G.rank.cond=null;Inv.give(c.item,1,true);UI.sysPop(`${(DB.T.item[c.item]||{}).name||c.item}凝聚完成`,'只有你看得見，不能轉讓')}},1000);
 /* ── 時間掛勾 ── */
 DB.on('level',L=>{if(G)R().lvAt[L]=now();setTimeout(check,50)});
 DB.on('jobchange',()=>setTimeout(check,50));
 DB.on('day',()=>check());DB.on('hour',()=>check());
 /* ── 面板分頁「排行」 ── */
 function tab(b){const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  b.append(el('h3','','神域等級排行榜'));
  if(!open())b.append(el('p','mut','排行榜還沒開放。第一個 10 級轉職的人出現時，全服廣播並開放排行榜。'));
  else{const B=board();let h='<table>';for(let i=0;i<10;i++){const e=B[i];const no=String(i+1).padStart(3,'0');h+=e?`<tr${e.me?' style="color:var(--cin);font-weight:700"':''}><td class="mut">${no}</td><td>${esc(e.fac)}，${esc(e.name)}，${e.lv} 級，${esc(e.job)}</td></tr>`:`<tr><td class="mut">${no}</td><td class="mut">？？？</td></tr>`}b.append(el('div','',h+'</table>'));
   const r=myRank();b.append(el('p','mut',r?(r<=10?`你目前第 ${r} 名。`:`你目前第 ${r} 名，還沒進前十。`):G.p.lv>=10?'你還沒轉職，排行榜上看不到你（只有轉職過的人能上榜）。':'只有轉職過的人能上榜；同等級時先到的排前面；死亡會從榜上消失。'))}
  b.append(el('h3','','首位達成'));const S=R();
  for(const id in DB.T.first){const f=DB.T.first[id],s=S.first[id];let t;
   if(f.window)t=s?(s.who=='me'?`你在名額內達成（第 ${s.day} 天）`:`名額已滿（第 ${s.day} 天）`):'名額還沒滿';
   else t=s?`${s.who=='me'?'你':esc(s.name)}（開服第 ${s.day} 天）`:'還沒有人達成';
   b.append(el('div','card'+(s&&s.who=='me'?' on':''),`<b>${esc(f.name||id)}</b>　<span class="mut">${t}</span>${f.desc?`<small>${esc(f.desc)}</small>`:''}`))}
  if(S.cond)b.append(el('p','',`寶箱凝聚中：${esc((DB.T.item[S.cond.item]||{}).name||S.cond.item)}，還要約 ${Math.max(1,Math.ceil(S.cond.left))} 分鐘（${G.map==S.cond.map?'守著':'要回原地圖'}）`));
  const x=el('button','btn sm ln','結局圖鑑');x.style.marginTop='10px';x.onclick=()=>{if(typeof Ending!='undefined')Ending.album()};b.append(x)}
 setTimeout(()=>{if(typeof UI!='undefined'&&UI.addTab)UI.addTab('排行',tab,'傳聞')},0);
 return{npc,first,chest,lv,reach,board,myRank,check,visible,open,dueOf}})();
