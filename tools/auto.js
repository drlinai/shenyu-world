/* 第 1 期自動試玩：AUTO.run({birth,strat,join,days}) */
window.AUTO=(()=>{
 const $=id=>document.getElementById(id),sl=ms=>new Promise(r=>setTimeout(r,ms));
 const A={err:[],log:[],picks:[],cfg:{}};
 if(!window.__autoHook){window.__autoHook=1;
  addEventListener('error',e=>A.err.push('ERR '+e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno));
  addEventListener('unhandledrejection',e=>A.err.push('REJ '+(e.reason&&e.reason.stack||e.reason)));
  const ow=console.warn,oe=console.error;console.warn=(...a)=>{A.err.push('WARN '+a.join(' '));ow(...a)};console.error=(...a)=>{A.err.push('CERR '+a.join(' '));oe(...a)}}
 let rng=1;const rnd=()=>{rng=(rng*16807)%2147483647;return rng/2147483647};
 function choose(kind,texts){const s=A.cfg.strat;const n=texts.length;let i=0;
  if(s=='random')i=Math.floor(rnd()*n);else if(s=='last')i=n-1;else if(typeof s=='function')i=s(texts,kind)||0;
  if(A.cfg.prefer){for(const re of A.cfg.prefer){const j=texts.findIndex(t=>re.test(t));if(j>=0){i=j;break}}}
  A.picks.push(`D${G.cal.day} ${kind}: ${texts[i]}`.slice(0,90));return Math.max(0,Math.min(n-1,i))}
 async function step(){
  const es=$('endsc');if(es){if(!A.ending)A.ending=es.textContent.slice(0,120);const bs=[...es.querySelectorAll('button')];const t=bs.find(b=>/回標題/.test(b.textContent))||bs[0];if(t)t.click();return 1}
  if(!$('chap').hidden){$('chap').click();return 1}
  if(!$('pickbox').hidden&&((($('pickbox').querySelector('h2')||{}).textContent)||'')=='死亡'){A.death=$('pickbox').textContent.slice(0,120);const t=[...$('pickbox').querySelectorAll('button')].find(b=>/回標題/.test(b.textContent));if(t)t.click();return'dead'}
  if(App.mode=='title'&&!Ev.running&&!Dlg.depth)return A.ending?'ending':'dead';if(App.mode!='game')return 0;
  if(!$('pickbox').hidden){const pb=$('pickbox'),title=(pb.querySelector('h2')||{}).textContent||'';const cards=[...pb.querySelectorAll('button.card')].filter(b=>!b.disabled);
   const shopish=/商店|鋪|攤|藥行|酒樓|客棧|伙房|公告牆|行囊|背包/.test(title);
   if(cards.length&&!shopish){cards[choose('框:'+title,cards.map(b=>b.textContent))].click();return 1}
   const cl=[...pb.querySelectorAll('button')].find(b=>/關閉|離開|返回|取消|算了|不用/.test(b.textContent));if(cl){cl.click();return 1}
   if(pb.onclick){pb.onclick({target:pb});return 1}
   const any=[...pb.querySelectorAll('button')].filter(b=>!b.disabled);if(any.length){any[0].click();return 1}
   A.err.push('STUCK 框無按鈕 '+title);return'stuck'}
  if(!$('say').hidden){const all=[...$('sayopt').children];if(all.length){const ok=all.filter(b=>!b.disabled);if(!ok.length){A.err.push('STUCK 所有選項都灰掉 D'+G.cal.day+' '+all.map(b=>b.textContent).join('|'));return'stuck'}
    ok[choose('對話',ok.map(b=>b.textContent))].click();return 1}
   $('say').click();return 1}
  if(!$('panel').hidden){$('pclose').click();return 1}
  return 0}
 async function settle(){let n=0,idle=0;while(n<3000){const r=await step();if(r=='dead'||r=='stuck'||r=='ending')return r;if(r)idle=0;else{if(!Ev.running&&!Ex.busy&&!BV.active){idle++;if(idle>3)return'ok'}}n++;await sleep(25)}A.err.push('STUCK 迴圈過長 D'+G.cal.day);return'stuck'}
 function sleep(ms){return sl(ms)}
 async function newGame(birth,sex){{const es=$('endsc');if(es){const t=[...es.querySelectorAll('button')].find(b=>/回標題/.test(b.textContent));if(t)t.click();else es.remove();await sl(300)}}for(let i=0;i<100&&(Ev.running||Dlg.depth);i++)await sl(50);A.stale=Ev.running||Dlg.depth;const o={mode:'普通',sur:'測',name:'試',sex:sex||'男',hair:0,face:0,birth,concern:'父母'};$('create').hidden=true;App.newGame(o);for(let i=0;i<200&&App.mode!='game';i++){if(!$('chap').hidden)$('chap').click();await sl(50)}if(App.mode!='game')return'nostart';return settle()}
 async function joinNodes(){if(!A.cfg.join)return;for(const e of Ev.pendingFac().concat(Ev.pendingBig())){for(let k=0;k<40&&(Ev.running||Dlg.depth||Ex.busy||UI.modal());k++){await sl(200);await settle()}const s=Ev.st(e.id).s;if(s!='待發生')continue;if(A.cfg.skipNode&&A.cfg.skipNode.test(e.id))continue;/* 節點自己標 optional（自選的旁路，例如沒名額時的偷渡）：消極玩家不會去，不硬拉；cfg.optional=true 才參加 */if(e.optional&&!A.cfg.optional)continue;const w=e.where||{};if(w.map&&!MAP[w.map]){A.log.push(`D${G.cal.day} ${e.id} 地圖不存在 ${w.map}`);continue}
   if(e.elig&&!Cond.ok(e.elig))continue;
   w.map&&G.map!=w.map&&Ex.enter(w.map,w.x||300);await sl(80);
   if(typeof e.when=='string'){const m=e.when.match(/^has:([^<>=!]+)>=(\d+)$/);if(m&&!Cond.ok(e.when)){Inv.give(m[1],+m[2]-Inv.count(m[1]),true);A.log.push(`D${G.cal.day} 補給 ${m[1]}×${m[2]}（模擬打工）`)}}
   if(e.when){const ok=()=>typeof e.when=='function'?e.when(G):Cond.ok(e.when);let h=0;while(!ok()&&h<24){Dev.hours(1);h++;await sl(15);const r=await settle();if(r!='ok')return r}if(!ok()){A.log.push(`D${G.cal.day} ${e.id} 時辰一直不符`);continue}}
   if(Ev.st(e.id).s!='待發生')continue;
   A.log.push(`D${G.cal.day} 參加 ${e.id} ${e.name}`);Ev.startBig(e.id);await sl(100);const r=await settle();if(r!='ok')return r}}
 async function run(cfg){Object.assign(A.cfg={strat:'first',join:true,days:130,dailyH:8},cfg);rng=cfg.seed||7;A.err.length=0;A.ending=A.death=null;A.facTried=0;A.log.length=0;A.picks.length=0;Dev.autoB=cfg.battle||'pow';
  let r=cfg.noNew?await settle():await newGame(cfg.birth,cfg.sex);if(r!='ok')return report(r);if(cfg.setup)cfg.setup();
  for(let d=0;d<A.cfg.days;d++){
   if(A.cfg.dailyH)Pl.gainExp(Pl.hourExp(A.cfg.dailyH),'挖礦');
   {const R=['str','agi','str','agi','spi'];let i=0,f=0;while(G.p.pts>0&&f<5){const k=R[i++%5];if(Pl.canAdd(k))f++;else{f=0;Pl.addPt(k)}}}
   r=await settle();if(r!='ok')break;
   if(A.cfg.fac&&G.p.lv>=(A.cfg.facLv||10)&&!Fac.member(A.cfg.fac)&&!A.facTried){A.facTried=1;const jd=A.cfg.joinDlg&&(DB.T.faction[A.cfg.fac]||{}).joinDialog;if(jd){const pv=A.cfg.prefer;A.cfg.prefer=[/入寺|掛單|報名|加入|拜入|入門|旁聽|試劍|春試|闖/,...(pv||[])];Dlg.run(jd);await sl(300);await settle();A.cfg.prefer=pv}const ok=jd?Fac.member(A.cfg.fac):Fac.join(A.cfg.fac,A.cfg.facOpt);if(ok&&A.cfg.afterJoin)A.cfg.afterJoin();A.log.push(`D${G.cal.day} 加入${A.cfg.fac}：${ok?'成功':'失敗'}`);await sl(900);Fac.checkJob(true);await sl(100);r=await settle();if(r!='ok')break}
   if(A.cfg.fac&&Fac.member(A.cfg.fac)&&!G.p.job&&G.p.lv>=10){Fac.checkJob(true);await sl(100);r=await settle();if(r!='ok')break}
   r=await joinNodes();if(r&&r!='ok')break;
   const d0=G.cal.day;if(World.flag('_C2隨隊')){/* 秘境裡（水下要計時）：逐時辰推進，每時辰都看節點 */for(let h=0;h<24&&G.cal.day==d0;h++){Dev.hours(1);await sl(40);r=await settle();if(r!='ok')break;r=await joinNodes();if(r&&r!='ok')break;r='ok'}if(r!='ok')break}else{Dev.days(1);await sl(60);r=await settle();if(r!='ok')break}
   if(A.cfg.until&&Cond.ok(A.cfg.until)){r='until';break}
   if(G.cal.day==d0){Dev.days(1);await sl(60)}}
  return report(r)}
 function report(r){const ev={};for(const id in G.ev){const s=G.ev[id].s;if(new RegExp("^P"+(A.cfg.phase||1)+"(E|F|S)").test(id))ev[id]=s}
  return{end:r,ending:A.ending,death:A.death,day:G.cal.day,lv:G.p.lv,job:G.p.job,fac:Fac.mainId&&Fac.mainId(),yl:Ev.curve('楊凌'),alive:App.mode=='game',err:[...new Set(A.err)].slice(0,40),log:A.log.slice(-60),ev,ylDead:!!World.flag('楊凌死')}}
 return Object.assign(A,{run,settle,step,newGame})})();
'auto ready'
