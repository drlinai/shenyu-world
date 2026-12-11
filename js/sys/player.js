'use strict';
/* ═══ 玩家 Pl、行囊 Inv、功法 Arts、外觀 Look ═══（設計書第 3、5～9、15 章） */
const Pl=(()=>{
 const NM={str:'力量',agi:'敏捷',spi:'精神'};
 /* 經驗單位：本作內部以「鑿火晶岩一下＝1」計。升級需求查 expcurve.js（設計書 6.3） */
 function need(L){return EXPC.needOf(L)}
 /* 時辰當量（設計書 6.2）：n 個「照當期主力礦挖一個時辰」的經驗，照你現在的等級換算 */
 const hourExp=n=>Math.round(n*EXPC.hour(G.p.lv));
 /* 任務、委託給的時辰當量（使用者 2026-12-07）：資料照舊寫，發的時候換算＝÷3，最少 0.5、最多 1.5。做任務跟花同樣時間挖礦差不多，任務一下子來很多也不會連跳好幾級 */
 const questH=n=>n<=.5?n:Math.min(1.5,Math.max(.5,n*.3));
 /* 10 級未轉職積存的經驗沒有上限（使用者 2026-12-06）；bankLv：轉職結算後會到幾級、剩多少 */
 const bankLv=()=>{const p=G.p;let lv=p.lv,x=p.exp+p.bank;while(x>=need(lv)){x-=need(lv);lv++}return{lv,rest:x,need:need(lv)}};
 function gearOf(k){return Gear.sum(k)}/* 8 格裝備全部相加（使用者 2026-12-06）；攻擊另外取兩手較高的那把，見 Gear.atk */
 const base=k=>G.p[k];
 /* 面板屬性＝基礎＋裝備（運功增幅另計，只在戰鬥生效） */
 const st=k=>base(k)+gearOf(k);
 const boost=k=>Arts.boost(k);
 /* 寒淵套 2 件：生命 +10%（使用者 2026-12-11） */const hpMax=()=>Math.round((base('str')*10+(G.p.hpx||0)+gearOf('hp'))*(1+(typeof GearX!='undefined'?GearX.bonus().hpP:0)));
 const qiMax=()=>G.p.qimax||0;
 function syncHp(full){const p=G.p;if(full)p.hp=hpMax();p.hp=Math.max(0,Math.min(p.hp,hpMax()));p.qi=Math.min(p.qi||0,qiMax())}
 /* 戰力（6.2）：全力狀態的力量＋敏捷 */
 const power=()=>st('str')+boost('str')+st('agi')+boost('agi');
 function title(){const p=G.p,m=p.sex=='女';const f=World.fameOf('青山城');if(typeof Fac!='undefined'){const t=Fac.title();if(t)return t}if(p.job=='捕快')return p.sur+'捕快';if(f>=50)return p.sur+(m?'女俠':'少俠');return m?'小姑娘':'小兄弟'}
 function gainExp(n,src='其他'){n=Math.round(n);if(!(n>0))return;const p=G.p;p.expSrc[src]=(p.expSrc[src]||0)+n;p.expDay[G.cal.day]=(p.expDay[G.cal.day]||0)+n;
  UI.expFlash(n);
  if(p.lv>=10&&!p.job){p.bank+=n;if(!G.seenTip.bank){G.seenTip.bank=1;UI.toast('10 級未轉職：經驗先存起來，轉職時一次結算（沒有上限）')}return}
  p.exp+=n;levelLoop()}
 function levelLoop(){const p=G.p;let k=0;while(p.exp>=need(p.lv)&&!(p.lv>=10&&!p.job)){p.exp-=need(p.lv);p.lv++;k++;if(p.priv.freePts)p.pts+=1}
  if(p.lv>=10&&!p.job&&p.exp>=need(p.lv)){p.bank+=p.exp;p.exp=0}
  if(k){Snd.play('level');UI.sysPop(`恭喜，你已升級，獲得 ${k} 點自由屬性點`,`等級 ${p.lv}`);if(typeof Idle!='undefined'&&Idle.on)UI.lvQueue(p.lv,k);UI.hud();DB.emit('level',p.lv);/* 升級當下馬上檢查任務（使用者 2026-12-07：到 16 級後下一步目標跳成 17 級，因為 16 級的節點要等整點檢查才出現） */if(typeof Ev!='undefined')Ev.check(false)}}
 /* 轉職：5 點自由點；存起來的經驗一次結算（6.4） */
 function jobChange(name,second){const p=G.p;if(second){p.job2=name;UI.toast(`並列職業：${name}（不另給自由點）`,'gold');return}p.job=name;p.pts+=5;const b=p.bank;p.bank=0;p.exp+=b;levelLoop();UI.toast(`轉職：${name}　自由屬性點 +5`,'gold')}
 /* 加點規則（7.3、5.3、8.6） */
 function ptCap(k){if(k=='spi')return 30;return 150}
 function canAdd(k){const p=G.p;if(p.pts<=0)return'沒有自由屬性點';if(p[k]>=ptCap(k))return k=='spi'?'自由點只能把精神加到 30':'已到本境上限 150（加到上限會觸發突破，之後的期數開放）';return''}
 function addPt(k){const w=canAdd(k);if(w){UI.toast(w);return false}const p=G.p;p.pts--;p[k]++;p.alloc=p.alloc||{str:0,agi:0,spi:0};p.alloc[k]=(p.alloc[k]||0)+1;if(k=='str')p.hp+=10;Snd.play('gold');UI.hud();return true}
 /* 重置屬性（使用者 2026-12-06）：免費、隨時；只退自由點配過的點數（初始、修練、功法永久加的不退）。舊存檔只記得這次更新之後配的點 */
 const allocSum=()=>{const a=G.p.alloc||{};return(a.str||0)+(a.agi||0)+(a.spi||0)};
 function resetPts(){const p=G.p,a=p.alloc||{};let n=0;for(const k of['str','agi','spi']){const v=Math.max(0,Math.min(a[k]||0,p[k]-5));p[k]-=v;n+=v}p.pts+=n;p.alloc={str:0,agi:0,spi:0};syncHp();Snd.play('gold');UI.hud();return n}
 /* 品級（8.2、8.3；九品以上照附錄 I，八品以上之後的期數再校準） */
 function rank(){const p=G.p,s=p.str+p.agi,inner=Arts.inner();const sub=(v,a,b)=>v<a?'下':v<b?'中':'上';
  if(!inner||s<40)return{n:'不入品',sub:sub(s,16,28),k:0};
  if(s<100||qiMax()<100)return{n:'九品',sub:sub(s,60,80),k:1};
  if(s<145)return{n:'八品',sub:sub(s,115,130),k:2};
  return{n:'七品',sub:sub(s,200,250),k:3}}
 const rankTxt=()=>{const r=rank();return r.n=='不入品'?r.n:r.sub+r.n};
 function karma(n){G.p.karma=Math.max(-1000,Math.min(1000,G.p.karma+n));UI.toast('善惡 '+(n>0?'+':'')+n)}
 function camp(k,n){const c=G.p.camp;c[k]=Math.max(-100,Math.min(100,(c[k]||0)+n));UI.toast(k+' 聲望 '+(n>0?'+':'')+n)}
 /* 名聲（15.1）：城→州府→省府→全國，往上一層傳 1/3（自訂） */
 function fame(place,n,why){World.addFame(place,n,why)}
 const money=n=>{G.p.money=Math.max(0,G.p.money+n);if(n)UI.toast((n>0?'獲得 ':'花掉 ')+fmtMoney(Math.abs(n)),n>0?'gold':'');UI.hud()};
 function fmtMoney(w){w=Math.round(w);const t=Math.floor(w/1000),c=w%1000;return(t?t+' 兩':'')+(c||!t?(t?' ':'')+c+' 文':'')}
 /* 體力扣到剩不到 1 就算用完（使用者 2026-12-08：畫面顯示 0，開局引導卻當成還沒用完） */
 function stamina(n){const p=G.p;p.stam=Math.max(0,Math.min(100,p.stam+n));if(n<0&&p.stam<1)p.stam=0;UI.hud()}
 function heal(n){const p=G.p;p.hp=Math.max(0,Math.min(hpMax(),p.hp+n));UI.hud()}
 function addQi(n){const p=G.p;p.qi=Math.max(0,Math.min(qiMax(),(p.qi||0)+n))}
 /* 查看他人面板（5.4）：精神要高於對方 */
 function canView(spi){return G.p.priv.viewPanel&&st('spi')>spi}
 return{NM,need,hourExp,questH,bankLv,st,base,boost,gearOf,hpMax,qiMax,syncHp,power,title,gainExp,levelLoop,jobChange,ptCap,canAdd,addPt,allocSum,resetPts,rank,rankTxt,karma,camp,fame,money,fmtMoney,stamina,heal,addQi,canView}})();

/* ═══ 行囊 ═══ 物品資料見 DB.item；數量存在 G.inv */
const Inv={
 count:id=>G.inv[id]||0,
 has(id,n=1){return(G.inv[id]||0)>=n},
 give(id,n=1,say){if(!n)return;G.inv[id]=(G.inv[id]||0)+n;if(G.inv[id]<=0)delete G.inv[id];if(n<0)Gear.trim(id);const it=DB.T.item[id];if(say&&it)UI.toast((n>0?'獲得 ':'失去 ')+it.name+(Math.abs(n)>1||it.unit?' ×'+Math.abs(n)+(it.unit||''):''),n>0?'gold':'');UI.hud()},
 take(id,n=1){if(!Inv.has(id,n))return false;Inv.give(id,-n);return true},
 /* 使用：use 欄位 {hp,stam,qi,exp,artxp:'內功'|'武技',fx:'效果字串'} */
 async use(id){const it=DB.T.item[id];if(!it||!it.use||!Inv.has(id))return false;const u=it.use;
  if(it.book)return Arts.study(id);
  if(u.pill=='培元丹')return Idle.peiyuan(id);
  if(u.artxp){const L=Arts.list().filter(a=>u.artxp=='內功'?a.d.type=='內功':a.d.type!='內功');if(!L.length){UI.toast('沒有可以提升的'+(u.artxp=='內功'?'內功':'武學'));return false}const k=await UI.choose('選擇功法',L.map(a=>[a.d.name+'（'+a.realmName+'）',a.id]));if(k==null)return false;Inv.take(id);Arts.gain(k,u.n||50);return true}
  /* 吃飯：一天最多 3 頓（設計書 5.1） */
  if(u.meal){const n=G.daily.meal||0;if(n>=3){UI.toast('今天已經吃了三頓，吃不下了');return false}G.daily.meal=n+1}
  Inv.take(id);if(u.hp)Pl.heal(u.hp);if(u.stam)Pl.stamina(u.stam);if(u.qi)Pl.addQi(u.qi);if(u.exp)Pl.gainExp(u.exp,'其他');if(u.fx)await Fx.run(u.fx);UI.toast(u.meal?`吃了${it.name}（今天第 ${G.daily.meal} 頓，體力 ＋${u.stam}）`:'使用 '+it.name);return true},
 /* 裝備：eq 欄位 {slot:'wield'|'head'|'armor'|'wrist'|'feet'|'acc', str, agi, spi, atk, def, hp, mine（鑿擊倍率）}；格子見 Gear */
 equip(id,slot){return slot?Gear.put(id,slot):Gear.toggle(id)},
 weaponLook(){const w=Gear.blade()||Gear.weapon();return w&&w.eq.look||null},
 pickMult(){return Gear.pick()}};
/* ═══ 裝備欄（使用者 2026-12-06）：主手、副手、頭、衣服、護腕、靴子、飾品×2 ═══
   兵器（slot:'wield'）主手、副手都能放，可以一手刀一手鎬；飾品（slot:'acc'）放兩格。
   屬性、防禦、生命：8 格全部相加。攻擊：兩手只算高的那把。挖礦：用兩手裡鑿得最快的鎬。 */
const Gear=(()=>{
 const S=[['wield','主手'],['wield2','副手'],['head','頭'],['armor','衣服'],['wrist','護腕'],['feet','靴子'],['acc','飾品'],['acc2','飾品']];
 const K=S.map(s=>s[0]),NM=Object.fromEntries(S);
 const kind=id=>{const it=DB.T.item[id];return it&&it.eq?(it.eq.slot||'wield'):null};
 const fits=(id,s)=>{const k=kind(id);return k=='wield'?(s=='wield'||s=='wield2'):k=='acc'?(s=='acc'||s=='acc2'):!!k&&s==k};
 const slotsOf=id=>K.filter(s=>fits(id,s));
 const worn=id=>{ok();return K.filter(s=>G.p[s]==id).length};
 /* 舊存檔：補上新格子；放錯格的（例如麒麟靴原本算飾品）搬到對的格子；數量不夠的卸下 */
 function ok(){if(!G||!G.p||G.p.gearV==2)return;const p=G.p;p.gearV=2;for(const s of K)if(p[s]===undefined)p[s]=null;
  for(const s of K){const id=p[s];if(id&&!fits(id,s)){p[s]=null;const t=slotsOf(id).find(x=>!p[x]);if(t)p[t]=id}}
  for(const s of K){const id=p[s];if(id&&K.filter(x=>p[x]==id).length>(G.inv[id]||0))p[s]=null}}
 const it=s=>{ok();const id=G.p[s];return id&&DB.T.item[id]&&DB.T.item[id].eq?DB.T.item[id]:null};
 /* 東西少了（賣掉、送人、交還）：身上穿的件數不能比持有的多 */
 function trim(id){if(!G||!G.p)return;ok();while(K.filter(x=>G.p[x]==id).length>(G.inv[id]||0)){const s=K.slice().reverse().find(x=>G.p[x]==id);G.p[s]=null}}
 function put(id,s){ok();const t=DB.T.item[id];if(!t||!fits(id,s)||!Inv.has(id))return false;if(G.p[s]==id)return true;
  if(worn(id)>=Inv.count(id)){const o=K.find(x=>x!=s&&G.p[x]==id);if(o)G.p[o]=null}
  G.p[s]=id;Pl.syncHp();UI.toast(`裝備 ${t.name}（${NM[s]}）`);UI.hud();return true}
 function off(s){ok();const t=it(s);G.p[s]=null;Pl.syncHp();if(t)UI.toast('卸下 '+t.name);UI.hud()}
 /* 行囊裡的「裝備／卸下」：已經穿著就全部卸下；沒穿就放進第一個空格（都滿了放第一格） */
 function toggle(id){ok();const t=DB.T.item[id];if(!t||!t.eq||!Inv.has(id))return;
  if(worn(id)){for(const s of K)if(G.p[s]==id)G.p[s]=null;Pl.syncHp();UI.toast('卸下 '+t.name);UI.hud();return}
  const L=slotsOf(id);put(id,L.find(x=>!G.p[x])||L[0])}
 const hands=()=>['wield','wield2'].map(it).filter(Boolean);
 function weapon(){let b=null;for(const w of hands())if(!b||(w.eq.atk||0)>(b.eq.atk||0))b=w;return b}
 const blade=()=>hands().filter(w=>w.eq.look!='pick').sort((a,b)=>(b.eq.atk||0)-(a.eq.atk||0))[0]||null;
 const atk=()=>{const w=weapon();return w?(w.eq.atk||0):0};
 const pick=()=>Math.max(0,...hands().map(w=>w.eq.mine||0));
 function sum(k){let v=0;for(const s of K){const t=it(s);if(t&&t.eq[k])v+=t.eq[k]}return v}
 const def=()=>sum('def');
 function drop(id){ok();for(const s of K)if(G.p[s]==id)G.p[s]=null}
 return{S,K,NM,kind,fits,slotsOf,worn,put,off,toggle,weapon,blade,atk,pick,sum,def,drop,trim,it,ok}})();

/* ═══ 功法 ═══ 資料見 DB.art；進度存在 G.p.arts[id]={xp,r}（r＝境界序號，0＝入門） */
const Arts=(()=>{
 const RN=['入門','初窺門徑','融會貫通','爐火純青','登堂入室','出神入化','超凡入聖','返璞歸真','神道境'];
 const NEED=[100,1000,1e4,1e5,1e6,1e7,1e8,1e9];
 const list=()=>Object.keys(G.p.arts).filter(k=>DB.T.art[k]).map(k=>({id:k,d:DB.T.art[k],s:G.p.arts[k],realmName:(DB.T.art[k].realms||RN)[G.p.arts[k].r]}));
 const inner=()=>list().find(a=>a.d.type=='內功');
 /* 氣血規則（使用者 2026-12-10）：學會第一門主修內功的起始氣血照內功等級（不入流 5、三流 10、二流 20、一流 30；資料寫得更高的照資料），精神類內功不給 */
 const QI0={不入流:5,三流:10,二流:20,一流:30,絕世:50};const qi0=d=>d.spirit?0:Math.max(d.qi0||0,QI0[d.tier]||5);
 /* 舊存檔補差額（只做一次）：第一門內功的起始量改照等級；四門內功第一境界原本加 0，補上新數字；補完氣血回滿 */
 function fixQi(){const p=G&&G.p;if(!p||p.qiFix)return;p.qiFix=1;const NEW1={苦覺心經:20,金剛明王功:30,焚岳心經:30,青囊心法:5,山河心法:10};let add=0;
  const L=list().filter(a=>a.d.type=='內功'&&!a.d.spirit);if(L.length&&!p.qi0){p.qi0=L[0].id;add+=qi0(L[0].d)-(p.qimax?L[0].d.qi0||0:0)}
  for(const a of L)if(a.s.r>=1&&NEW1[a.id])add+=NEW1[a.id];if(add>0){p.qimax=(p.qimax||0)+add;UI.toast('氣血規則調整：氣血上限 +'+add,'gold')}if(p.qimax)p.qi=p.qimax}
 /* 拿到武學＝拿到一本秘笈，放進行囊，點「學習」才學會；學了秘笈就消失（使用者 2026-12-06：小說裡武學能賣） */
 const bookOf=id=>'書:'+id;
 const BOOKP={不入流:2000,三流:10000,二流:50000,一流:200000};
 addEventListener('DOMContentLoaded',()=>{for(const id in DB.T.art){const a=DB.T.art[id];if(!DB.T.item[bookOf(id)])DB.item({id:bookOf(id),name:`《${a.name}》秘笈`,price:BOOKP[a.tier]||20000,book:id,use:{book:id},desc:`${a.tier||''}・${a.type||''}。${a.desc||''}`.replace(/^・/,'')})}});
 function learn(id,quiet){const d=DB.T.art[id];if(!d){console.warn('沒有功法 '+id);return false}Inv.give(bookOf(id),1);
  UI.toast(`獲得《${d.name}》秘笈`,'gold');if(!G.seenTip.book){G.seenTip.book=1;UI.toast('秘笈放在行囊的「秘笈」分類，點「學習」才會學會；不學也可以拿去商店賣')}return true}
 /* 讀秘笈：真的學會（舊的直接學會也走這裡） */
 async function study(k){const it=DB.T.item[k],id=it&&it.book,d=id&&DB.T.art[id];if(!d)return false;
  if(G.p.arts[id]){UI.toast(`已經學會「${d.name}」了，這本可以拿去賣`);return false}
  if(d.type=='內功'&&inner()&&!d.multi){UI.toast('早期一次只能修一門內功');return false}
  const c=await UI.ask('學習秘笈',`<p>《${UI.esc(d.name)}》　${d.tier}・${d.type}</p><p class="mut">${UI.esc(d.desc||'')}</p><p>學了之後秘笈就會消失，不能再賣。確定要學嗎？</p>`,[['學習',1],['再想想',0]]);if(!c)return false;
  if(!learnNow(id))return false;Inv.take(k);return true}
 function learnNow(id,quiet){const d=DB.T.art[id];if(!d){console.warn('沒有功法 '+id);return false}
  if(G.p.arts[id]){Arts.gain(id,100);UI.toast('重複的功法轉成經驗');return true}
  if(d.type=='內功'&&inner()&&!d.multi){UI.toast('早期一次只能修一門內功');return false}
  G.p.arts[id]={xp:0,r:0};/* 第一門主修內功給起始氣血，照內功等級；學會當下補滿（使用者 2026-12-10） */if(d.type=='內功'&&!d.spirit&&!G.p.qi0){G.p.qi0=id;G.p.qimax=(G.p.qimax||0)+qi0(d)}if(Pl.qiMax())G.p.qi=Pl.qiMax();
  if(!quiet){Snd.play('level');UI.sysPop(`學會「${d.name}」`,`${d.tier}・${d.type}`)}UI.hud();return true}
 function req(id){const d=DB.T.art[id];return d&&d.req?Cond.ok(d.req):true}
 /* 加經驗／熟練度，滿了就升境界、發獎勵（9.2、9.6） */
 function gain(id,n){const s=G.p.arts[id],d=DB.T.art[id];if(!s||!d||!(n>0))return;if(d.mult)n*=d.mult;s.xp+=n;let up=0;
  while(s.r<NEED.length&&s.xp>=NEED[s.r]&&s.r<(d.maxR||5)){s.xp-=NEED[s.r];s.r++;up=1;reward(id,s.r)}
  if(s.r>=(d.maxR||5)&&s.xp>NEED[s.r])s.xp=NEED[s.r];if(up)UI.hud()}
 function reward(id,r){const d=DB.T.art[id],i=r-1,got=[];const at=a=>a&&a[i]!=null?a[i]:0;
  const pts=at(d.pts);if(pts){G.p.pts+=pts;got.push('自由點 +'+pts)}
  const hp=at(d.hp);if(hp){G.p.hpx+=hp;G.p.hp+=hp;got.push('生命 +'+hp)}
  const qi=at(d.qi);if(qi){G.p.qimax=(G.p.qimax||0)+qi;got.push('氣血 +'+qi)}if(Pl.qiMax())G.p.qi=Pl.qiMax();/* 升境界氣血補滿（使用者 2026-12-10） */
  for(const k in d.perm||{}){const v=at(d.perm[k]);if(v){G.p[k]+=v;got.push(Pl.NM[k]+' +'+v)}}
  for(const k in d.boost||{}){const v=at(d.boost[k]);if(v)got.push('增幅'+(k=='all'?'三項':Pl.NM[k]||k)+' '+v)}
  if(d.onRealm)Fx.run(d.onRealm[i]||'');
  Snd.play('level');UI.sysPop(`「${d.name}」晉升${(d.realms||RN)[r]}`,got.join('、')||'')}
 /* 增幅：取每門功法目前境界的值；同類取最高（自訂：避免多門同類疊加過頭） */
 function boost(k){let best=0,sum=0;for(const a of list()){const b=a.d.boost||{};const v=(b[k]?b[k][a.s.r-1]||0:0)+(b.all?b.all[a.s.r-1]||0:0)+((k=='str'||k=='agi')&&b.both?b.both[a.s.r-1]||0:0);if(a.d.type=='內功')sum+=v;else best=Math.max(best,v)}return sum+best}
 const realm=id=>G.p.arts[id]?G.p.arts[id].r:-1;
 /* 戰鬥招式：每門武技在入門就給它的 skill */
 function skills(){const o=[];for(const a of list()){if(a.d.skill&&!o.includes(a.d.skill))o.push(a.d.skill);for(const q of a.d.skills||[])if(a.s.r>=q[0]&&!o.includes(q[1]))o.push(q[1])}if(typeof Fac!='undefined')for(const k of Fac.battleSkills())if(!o.includes(k))o.push(k);return o}
 /* 修煉速度（9.3）：內功每小時 5 點；武技、外功每小時精神÷10 */
 function rate(id,room){const d=DB.T.art[id];const k=({閉關室:1.5,木人巷:1.5,演武場:1.2,練功房:1,靜室:1.1,隱修:1.2})[room]||1;/* 隱修＝精神隱藏靜修點（hidden.js），只用來練內功 */if(d.type=='內功')return 5*(room=='木人巷'||room=='演武場'?1:k);return Pl.st('spi')/10*(room=='靜室'?1:k)}
 return{RN,NEED,qi0,fixQi,list,inner,learn,learnNow,study,bookOf,req,gain,boost,realm,skills,rate}})();

/* ═══ 外觀：沒有膚色選項（3.1）。髮型 6 種、臉型 4 種，用水墨程序畫 ═══ */
const Look=(()=>{
 const HAIR=[['short','短髮'],['topknot','束髻'],['long','長髮'],['pony','馬尾'],['band','頭巾'],['bald','光頭']];
 const FACE=['圓臉','方臉','瓜子臉','長臉'];
 /* 建角四種造型（使用者定案 2026-12-05）：k＝地圖／戰鬥小人圖鍵（BODY），k+'p'＝立繪（ART）；光頭版再加 b（pc0b、pc0bp） */
 const PRE=[{n:'棕色短髮',sex:'男',hair:0,face:2,k:'pc0'},{n:'黑色長馬尾',sex:'男',hair:3,face:2,k:'pc1'},{n:'黑藍長髮',sex:'女',hair:2,face:2,k:'pc2'},{n:'金色短髮',sex:'女',hair:0,face:2,k:'pc3'}];
 const pre=p=>PRE[p.look!=null?p.look|0:(p.sex=='女'?2:0)]||PRE[0];
 /* 和尚路線強制光頭：羅漢寺剃度（flag 剃度）、轉職武僧／狂僧 */
 function bald(p){p=p||G&&G.p;if(!p||typeof G=='undefined'||!G||p!==G.p)return false;return!!(World.flag('剃度')||/武僧|狂僧/.test((p.job||'')+(p.job2||'')))}
 function key(o){const p=o||G.p;return pre(p).k+(bald(p)?'b':'')}
 const hasBody=k=>typeof BODY!='undefined'&&!!BODY[k];
 function of(o){const p=o||G.p,f=p.sex=='女';return{robe:p.robe||'#4b3b2d',acc:'#a52c25',hair:bald(p)?'bald':HAIR[p.hair|0][0],face:p.face|0,f:f?1:0,skirt:f?1:0,h:f?.95:1,bulk:(p.face|0)==0?1.12:1,weapon:o?null:Inv.weaponLook()}}
 function drawMap(x,X,Y,pz,t,face,yk){const k=key();if(hasBody(k)&&Spr.actor(x,X,Y,.6,k,pz,t,face,{p:yk}))return;Ink.figure(x,X,Y,.82,of(),pz,t,face,{p:yk})}
 const cache={};
 function portrait(o){const p=o||G.p;if(!p)return'';const k=key(p);if(typeof ART!='undefined'&&ART[k+'p'])return ART[k+'p'];if(typeof ART!='undefined'&&ART[pre(p).k+'p'])return ART[pre(p).k+'p'];const c='me_'+(p.hair|0)+'_'+(p.face|0)+'_'+p.sex+(bald(p)?'_b':'');return cache[c]||(cache[c]=Ink.portrait(c,of(p)))}
 function battleKey(){const k=key();return hasBody(k)?k:'me'}
 return{HAIR,FACE,PRE,of,drawMap,portrait,key,bald,battleKey}})();
/* 氣血平常也會回（使用者 2026-12-10）：每過一小時回上限的 10%；練內功掛機時回 25%。睡覺回滿、戰鬥每回合 3%、調息 20% 照舊 */
DB.on('hour',()=>{if(!G||!G.p)return;const m=Pl.qiMax(),p=G.p;if(!m||(p.qi||0)>=m)return;Pl.addQi(Math.max(1,Math.round(m*(G.idle&&G.idle.kind=='inner'?.25:.1))));if(typeof UI!='undefined'&&App.mode=='game')UI.hud()});
