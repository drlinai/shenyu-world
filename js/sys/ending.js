'use strict';
/* 結局：系統代理負責實作，見 DEV.md 第 16 節。下面這行先讓資料檔能登記結局。 */
DB.T.ending={};DB.ending=o=>{if(DB.T.ending[o.id])console.warn('DB.ending 重複 id：'+o.id);DB.T.ending[o.id]=o;return o};
/* ═══ 結局 Ending、過夜淡出 ═══（設計書 23.3、23.4、25.1；第 1 期 1.12）
   資料：DB.ending({id:'D-夜襲',kind:'死亡',name:'夜襲',text:'…'})、DB.ending({id:'P1S01',kind:'小結局',name:'礦工一生',text:'…'})
   效果：
     ending 結局id   D- 開頭＝死亡結局：播結局字卡 → 走 App.death（普通模式讀檔、硬核刪檔）
                     其他（P1S…）＝小結局：播結局畫面（文字＋統計）→「讀取自動存檔（回到主線前）」或「回標題」
                     硬核模式的小結局：故事到此結束，存檔刪除，只能回標題
     fade 文字       畫面淡出、浮出一行字、再淡入（過夜、親密場景一律用這個，不寫細節）
   結局圖鑑記在 localStorage 'shenyuW1_endings'（跨存檔，硬核也保留）：Ending.album() 打開。 */
const Ending=(()=>{
 const KEY='shenyuW1_endings';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 (()=>{const s=document.createElement('style');s.textContent=`
#endsc{position:fixed;inset:0;z-index:65;display:grid;place-items:center;background:radial-gradient(#1d2a36,#07090c);color:#e9f6ff;opacity:0;transition:opacity .9s;padding:20px;overflow:auto}
#endsc.on{opacity:1}#endsc.dead{background:radial-gradient(#3a1612,#070404)}
#endsc .eb{max-width:640px;width:100%;text-align:center}
#endsc small.k{display:block;letter-spacing:.4em;color:#9fc6d8;font-size:15px}#endsc.dead small.k{color:#e0a090}
#endsc h1{font-size:clamp(30px,6vw,52px);letter-spacing:.25em;margin:10px 0 18px;color:#cff6ff;text-shadow:0 0 16px #5fd0ff}
#endsc.dead h1{color:#ffd9cf;text-shadow:0 0 16px #c0402a}
#endsc p.tx{font-size:19px;line-height:1.9;margin:0 0 20px;white-space:pre-wrap}
#endsc .st{font-size:14px;color:#a9c0cc;line-height:1.8;margin-bottom:22px}
#endsc .bt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#endsc .bt .btn{width:auto;min-height:44px;font-size:17px;text-align:center}#endsc .btn.ln{color:#e9f6ff;box-shadow:inset 0 0 0 1.5px #9fc6d8}
#fadetx{position:fixed;inset:0;z-index:70;background:#0b0908;display:grid;place-items:center;opacity:0;transition:opacity .7s;pointer-events:auto}
#fadetx.on{opacity:1}#fadetx b{font-size:clamp(20px,4vw,30px);letter-spacing:.2em;color:#efe2c4;opacity:0;transition:opacity .8s;text-align:center;padding:0 24px;line-height:1.7}
#fadetx b.on{opacity:1}`;document.head.append(s)})();
 /* ── 圖鑑 ── */
 function store(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
 function record(id,e){const A=store(),o=A[id]||(A[id]={n:0,first:Date.now()});o.n++;o.last=Date.now();o.name=e.name;o.kind=e.kind;if(G&&G.p)o.who=G.p.sur+G.p.name;try{localStorage.setItem(KEY,JSON.stringify(A))}catch(x){}}
 const count=()=>Object.keys(store()).length;
 const isDeath=id=>/^D-/.test(id);
 /* 沒登記的結局 id 也能跑（名字＝id），只在主控台提醒 */
 function info(id){const e=DB.T.ending[id];if(e)return Object.assign({kind:isDeath(id)?'死亡':'小結局'},e);console.warn('沒有登記的結局：'+id);return{id,kind:isDeath(id)?'死亡':'小結局',name:id.replace(/^D-/,''),text:''}}
 /* 統計（23.4）：天數、等級、品級、職業、擊殺、名聲 */
 function stats(){if(!G||!G.p)return'';const p=G.p,r=Pl.rank(),k=Object.values(G.stats.kills||{}).reduce((a,c)=>a+c,0);const f=p.fame||{};let top='';for(const l of['州府','城'])for(const pl in f[l]||{})if(!top||f[l][pl]>top[1])top=[pl,f[l][pl]];
  return`開服第 ${G.cal.day} 天　Lv${p.lv}　${Pl.rankTxt()}${World.flag('造冊品級')?'（造冊 '+esc(World.flag('造冊品級'))+'）':''}<br>職業 ${esc(typeof Fac!='undefined'?Fac.jobTxt():p.job||'無')}　擊殺 ${k}　善惡 ${p.karma}<br>名聲：${top?esc(top[0])+' '+top[1]+'　':''}全國 ${f.全國||0}`}
 /* 結局畫面：回傳按下的按鈕值 */
 function screen(e,btns){/* 結局畫面也寫進回看（使用者 2026-12-10） */UI.logPop((isDeath(e.id)?'死亡結局':'小結局')+'・'+e.name,e.text?Txt.fill(e.text):e.name);return new Promise(res=>{let d=$('endsc');if(d)d.remove();d=document.createElement('div');d.id='endsc';if(isDeath(e.id))d.className='dead';
  d.innerHTML=`<div class="eb"><small class="k">${isDeath(e.id)?'死亡結局':'小結局'}・${esc(e.id)}</small><h1>${esc(e.name)}</h1>${e.text?`<p class="tx">${esc(Txt.fill(e.text))}</p>`:''}<div class="st">${stats()}</div><div class="bt"></div></div>`;
  const bt=d.querySelector('.bt');for(const[t,v,off]of btns){const b=document.createElement('button');b.className='btn '+(v==btns[0][1]?'red':'ln');b.textContent=t;b.disabled=!!off;b.onclick=()=>{Snd.play('click');d.classList.remove('on');setTimeout(()=>d.remove(),600);res(v)};bt.append(b)}
  document.body.append(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));Snd.play('gong')})}
 /* 等事件、對話、戰鬥都收完才換畫面（避免讀檔後被事件收尾改到新的存檔） */
 function after(f){let n=0;const t=setInterval(()=>{n++;if((!Ev.running&&!Dlg.depth&&!BV.active&&!Ex.busy)||n>100){clearInterval(t);f()}},80)}
 /* 讀自動存檔後：存檔是在節點開始時存的（狀態「進行中」），改回「待發生」才能重來 */
 function repair(){if(!G)return;for(const id in G.ev){const e=DB.T.event[id];if(e&&(e.kind=='big'||e.kind=='fac')&&G.ev[id].s=='進行中')G.ev[id].s='待發生'}}
 function loadAuto(s){App.cont(s||'auto');repair()}
 async function run(id){id=String(id||'').trim();if(!id){console.warn('ending 要寫結局 id');return'end'}if(!G)return'end';const e=info(id);
  if(typeof Idle!='undefined')Idle.stop('force');UI.hideSay();if(!$('panel').hidden)UI.close();record(id,e);Clock.pause('ending');
  if(isDeath(id)){await screen(e,[['……',1]]);App.mode='ending';Clock.resume('ending');after(()=>{App.mode='game';App.death(e.name).then(()=>{if(App.mode=='game')repair()})});return'end'}
  const hc=G.mode=='硬核';const au=!hc&&Save.peek('auto');
  const c=await screen(e,hc?[['回標題','title']]:[...UI.autoBtns(),['回標題','title']]);
  App.mode='ending';Clock.resume('ending');if(hc)Save.del('hc');
  after(()=>{if(c&&c!='title')loadAuto(c);else{App.mode='title';if(typeof Ex!='undefined')Ex.stop();UI.idleHide();UI.title()}});return'end'}
 /* ── 圖鑑畫面 ── */
 function album(){const A=store();const L=Object.values(DB.T.ending);for(const id in A)if(!DB.T.ending[id])L.push({id,kind:A[id].kind,name:A[id].name});
  const grp={小結局:[],死亡:[]};for(const e of L)(grp[isDeath(e.id)?'死亡':'小結局']).push(e);
  const got=L.filter(e=>A[e.id]).length;let h=`<p class="mut">已達成 ${got}／${L.length}（跨存檔記錄，硬核也保留）</p>`;
  for(const k of['小結局','死亡']){if(!grp[k].length)continue;h+=`<h3>${k=='死亡'?'死亡結局':'小結局'}</h3>`;for(const e of grp[k].sort((a,b)=>a.id<b.id?-1:1)){const a=A[e.id];h+=a?`<div class="card on"><b>${esc(e.name)}</b>　<span class="mut">${esc(e.id)}・達成 ${a.n} 次${a.who?'・'+esc(a.who):''}</span>${e.text?`<small>${esc(e.text)}</small>`:''}</div>`:`<div class="card dis"><b>？？？</b>　<span class="mut">${esc(e.id)}</span></div>`}}
  if(!L.length)h+='<p class="mut">還沒有任何結局資料。</p>';
  const b=UI.box('結局圖鑑',h);const x=document.createElement('button');x.className='btn ln';x.textContent='返回';x.onclick=()=>{$('pickbox').hidden=true;$('pickbox').innerHTML=''};b.append(x);$('pickbox').onclick=e=>{if(e.target==$('pickbox'))x.onclick()}}
 /* ── 過夜淡出：fade 文字 ── */
 function fade(t){return new Promise(res=>{Clock.pause('fadetx');let d=document.createElement('div');d.id='fadetx';d.innerHTML=`<b>${esc(t||'……')}</b>`;document.body.append(d);
  let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(k);const b=d.querySelector('b');b.classList.remove('on');setTimeout(()=>{d.classList.remove('on');setTimeout(()=>{d.remove();Clock.resume('fadetx');res()},720)},500)};
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('on')));setTimeout(()=>d.querySelector('b').classList.add('on'),750);const k=setTimeout(fin,750+800+Math.max(1600,[...(t||'')].length*90));
  d.onclick=e=>{e.stopPropagation();fin()};const kd=e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();e.stopPropagation();removeEventListener('keydown',kd,true);fin()}};addEventListener('keydown',kd,true);
  const was=res;res=()=>{removeEventListener('keydown',kd,true);was()}})}
 Fx.add('ending',arg=>run(arg));
 Fx.add('fade',async arg=>{await fade(Txt.fill(arg))});
 return{run,info,album,count,store,fade,repair}})();
