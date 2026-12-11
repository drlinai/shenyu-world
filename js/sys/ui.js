'use strict';
/* ═══ 介面 UI ═══ HUD、對話框、彈窗、面板、標題、建角、掛機畫面、商店（設計書第 27 章） */
const UI=(()=>{
const $=id=>document.getElementById(id);const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let tab='角色',qtab='主線',sayRes=null,typing=null,skip=false;
/* 睡覺過場（淡出到按下「起床」）也算有視窗開著：這段時間到點的劇情等起床後才跳（測試總表 146） */function modal(){return!!App.sleeping||!$('panel').hidden||!$('pickbox').hidden||!$('say').hidden||!$('chap').hidden||!$('create').hidden||App.mode!='game'}
/* 提示的位置（使用者 2026-12-06：「獲得…」「好感 +2」在螢幕最上方很難察覺）：
   對話中 → 貼在對話框正上方（框會隨選項長高，提示在的時候每 0.15 秒跟著調）；平常 → 畫面下方；戰鬥中 → 維持原本的位置。 */
let toastT=0;
function toastPos(){const t=$('toasts'),say=$('say'),bx=$('saybox');if(!t)return;const S=(k,v)=>v==null?t.style.removeProperty(k):t.style.setProperty(k,v,'important');
 if(!t.children.length){clearInterval(toastT);toastT=0}
 if(say&&!say.hidden&&bx&&bx.offsetHeight){const r=bx.getBoundingClientRect();S('top','auto');S('bottom',Math.round(innerHeight-r.top+50)+'px')}
 else if(document.body.classList.contains('inbattle')){S('top',null);S('bottom',null)}
 else{S('top','auto');S('bottom','max(130px,22vh)')}}
function toast(s,c){logGot(s);const d=el('div','toast '+(c||''));d.textContent=s;$('toasts').append(d);while($('toasts').children.length>5)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),3200);toastPos();if(!toastT)toastT=setInterval(toastPos,150)}
function banner(a,b){logGot(a+(b?'　'+b:''));const q=$('qban');q.innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`;q.className='';void q.offsetWidth;q.className='show';Snd.play('page')}
/* ── HUD ── */
let hudT=0;
function hud(){if(!G||App.mode!='game'){$('hud').hidden=true;$('clock').hidden=true;return}$('hud').hidden=false;$('clock').hidden=false;const p=G.p,mx=Pl.hpMax(),nd=Pl.need(p.lv);
 $('hface').style.backgroundImage=`url(${Look.portrait()})`;
 const bar=(v,m,c)=>`<span class="hb ${c}"><u style="width:${Math.max(0,Math.min(100,v/m*100))}%"></u></span>`;
 const bk=p.lv>=10&&!p.job?Pl.bankLv():null,xpv=bk?bk.rest:p.exp,xpm=bk?bk.need:nd,qm=Pl.qiMax();
 const row=(n,v,m,c,t,dim)=>`<span class="hl${dim?' dim':''}">${n}</span>${bar(v,m,c)}<span class="hv${dim?' dim':''}">${t}</span>`;
 $('hstat').innerHTML=`<div class="hn"><b>${esc(p.sur+p.name)}</b><span>Lv${p.lv}</span><span>${Pl.rankTxt()}</span><i>${Pl.fmtMoney(p.money)}</i></div>`+
  (p.pts?`<div class="hpt"><em>自由點 ${p.pts}</em></div>`:'')+
  `<div class="hg">${row('生命',p.hp,mx,'hp',Math.round(p.hp)+'/'+mx)}${row('體力',p.stam,100,'st',Math.round(p.stam)+'/100')}${qm?row('氣血',p.qi,qm,'qi',Math.round(p.qi)+'/'+qm):row('氣血',0,1,'qi','0/0',1)}${row('經驗',xpv,xpm,'xp',bk?`存 ${Math.floor(p.bank)}（轉職升 Lv${bk.lv}）`:Math.floor(xpv)+'/'+xpm)}</div>`;
 clock();const f=Quest.focus();$('hobj').hidden=!f;if(f){const mn=!!(G.set&&G.set.hobjMin);$('hobj').classList.toggle('min',mn);$('hobj').innerHTML=`<b>${esc(f.t.replace(/（.*$/,''))}<u>${esc((f.t.match(/（.*$/)||[''])[0])}</u></b><span>${esc(f.h)}</span><small>${esc(f.s||'')}</small><i class="hx" aria-label="${mn?'展開任務提示':'收合任務提示'}">${mn?'›':'‹'}</i>`}}
function clock(){if(!G||App.mode!='game')return;const w=Clock.why();$('clock').innerHTML=`${(t=>{const i=t.indexOf('　');return i<0?esc(t):'<span class="cd">'+esc(t.slice(0,i))+'</span>　<span class="cd">'+esc(t.slice(i+1))+'</span>'})(Clock.display().replace(/^神域・開服/,''))}${w=='暫停中'?'<em class="ps">暫停中</em>':w=='野外'?'<em class="wd">野外</em>':''}${Idle.on?'<em class="id">掛機中'+(G.idle&&G.idle.x10?' ×10':'')+'</em>':''}`}
setInterval(()=>{if(G&&App.mode=='game')clock();logBtn()},500);
/* 經驗：冰涼氣息（6.1）——畫面邊緣閃冷光、浮出數字 */
let xpAcc=0,xpT=null;
function expFlash(n){xpAcc+=n;const f=$('xpfx');f.className='';void f.offsetWidth;f.className='on';clearTimeout(xpT);xpT=setTimeout(()=>{const d=el('div','xpnum','+'+xpAcc+' 經驗');$('toasts').append(d);setTimeout(()=>d.remove(),1600);xpAcc=0},250)}
/* ── 對話框 ── */
function say(kind,name,t,img){t=Clock.tag(String(t==null?'':t));logLine(kind,name,t);queueMicrotask(logBtn);return new Promise(r=>{const s=$('say');s.hidden=false;s.className=kind=='sys'?'sys':kind=='nar'?'nar':'';const im=$('sayimg');if(img){im.hidden=false;im.src=img}else im.hidden=true;if(typeof Jig!='undefined')Jig.set(img||null);$('sayname').textContent=name||'';$('sayopt').innerHTML='';$('saynext').hidden=false;const tx=$('saytx');clearInterval(typing);let i=0;
 sayRes=()=>{if(i<t.length){i=t.length;clearInterval(typing);tx.textContent=t;return}clearInterval(typing);sayRes=null;r()};
 if(skip){tx.textContent=t;i=t.length;setTimeout(()=>sayRes&&sayRes(),60);return}tx.textContent='';typing=setInterval(()=>{i+=2;tx.textContent=t.slice(0,i);if(i>=t.length)clearInterval(typing)},24)})}
/* 選項：接在目前的對話下面；dis＝不符條件（變灰） */
function options(list){skip=false;$('sayskip').classList.remove('on');return new Promise(r=>{const s=$('say');s.hidden=false;$('saynext').hidden=true;sayRes=null;clearInterval(typing);const b=$('sayopt');b.innerHTML='';list.forEach((o,i)=>{const d=el('button',o.dis?'dis':'');d.textContent=(i+1)+'. '+Clock.tag(o.t);d.disabled=!!o.dis;d.onclick=e=>{e.stopPropagation();Snd.play('page');logLine('opt','',Clock.tag(o.t));b.innerHTML='';r(i)};b.append(d)})})}
function hideSay(soft){$('say').hidden=true;if(lbtn)queueMicrotask(logBtn);if(!soft){skip=false;$('sayskip').classList.remove('on')}}
/* ── 彈窗 ── */
/* 捲動位置（使用者 2026-12-06：按了按鈕不要跳回最頂端）：同一個視窗重畫時，留在原本捲到的地方；
   中途跳出別的小視窗（確認、結果）再回來，也回到原本的位置。fresh＝換了一份清單，從頂端開始 */
const BACK=[];
function box(title,html,fresh){const p=$('pickbox'),old=!p.hidden&&p.querySelector(':scope>.pbox');let top=0;
 if(old&&old.dataset.t===title)top=old.scrollTop;
 else{if(old){BACK.push([old.dataset.t,old.scrollTop]);if(BACK.length>12)BACK.shift()}let i=BACK.length;while(i--&&BACK[i][0]!==title);if(i>=0){top=BACK[i][1];BACK.length=i}else if(!old)BACK.length=0}
 if(fresh)top=0;
 p.hidden=false;p.innerHTML='';p.onclick=null;const b=el('div','pbox',`<h2>${title}</h2>${html||''}`);b.dataset.t=title;p.append(b);if(top)queueMicrotask(()=>{b.scrollTop=top});return b}
/* 疊在目前視窗上面的確認框：底下的視窗不重畫，捲動位置不動。按外面＝否 */
function sure(title,html,yes,no){logPop(title,html);return new Promise(r=>{const o=el('div','');o.id='cfm';const b=el('div','pbox',`<h2>${title}</h2>${html||''}`);o.append(b);
 const done=(v,t)=>{o.remove();Snd.play('click');logLine('opt','',plain(t||(v?yes||'是':no||'否')));r(v)};for(const[t,v]of[[yes||'是',1],[no||'否',0]]){const x=el('button','card','<b>'+t+'</b>');x.onclick=e=>{e.stopPropagation();done(v,t)};b.append(x)}
 o.onclick=e=>{if(e.target==o)done(0)};document.body.append(o)})}
const shut=()=>{$('pickbox').hidden=true;$('pickbox').innerHTML=''};
function pick(t,opts){const b=box(t);opts.forEach(([n,d,f])=>{const c=el('button','card',`<b>${n}</b>${d?`<small>${d}</small>`:''}`);c.onclick=()=>{shut();Snd.play('click');f()};b.append(c)});if(!opts.length)b.append(el('p','mut','沒有可用項目'));const x=el('button','btn ln','返回');x.onclick=shut;b.append(x);$('pickbox').onclick=e=>{if(e.target==$('pickbox'))shut()}}
function confirm(t,f){logPop('',t);pick(t,[['確定','',()=>{logLine('opt','','確定');f()}]])}
/* ask：一定要選一個；choose：可以取消（回 null） */
function ask(title,html,btns){logPop(title,html);return new Promise(r=>{const b=box(title,html);btns.forEach(([t,v,off])=>{const x=el('button','card'+(off?' dis':''),'<b>'+t+'</b>');x.disabled=!!off;x.onclick=()=>{shut();Snd.play('click');if(btns.length>1)logLine('opt','',plain(t));r(v)};b.append(x)})})}
function choose(title,list,note){return new Promise(r=>{const b=box(esc(title),note?`<p class="warn">${esc(note)}</p>`:'');list.forEach(([t,v,off])=>{const x=el('button','card'+(off?' dis':''),'<b>'+t+'</b>');x.disabled=!!off;x.onclick=()=>{shut();Snd.play('click');r(v)};b.append(x)});const c=el('button','btn ln','取消');c.onclick=()=>{shut();r(null)};b.append(c);$('pickbox').onclick=e=>{if(e.target==$('pickbox')){shut();r(null)}}})}
/* 系統視窗（20.2）：await UI.sys(文字) */
const sys=t=>ask('系統',`<p class="systx">${esc(t)}</p>`,[['確定',1]]);
function sysPop(a,b){banner(a,b);toast(a+(b?'　'+b:''),'gold')}
/* 排隊的系統視窗：等沒有對話、戰鬥時才跳 */
/* 每則記下是哪一局（G）；讀檔、開新局、回標題後，上一局排著的不再跳。ok＝跳之前再確認一次還有效（測試總表 64） */
const Q=[];function sysQueue(title,t,ok){const o=[title,t];o.g=G;if(ok)o.ok=ok;Q.push(o)}
/* 掛機中升級：跳一個要按「知道了」的視窗，時間和掛機都停著等你（使用者 2026-12-07：掛機升級不會跳視窗暫停）。
   排在佇列最前面；還沒按掉之前又升級，併成同一則（顯示最新等級、累計點數）。 */
function lvQueue(lv,k){let o=Q.find(x=>x.lv&&x.g===G);if(!o){o=['升級',''];o.lv=lv;o.k=0;o.g=G;Q.unshift(o)}o.lv=lv;o.k+=k;
 o[1]=`恭喜，你升到 ${o.lv} 級，獲得 ${o.k} 點自由屬性點。
掛機暫停中，按「知道了」繼續。`}
setInterval(async()=>{while(Q.length&&(Q[0].g!==G||(Q[0].ok&&!(()=>{try{return Q[0].ok()}catch(e){return true}})())))Q.shift();if(!Q.length||!G||App.mode!='game'||BV.active||modal()||Ex.busy||Ev.running)return;const[t,x0]=Q.shift();const x=typeof x0=='function'?x0():x0;if(!x)return;Snd.play('gong');await ask(esc(t),`<p class="systx">${esc(x)}</p>`,[['知道了',1]]);hud()},600);
/* ── 商店：DB.shop({id,name,items:[物品id 或 [物品id,價格]],buy:[收購的物品id],open:條件}) ── */
/* 營業時間（使用者 2026-12-06 定案）：白天開的店至少 5～21 點營業，本來開更久的照舊；夜裡才開的不改 */
/* 商店卡片排版（使用者 2026-12-06：名稱、價格、敘述、持有要分得出來）：第一行名稱＋價格（靠右、朱紅），第二行敘述，第三行持有 */
const shopCard=(name,price,desc,own)=>`<span class="shh"><b>${name}</b><span class="shp">${price}</span></span>${desc?`<small>${desc}</small>`:''}<small class="sho">${own}</small>`;
function hours5(S){if(!S||S._h5)return S;S._h5=1;const m=/^hour:(\d+)-(\d+)$/.exec(S.open||'');if(m&&+m[1]<+m[2]){const a=Math.min(5,+m[1]),b=Math.max(21,+m[2]);S.open=`hour:${a}-${b}`;S.closed=String(S.closed||'打烊了').replace(/（[^）]*）$/,'')+`（${Clock.at(a)}～${Clock.at(b)}營業）`}return S}
/* 買賣分頁（使用者 2026-12-06：買跟賣不要混在一起，所有商店統一）：上面「買」「賣」兩個分頁，沿用行囊分類那排 .who 分頁的樣子。
   買：店裡賣的貨，點了要按「是」才買。賣：先列這家店特別收的東西（照店的收購價，整批賣出），再列行囊裡其他能賣的（定價五成，一次一個）。
   只收不賣的店，一打開就在「賣」。 */
function shop(id){return new Promise(r=>{const S=hours5(DB.T.shop[id]);if(!S){toast('沒有商店 '+id);r();return}if(S.open&&!Cond.ok(S.open)){toast(S.closed||'打烊了');r();return}
 const goods=()=>S.items.map(q=>Array.isArray(q)?q:[q,null]).filter(([k])=>DB.T.item[k]&&!(S.cond&&S.cond[k]&&!Cond.ok(S.cond[k])));
 let mode=goods().length?'買':'賣',flip=false;
 const draw=()=>{const b=box(esc(S.name),'',flip);flip=false;
  const n=el('div','who');for(const t of['買','賣']){const x=el('button',t==mode?'on':'',t);x.onclick=()=>{if(mode==t)return;mode=t;flip=true;Snd.play('click');draw()};n.append(x)}b.append(n);
  b.append(el('p','',`身上 <b>${Pl.fmtMoney(G.p.money)}</b>`));
  if(mode=='買')buyList(b,S,id,goods(),draw);else sellList(b,S,draw);
  const x=el('button','btn ln','離開');x.onclick=()=>{shut();r()};b.append(x)};draw()})}
function buyList(b,S,id,G0,redraw){if(!G0.length){b.append(el('p','mut','這裡只收東西，不賣。'));return}
 for(const[k,pr]of G0){const it=DB.T.item[k];const c=Math.round((pr!=null?pr:it.price||0)*(typeof Fac!='undefined'?Fac.disc(id,k):1)),ok=G.p.money>=c;const d=el('button','card'+(ok?'':' dis'),shopCard(esc(it.name),Pl.fmtMoney(c),esc(it.desc||''),`持有 ${Inv.count(k)}${it.unit||''}`));d.disabled=!ok;
  d.onclick=async()=>{if(!await sure('買東西',`<p>花 <b>${Pl.fmtMoney(c)}</b> 買下「${esc(it.name)}」？</p><p class="mut">身上 ${Pl.fmtMoney(G.p.money)}，買了剩 ${Pl.fmtMoney(G.p.money-c)}。</p>`))return;if(G.p.money<c){toast('錢不夠');redraw();return}G.p.money-=c;Inv.give(k,1);Snd.play('coin');toast('買下 '+it.name,'gold');hud();redraw()};b.append(d)}}
function sellList(b,S,redraw){const own=new Set(S.buy||[]);
 if(own.size){b.append(el('h3','',`本店收購（定價 ${Math.round((S.rate||.5)*100)/10} 成，整批賣出）`));
  for(const k of S.buy){const it=DB.T.item[k],n=Inv.count(k);if(!it)continue;const pr=Math.floor((it.price||0)*(S.rate||.5));const d=el('button','card'+(n?'':' dis'),shopCard(`賣出 ${esc(it.name)}`,`每${it.unit||'個'} ${Pl.fmtMoney(pr)}`,'',`持有 ${n}${it.unit||''}${n?`，全部賣出得 ${Pl.fmtMoney(pr*n)}`:''}`));d.disabled=!n;d.onclick=()=>{const m=Inv.count(k);if(!m)return;Inv.take(k,m);G.p.money+=pr*m;Snd.play('coin');toast(`賣出 ${it.name} ×${m}，得 ${Pl.fmtMoney(pr*m)}`,'gold');hud();redraw()};b.append(d)}}
 const L=Object.keys(G.inv).filter(k=>{const it=DB.T.item[k];return it&&it.price>0&&!own.has(k)&&icat(k)!='任務道具'&&Inv.count(k)-Gear.worn(k)>0});
 if(own.size)b.append(el('h3','','其他東西'));
 b.append(el('p','mut','照定價的一半收，一次一個。身上穿著的裝備、任務道具不收。'));if(!L.length)b.append(el('p','mut','行囊裡沒有能賣的東西。'));
 for(const k of L){const it=DB.T.item[k],pr=Math.max(1,Math.floor(it.price*.5)),n=Inv.count(k)-Gear.worn(k);const d=el('button','card',shopCard(`賣出 ${esc(it.name)}`,`每${it.unit||'個'} ${Pl.fmtMoney(pr)}`,esc(icat(k)),`可賣 ${n}${it.unit||''}`));d.onclick=()=>{Inv.take(k,1);G.p.money+=pr;Snd.play('coin');toast(`賣出 ${it.name}，得 ${Pl.fmtMoney(pr)}`,'gold');hud();redraw()};b.append(d)}}
/* ── 掛機畫面 ── */
function idleShow(){$('idle').hidden=false;idleUpdate();hud()}
function idleHide(){$('idle').hidden=true;delete $('idle').dataset.k;hud()}
function idleUpdate(){const s=Idle.cur;if(!s)return;const SH=Idle.SH;const k=Math.min(1,s.done/s.total);const g=s.g,box=$('idle');
 /* 外框只在換了掛機項目時重建；每秒只改文字，停止按鈕不重畫（不然按下去還沒放開就被換掉，點不到） */
 const key=s.kind+'|'+s.title;if(box.dataset.k!==key||!box.querySelector('.ibar')){box.dataset.k=key;
  box.innerHTML=`<b>${esc(s.title)}</b><div class="meter"><u class="ibar"></u></div><span class="itime"></span><small class="igain"></small><small class="mut ispd"></small><div class="row ibtns"><button class="btn sm ln" id="ix10"></button>${s.kind=='peiyuan'?'<small>服丹僵直中，不能停</small>':'<button class="btn sm red" id="istop">停止</button>'}</div>`;
  const x=$('ix10');{const go=e=>{e.preventDefault();e.stopPropagation();const c=Idle.cur;if(!c)return;c.x10=!c.x10;G.set.idleX10=c.x10;idleUpdate();hud()};x.addEventListener('pointerdown',go);x.onclick=e=>{e.preventDefault();e.stopPropagation()}}
  const b=$('istop');if(b){const go=e=>{e.preventDefault();e.stopPropagation();Idle.stop('stop')};b.addEventListener('pointerdown',go);b.onclick=go}}
 box.querySelector('.ibar').style.width=(k*100)+'%';{const x=$('ix10');if(x){x.textContent=s.x10?'10 倍速：開':'10 倍速：關';x.classList.toggle('on',!!s.x10)}box.querySelector('.ispd').textContent=s.x10?'10 倍速中：遊戲時間也快 10 倍（1 時辰＝現實 24 秒），世界照常推進':'時間照即時走（1 時辰＝現實 4 分鐘），可以離開去做別的事'}
 box.querySelector('.itime').textContent=`已過 ${(s.done/SH).toFixed(2)} 個時辰　${s.kind=='retreat'?`第 ${G.cal.day-s.day0+1}／${s.days} 天`:`還剩 ${((s.total-s.done)/SH).toFixed(2)} 個時辰`}`;
 box.querySelector('.igain').textContent=`${g.hits?`鑿擊 ${g.hits}　`:''}${g.exp?`經驗 +${Math.round(g.exp)}　`:''}${g.ore?`礦 +${g.ore}　`:''}${g.xp?`功法 +${g.xp.toFixed(1)}　`:''}${g.stam?`體力 ${g.stam>0?'+':''}${Math.round(g.stam)}`:''}`}
setInterval(()=>{if(Idle.on)idleUpdate()},1000);
function idleResult(why,L,lab){Snd.play('gong');ask('掛機結算',`<p><b>${esc(lab||'掛機結束原因')}：</b>${esc(why)}</p><p><b>這次掛機</b><br>${L.map(esc).join('<br>')}</p><p class="mut">時間暫停，等你回來。</p>`,[['好',1]]).then(()=>{if(typeof Ex!='undefined')Ex.grace=performance.now()+2500;hud()})}
/* ── 練功選單（9.3.1）── */
async function trainMenu(room){if(Idle.on)return;const A=Arts.list();if(!A.length){toast('還沒有學會任何功法');return}room=room||(G.map=='hut'?'住處':Ex.danger()>0?'野外':'');
 const L=A.map(a=>{const kind=a.d.type=='內功'?'inner':a.d.type=='外功'?'outer':'skill';const l=Idle.left(kind,room);return[`${a.d.type=='內功'?'練內功':a.d.type=='外功'?'練外功':'練武技'}：${a.d.name}（${a.realmName}）<small>今天還能練 ${(l/Idle.SH).toFixed(2)} 個時辰${kind!='inner'?'　每時辰體力 −10':''}</small>`,a.id,l<=0]});
 const id=await choose(`練功　今日修煉 ${(G.daily.cult/Idle.SH).toFixed(1)}／${Idle.cultCap(room)/Idle.SH} 時辰　內功 ${(G.daily.inner/Idle.SH).toFixed(2)}／${(Idle.innerCap(room)/Idle.SH).toFixed(2)} 時辰`,L);if(!id)return;
 const a=DB.T.art[id],kind=a.type=='內功'?'inner':a.type=='外功'?'outer':'skill',l=Idle.left(kind,room);
 const H=[.5,1,2,3,4,6].filter(h=>h*Idle.SH<=l+1e-6);const opts=H.map(h=>[`${h} 個時辰（現實約 ${h*4} 分鐘）`,h]);if(!H.length||l<6*Idle.SH&&l>H[H.length-1]*Idle.SH+1)opts.push([`練到今天的上限（${(l/Idle.SH).toFixed(2)} 個時辰）`,l/Idle.SH]);
 const h=await choose('練多久？',opts);if(!h)return;Idle.start({kind,art:id,min:h*Idle.SH,room,title:(kind=='inner'?'練內功：':'練武技：')+a.name})}
/* ── 面板 ── */
function open(t){if(Ex.busy||App.mode!='game'||BV.active)return;tab=t||tab;$('panel').hidden=false;render();Snd.play('page')}
function close(){$('panel').hidden=true;hud();Dot.paint(true)}
/* ═══ 未讀紅點（使用者 2026-12-06）═══
   任務：主線／支線／機緣／委託各自有異動（新出現一則、狀態改變、進度到下一步；每天變的「剩 N 天」不算），看過那個子分頁就消失；
   角色：還有沒加的自由屬性點就一直亮；傳聞：有新的公告、公頻、傳聞，打開看過就消失；
   排行：前十名的名次順序變了、有人上榜或掉出榜（等級數字變不算），打開看過就消失。
   右上的選單按鈕：上面任何一個亮就亮。其他分頁不放紅點。已讀紀錄存在 G.unread（G.seen 是舊引擎的地圖已探索，不能用）。 */
const Dot=(()=>{
 const QT=()=>typeof Quest!='undefined'?Quest.TABS.filter(t=>t!='首領'):[];/* 首領分頁不掛紅點（使用者 2026-12-11） */
 const qsig=t=>{try{return Quest.entries(t).map(e=>e.title+'|'+e.state+'|'+(e.lines||[]).map(l=>l&&l.d||'').join('')).sort().join('|')}catch(x){return''}};
 const nsig=()=>{const n=G.news&&G.news[0];return n?n.day+'|'+n.ch+'|'+n.t:''};
 const rsig=()=>{try{return typeof Rank!='undefined'&&Rank.open()?Rank.board().slice(0,10).map(e=>e.name).join('|'):''}catch(x){return''}};
 function S(){if(!G.unread||!G.unread.q){G.unread={q:{},news:nsig(),rank:rsig()};for(const t of QT())G.unread.q[t]=qsig(t)}return G.unread}
 let cache=null,at=0;
 function calc(force){if(!G)return{q:{}};const now=performance.now();if(!force&&cache&&now-at<1000)return cache;at=now;const s=S(),q={};for(const t of QT()){const g=qsig(t);if(s.q[t]==null)s.q[t]=g;q[t]=g!=s.q[t]}
  cache={q,任務:QT().some(t=>q[t]),角色:(G.p.pts||0)>0,傳聞:nsig()!=s.news,排行:rsig()!=s.rank};cache.any=cache.任務||cache.角色||cache.傳聞||cache.排行;return cache}
 function see(t,qt){if(!G)return;const s=S();if(t=='傳聞')s.news=nsig();if(t=='排行')s.rank=rsig();if(t=='任務'&&qt)s.q[qt]=qsig(qt);cache=null}
 function paint(force){if(!G||App.mode!='game')return;const m=$('hmenu');if(m)m.classList.toggle('dot',!!calc(force).any)}
 setInterval(()=>paint(),1500);
 return{calc,see,paint}})();
/* ═══ 對話回看（使用者 2026-12-07：要能看過去的對話內容，參考其他遊戲；放選單「回看」，右下角放小快捷鍵）═══
   記：NPC 台詞（名字＋內容）、旁白、系統台詞、你選的選項，以及所有跳出來的通知（提示、公頻／傳聞、橫幅：獲得、好感、排行榜易主……；使用者 2026-12-07：只要有跳出通知都要記）。同一則通知接連重複只記一次。
   G.log 存進存檔，最多 500 筆；照「第 N 天・時辰」分段，最新的在最下面，打開時捲到底。
   右下角「回看」：平常打開選單的回看頁；對話進行到一半按，疊一層視窗在對話上面，關掉回到原本的對話。 */
function logLine(k,n,t){if(!G||!t)return;const L=G.log||(G.log=[]);L.push({m:Math.floor(G.t||0),k:k||'say',n:n||'',t});if(L.length>500)L.splice(0,L.length-500)}
/* 彈出視窗也寫進回看（使用者 2026-12-10：所有彈出視窗、所有小提醒通知都要出現在回看）：標題＋內文（去掉標籤），連續兩則一樣的只記一次 */
function plain(h){const d=document.createElement('div');d.innerHTML=String(h||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h\d|small|b)>/gi,'$&\n');return d.textContent.replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()}
function logPop(title,html){if(!G||typeof App=='undefined'||App.mode!='game')return;const n=plain(title),t=plain(html)||n;if(!t)return;const L=G.log||[],z=L[L.length-1];if(z&&z.k=='pop'&&z.n==n&&z.t==t)return;logLine('pop',t==n?'':n,t)}
function logGot(s){if(!G||!s||typeof App=='undefined'||App.mode!='game')return;s=String(s);const L=G.log||[],z=L[L.length-1];if(z&&z.k=='got'&&z.t==s)return;logLine('got','',s)}
function logFill(b){const L=(G&&G.log)||[];if(!L.length){b.append(el('p','mut','還沒有紀錄。'));return}
 b.append(el('p','mut',`最近 ${L.length} 筆紀錄（最多留 500 筆）・最新的在最下面`));let card=null,key=null;
 for(const e of L){const d=Math.floor(e.m/1440)+1,h=Math.floor(e.m%1440/60),k=d+':'+h;
  if(k!==key){key=k;card=el('div','card',`<small class="mut">第 ${d} 天・${Clock.tm(e.m)}</small>`);b.append(card)}
  card.append(el('div','logl',e.k=='pop'?`<span class="logg">◇ ${e.n?'【'+esc(e.n)+'】':''}${esc(e.t).replace(/\n/g,'<br>')}</span>`:e.k=='got'?`<span class="logg">◆ ${esc(e.t)}</span>`:e.k=='opt'?`<span style="color:var(--cin)">▶ 你選了：${esc(e.t)}</span>`:e.k=='nar'||!e.n?`<span style="color:#6b5a45">${esc(e.t)}</span>`:`<b style="color:var(--deep)">${esc(e.n)}</b>：${esc(e.t)}`))}}
function tLog(b){logFill(b);queueMicrotask(()=>{b.scrollTop=b.scrollHeight})}
/* 對話中：疊在對話上面的回看視窗（ESC、✕、點外面都會關） */
function logBox(){if($('logov'))return;const o=el('div','');o.id='logov';const b=el('div','pbox','<h2>回看</h2>');const x=el('button','pbx','✕');x.setAttribute('aria-label','關閉');b.prepend(x);logFill(b);o.append(b);document.body.append(o);
 const kd=e=>{if(['Escape',' ','Enter','Tab'].includes(e.key)||/^[1-9]$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();if(e.key=='Escape')done()}};
 const done=()=>{o.remove();removeEventListener('keydown',kd,true);Snd.play('click')};addEventListener('keydown',kd,true);
 x.onclick=e=>{e.stopPropagation();done()};o.onclick=e=>{e.stopPropagation();if(e.target===o)done()};queueMicrotask(()=>{b.scrollTop=b.scrollHeight})}
/* 右下角的「回看」小按鈕；順便讓畫面上所有文字的時辰都補上 AM/PM 時:分（對話框的字在 say() 先補好） */
/* 回看圖示（使用者 2026-12-07：按鈕改成簡單圖示）：時鐘加逆時針箭頭 */
const LOG_ICO='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>';
let lbtn=null;
function tagNode(n){if(n.nodeType==3){const p=n.parentNode;if(!p||p.closest&&p.closest('#saytx,script,style,textarea'))return;const v=n.nodeValue;if(!/[子丑寅卯辰巳午未申酉戌亥]時/.test(v))return;const w=Clock.tag(v);if(w!==v)n.nodeValue=w;return}
 if(n.nodeType!=1||/^(SCRIPT|STYLE|TEXTAREA|INPUT|CANVAS|IMG)$/.test(n.tagName)||n.id=='saytx')return;const W=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),A=[];let t;while(t=W.nextNode())A.push(t);for(const q of A)tagNode(q)}
function logBtn(){if(!lbtn){lbtn=el('button','',LOG_ICO);lbtn.id='logbtn';lbtn.title='回看過去的對話';lbtn.setAttribute('aria-label','回看');document.body.append(lbtn);
  lbtn.onclick=e=>{e.stopPropagation();Snd.play('click');if(!$('say').hidden||Ex.busy||!$('pickbox').hidden)return logBox();if(tab=='回看'&&!$('panel').hidden)return close();open('回看')};
  tagNode(document.body);new MutationObserver(M=>{for(const m of M){if(m.type=='characterData')tagNode(m.target);else for(const a of m.addedNodes)tagNode(a)}}).observe(document.body,{childList:true,subtree:true,characterData:true})}
 lbtn.hidden=!(G&&App.mode=='game'&&!BV.active);/* 對話中右下角是對話框（▾ 在那裡）：移到「快轉」左邊 */const sk=$('sayskip'),st=lbtn.style;if(!lbtn.hidden&&!$('say').hidden&&sk&&sk.offsetParent){const r=sk.getBoundingClientRect();st.top=Math.round(r.top+(r.height-(lbtn.offsetHeight||32))/2)+'px';st.right=Math.round(innerWidth-r.left+8)+'px';st.bottom='auto'}else{st.top='';st.right='';st.bottom=''}}
const TABS={角色:tChar,武學:tArt,行囊:tInv,任務:tQuest,傳聞:tNews,好感:tFav,地圖:tMap,回看:tLog,系統:tSys};
/* 其他模組加分頁：UI.addTab(名稱,繪製函式,插在哪個分頁前面)；繪製函式掛 .show＝()=>布林，false 時不顯示這個分頁（不劇透） */
function addTab(n,f,before){const E=Object.entries(TABS);for(const k in TABS)delete TABS[k];let put=0;for(const[k,v]of E){if(k==before&&!put){TABS[n]=f;put=1}TABS[k]=v}if(!put)TABS[n]=f}
function render(){if(TABS[tab]&&TABS[tab].show&&!TABS[tab].show())tab='角色';$('ptitle').textContent=tab;Dot.see(tab,qtab);const DC=Dot.calc(true);const n=$('ptabs');n.innerHTML='';for(const k in TABS){if(TABS[k].show&&!TABS[k].show())continue;const b=el('button',(k==tab?'on':'')+(DC[k]&&(k!=tab||k=='角色')?' dot':''),k);b.onclick=()=>{tab=k;render();Snd.play('click')};n.append(b)}const b=$('pbody'),st=b.scrollTop,last=b.dataset.t;b.innerHTML='';TABS[tab](b);b.scrollTop=last==tab?st:0;b.dataset.t=tab}
/* 其他系統在角色分頁加段落：UI.addChar(b=>{…}) */
const CHX=[];function addChar(f){CHX.push(f)}
const row=(a,b)=>`<tr><td class="mut">${a}</td><td>${b}</td></tr>`;
const meter=(v,m,c)=>`<div class="meter ${c||''}"><u style="width:${Math.max(0,Math.min(100,v/m*100))}%"></u></div>`;
function tChar(b){const p=G.p,d=el('div','');d.innerHTML='<div></div>';const R=d.lastChild;gearDoll(b);
 /* 屬性欄（使用者 2026-12-07：寫清楚最終總額，再分項；字要分得出來）：
    第一行總數（基礎＋裝備＋功法）加粗放大；第二行小字分項，裝備綠、功法金並註明只在戰鬥中；第三行基礎上限 */
 const sv=(k,cap)=>{const g=Pl.gearOf(k),bo=Pl.boost(k),bs=Pl.base(k);const x=[`基礎 ${bs}`];if(g)x.push(`<span style="color:var(--jade)">裝備 ${g}</span>`);if(bo)x.push(`<span style="color:#b98a2e">功法 ${bo}（戰鬥中）</span>`);
  /* 功法只在戰鬥中算，平時的檢查（精神 12 才看得出礦脈等）只看基礎＋裝備：大字分開寫（使用者 2026-12-07：明明精神 20 卻說不到 12） */
  /* 排版（使用者 2026-12-07 嫌擠）：數字一行（平時、戰鬥中各標小字），分項、上限各自一行 */
  return`<div class="sv"><b>${Pl.st(k)}</b>${bo?`<i>平時</i><b class="bo">${Pl.st(k)+bo}</b><i>戰鬥中</i>`:''}</div><small class="mut sv2">${x.join(' ＋ ')}</small>${cap?`<small class="mut sv2" style="opacity:.7">${cap}</small>`:''}`};
 const r=Pl.rank(),nd=Pl.need(p.lv);
 let h=`<table>${row('人物',esc(p.sur+p.name)+'　'+p.sex)}${row('職業',typeof Fac!='undefined'?Fac.jobTxt():p.job||'無')}${row('身份',p.id)}${row('等級',`${p.lv}　經驗 ${Math.floor(p.exp)}/${nd}`+meter(p.exp,nd,'xp')+(p.bank?`<small>10 級未轉職，存著 ${Math.floor(p.bank)}（沒有上限；轉職時一次結算，可升到 Lv${Pl.bankLv().lv}）</small>`:''))}${row('品級',Pl.rankTxt()+'<small class="mut">（戰力評估）</small>')}${row('造冊品級',World.flag('造冊品級')?esc(World.flag('造冊品級')):'<span class="mut">未造冊</span>')}
 ${row('力量',sv('str','基礎上限 150（本境界）'))}${row('敏捷',sv('agi','基礎上限 150（本境界）'))}${row('精神',sv('spi',Arts.list().some(a=>a.d.spirit)?'':'基礎上限 30（未修精神類功法）'))}
 ${row('生命值',`${Math.round(p.hp)}/${Pl.hpMax()}`)}${row('氣血',Pl.qiMax()?`${Math.round(p.qi)}/${Pl.qiMax()}`:'<span style="opacity:.55">0（練內功才有）</span>')}${row('體力',`${Math.round(p.stam)}/100`+meter(p.stam,100,'r'))}${row('銅錢',Pl.fmtMoney(p.money))}${row('勢力',p.faction||'無')}
 ${row('遊戲天數',`開服第 ${G.cal.day} 天`)}${(()=>{const P=Ev.progress();return row('主線進度',`第 ${P.phase} 期　${P.last?'上一件大事「'+P.last.name+'」':'剛開服'}`)})()}</table>`;R.innerHTML=h;
 if(p.pts>0||Pl.allocSum()>0){const f=el('div','pts',`<b>自由屬性點 ${p.pts}</b>　<small class="mut">精神只能用自由點加到 30</small>`);const rw=el('div','row');if(p.pts>0)for(const k of['str','agi','spi']){const why=Pl.canAdd(k);const x=el('button','btn sm red',Pl.NM[k]+' ＋1');x.disabled=!!why;x.title=why;x.onclick=()=>{Pl.addPt(k);render()};rw.append(x)}
  const n=Pl.allocSum();if(n>0){const a=p.alloc;const x=el('button','btn sm',`重置屬性（退回 ${n} 點）`);x.onclick=async()=>{const c=await ask('重置屬性',`<p>把自由點配過的點數全部退回，重新分配。免費，隨時都能重置。</p><p>會退回：力量 ${a.str||0}、敏捷 ${a.agi||0}、精神 ${a.spi||0}。</p><p class="mut">初始的 5／5／5、修練長的、功法永久加的不會退。</p>`,[['重置',1],['取消',0]]);if(!c)return;const m=Pl.resetPts();toast(`退回 ${m} 點自由屬性點`,'gold');render()};rw.append(x)}f.append(rw);R.prepend(f)}
 b.append(d);for(const f of CHX){try{f(b)}catch(e){console.error(e)}}
 b.append(el('h3','','特權'));b.append(el('p','','每級的屬性點自己分配　成為武者前就看得到面板（精神高於對方時也看得到對方的）'));
 b.append(el('h3','','名聲與善惡'));const fm=p.fame;const fl=[];for(const l of['城','州府','省府'])for(const k in fm[l]||{})fl.push(`${k} ${fm[l][k]}`);fl.push('全國 '+(fm.全國||0));
 b.append(el('p','',`善惡 <b>${p.karma}</b>　名聲：${fl.join('　')}`+((fm.known||[]).length?`<br><small class="mut">以此聞名：${fm.known.slice(0,3).map(q=>q.place+'「'+esc(q.why)+'」').join('、')}</small>`:'')));
 b.append(el('p','','陣營聲望：'+Object.entries(p.camp).map(([k,v])=>`${k} ${v}`).join('　')));
 b.append(el('h3','','經驗來源'));const tot=Object.values(p.expSrc).reduce((a,c)=>a+c,0);b.append(el('p','',tot?Object.entries(p.expSrc).sort((a,c)=>c[1]-a[1]).map(([k,v])=>`${k} ${v}（${Math.round(v/tot*100)}%）`).join('　'):'<span class="mut">還沒有</span>'));
 const days=Object.keys(p.expDay).slice(-7);if(days.length)b.append(el('p','mut','最近幾天：'+days.map(d=>`第${d}天 ${p.expDay[d]}`).join('　')))}
/* ── 角色頁的裝備（使用者 2026-12-06）：立繪在中間，左右各 4 格；點格子換裝、卸下 ── */
const EQN={str:'力量',agi:'敏捷',spi:'精神',atk:'攻擊',def:'防禦',hp:'生命'};
function eqTxt(it){if(it&&it.gx&&typeof GearX!='undefined')return GearX.short(it);const e=(it&&it.eq)||{},L=[];for(const k in EQN)if(e[k])L.push(EQN[k]+(k=='atk'||k=='def'?' ':' +')+e[k]);if(e.mine)L.push('鑿擊 ×'+e.mine);return L.join('、')||'沒有加成'}
function gearDoll(b){const w=el('div','doll'),col=L=>{const c=el('div','dcol');for(const s of L)c.append(slotBtn(s));return c};
 w.append(col(['head','wield','armor','wrist']),el('div','dmid',`<img alt="立繪" src="${Look.portrait()}">`),col(['acc','wield2','feet','acc2']));b.append(w);
 b.append(el('p','mut dnote','兩手的力量、敏捷加成都算，攻擊只算較高的那把；挖礦用兩手裡鑿得最快的鎬。'));
 /* 套裝（使用者 2026-12-11）：穿著的套裝件數與加成 */if(typeof GearX!='undefined'){const S=GearX.summary();if(S.length)b.append(el('p','dnote','套裝：'+S.join('<br>')))}}
function slotBtn(s){const it=Gear.it(s);const x=el('button','card dslot'+(it?' on':''),`<b>${Gear.NM[s]}</b>${it?`<small${it.gx&&GearX.color(it)?` style="color:${GearX.color(it)}"`:''}>${esc(it.name)}</small><small class="mut">${esc(eqTxt(it))}</small>`:'<small class="mut">（空）</small>'}`);x.onclick=()=>pickGear(s);return x}
async function pickGear(s){const L=Object.keys(G.inv).filter(k=>Gear.fits(k,s)).map(k=>{const it=DB.T.item[k],here=G.p[s]==k,move=!here&&Gear.worn(k)>=Inv.count(k);const c=it.gx?GearX.color(it):'';return[`<span${c?` style="color:${c}"`:''}>${esc(it.name)}</span>${it.eq&&typeof GearX!='undefined'?'　<span class="mut">'+esc(GearX.tag(it))+'</span>':''}${here?'（裝備中）':move?'（從另一格換過來）':''}<small>${esc(eqTxt(it))}</small>`,k,here]});
 if(G.p[s])L.unshift(['卸下','__off']);if(!L.length){toast('行囊裡沒有能放在「'+Gear.NM[s]+'」的裝備');return}
 const k=await choose(Gear.NM[s],L);if(!k)return;if(k=='__off')Gear.off(s);else Gear.put(k,s);render()}
function tArt(b){const L=Arts.list();const top=el('div','row');const t=el('button','btn red','練功（掛機）');t.onclick=()=>{close();trainMenu()};top.append(t,el('span','mut',`今天修煉 ${(G.daily.cult/Idle.SH).toFixed(1)}／6 時辰　內功 ${(G.daily.inner/Idle.SH).toFixed(2)}／${(Idle.innerCap()/Idle.SH).toFixed(2)} 時辰（精神÷20）`));b.append(top);
 const g=el('div','grid');for(const a of L){const nd=Arts.NEED[a.s.r]||1;const bo=Object.entries(a.d.boost||{}).map(([k,v])=>(k=='all'?'三項':k=='both'?'雙項':Pl.NM[k]||k)+' '+(v[a.s.r-1]||0)).join('、');g.append(el('div','card',`<b>${esc(a.d.name)}</b>　<span class="mut">${a.d.tier}・${a.d.type}${a.d.sub?'（'+a.d.sub+'）':''}</span><small>${a.realmName}　${a.d.type=='內功'?'經驗':'熟練度'} ${a.s.xp.toFixed(1)}/${nd}</small>${meter(a.s.xp,nd)}<small>${bo?'增幅：'+bo:''}</small><small class="mut">${esc(a.d.desc||'')}</small>`))}if(!L.length)g.append(el('p','mut','尚未習得功法。'));b.append(g)}
/* ── 行囊分類（使用者 2026-12-06）── */
const ICAT=['全部','裝備','丹藥','食物','秘笈','材料','寶箱','任務道具','其他'];let itab='全部';
const ICAT_FIX={鮮魚:'材料',泥鰍肉:'食物',鯰魚肉:'食物',蟲蛹:'材料',赤銅:'材料',百鍊赤金:'材料',冰霜熊膽:'材料',修羅蛙毒腺:'材料',ore2:'材料',礦洞地圖:'其他'};
function icat(k){const it=DB.T.item[k]||{},u=it.use||{};if(ICAT_FIX[k]||ICAT_FIX[it.name])return ICAT_FIX[k]||ICAT_FIX[it.name];if(it.cat)return it.cat;
 if(it.eq)return'裝備';if(it.book||/^《|秘笈|秘籍|殘卷|殘本|殘頁|真經|經書/.test(it.name||''))return'秘笈';if(/寶箱/.test(it.name||''))return'寶箱';
 if(u.meal)return'食物';if(it.use&&/地圖|通行|牒/.test(it.name||''))return'任務道具';if(it.use)return'丹藥';
 if(!it.price)return'任務道具';if(/礦|草|藥材|殼|毒囊|皮|骨|鐵|晶|苔|竹|石|精|血|筋/.test(it.name||''))return'材料';return'其他'}
function tInv(b){const n=el('div','who');for(const c of ICAT){const k=c=='全部'?Object.keys(G.inv).length:Object.keys(G.inv).filter(x=>icat(x)==c).length;if(c!='全部'&&!k)continue;const x=el('button',c==itab?'on':'',`${c} ${k}`);x.onclick=()=>{itab=c;render()};n.append(x)}b.append(n);if(itab!='全部'&&!Object.keys(G.inv).some(x=>icat(x)==itab))itab='全部';b.append(el('p','',`身上 <b>${Pl.fmtMoney(G.p.money)}</b>　手持 ${['wield','wield2'].map(x=>G.p[x]&&DB.T.item[G.p[x]]?esc(DB.T.item[G.p[x]].name):'').filter(Boolean).join('、')||'空手'}`));const g=el('div','grid');for(const k in G.inv){const it=DB.T.item[k];if(!it)continue;if(itab!='全部'&&icat(k)!=itab)continue;const on=Gear.worn(k)>0;const c=el('div','card'+(on?' on':''),`<b${it.gx&&GearX.color(it)?` style="color:${GearX.color(it)}"`:''}>${esc(it.name)}</b>${G.inv[k]>1||it.unit?' ×'+G.inv[k]+(it.unit||''):''}${on?'　<span class="mut">（裝備中）</span>':''}<small>${esc(it.desc||'')}</small>${it.eq&&typeof GearX!='undefined'?GearX.detail(it):''}`);
 if(it.use){const x=el('button','btn sm red',it.book?'學習':'使用');x.onclick=async()=>{const u=it.use;if(u.pill||u.artxp||u.fx){close();await Inv.use(k);return}await Inv.use(k);render()};c.append(x)}if(it.eq){/* 有兩個以上（例如兩枚指環、兩把刀）時，還有空格就能再裝一件 */const fr=Gear.worn(k)<Inv.count(k)&&Gear.slotsOf(k).find(x=>!G.p[x]);if(!on||fr){const x=el('button','btn sm',on?'再裝一件':'裝備');x.onclick=()=>{fr?Gear.put(k,fr):Inv.equip(k);render()};c.append(x)}if(on){const x=el('button','btn sm','卸下');x.onclick=()=>{Inv.equip(k);render()};c.append(x)}}g.append(c)}if(!Object.keys(G.inv).length)g.append(el('p','mut','空空如也'));b.append(g)}
function tQuest(b){const n=el('div','who'),DC=Dot.calc();for(const k of Quest.TABS){const x=el('button',(k==qtab?'on':'')+(k!=qtab&&DC.q[k]?' dot':''),k);x.onclick=()=>{qtab=k;render()};n.append(x)}b.append(n);const E=Quest.entries(qtab);if(!E.length)b.append(el('p','mut',qtab=='主線'?'目前沒有可以做的主線。能做的時候會出現在這裡。':qtab=='機緣'?'目前沒有機緣。開始前 3 天會出現在這裡。':qtab=='首領'?'還沒發現首領。走到有首領盤踞的地方，就會記在這裡。':'沒有'));
 /* 排序（使用者 2026-12-06：新的、沒完成的在最上面，舊的、完成的在最下面，完成的淡一點）：
    進行中的照時間新到舊；完成、放棄、失敗、錯過的收到最下面「已完成」，卡片變淡 */
 const DONE=/^(完成|放棄|自動|失敗|支線失敗|錯過|沒機會|放走|沒發生)$/,ord=L=>L.sort((a,b)=>(b[0].t||0)-(a[0].t||0)||b[1]-a[1]).map(x=>x[0]);
 const IX=E.map((q,i)=>[q,i]),LIVE=ord(IX.filter(([q])=>!DONE.test(q.state))),FIN=ord(IX.filter(([q])=>DONE.test(q.state)));
 /* 卡片排版（使用者 2026-12-06：顏色、字大小都一樣，不易讀；參考其他遊戲）：
    標題列＝分類標籤（顏色分類）＋標題＋右上狀態徽章；內容＝左欄小標籤、右欄內容（換行對齊右欄）；補充說明小灰字；已結束的縮成一行，點了才展開 */
 const TC={主線:'#a8322a',勢力主線:'#9a6b1f',機緣:'#c0582a',支線:'#4f7a3a',委託:'#3f6a86',首領:'#5d3f6e'};
 const BC=t=>/^(完成)$/.test(t)?'#4f7a3a':/失敗|錯過|沒機會/.test(t)?'#a8322a':/^(放棄|自動|放走|等待出現)$/.test(t)?'#7a6a52':/後開始|先處理/.test(t)?'#8a6a3a':'#a8322a';
 const tm=x=>esc(x).replace(/([子丑寅卯辰巳午未申酉戌亥]時 [AP]M \d\d:\d\d)/g,'<span class="nw">$1</span>');
 const body=q=>{let h='',kv='',nt='';for(const l of q.lines){const o=typeof l=='string'?((m=>m?{k:m[1],v:m[2]}:{d:l})(l.match(/^(.{1,4})：(.+)$/))):l;
   if(o.k)kv+=`<span class="qk">${esc(o.k)}</span><span>${tm(o.v)}${o.h?`<span class="qhint">${tm(o.h)}</span>`:''}</span>`;else if(o.d)h+=`<div class="qd">${tm(o.d)}</div>`;else if(o.n)nt+=`<div class="qhint">${tm(o.n)}</div>`}
  return h+(kv?`<div class="qkv">${kv}</div>`:'')+(nt?`<div class="qnote">${nt}</div>`:'')};
 const head=q=>`<div class="qh"><span class="qtag" style="background:${TC[q.tag]||'#7a6a52'}">${esc(q.tag||'')}</span><span class="qtt">${esc(q.title)}</span>${q.track?'<span class="qst" style="color:#3f6a86;border-color:#3f6a86">追蹤中</span>':''}<span class="qst" style="color:${BC(q.badge||q.state)};border-color:${BC(q.badge||q.state)}">${esc(q.badge||q.state)}</span></div>`;
 const card=(q,done)=>{if(done){const c=el('div','qfin',head(q));const bd=el('div','qbd',(q.org?`<div class="qorg">${esc(q.org)}</div>`:'')+body(q));bd.hidden=true;c.append(bd);c.onclick=()=>{bd.hidden=!bd.hidden};b.append(c);return}
  const c=el('div','qc',head(q)+(q.org?`<div class="qorg">${esc(q.org)}</div>`:'')+body(q));c.style.borderLeftColor=TC[q.tag]||'#7a6a52';
  if(q.btns.length){const r=el('div','qbt');for(const[t,f]of q.btns){const x=el('button','btn sm red',t);x.onclick=()=>{f();setTimeout(render,50)};r.append(x)}c.append(r)}b.append(c)};
 for(const q of LIVE)card(q,false);if(E.length&&!LIVE.length)b.append(el('p','mut','目前沒有進行中的。'));if(FIN.length){b.append(el('h3','',`${FIN.some(q=>/失敗|錯過|沒機會|放棄/.test(q.state))?'已結束':'已完成'}（${FIN.length}）`));for(const q of FIN)card(q,true)}}
function tNews(b){b.append(el('p','mut','全服公告與各地傳聞（最新的在上面）'));for(const n of G.news)b.append(el('div','card',`<small class="mut">第 ${n.day} 天・${esc(n.ch)}</small>${esc(n.t)}`));if(!G.news.length)b.append(el('p','mut','沒有'))}
function tFav(b){b.append(el('p','mut','好感五階：相識 0～19　熟絡 20～39　曖昧 40～59　心動 60～79　戀人 80～100（只有感情線角色會到曖昧以上）'));/* 只列真的打過交道的人（說過話、好感有變動）；「見過」本身不列成記憶（測試總表 121） */const ids=new Set([...Object.keys(G.fav),...Object.keys(G.mem)].filter(id=>(G.mem[id]||[]).includes('見過')||(G.fav[id]||0)!=0));const g=el('div','grid');for(const id of ids){const d=DB.T.npc[id];if(!d)continue;g.append(el('div','card',`<b>${esc(d.name)}</b>　${World.fav(id)}　<span class="mut">${World.favStage(id)}${!d.romance&&World.fav(id)>=40?'（不談感情，停在熟絡）':''}</span>${meter(World.fav(id),100,'r')}<small class="mut">${(G.mem[id]||[]).filter(x=>x!='見過').map(esc).join('、')}</small>`))}if(!ids.size)g.append(el('p','mut','還不認識誰。'));b.append(g)}
/* 地圖頁：九宮格（目前這區）／全圖（使用者 2026-12-06） */let mtab='九宮格';
function tMap(b){const n=el('div','who');for(const c of['九宮格','全圖']){const x=el('button',c==mtab?'on':'',c);x.onclick=()=>{mtab=c;render()};n.append(x)}b.append(n);if(mtab=='全圖'){TD.worldGrid(b);return}TD.regionMap(b);b.append(el('p','mut','走到地圖邊緣就到隔壁的地塊或官道。城與城之間：步行、騎馬自己走；馬車、商隊（每個城村的驛車，或車馬行櫃檯）、坐船（碼頭）付錢瞬間到達。'));if(typeof Travel!='undefined')Travel.worldMap(b)}
/* 自動存檔：簡短說明（第幾天、時辰、地點）與死亡畫面的按鈕 */
/* 存檔清單寫實際的幾點幾分（只寫時辰會被補成那個時辰開頭的整點，差一小時；測試總表 135） */function sInfo(d){const t=Save.info(d);return d?t.replace(/(天 )[子丑寅卯辰巳午未申酉戌亥]時/,(_,a)=>a+Clock.tm(d.t||0)):t}
function autoTxt(d){if(!d)return'空';const t=d.t||0,h=Math.floor((t%1440)/60);const m=(DB.T.map[d.map]||{}).name||(typeof MAP!='undefined'&&MAP[d.map]?MAP[d.map].n:d.map);return`第 ${d.cal.day} 天 ${Clock.tm(t)}　${m}　Lv${d.p.lv}`}
function autoBtns(){return Save.AUTOS.map((s,i)=>{const d=Save.peek(s);return['讀取自動存檔・'+Save.AUTO_NAME[i]+(d?'（'+autoTxt(d)+'）':'（空）'),s,!d]})}
function tSys(b){const hc=G.mode=='硬核';const g=el('div','grid');
 if(hc)g.append(el('div','card','<b>硬核模式</b><small>只有一個自動存檔（睡覺、換地圖、事件開始時存）。死亡會刪除存檔。</small>'));
 else{b.append(el('h3','','自動存檔（3 份）'));const ga=el('div','grid');Save.AUTOS.forEach((s,i)=>{const d=Save.peek(s);const c=el('div','card',`<b>自動・${Save.AUTO_NAME[i]}</b><small>${sInfo(d)}</small>`);const r=el('div','row');const ld=el('button','btn sm ln','讀檔');ld.disabled=!d;ld.onclick=()=>confirm('讀取自動存檔（'+Save.AUTO_NAME[i]+'）？目前沒存的進度會不見。',()=>{close();App.cont(s)});r.append(ld);c.append(r);ga.append(c)});b.append(ga);
  b.append(el('p','mut','自動存檔平常只更新「最新」；距離上一份滿 2 個遊戲小時、或開始任何事件時，才把舊的往後推一份。'));b.append(el('h3','','手動存檔（6 格）'))}
 if(!hc)for(const s of Save.SLOTS){const d=Save.peek(s);const c=el('div','card',`<b>存檔 ${s}</b><small>${sInfo(d)}</small>`);const r=el('div','row');const sv=el('button','btn sm red','存檔');sv.onclick=()=>{Save.write(s)?toast('已存檔','gold'):toast('瀏覽器不允許存檔，請改用匯出');render()};const ld=el('button','btn sm ln','讀檔');ld.disabled=!d;ld.onclick=()=>confirm('讀取存檔 '+s+'？目前沒存的進度會不見。',()=>{close();App.cont(s)});const dl=el('button','btn sm ln','刪除');dl.disabled=!d;dl.onclick=()=>confirm(`刪除存檔 ${s}？刪了就救不回來。`,()=>{Save.del(s);render()});r.append(sv,ld,dl);c.append(r);g.append(c)}
 b.append(g);
 b.append(el('h3','','換裝置：匯出／匯入存檔'));const ta=el('textarea');ta.style.cssText='width:100%;height:70px;font:13px monospace;user-select:text;-webkit-user-select:text';ta.setAttribute('aria-label','存檔碼');b.append(ta);const r=el('div','row');const ex=el('button','btn sm','匯出到文字框');ex.onclick=()=>{ta.value=Save.exportStr();ta.select()};const im=el('button','btn sm red','由文字框匯入');im.onclick=()=>{if(!ta.value.trim())return toast('請先貼上存檔碼');if(Save.importStr(ta.value)){close();App.resume();toast('匯入成功','gold')}else toast('存檔碼無效')};r.append(ex,im);b.append(r);
 b.append(el('h3','','設定'));for(const[k,n]of[['bgm','音樂'],['sfx','音效']]){const d=el('div','row',`<span style="width:60px">${n}</span>`);const i=el('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=G.set[k];i.setAttribute('aria-label',n);i.style.touchAction='none';i.oninput=()=>{G.set[k]=+i.value;Snd.vol()};d.append(i);b.append(d)}
 {const row=el('div','sysend');if(typeof Ending!='undefined'){const eb=el('button','btn ln','結局圖鑑');eb.onclick=()=>Ending.album();row.append(eb)}
  const t=el('button','btn ln','回標題');t.onclick=()=>{close();App.toTitle()};const q=el('button','btn ln','退出遊戲');q.onclick=()=>{close();quitGame()};row.append(t,q);b.append(row)}
 b.append(el('p','mut','操作：WASD／方向鍵移動；手機按住螢幕拖曳就是搖桿（點地面不會走路）。空白鍵／E 互動、挖礦（按一下鑿一下）。Tab 開關面板，M 開關地圖。Esc 暫停（存檔、讀取、回標題、退出遊戲）。戰鬥：點藍格移動、點敵人攻擊，1–9 選招，空白鍵確認，Z 調息、X 撤退、V 道具、C 悔步、Q 自動。'))}
/* ── 暫停視窗（Esc）：存檔、讀取、回標題、退出遊戲 ── */
function quitGame(){App.toTitle();try{window.close()}catch(e){}
 setTimeout(()=>{if(window.closed)return;const d=box('已退出遊戲');d.append(el('p','','進度已經自動存好了。'),el('p','mut','瀏覽器不允許網頁自己關閉分頁，請直接關掉這個分頁或視窗。下次打開按「繼續」就能接著玩。'));const y=el('button','btn ln','知道了');y.onclick=shut;d.append(y);$('pickbox').onclick=e=>{if(e.target==$('pickbox'))shut()}},250)}
function pauseMenu(){const hc=G.mode=='硬核',fight=BV.active;
 const why=fight?'戰鬥中不能用，打完或撤退後再說':hc?'硬核模式只有自動存檔':'';
 const d=box('暫停');d.classList.add('pausebox');
 const add=(n,f,off,tip)=>{const x=el('button','btn'+(n=='繼續遊戲'?' red':' ln'),n+(off&&tip?`<small>${tip}</small>`:''));x.disabled=!!off;x.onclick=()=>{Snd.play('click');f()};d.append(x)};
 add('繼續遊戲',shut);
 add('存檔',saveMenu,hc||fight,why);
 add('讀取',loadMenu,hc||fight,fight?why:'硬核模式不能讀檔');
 add('回標題',()=>confirm('回到標題畫面？（會先自動存檔）',()=>App.toTitle()),fight,why);
 add('退出遊戲',()=>confirm('退出遊戲？（會先自動存檔）',quitGame),fight,why);
 d.append(el('p','mut','這個視窗打開時，遊戲時間是暫停的。再按一次 Esc 或點空白處繼續。'));
 $('pickbox').onclick=e=>{if(e.target==$('pickbox'))shut()}}
function saveMenu(){const d=box('存檔');for(const s of Save.SLOTS){const v=Save.peek(s);const c=el('button','card',`<b>存檔 ${s}</b><small>${sInfo(v)}</small>`);
  c.onclick=()=>{const go=()=>{shut();Save.write(s)?toast('已存到存檔 '+s,'gold'):toast('瀏覽器不允許存檔，請改用匯出')};v?confirm(`存檔 ${s} 已經有資料，要覆蓋嗎？`,go):go()};d.append(c)}
 const x=el('button','btn ln','返回');x.onclick=pauseMenu;d.append(x);$('pickbox').onclick=e=>{if(e.target==$('pickbox'))shut()}}
function loadMenu(){const d=box('讀取');const L=[...Save.AUTOS,...Save.SLOTS].filter(s=>Save.peek(s));
 for(const s of L){const i=Save.AUTOS.indexOf(s);const c=el('button','card',`<b>${i>=0?'自動・'+Save.AUTO_NAME[i]:'存檔 '+s}</b><small>${sInfo(Save.peek(s))}</small>`);c.onclick=()=>confirm('讀取這個存檔？目前沒存的進度會不見。',()=>App.cont(s));d.append(c)}
 if(!L.length)d.append(el('p','mut','還沒有存檔。'));
 const x=el('button','btn ln','返回');x.onclick=pauseMenu;d.append(x);$('pickbox').onclick=e=>{if(e.target==$('pickbox'))shut()}}
/* ── 標題 ── */
function title(){const t=$('title');t.hidden=false;hud();$('bubble').hidden=true;Snd.bgm('calm');t.innerHTML='<h1>神域<em>開放世界</em></h1><p>你用自己的名字，進入「神域」</p>';const b=el('div','tb');const add=(n,f,c)=>{const x=el('button','btn '+(c||''),n);x.onclick=()=>{Snd.init();Snd.play('click');f()};b.append(x)};
 const au=Save.peek('auto'),hc=Save.peek('hc');const last=[au,hc].filter(Boolean).sort((a,c)=>(c.savedAt||0)-(a.savedAt||0))[0];
 if(last)add('繼續',()=>App.cont(last===au?'auto':'hc'),'red');add('新的開始',()=>creation(),last?'':'red');
 const sv=[...Save.AUTOS,...Save.SLOTS].filter(s=>Save.peek(s));if(sv.length)add('讀取存檔',()=>pick('讀取存檔',sv.map(s=>{const i=Save.AUTOS.indexOf(s);return[i>=0?'自動・'+Save.AUTO_NAME[i]:'存檔 '+s,sInfo(Save.peek(s)),()=>App.cont(s)]})));
 if(typeof Ending!='undefined'&&Ending.count())add('結局圖鑑',()=>Ending.album());
 add('匯入存檔碼',()=>{const d=box('匯入存檔');const ta=el('textarea');ta.style.cssText='width:100%;height:120px;user-select:text;-webkit-user-select:text';const y=el('button','btn red','匯入');y.onclick=()=>{if(Save.importStr(ta.value)){shut();App.resume()}else toast('存檔碼無效')};const n=el('button','btn ln','返回');n.onclick=shut;d.append(ta,y,n)});t.append(b)}
function hideTitle(){$('title').hidden=true}
function drawTitle(x,t){const z=Math.max(App.h/760,.8),W=App.w/z,H=App.h/z;x.save();x.scale(z,z);const pic=Spr.cover(x,'vein',W,H,Math.sin(t*.0001)*200);if(pic){const q=x.createLinearGradient(0,0,W*.8,0);q.addColorStop(0,'rgba(244,232,206,.95)');q.addColorStop(.5,'rgba(244,232,206,.6)');q.addColorStop(1,'rgba(244,232,206,0)');x.fillStyle=q;x.fillRect(0,0,W,H)}else{x.fillStyle='#e9dcc0';x.fillRect(0,0,W,H)}x.restore()}
/* ── 建立角色（3.1）── */
const CONCERN=['父母','伴侶','孩子','未完成的夢想','朋友','沒有牽掛'];
function creation(){const c=$('create');c.hidden=false;$('title').hidden=true;const o={mode:'普通',sur:'',name:'',sex:'男',hair:0,face:2,look:0,birth:'礦區',concern:'父母'};
 const draw=()=>{const B=Object.values(DB.T.birth);c.innerHTML='';const w=el('div','cbox');w.append(el('h2','','建立角色'));
  const sec=(t,n)=>{const s=el('section','',`<h3>${t}</h3>`);w.append(s);return s};
  let s=sec('模式');const rm=el('div','row');for(const[k,d]of[['普通','死亡可讀檔，6 格手動＋3 份自動存檔'],['硬核','只有一個自動存檔，死亡刪檔']]){const x=el('button','opt'+(o.mode==k?' on':''),`<b>${k}</b><small>${d}</small>`);x.onclick=()=>{o.mode=k;draw()};rm.append(x)}s.append(rm);
  s=sec('姓名（姓、名各 1～2 字）');const rn=el('div','row');const i1=el('input');i1.maxLength=2;i1.placeholder='姓';i1.value=o.sur;i1.setAttribute('aria-label','姓');i1.oninput=()=>o.sur=i1.value.trim();const i2=el('input');i2.maxLength=2;i2.placeholder='名';i2.value=o.name;i2.setAttribute('aria-label','名');i2.oninput=()=>o.name=i2.value.trim();rn.append(i1,i2);s.append(rn);
  s=sec('外觀（四選一）');const lg=el('div','looks');Look.PRE.forEach((q,n)=>{const t={sex:q.sex,hair:q.hair,face:q.face,look:n};const x=el('button','opt lk'+(o.look==n?' on':''));const im=el('img');im.alt='外觀'+(n+1);im.src=Look.portrait(t);x.append(im,el('b','','外觀'+(n+1)));x.onclick=()=>{Object.assign(o,t);draw()};lg.append(x)});s.append(lg);
  s.append(el('p','mut','初始衣著依出生地決定。走和尚路線（羅漢寺剃度、轉職武僧）會變光頭。'));
  s=sec('出生地');const gb=el('div','grid');for(const d of B){const lk=d.period>1&&!d.ready;const x=el('button','card'+(o.birth==d.id?' on':'')+(lk?' dis':''),`<b>${d.name}</b>　<span class="mut">${lk?`第 ${d.period} 期開放`:'難度：'+d.diff}</span><small>${d.desc}</small>`);x.disabled=lk;x.onclick=()=>{o.birth=d.id;draw()};gb.append(x)}s.append(gb);
  s=sec('現實牽掛');s.append(el('p','mut','你在現實最放不下的人或事。之後會出現在現實世界的支線裡。'));const rc=el('div','row');for(const k of CONCERN){const x=el('button','opt sm'+(o.concern==k?' on':''),k);x.onclick=()=>{o.concern=k;draw()};rc.append(x)}s.append(rc);
  const ft=el('div','row end');const bk=el('button','btn ln','返回');bk.onclick=()=>{c.hidden=true;title()};const go=el('button','btn red','進入神域');go.onclick=()=>{const bad=!o.sur||!o.name||[...o.sur].length>2||[...o.name].length>2;if(bad){toast('姓和名各要 1～2 個字');return}c.hidden=true;App.newGame(o)};ft.append(bk,go);w.append(ft);c.append(w)};draw()}
/* ── 開場字卡：黑畫面浮現冰涼的系統字 ── */
function card(lines){logPop('',lines.join('\n'));return new Promise(r=>{const c=$('chap');c.hidden=false;c.innerHTML='';const d=el('div','');for(const l of lines)d.append(el('b','',esc(l)));d.append(el('small','','點擊繼續'));c.append(d);Snd.play('gong');const go=()=>{removeEventListener('keydown',kd,true);c.onclick=null;c.hidden=true;r()};const kd=e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();e.stopPropagation();go()}};addEventListener('keydown',kd,true);c.onclick=go})}
function bind(){if(!$('hcol')){const c=document.createElement('div');c.id='hcol';$('hstat').before(c);c.append($('hstat'),$('clock'))}$('hmenu').onclick=()=>open('角色');$('mmap').onclick=()=>open('地圖');$('hface').onclick=()=>open('角色');$('hobj').onclick=e=>{const mn=$('hobj').classList.contains('min'),hx=e.target.closest&&e.target.closest('.hx');if((mn||hx)&&getComputedStyle($('hobj').querySelector('.hx')||$('hobj')).display!='none'){if(G){G.set.hobjMin=!mn;hud()}return}open('任務')};$('pclose').onclick=close;$('panel').onclick=e=>{if(e.target==$('panel'))close()};$('say').onclick=()=>{Snd.init();if(sayRes)sayRes()};
 $('sayskip').onclick=e=>{e.stopPropagation();skip=!skip;$('sayskip').classList.toggle('on',skip);if(skip&&sayRes){sayRes();sayRes&&sayRes()}};
 /* 鍵盤選項（使用者 2026-12-07）：對話選項、彈出視窗、標題畫面、Tab 選單都能用 WASD＋Space 操作。
    跳出來時沒有焦點；S／D＝下一個（沒焦點時到第一個），W／A＝上一個（沒焦點時到最後一個），到頭就停；Space／Enter＝選有焦點的那個；灰色的跳過。
    只操作最上面那一層；視窗開著時 WASD、Space 不會傳給走路和互動。滑鼠、手機、數字鍵、ESC 照舊。 */
 let kf=null,kS=null;
 const kShow=x=>!!x&&x.isConnected&&!x.hidden&&x.getClientRects().length>0;
 function kScope(){for(const id of['logov','cfm','pickbox','create'])if(kShow($(id)))return $(id);
  if(kShow($('panel')))return $('panel');if(kShow($('say'))&&$('sayopt').children.length)return $('sayopt');
  if(App.mode!='game'&&kShow($('title')))return $('title');return null}
 addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName=='INPUT'||t.tagName=='TEXTAREA'||t.isContentEditable))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.length==1?e.key.toLowerCase():e.key,nav=k=='w'||k=='a'||k=='s'||k=='d',ok=k==' '||k=='Enter';if(!nav&&!ok)return;
  const S=kScope();if(S!==kS){if(kf)kf.classList.remove('kf');kf=null;kS=S}/* 換了一層（關掉選單、開了新視窗）就從沒有焦點開始 */if(!S)return;
  const L=[...S.querySelectorAll('button')].filter(b=>!b.disabled&&!b.classList.contains('dis')&&kShow(b));if(kf&&!L.includes(kf)){kf.classList.remove('kf');kf=null}
  if(nav){e.preventDefault();e.stopImmediatePropagation();if(!L.length)return;const i=kf?L.indexOf(kf):-1,dn=k=='s'||k=='d';
   const j=i<0?(dn?0:L.length-1):Math.max(0,Math.min(L.length-1,i+(dn?1:-1)));if(kf)kf.classList.remove('kf');kf=L[j];kf.classList.add('kf');kf.scrollIntoView({block:'nearest'});Snd.play('click');return}
  if(kf){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const b=kf;b.classList.remove('kf');kf=null;b.click();return}
  /* 沒有焦點：對話台詞照舊翻頁；有選項或視窗時什麼都不做，也不傳給走路互動 */
  if(S!==$('title')){e.preventDefault();e.stopImmediatePropagation()}},true);
 addEventListener('keydown',e=>{Snd.init();
  if(e.key=='Tab'&&App.mode=='game'&&$('pickbox').hidden){e.preventDefault();if(e.repeat||BV.active)return;if(!$('panel').hidden)close();else if(!Ex.busy&&!modal())open();return}
  if(!$('say').hidden&&(e.key==' '||e.key=='Enter')&&sayRes){e.preventDefault();sayRes();return}
  if(!$('say').hidden&&e.key>='1'&&e.key<='9'){const b=$('sayopt').children[+e.key-1];b&&b.click()}
  if(e.key=='Escape'){if(e.repeat)return;
   /* 使用者 2026-12-06：有視窗或對話時，ESC＝關閉或離開。視窗：✕ → 取消、返回、離開、知道了、好 → 只有一個按鈕就按它；選單面板直接關；
      對話：選項裡有「離開、再說吧、算了……」就選它（劇情台詞、非選不可的選項不動）；掛機中＝按停止 */
   const pb=$('pickbox');
   if(!pb.hidden){e.preventDefault();const B=[...pb.querySelectorAll('button')].filter(x=>!x.disabled&&x.offsetParent!==null),T=x=>x.textContent.trim();
    const hit=pb.querySelector('.pbx')||B.find(x=>/^(取消|返回|離開|關閉|知道了|好|不用了|算了|再說吧)$/.test(T(x)));
    if(hit)hit.click();else if(pb.onclick)pb.onclick({target:pb});else if(B.length==1)B[0].click();return}
   if(!$('panel').hidden){close();return}
   if(!$('say').hidden){e.preventDefault();const L=[...$('sayopt').children].filter(x=>!x.disabled);const hit=L.find(x=>/^(\d+[.、．]\s*)?(離開|再說吧|算了|告辭|不了|沒事了?|取消|節哀|先不用|改天再說|返回|走了)/.test(x.textContent.trim()));if(hit)hit.click();return}
   if(!$('idle').hidden&&$('istop')){e.preventDefault();$('istop').click();return}
   if(App.mode=='game'&&G&&$('chap').hidden&&(BV.active||!Ex.busy)){e.preventDefault();pauseMenu()}}})}
return{Dot,hours5,autoBtns,addTab,addChar,logPop,toast,banner,hud,clock,expFlash,say,options,hideSay,box,sure,pick,confirm,ask,choose,sys,sysPop,sysQueue,lvQueue,shop,idleShow,idleHide,idleUpdate,idleResult,trainMenu,open,close,get tab(){return $('panel').hidden?null:tab},render,title,hideTitle,drawTitle,creation,card,bind,modal,get skipping(){return false},esc}})();
