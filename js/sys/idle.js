'use strict';
/* ═══ 掛機 Idle ═══（設計書 4.1.1、9.3、9.3.1）
   練內功、練外功／武技、念經、讀書、挖礦、培元丹靜坐、閉關都是掛機：時間照即時走（1 時辰＝現實 4 分鐘）。
   掛機狀態存在 G.idle，關掉遊戲就停，下次打開接著跑。跑完一段就停，時間跟著暫停，等你看結算。
   提早停下：大事件到期、追蹤中的小機緣開始、有人找上門、野外或礦洞遭遇（Idle.stop(原因)）。培元丹靜坐不能停。 */
const Idle=(()=>{
 const SH=120;  /* 1 時辰＝120 分鐘 */
 const NAME={inner:'練內功',skill:'練武技',outer:'練外功',chant:'念經',read:'讀書',mine:'挖礦',peiyuan:'培元丹靜坐',retreat:'閉關',work:'出力打工'};
 const CULT={inner:1,skill:1,outer:1};   /* 念經、讀書和挖礦一樣給等級經驗，不算修煉 */
 const cur=()=>G&&G.idle;
 /* ── 每日上限（9.3.1）── */
 const cultCap=room=>(room=='閉關室'?8:6)*SH;                         /* 分鐘 */
 const innerCap=room=>Pl.st('spi')/10*60*(room=='閉關室'?1.5:1)*(G.daily.zen?1.2:1)*(room=='靜室'?1.1:1);      /* 精神÷10 小時 */
 function left(kind,room){const d=G.daily;let L=1e9;if(CULT[kind])L=Math.min(L,cultCap(room)-(d.cult||0));if(kind=='inner')L=Math.min(L,innerCap(room)-(d.inner||0));return Math.max(0,L)}
 /* 會扣體力的掛機：體力 0 就不能開始、做到一半會停 */
 const TIRE={skill:1,outer:1,mine:1,work:1,chant:1,read:1};
 /* 開始：o={kind, art, min（分鐘）, room, spot, ore, cave, title} */
 function start(o){if(cur())return false;const k=o.kind;let min=o.min||SH;
  if(CULT[k]){const l=left(k,o.room);if(l<=0){UI.toast(k=='inner'?'今天的內功已經練滿上限（精神÷20 個時辰）':'今天的修煉總量已滿（每天 6 個時辰）');return false}min=Math.min(min,l)}
  if(TIRE[k]&&G.p.stam<=0){UI.toast('體力用完了，先吃點東西或睡一覺');return false}
  G.idle={kind:k,tier:o.tier||1,hall:!!o.hall,book:o.book||'',work:o.work||null,hours:o.hours||0,title:o.title||NAME[k],art:o.art||null,room:o.room||'',spot:o.spot||null,ore:o.ore||'ore',cave:!!o.cave,total:min,done:0,acc:0,round:0,g:{exp:0,xp:0,ore:0,stam:0,karma:0,hits:0,qi:0},days:o.days||0,day0:G.cal.day,sched:o.sched||null,phase:o.phase||null,map:G.map,x10:!!(G.set&&G.set.idleX10)};
  Clock.poke();UI.idleShow();Snd.play('page');return true}
 /* 每一幀由 Clock.tick 呼叫：min＝這一幀推進的遊戲分鐘 */
 function step(min){let m=min;
  while(m>1e-9&&G.idle){const s=G.idle,toRound=SH*(s.round+1)-s.acc,take=Math.min(m,s.total-s.done,toRound);
   if(take<=1e-9){if(s.done>=s.total-1e-6){finish('done');return}s.round++;continue}
   s.done+=take;s.acc+=take;m-=take;gain(s,take);if(!G.idle)return;
   if(s.acc>=SH*(s.round+1)-1e-6){s.round++;round(s);if(!G.idle)return}
   if(CULT[s.kind]&&left(s.kind,s.room)<=0){finish(s.kind=='inner'?'cap_inner':'cap');return}
   if(TIRE[s.kind]&&G.p.stam<=0){finish('stam');return}
   if(s.done>=s.total-1e-6){finish('done');return}}
  UI.idleUpdate()}
 /* 連續的收穫（照分鐘）：功法經驗、修煉時數 */
 function gain(s,min){const h=min/60,d=G.daily;
  if(CULT[s.kind]){d.cult=(d.cult||0)+min;if(s.kind=='inner')d.inner=(d.inner||0)+min}
  if(s.kind=='inner'||s.kind=='skill'||s.kind=='outer'){const id=s.art;if(id){const v=Arts.rate(id,s.room)*h;Arts.gain(id,v);s.g.xp+=v}}
  /* 念經附帶少量內功經驗、讀書附帶少量精神類功法經驗：練內功速度的 20%，不算進每日上限；武僧、狂僧念經，童生讀書 ＋50% */
  if(s.kind=='chant'||s.kind=='read'){const id=s.kind=='chant'?(Arts.inner()||{}).id:spiritArt();if(id){const job=G.p.job||'',bonus=(s.kind=='chant'&&/武僧|狂僧/.test(job))||(s.kind=='read'&&/童生/.test(job))?1.5:1;/* 隱藏悟道點（hidden.js）：附帶的功法經驗 ×2，記進每天 2 個時辰 */const v=Arts.rate(id,s.room)*h*.2*bonus*(s.hidw?2:1);Arts.gain(id,v);s.g.xp+=v;s.g.xpId=id}if(s.hidw)d.hwu=(d.hwu||0)+min}
  if(s.kind=='peiyuan'){const id=s.art;if(id){const v=500*min/(36*SH);Arts.gain(id,v);s.g.xp+=v}}
  if(s.kind=='skill'||s.kind=='outer'){const v=-10*min/SH;Pl.stamina(v);s.g.stam+=v}
  /* 挖礦、念經、讀書、出力打工：每時辰 20 體力，照分鐘連續扣（中途停下也照比例扣） */
  if(s.kind=='mine'||s.kind=='chant'||s.kind=='read'||(s.kind=='work'&&Work.tires(s))){const v=-20*min/SH;Pl.stamina(v);s.g.stam+=v}
  if(s.kind=='retreat')retreatStep(s,min)}
 const spiritArt=()=>{const a=Arts.list().find(a=>a.d.spirit);return a&&a.id};
 /* 整輪（每個時辰）的收穫：挖礦一輪、念經一輪、遭遇判定 */
 function round(s){
  if(s.kind=='mine'){const r=Mine.round(s.spot,s.ore,s.cave);s.g.exp+=r.exp;s.g.ore+=r.ore;s.g.hits+=r.hits}
  if(s.kind=='work')Work.round(s);
  if(s.kind=='chant'||s.kind=='read'){const r=Recite.round(s,1);s.g.exp+=r.exp}
  if(s.kind=='chant'){G.daily.chant=(G.daily.chant||0)+1;G.p.chants=(G.p.chants||0)+1;if((G.daily.chantK||0)<3){G.daily.chantK=(G.daily.chantK||0)+1;G.p.karma+=1;s.g.karma++}}
  if(s.kind=='read'){G.daily.read=(G.daily.read||0)+1;G.p.reads=(G.p.reads||0)+1;if(G.p.reads%10==0)(s.g.notes=s.g.notes||[]).push('讀書滿 10 輪：可以找先生答一次悟性題')}
  /* 野外、礦洞的遭遇判定（培元丹、閉關室、住處不會） */
  if(s.kind!='peiyuan'&&s.kind!='retreat'&&Math.random()<(Ex.danger(s.map)||(s.cave?.15:0))){finish('encounter');setTimeout(()=>Ex.ambush(),300)}}
 /* ── 閉關：每天照課表（內功練滿→武技幾個時辰→睡到隔天卯時）── */
 function retreatStep(s,min){const sc=s.sched||{};const d=G.daily;
  if(s.phase=='inner'){const l=innerCap('閉關室')-(d.inner||0),c=cultCap('閉關室')-(d.cult||0);const id=(Arts.inner()||{}).id;if(l>0&&c>0&&id){const v=Arts.rate(id,'閉關室')*min/60;Arts.gain(id,v);s.g.xp+=v;d.inner=(d.inner||0)+min;d.cult=(d.cult||0)+min;return}s.phase='skill';s.sk=0}
  if(s.phase=='skill'){const c=cultCap('閉關室')-(d.cult||0);if(sc.art&&s.sk<(sc.h||0)*SH&&c>0&&G.p.stam>0){const v=Arts.rate(sc.art,'閉關室')*min/60;Arts.gain(sc.art,v);s.g.xp+=v;d.cult=(d.cult||0)+min;s.sk+=min;Pl.stamina(-10*min/SH);return}s.phase='sleep'}
  if(s.phase=='sleep'){const day=G.cal.day;if(day-s.day0+1>=s.days){finish('done');return}Clock.skipTo(day+1,5);Pl.stamina(100);Pl.heal(9999);s.phase='inner';s.total+=0}}
 /* 停下來（跑完、上限、體力、或外部原因）；培元丹不能停。
    ext＝被外面的事打斷（機緣開始、主線、有人上門），結算寫「掛機中斷原因」；其他寫「掛機結束原因」（使用者 2026-12-07：原本只寫「機緣：張偉的定額」看不懂） */
 function stop(reason,ext){const s=cur();if(!s)return;if(s.kind=='peiyuan'&&reason!=='force')return;finish(reason||'stop',ext)}
 const WHY={done:'預定的時間跑完了',cap:'今天的修煉已滿 6 個時辰',cap_inner:'今天的內功練到上限，體力回滿（可以代替睡眠）',stam:'體力用完了',encounter:'遭遇敵人！',stop:'你自己停下來'};
 function finish(reason,ext){const s=cur();if(!s)return;G.idle=null;UI.idleHide();
  if(s.kind=='work'){const fr=s.acc/SH-s.round;if(fr>0.05)Work.round(s,fr);Work.end(s)}
  if(s.kind=='mine'){const fr=s.acc/SH-s.round;if(fr>0.01){const r=Mine.part(s.spot,s.ore,s.cave,fr);s.g.exp+=r.exp;s.g.ore+=r.ore;s.g.hits+=r.hits;if(r.short)(s.g.notes||(s.g.notes=[])).push('最後一輪不滿半個時辰就停了，沒挖出礦（要挖滿半輪以上才拿得到）')}}
  if(s.kind=='chant'||s.kind=='read'){const fr=s.acc/SH-s.round;if(fr>0.01){const r=Recite.round(s,fr);s.g.exp+=r.exp}}
  if(reason=='cap_inner'){Pl.stamina(100);G.daily.slept=1}
  const g=s.g,L=[];L.push(`${s.title}，共 ${(s.done/SH).toFixed(1)} 個時辰`);
  if(g.hits)L.push(`鑿擊 ${g.hits} 下`);if(g.exp)L.push(`經驗 +${Math.round(g.exp)}`);if(g.ore)L.push(`${(DB.T.item[s.ore]||{}).name||'礦石'} +${g.ore} ${(DB.T.item[s.ore]||{}).unit||''}`);
  if(g.xp)L.push(`${(DB.T.art[g.xpId||s.art]||{}).name||'功法'} +${g.xp.toFixed(1)}`);if(g.stam)L.push(`體力 ${g.stam>0?'+':''}${Math.round(g.stam)}`);if(g.karma)L.push(`善惡 +${g.karma}`);if(g.pay)L.push(`工錢 ${Pl.fmtMoney(g.pay)}`);if(g.items)for(const k in g.items)L.push(`${(DB.T.item[k]||{}).name||k} ×${g.items[k]}`);if(g.cut){/* 抽成的原因（使用者 2026-12-06：被抽要講為什麼） */const w=(DB.T.work||{})[s.work]||{},y=w.cutWhy;L.push(`被抽走 ${Pl.fmtMoney(g.cut)}`+(y?`（${y}）`:''))}if(g.con)L.push(`${g.conName||'貢獻'} +${g.con}`);for(const t of g.notes||[])L.push(t);
  const why=WHY[reason]||reason;UI.hud();
  if(reason!='encounter')UI.idleResult(why,L,ext?'掛機中斷原因':'掛機結束原因');else UI.toast(why);Save.auto()}
 /* 培元丹：選內功 → 服下 → 掛機 36 個時辰（不能停） */
 async function peiyuan(id){const a=Arts.inner();if(!a){UI.toast('要先會一門內功');return false}const ok=await UI.ask('吃培元丹靜坐',`<p>服下後強制僵直 3 天（36 個時辰，現實約 2.4 小時），中途不能停。</p><p>提升：${a.d.name}　內功經驗 +500</p>`,[['服下','y'],['算了',null]]);if(ok!='y')return false;Inv.take(id);start({kind:'peiyuan',art:a.id,min:36*SH,title:'培元丹靜坐'});return true}
 return{start,step,stop,left,cultCap,innerCap,NAME,SH,get on(){return!!cur()},get cur(){return cur()}}})();

/* ═══ 念經、讀書 Recite ═══（設計書 6.2「念經、讀書經驗」，使用者定案）
   和挖礦對稱：每時辰經驗＝(60＋精神×2)×經書倍率×地點倍率（經堂、課堂、藏書樓 ×2，住處 ×1）；每時辰體力 −20（照分鐘連續扣）。
   經書倍率照礦種排（使用者 2026-12-07，每階 ×2）：入門 1、中階 2、高階 4、上乘 8、秘傳 16、至寶 32。
   開始：Idle.start({kind:'chant'|'read', tier:經書倍率, hall:是否在經堂／書院, book:'經書名', min, title}) */
const Recite={
 TIER:{入門:1,中階:2,高階:4,上乘:8,秘傳:16,至寶:32},
 perHour(tier,hall){return Math.round((60+Pl.st('spi')*2)*(tier||1)*(hall?2:1))},
 round(s,fr){const exp=Math.round(this.perHour(s.tier,s.hall)*fr);Pl.gainExp(exp,s.kind=='chant'?'念經':'讀書');return{exp}}};

/* ═══ 挖礦 Mine ═══（設計書 6.2、9.3.1、12.3）
   每時辰鑿擊數＝(60＋力量×2)×鎬的速度倍率；每鑿一下給礦種倍率的經驗（礦洞 ×2）；每時辰體力 −20（使用者定案，特權不回體力；照分鐘連續扣，手動鑿每下扣 20÷每時辰鑿擊數）。
   同一個礦點一天挖超過 4 輪，產量一輪比一輪少；每過一天恢復 2 輪。 */
const Mine={
 /* 使用者 2026-12-07：新礦每下的經驗是舊礦的 2 倍（火晶岩 1、赤金 2、宗門礦 4、烈金／赤火鐵 8、麒麟鐵 16、血精礦 32） */
 MULT:{ore:1,ore2:2,寒鐵:4,赤銅:4,冰晶石:4,ore3:8,ore_chf:8,ore4:16,ore_blood:32},
 hitsPer(){return Math.round((60+Pl.st('str')*2)*(Inv.pickMult()||0))},
 expPer(ore,cave){return(this.MULT[ore]||1)*(cave?2:1)},
 /* 中途停下的那一段（不滿一輪）：照比例給鑿擊數、經驗、礦石（礦石零頭累積到下次） */
 part(spot,ore,cave,fr){const hits=Math.round(this.hitsPer()*fr),n=(G.daily.vein[spot]||0),f=n<4?1:Math.pow(.75,n-3);const exp=hits*this.expPer(ore,cave);
  if(G.p.priv.mineExp)Pl.gainExp(exp,'挖礦');
  /* 使用者 2026-12-06：不滿半輪就按結束，拿不到礦（原本挖一秒就停也有 1 兩）；滿半輪才照比例四捨五入、至少 1 兩，而且算這個礦點挖過一輪 */
  let o=0;if(fr>=.5){o=Math.max(1,Math.round(hits/70*1.5*f*(cave?1.5:1)));G.daily.vein[spot]=n+1}if(o)Inv.give(ore,o);G.stats.mine+=hits;return{hits,exp,ore:o,short:fr<.5}},
 round(spot,ore,cave){const hits=this.hitsPer(),n=(G.daily.vein[spot]||0);const f=n<4?1:Math.pow(.75,n-3);G.daily.vein[spot]=n+1;
  const exp=Math.round(hits*this.expPer(ore,cave));/* 使用者 2026-12-06：產量四捨五入（不擲骰、不無條件進位），挖滿一輪至少 1 兩 */const o=Math.max(1,Math.round(hits/70*1.5*f*(cave?1.5:1)));
  if(G.p.priv.mineExp)Pl.gainExp(exp,'挖礦');if(o)Inv.give(ore,o);G.stats.mine+=hits;if(typeof privTip=='function')privTip('每鑿一下');
  if(n>=3&&!G.seenTip.vein){G.seenTip.vein=1;UI.toast('這個礦點今天挖太多了，產量會越來越少（換個礦點，或明天再來，隔天全部恢復）')}
  return{hits,exp,ore:o}}};
