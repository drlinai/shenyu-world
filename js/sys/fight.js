'use strict';
/* 精神算進命中、閃避、暴擊（敵我同一套） */
const spiCombat=(spi,agi)=>({crit:Math.min(40,5+spi/10),eva:agi+spi*.3,hit:90+agi+spi*.5});
/* ═══ 戰鬥 Fight ═══（設計書第 11 章）沿用舊戰棋 battle.js／bview.js，只換成新角色資料。
   屬性換算（11.2）：攻擊＝力量×2＋武器＋增幅×2；防禦＝(力量＋敏捷)÷2＋護甲；速度＝敏捷；移動＝3＋敏捷÷100（最多 6）；
   命中＝90＋敏捷＋精神×0.5、閃避＝敏捷＋精神×0.3（命中率＝命中−對方閃避）；暴擊＝5%＋精神÷10（最多 40%）；傷害＝攻擊×招式倍率−防禦×0.5（至少 1，見 battle.js）。
   戰鬥資料：DB.battle({id,title,enemies:[敵人id…],lethal,flee,win,lose})；敵人：DB.enemy({...})。 */
const Units={
 player(){const p=G.p,tired=G.p.stam<=0?.85:1,/* 餓肚子（使用者定案）：體力 0 時戰鬥中力量、敏捷、精神 −15% */wd=Gear.weapon();
  const str=Math.round(Pl.st('str')*tired),agi=Math.round(Pl.st('agi')*tired),bs=Pl.boost('str'),ba=Pl.boost('agi');
  /* 裝備詞綴與套裝（使用者 2026-12-11，js/sys/gearx.js）：攻擊、防禦、速度、暴擊，以及戰鬥中的吸血、對首領傷害、減傷、套裝招牌效果 */const gx=typeof GearX!='undefined'?GearX.combat():{atkx:0,atkP:0,defP:0,spd:0,crit:0};
  /* 普通攻擊依武器（使用者 2026-12-06）：刀橫斬、劍直刺、棍周身，空手、鎬、短兵單體；招式在 data/skillrange.js */
  const bw=Gear.blade()||wd,bn=bw?(bw.name||''):'',bl=bw?bw.eq.look:'',bsk=!bw||/掌套|拳套/.test(bn)?'b_fist':bl=='staff'?'b_staff':bl=='pick'?'b_pick':/短刀|匕|牙|刃|扇|尺/.test(bn)?'b_dagger':/劍/.test(bn)?'b_sword':'b_blade';
  const sk=[SK[bsk]?bsk:'basic','kick',!Gear.blade()&&wd&&wd.eq.look=='pick'?'zao':'punch',...Arts.skills()].filter((v,i,a)=>SK[v]&&a.indexOf(v)==i);
  const u={uid:'me',cid:'me',n:p.sur+p.name,side:0,look:Look.of(),sk0:Look.battleKey(),lv:p.lv,mov:Math.min(6,3+Math.floor((agi+ba)/100)),sk,rank:{},
   max:Pl.hpMax(),hp:Math.max(1,p.hp),mmp:1,mp:1,atk:Math.round((str*2+Gear.atk()+gx.atkx+bs*2)*(1+gx.atkP)),int:Math.round(Pl.st('spi')*tired),def:Math.round(((str+agi)/2+Gear.def())*(1+gx.defP)),gx,
   /* 精神（使用者 2026-12-07：提高精神在戰鬥的效果；小說靠精神感知預判）：命中 ＋精神×0.5、閃避 ＋精神×0.3、暴擊率 ＋精神÷10（最多 40%） */
   spd:Math.max(1,agi+ba+gx.spd),...spiCombat(Math.round(Pl.st('spi')*tired),agi+ba)};u.crit+=gx.crit;
  if(Pl.qiMax()>0)Object.assign(u,{qi:1,mmp:Pl.qiMax(),mp:Math.max(0,p.qi)});
  /* 飛刀（使用者 2026-12-09 D5）：身上有飛刀才能用飛刀術，不用裝備；攻擊照飛刀上的數字（取代武器那一份）；每出手一次用掉一把，先用攻擊最高的那種 */
  const KN=Object.values(DB.T.item).filter(i=>i.knife).sort((a,b)=>b.knife-a.knife);
  const setK=()=>{const b=KN.find(i=>Inv.count(i.id)>0);u.kn=KN.reduce((n,i)=>n+Inv.count(i.id),0);u.atkK=b?Math.round(str*2+b.knife+bs*2):0;u.kpierce=b&&b.pierce||0};
  setK();u.onKnife=()=>{const b=KN.find(i=>Inv.count(i.id)>0);if(b)Inv.take(b.id,1);setK()};return u},
 enemy(id,mod){const d=typeof id=='object'?id:DB.T.enemy[id]||EN[id];if(!d){console.warn('沒有敵人 '+id);return null}const k=mod||1;
  const str=Math.round((d.str||5)*k),agi=Math.round((d.agi||5)*k),hp=Math.round((d.hp||str*10)*k);
  const lk=d.look||'thug';return{n:d.name||d.n,eid:d.id,side:1,look:LOOK[lk]||(typeof lk=='object'?lk:LOOK.thug),sk0:typeof lk=='string'?lk:'thug',lv:d.lv||0,mov:Math.min(6,3+Math.floor(agi/100))+(d.mov0||0),sk:['basic',...(d.skills||d.sk||['e_hit'])].filter(s=>SK[s]),rank:{},boss:d.boss?1:0,
   max:hp,hp,mmp:1,mp:1,atk:Math.round(str*2+(d.weapon||0)),int:d.spi||5,def:Math.round((str+agi)/2+(d.armor||0)),spd:Math.max(1,agi),...spiCombat(d.spi||5,agi),exp:d.exp||0,xh:d.xh!=null?d.xh:d.boss?2:(d.elite||(d.exp||0)>=500)?.3:.1,pow:str+agi,drop:d.drop}}};
/* 氣血消耗：招式有寫數字照數字，沒寫照上限比例（舊引擎 Qi.cost 的介面） */
const Qi={cost(u,s){const k=SK[s];if(!u.qi||!k)return 0;if(k.qn)return k.qn;if(k.qp)return Math.max(1,Math.round(u.mmp*k.qp));return 0}};
const Fight=(()=>{
 /* 威脅係數（6.2，使用者 2026-12-06 改）＝min(2,(對方戰力÷你的戰力)^2)，低於 0.001 記 0 */
 /* 威脅係數（使用者 2026-12-06：改成一次方，弱一點的對手經驗不要掉太多）＝min(2, 對方戰力÷你的戰力)；不到 10% 是 0（同快速結算門檻） */
const threat=(e,me)=>{const r=e/Math.max(1,me);return r<.1?0:Math.min(2,r)};
 async function start(id,opt={}){const cfg=typeof id=='string'?DB.T.battle[id]:id;if(!cfg){console.warn('沒有戰鬥 '+id);return{win:false}}
  Idle.stop('force');UI.hideSay(1);const lethal=cfg.lethal!=null?cfg.lethal:!!opt.lethal;
  const me=Units.player();if(G.p.stam<=0){UI.toast('餓肚子：體力 0，這場戰鬥力量、敏捷、精神 −15%');me.st0={hungry:{n:999}}/* 戰鬥畫面的狀態格「餓」（只是標示，數值已經在 Units.player 打折） */}const E=(cfg.enemies||[]).map(e=>Units.enemy(e,cfg.mod)).filter(Boolean);const myPow=Pl.power();/* 開場就帶的狀態（例如 fear＝驚懼：攻擊、防禦、速度、閃避 −25%，整場有效） */if(cfg.fear)E.forEach(e=>e.st0={fear:{n:999}});
  let r,turns=0,quick=false;
  /* 快速結算（11.5）：每個敵人都不到你戰力的 10% */
  if(E.every(e=>e.pow<myPow*.1)&&!cfg.noQuick){quick=true;r={win:true,flee:false,b:{units:[me,...E.map(e=>Object.assign(e,{dead:true}))],turns:1}};turns=1;await UI.ask('快速結算',`<p>對方實力遠不如你（不到一成），一招就解決了。</p>`,[['好',1]])}
  /* 開發用：Dev.autoB＝'win'｜'lose'｜'pow'（戰力 ≥ 敵方總和 ×0.9 算贏）時不開戰鬥畫面，直接出結果 */
  else if(typeof Dev!='undefined'&&Dev.autoB){const w=Dev.autoB=='win'||(Dev.autoB=='pow'&&myPow>=E.reduce((a,e)=>a+e.pow,0)*.9);me.hp=w?me.hp:1;r={win:w,flee:false,b:{units:[me,...E.map(e=>Object.assign(e,{dead:w}))],turns:6}};turns=6;(Dev.log=Dev.log||[]).push(`戰鬥 ${cfg.id||cfg.title}：${w?'勝':'敗'}`)}
  else{const M=MAP[G.map]||{};await Ex.fadeOut();UI.hideSay(1);Ex.fadeIn();
   r=await BV.start({allies:[me],enemies:E,theme:cfg.theme||M.th||'day',bg:M.bg,deco:M.deco,seed:cfg.seed||(Ink.hash(cfg.id||'x')%90+3),W:cfg.W||(E.length>3?11:9),H:cfg.H||7,title:cfg.title||'交鋒',noflee:cfg.flee===false,survive:cfg.survive,first:cfg.first});
   turns=r.b&&r.b.turns||8;await Ex.fadeOut();Snd.bgm(M.bgm||'calm');Ex.reveal()}
  /* 時間：1～3 刻（15～45 分鐘）；不扣體力（使用者定案） */
  Clock.advance(Math.max(15,Math.min(45,15+turns*1.5)),'戰鬥');G.stats.turns=(G.stats.turns||0)+turns;/* 使用者定案：戰鬥不扣體力 */
  const u=r.b&&r.b.units.find(q=>q.cid=='me');if(u)G.p.hp=Math.max(0,Math.round(u.hp));if(u&&u.qi)G.p.qi=Math.round(u.mp);
  const out={win:r.win,flee:r.flee,turns,dead:false};
  /* 經驗與掉落 */
  if(r.win){G.stats.win++;const L=[];let tot=0;for(const e of(r.b.units||[]).filter(q=>q.side==1&&q.dead&&q.eid)){/* 擊殺經驗（設計書 6.2，使用者 2026-12-06 調高）＝時辰當量（普通 0.3、精英 0.8、首領 1.5（使用者 2026-12-07 從 3 改 1.5）；敵人資料的 xh 照舊值換算：未滿 1 乘 8/3、最少 0.3，1 以上乘 0.75）× 威脅係數 */const b0=Pl.hourExp(e.xh==null?.3:e.xh<1?Math.max(.3,e.xh*8/3):e.xh*.75),k=threat(e.pow,myPow),x=Math.round(b0*k);tot+=x;G.stats.kills[e.eid]=(G.stats.kills[e.eid]||0)+1;{const KA=G.stats.killsAt||(G.stats.killsAt={}),ka=KA[G.map]||(KA[G.map]={});ka[e.eid]=(ka[e.eid]||0)+1}L.push(`${e.n}　經驗 ${b0} × 威脅 ${k.toFixed(k<.1?3:2)} ＝ ${x}`);if(e.drop)for(const[it,n,p]of e.drop)if(Math.random()<(p==null?1:p)){if(it=='money'){/* 打怪掉錢詞綴 */const m=Math.round(n*(typeof GearX!='undefined'?GearX.goldK():1));G.p.money+=m;L.push(`掉落：${Pl.fmtMoney(m)}`)}else{Inv.give(it,n);L.push(`掉落：${(DB.T.item[it]||{}).name||it} ×${n}`)}}}
   if(typeof GearDrop!='undefined')GearDrop.kill((r.b.units||[]).filter(q=>q.side==1&&q.dead&&q.eid),L);/* 掉裝備（使用者 2026-12-06） */
   if(quick)for(const l of L)if(/掉落/.test(l))UI.toast(l.replace(/<[^>]+>/g,''),'gold');/* 快速結算沒有結算畫面：掉到的東西用提示顯示 */
   {/* 打怪經驗詞綴 */const k=typeof GearX!='undefined'?GearX.expK():1;if(tot&&k>1){const add=Math.round(tot*(k-1));tot+=add;L.push(`裝備加成：經驗 +${Math.round((k-1)*100)}%（+${add}）`)}}if(tot)Pl.gainExp(tot,'戰鬥');if(cfg.win)await Fx.run(cfg.win);if(!quick)await UI.ask('戰鬥結束',`<p>${L.join('<br>')||'勝利'}</p><p class="mut">經過 ${turns} 次行動，遊戲時間 ${Math.round(Math.max(15,Math.min(45,15+turns*1.5)))} 分鐘</p>`,[['好',1]])}
  else if(r.flee){UI.toast('你撤退了');if(cfg.fleeFx)await Fx.run(cfg.fleeFx)}
  else{if(lethal){out.dead=true;await App.death(cfg.title||'戰鬥');return out}
   /* 不致命：昏迷（5.2：生命 10 點以下昏迷）。醒來已過 2 個時辰，生命剩一成 */
   G.p.hp=Math.max(1,Math.round(Pl.hpMax()*.1));Clock.advance(240,'昏迷');let lost=0;if(cfg.lose)await Fx.run(cfg.lose);else{lost=Math.floor(G.p.money*.1);if(lost){G.p.money-=lost;UI.hud()}}
   /* 被搜走的錢寫清楚（測試總表 114：原本只跳「花掉」，玩家以為是自己花的） */
   await UI.ask('昏迷',`<p>${cfg.loseText||'你被打倒，昏了過去。醒來時已過了兩個時辰。'}</p>${lost?`<p class="mut">昏迷的時候，身上的錢被搜走了 ${Pl.fmtMoney(lost)}（身上的一成）。</p>`:''}`,[['起身',1]])}
  UI.hud();Save.auto();return out}
 return{start,threat}})();
