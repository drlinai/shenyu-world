'use strict';
/* ═══ 首領（使用者 2026-12-11）═══
   地圖上的首領（td.boss）統一在這裡：
   - 強度照「同級標準角色」算：打的時候照你的等級查標準數值，再乘上每隻首領的難度係數（BS 表 1.25～1.4）。
     同一級時練得勤、裝備好的人打起來比較輕鬆。跟班照同一套算，比首領弱。
   - 重生：隔天早上 6 點以後，而且離打倒至少 10 小時（兩個條件取晚的）。每個地點各算各的（同名首領已改名）。
   - 獎勵：首殺必掉專屬裝備（gear.js 的 B()），之後 25%；錢照等級算。
   - 任務頁「首領」分頁：列你去過那張地圖的首領，一隻一張卡。 */
const Boss=(()=>{
 /* 同級標準角色：基礎力量／敏捷（附錄 I 一般玩家，約楊凌的六成；只配點的自動試玩是下限）、
    內功增幅、裝備（照品級 POOL 九品→八品→七品的整套數值）、裝備生命。超過最後一格照最後一段直線外推 */
 const AN=[
 /* 等級, 力, 敏, 精, 增幅, 武器攻擊, 裝備力量, 裝備防禦, 裝備生命 */
  [1,   6,   5,  5,   0,   0,  0,  1,    0],
  [10, 12,   9,  6,   5,   5,  1,  4,   30],
  [20, 22,  15,  7,  10,  12,  2,  8,   80],
  [30, 34,  23,  9,  15,  22,  4, 14,  220],
  [40, 48,  32, 10,  20,  30,  6, 20,  300],
  [50, 62,  42, 12,  30,  45, 10, 27,  500],
  [60, 75,  52, 14,  35,  50, 11, 30,  550],
  [80,100,  72, 18,  45,  65, 14, 38,  700],
  [100,130, 95, 22,  60,  80, 18, 46,  900],
  [150,200,150, 30,  90, 110, 25, 65, 1400],
  [200,300,230, 40, 120, 150, 35, 90, 2000]];
 function row(lv){lv=Math.max(1,lv||1);let i=AN.findIndex(r=>r[0]>=lv);if(i<0)i=AN.length-1;if(i==0)return AN[0].slice();const a=AN[i-1],b=AN[i],k=(lv-a[0])/(b[0]-a[0]);return a.map((v,j)=>v+(b[j]-v)*k)}
 /* 標準角色的戰鬥數值（換算照 fight.js：攻擊＝力×2＋武器＋增幅×2；防禦＝(力＋敏)÷2＋護甲；速度＝敏＋增幅；生命＝力×10＋裝備） */
 function std(lv){const[L,s,a,spi,b,w,gs,gd,gh]=row(lv),str=s+gs;return{lv:Math.round(L),str:Math.round(str),agi:Math.round(a),spi:Math.round(spi),boost:Math.round(b),
  atk:Math.round(str*2+w+b*2),def:Math.round((str+a)/2+gd),spd:Math.round(a+b),hp:Math.round(str*10+gh)}}
 /* 首領係數（模擬調過：同級標準角色單挑首領＋跟班，勝率約七成、剩三成多血）：
    B＝首領、A＝跟班；A 攻擊、D 防禦、S 速度、H 生命，都是「標準角色的幾倍」。首領難度係數 s 以 1.3 為準，攻擊和生命照 s÷1.3 增減 */
 const K={BA:.8,BD:.8,BS:.9,BH:3,AA:.45,AD:.5,AS:.8,AH:.5};
 /* 做一個敵人：照 fight.js 的公式（攻擊＝力×2＋武器、防禦＝(力＋敏)÷2＋護甲、速度＝敏）反推欄位，讓算出來剛好是要的攻防速 */
 /* 力量照標準角色（首領 ×s÷1.3、跟班 ×0.5），攻擊的差額放進武器欄（可以是負的）：這樣經驗的威脅係數、掉裝備的品級照的是對手真正的份量 */
 function unit(base,S,a,d,sp,h,extra){const str=Math.round(S.str*(extra&&extra.boss?h/K.BH:.5)),agi=Math.max(1,Math.round(S.spd*sp));return Object.assign({id:base.id,name:base.name||base.n,look:base.look,skills:base.skills||base.sk,kind:base.kind,
  lv:S.lv,str,agi,spi:S.spi,weapon:Math.round(S.atk*a-str*2),armor:Math.round(S.def*d-(str+agi)/2),hp:Math.max(1,Math.round(S.hp*h)),exp:base.exp||0},extra||{})}
 /* 每隻首領的攻擊校準（招式、跟班不同，同一組係數打起來差很多）：用無畫面戰鬥模擬（battle.js sim），
    讓 20 級的標準角色單挑勝率約七成時的攻擊倍數（2026-12-11 跑的，每格 30 場）。沒列到的用 0.5 */
 const CAL={spider:.82,eagle:.63,queen:.47,x_荒野流寇頭子:.49,x_廢城匪首:.5,x_盜匪頭領:.54,x_竹林狼王:.45,x_南苑狼王:.41,x_湖心水怪:.52,x_水麒麟殘影:.54,x_霧中白狼:.41,x_寒潭冰蛟:.62,
  x_湖底老黿:.47,x_冰殼蟲后:.45,x_暴雪熊王:.48,x_水寨悍匪首:.55,x_沉船巨鰍:.57,x_火脈鱷王:.4,x_岩漿巨鱷:.37,x_象峰鷹王:.4,x_天狼衛百長:.48,x_斷碑骨將:.54,x_白骨殘王:.52,x_飛龍山鷹主:.46};
 /* 等級修正：等級越高，裝備防禦吃掉的傷害越多，同一倍數會變簡單；20 級以上每級 +0.25%（模擬：80 級約要 ×1.15） */
 const lvK=L=>1+Math.max(0,L-20)*.0025;
 const ADDFIX={手弩盜匪:'西郊弩手'};
 const addOf=a0=>ADDFIX[a0]&&!(DB.T.enemy[a0]||EN[a0])?ADDFIX[a0]:a0;
 function units(b,lv){lv=lv||G.p.lv;const S=std(lv),d=DB.T.enemy[b.en]||EN[b.en]||{id:b.en,n:b.n},r=(b.s||1.3)/1.3,f=(CAL[b.id]||.5)*lvK(lv);
  const out=[unit(Object.assign({},d,{id:b.en,name:b.n}),S,K.BA*r*f,K.BD,K.BS,K.BH*r,{boss:1,exp:2000})];
  for(const a0 of b.adds||[]){const a=addOf(a0),e=DB.T.enemy[a]||EN[a];if(!e)continue;out.push(unit(Object.assign({id:a},e),S,K.AA*f,K.AD,K.AS,K.AH))}
  return out}
 /* ── 清單 ── */
 let ALL=null;
 function all(){if(ALL)return ALL;const L=[];for(const id in MAP){const t=MAP[id].td;if(!t)continue;for(const b of(t.boss||[]))L.push({b,map:id})}return ALL=L}
 const find=id=>all().find(x=>x.b.id==id);
 /* 位置：往外一路找到所屬地區（地區・外面的地圖・…・這張） */
 function loc(map){const N=[],seen=new Set();let k=map,rg='';for(let i=0;i<6&&k&&!seen.has(k);i++){seen.add(k);const m=MAP[k];if(!m)break;rg=rg||m.rg||'';N.unshift(m.n||k);
   if(typeof REG!='undefined'&&Object.values(REG).some(r=>r.grid.some(row=>row.includes(k)))){rg=Object.keys(REG).find(n=>REG[n].grid.some(row=>row.includes(k)))||rg;break}
   const d=((m.td||{}).doors||[]).find(d=>/出|往上/.test(d[3]||''));k=m.par||(d&&d[2])}
  const P=N.filter((n,i)=>n&&n!==rg&&N.indexOf(n)==i);return(rg?[rg,...P]:P).join('・')}
 /* 重生（跟 td.js 的 bossUp 同一條規則）：沒打過＝在；打倒過＝隔天 6 點以後且滿 10 小時 */
 function next(id){const k=(G.bossk||{})[id];if(!k)return 0;const[d,clk]=k;return Math.max(d*1440+360,Math.ceil(clk/2)+600)}
 function up(b){const id=b.id||b,n=next(id);return!n||(G.t||0)>=n}
 const when=t=>`第 ${Math.floor(t/1440)+1} 天・${Clock.tm(t)}`;
 /* ── 戰鬥與獎勵 ── */
 const ADDN=b=>{const C={};for(const a0 of b.adds||[]){const a=addOf(a0);const e=DB.T.enemy[a]||EN[a];if(!e)continue;const n=e.name||e.n;C[n]=(C[n]||0)+1}return Object.entries(C).map(([n,c])=>n+' ×'+c).join('、')};
 const power=b=>`跟著你的等級（${G.p.lv} 級）調整；同級的一般角色大約七成能贏`;
 function reward(b,first){const lv=G.p.lv,items=[];
  /* 藥（使用者 2026-12-11）：首殺蘊靈丹、培元丹各一顆；之後三成機會掉其中一顆（各半） */
  const gk=typeof GearX!='undefined'?GearX.goldK():1;/* 打怪掉錢詞綴 */
  if(first)items.push(['money',Math.round((800+lv*40)*gk)],['yunling',1],['peiyuan',1],['exp',200]);
  else{items.push(['money',[Math.round(lv*20*gk),Math.round(lv*30*gk)]]);if(Math.random()<.3)items.push([Math.random()<.5?'yunling':'peiyuan',1])}
  /* 精血（使用者 2026-12-11）：異獸類首領首殺必掉、之後 15%，拿去注靈 */const el=typeof GearX!='undefined'&&GearX.BLOOD[b.id];if(el&&(first||Math.random()<.15))items.push(['xue_'+el,1]);
  DB.loot({id:'_boss',items});Ex.loot('_boss',(first?'首次擊倒 ':'擊倒 ')+b.n)}
 async function fight(b){const ad=ADDN(b);
  const c=await UI.ask('首領：'+UI.esc(b.n),`<p>${UI.esc(b.d||'盤踞此地的首領。')}</p><p class="mut">強度：${UI.esc(power(b))}${ad?'<br>跟班：'+UI.esc(ad):''}</p>`,[['挑戰',1],['離開',0]]);if(!c)return null;
  const r=await Fight.start({id:'boss_'+b.id,title:'首領：'+b.n,enemies:units(b),flee:true,lethal:false,noQuick:true});
  if(r.win){G.bossk[b.id]=[G.day,G.clk];const first=!G.flags['bk_'+b.id];G.flags['bk_'+b.id]=1;reward(b,first)}return r}
 /* ── 任務頁「首領」分頁 ── */
 function entries(){const o=[];for(const{b,map}of all()){if(!(G.seen||{})[map])continue;const n=next(b.id),isUp=!n||(G.t||0)>=n,k=(G.bossk||{})[b.id],first=!!G.flags['bk_'+b.id],ad=ADDN(b);
   const lines=[{d:b.d||'盤踞此地的首領。'},{k:'位置',v:loc(map)},{k:'狀態',v:isUp?'已出現，現在去就打得到':'下次出現：'+when(n)},{k:'強度',v:power(b)}];
   if(ad)lines.push({k:'跟班',v:ad});
   lines.push({k:'擊倒',v:k?`上次在${when(Math.floor(k[1]/2))}（首殺獎勵已領）`:'還沒打過（第一次擊倒必掉專屬裝備）'});
   o.push({title:b.n,tag:'首領',org:'',state:isUp?'已出現':'等待出現',badge:isUp?'已出現':'等待出現',lines,btns:[],t:isUp?1e12:-n,boss:b.id,first})}
  return o}
 /* ── 舊存檔：同名首領改名前的擊倒紀錄，兩個新地點都沿用（只做一次） ── */
 const OLD={x_流寇頭子:['x_荒野流寇頭子','x_廢城匪首'],x_林中狼王:['x_南苑狼王','x_竹林狼王']};
 function fix(){const p=G;if(!p||p.bossFix)return;p.bossFix=1;p.bossk=p.bossk||{};for(const o in OLD){for(const n of OLD[o]){if(p.bossk[o]&&!p.bossk[n])p.bossk[n]=p.bossk[o].slice();if(p.flags['bk_'+o])p.flags['bk_'+n]=1}}
  if(p.bossFirst&&p.bossFirst['bx_流寇頭子']&&p.flags['bk_x_荒野流寇頭子'])p.bossFirst['bx_荒野流寇頭子']=1}
 return{AN,K,std,units,all,find,loc,next,up,when,fight,reward,entries,fix}})();
