'use strict';
/* ═══ 第 2 期系統：期數切換、2.8 本期新系統、楊凌與 NPC 玩家曲線、排行榜、首位 40 級（P2E12） ═══
   系統代理負責（DEV.md 17.1、17.6）。所有系統放在全域 Sys2 底下（Sys2.Cave、Sys2.Arena…），存檔在 G.p2。
   ────────────────────────────────────────────────────────────────────
   【效果】（對話 `! …`、事件 fx 都能用）
   ── 秘境・水麒麟洞（2.8.3）──
     cave start            今天＝洞日 0 第 1 天（出航那天）。沒寫的話，洞日從 P2E10 完成日自動起算（洞日 0 佔 2 天，洞日 1～10 各一天）
     cave day 3            把今天改成洞日 3（重新對時）
     cave enter [偷渡]     標記「人在洞裡」並寫 _入洞；寫「偷渡」的人如果已是六品氣息，1 時辰後水麒麟甦醒（D-驚醒）
     cave team / cave solo 跟著主隊（寒冷 90 昏迷時隊友會拖你回營地）／獨自行動
     cave leave            出洞：寒冷值慢慢退
     cave warm             罹難谷開始回暖一個時辰（洞日 8；沒呼叫的話洞日 8 辰時自動開始）
     cave freeze           立刻全洞冰封（洞日 10；沒呼叫的話洞日 10 午時自動冰封，人在洞裡＝D-麒麟醒）
     cave search           出洞抽查：身上有麒麟鱗甲時 30% 查獲（D-私藏），沒查到寫 私藏鱗甲=1；結果寫 _抽查＝過｜私藏｜查獲
     cold +20 / cold -30 / cold =0     直接改寒冷值（0～100）
     cold fire 2           在篝火邊烤火 2 個時辰（時間照扣，每時辰寒冷 −20）
     cold qi               運功驅寒（每 10 點氣血抵 1 點寒冷）
     cold blood            鯰魚血：30 分鐘不累積寒冷（在水下且有內功時，可代替避水丹撐 30 分鐘）
     cold heart            冰霜力熊心臟：寒冷累積永久減半
     pill take             吞一顆避水丹（60 分鐘水下呼吸）；pill +30 直接加分鐘；pill clear 清掉
     cavemap get 銅四      拿到一片「水麒麟洞地圖（殘缺）」並載入面板（同一個來源只算一次）；集滿三片顯示蛻甲處與出口寒潭
   ── 名額（2.8.5）──
     quota give 鐵衣司      發水麒麟洞通行牒（登記你的名字、所屬、品級）
     quota buy [原主]       黑市買來的冒名通行牒（違法；X0 檢測有 20% 左右被識破，精神高一點少一點）
     quota transfer 雲若    轉讓給別人（通行牒交出去）；quota lose 弄丟／被收回
     quota check            X0 品級檢測：結果寫 _檢測＝過｜六品｜識破｜無名額
   ── 功勞與延遲經驗（2.8.6）──
     merit 巨靈門案 +6h [說明]       記一筆功勞（時辰當量，發放時照當時等級換算）
     merit 巨靈門案 fx 效果…         結案時一起發的賞賜（效果字串，可以多次累加）
     delayexp 巨靈門案 2 [+2h]       2 天後自動結案發放（可以順便再記一筆；功勞一律結案後 1～3 天入帳）
     merit 巨靈門案 pay              現在就結案發放
     merit 巨靈門案 give 雲若        功勞讓給同僚：你不拿經驗，雲若好感 +20、人情 +1
     favor use 雲若                  用掉一次人情
   ── 天狼衛雙面人（2.8.4）──
     spy start [入口]       走上雙面人路線（寫 雙面人＝入口）
     spy rong [說明]        向戎族遞情報：戎族信任 +15、暴露 +10、培元丹 1～3、四皇子隊下一場 spybattle 敵方 +20%
     spy zhao [說明]        向趙國遞情報：趙國信任 +15、暴露 +5
     spy confess            向趙洵或張虎自首當反間：暴露歸零、反間=1（之後的戎族情報由鐵衣司審核，不加暴露、不加敵方）
     spy add exp +20        直接調數值（rong｜zhao｜exp）
     spybattle 戰鬥id       四皇子隊的戰鬥：有未用掉的戎族情報時敵方 ×1.2（結果一樣寫 _勝）
     （暴露 30 以上、地圖上有捕快時會被看出端倪：雙面嫌疑=1；暴露 100 當場拿下：認罪／逃往戎營／反咬）
   ── 收購約（2.8.8）──
     contract sign P2Q05    簽約：拿到預支物，開始計期限
     contract deliver P2Q05 交貨介面（可以分次交）
     contract settle P2Q05  立刻結算（期限到了會在子時自動結算）
   ── 擂台（2.8.2）、融合槽（2.8.1）──
     arena 擂台id           跑一整輪擂台（DB.arena 登記；結果寫 _擂台、_擂台勝場、擂台:id）
     fusion                 打開融合槽（面板「融合」分頁也能操作）
   【條件】
     caveday>=8  caveday=10（洞日；還沒開洞是 -1）   cave（人在洞裡）   cave:吸氣｜呼氣｜回冷｜冰封   cavewarm（罹難谷回暖中）
     cold>=60    pill>0（避水丹剩幾分鐘）    cavemap>=3   cavemap:銅四
     sixth（基礎屬性已達新晉六品，或同時運轉兩門內功）
     quota（有效的通行牒）  quota=鐵衣司  quota:冒名
     merit:巨靈門案>=3（未發的時辰）  merit:巨靈門案=待發｜已發｜讓出    favor:雲若（欠你人情）
     spy  spy:rong>=50  spy:zhao>=60  spy:exp>=30  spy:pend>0
     contract（簽過任何收購約）  contract:P2Q05=簽約｜履約｜補差｜違約    blacklist:藥幫
     fuse（融合槽可以用）
   【哪些地圖算洞裡】父圖鏈上有區 冰天雪原、雪谷暗河、罹難谷口營地、罹難谷、冰霧山區，或 id 以「水下通道」開頭（別處同名的暗河、冰洞不算）；
     寒冷照地名：入口寒潭 10、雪原 5、冰室／雪谷／暗河 8、老礦洞／岔路 6、冰霧山 15、後門冰窟 15、水菩提／出口寒潭 20、谷口營地 5、冰碴段 10、藍光／黑暗段 0；罹難谷另算
   【地圖欄位】（地圖代理用，可覆寫上面的猜測；寫了 caveZone 就強制算洞裡）
     DB.map({id,cold:8})（每時辰寒冷）  underwater:1（水下，要避水丹）  caveZone:'罹難谷'  fire:1（有篝火，不累積）  deep:1（罹難谷深處，回冷 ×1.5）
   【資料】
     DB.arena({id,name,mode:'守擂'|'挑戰'|'單場',need:3,rule:'拳腳'|'手弩',foes:['敵人id' 或 {e:'敵人id',name,fac,npcs:[被打敗會不爽的 NPC]}],
       place:'雲紋省府',fame:5,heal:.2,win:'全勝效果',lose:'落敗效果',kill:'殺人效果（預設 ending D-行宮）',intro:'開場說明'})
     DB.contract({id,name,who:'藥幫',adv:{peiyuan:3},give:{cat:'奇花異草' 或 items:[物品id…],n:15 或 value:文,price:每件市價},days:20 或 due:{pre,gap},black:30,ok:'履約效果',short:'補差效果',fail:'違約效果'})
     物品加 cat:'奇花異草' 就能算進收購約的「類別」。寶箱物品加 chest:'藍'（白藍銀金紫）就能放進融合槽。
   旗標（本檔寫的）：首位40＝玩家｜楊凌｜無、融合槽開放、麒麟靴＝玩家｜楊凌、名額＝來源、_檢測、_入洞、_抽查、私藏鱗甲、水麒麟洞＝全滅、
     水麒麟洞冰封、四皇子＝死（D-驚醒時）、雙面人、反間、雙面嫌疑、銅十四、鐵衣暗樁、天狼衛＝投（逃往戎營）、人情:NPC、_擂台、擂台:id、_第2期開場。
   讀別人的旗標：冰霜靈芝＝玩家、麒麟鐵＝玩家｜分、水菩提（有值＝楊凌沒吃到）、楊凌死、張寧＝生、第1期結束、第2期結束。 */
const Sys2=(()=>{
 const esc=s=>UI.esc(s==null?'':String(s));
 const P=()=>G.p2||(G.p2={});
 const sub=(k,d)=>{const p=P();return p[k]||(p[k]=d())};
 const flag=k=>G&&G.flags?G.flags[k]:undefined;
 const cmp=(a,op,b)=>op=='>='?a>=b:op=='<='?a<=b:op=='>'?a>b:op=='<'?a<b:op=='!='?a!=b:a==b;
 const num=v=>{v=String(v).trim();return parseFloat(v.replace(/^\+/,''))};
 const idle=()=>G&&App.mode=='game'&&!UI.modal()&&!BV.active&&!Ex.busy&&!Ev.running&&!(typeof Dlg!='undefined'&&Dlg.depth>0)&&!Idle.on;
 const nm=k=>(DB.T.item[k]||{}).name||k;
 const $=id=>document.getElementById(id);
 (()=>{const s=document.createElement('style');s.textContent=`
#p2cave{position:fixed;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 40px);transform:translateX(-50%);z-index:8;background:#101820e0;color:#e6f6ff;padding:5px 14px;font-size:14px;border-bottom:2px solid #7fd0ee;pointer-events:none;white-space:nowrap;letter-spacing:.03em}
#p2cave em{font-style:normal;color:#9fe0ff}#p2cave .w{color:#ffd27a}#p2cave .r{color:#ff8a7a}
@media (max-width:760px){#p2cave{top:max(8px,env(safe-area-inset-top));font-size:12px;padding:3px 10px}}
.p2bar{height:8px;background:#0003;border-radius:4px;overflow:hidden;margin:3px 0 6px;position:relative}.p2bar u{display:block;height:100%;background:linear-gradient(90deg,#9fdcff,#4aa8e0,#c0402a)}
.p2fuse{display:flex;gap:10px;align-items:stretch;margin:8px 0}.p2fuse>div{flex:1;border:1.5px dashed #9a8a70;border-radius:8px;padding:10px;text-align:center;min-height:70px}.p2fuse>div.mid{flex:1.4;border-style:solid}
.p2lock{opacity:.55;filter:grayscale(1)}`;document.head.append(s)})();

 /* ════════ 0. 共用：期數、戰力評估（2.8.7） ════════ */
 /* 新晉六品：基礎力 ≥100 且敏 ≥70，或同時運轉兩門內功（精神類觀想圖不算）（2.8.3） */
 function sixth(d){const p=G.p,s=p.str+((d&&d.str)||0),a=p.agi+((d&&d.agi)||0);if(s>=100&&a>=70)return true;return Arts.list().filter(x=>x.d.type=='內功'&&!x.d.spirit).length>=2}
 const evalTxt=d=>sixth(d)?'新晉六品':Pl.rankTxt();
 /* 加點預覽：會跨進六品而且水麒麟洞還沒結束 → 紅字確認 */
 const _addPt=Pl.addPt;
 function needWarn(k){if(!G||!G.p||Pl.canAdd(k))return false;if(Ev.isDone('P2E11'))return false;if(sixth())return false;return sixth({[k]:1})}
 async function addPtAsync(k){if(!needWarn(k))return _addPt(k);const inCave=Cave.inCave();
  const ok=await UI.ask('加點確認',`<p>加點前：<b>${esc(evalTxt())}</b>　→　加點後：<b style="color:#c0402a">新晉六品</b></p><p class="systx" style="color:#c0402a">加點後將失去水麒麟洞資格。${inCave?'你人在洞裡：六品氣息會在一個時辰內驚醒水麒麟！':''}是否確認？</p><p class="mut">自由點不加不會消失。</p>`,[['確認加點',1],['先不加',0]]);
  if(!ok)return false;const r=_addPt(k);if(r&&!$('panel').hidden)UI.render();return r}
 Pl.addPt=function(k){if(needWarn(k)){addPtAsync(k);return false}return _addPt(k)};

 /* ════════ 1. 時點標記（楊凌曲線用，kind:'mark'；不顯示、不擋任何東西；events.js 不處理這種事件）════════ */
 const MK=[];
 function mark(id,pre,gap,wait){MK.push(id);DB.event({id,kind:'mark',name:id,pre,gap,wait})}
 function marks(){if(!G)return;const day=G.cal.day;for(const id of MK){const s=G.ev[id];if(s&&s.s=='完成')continue;const d=Ev.due(DB.T.event[id]);if(d!=null&&day>=d)G.ev[id]={s:'完成',day:d}}
  /* 後面的節點已經完成（節點提早做完），前面還沒到的標記也補上，曲線才接得上 */
  const c=DB.T.curve.楊凌;if(!c)return;const L=c.pts;let last=null;for(let k=L.length-1;k>=0;k--){const id=L[k][0];if(id=='開服')continue;const s=G.ev[id];if(s&&/完成|放棄|自動/.test(s.s)){if(s.day<=day&&(last==null||s.day<last))last=s.day}else if(last!=null&&MK.includes(id))G.ev[id]={s:'完成',day:last}}}
 /* 楊凌出關、金剛不壞：前置做完隔天（使用者 2026-12-07；gap 留作小說參考日） */
 mark('P2T楊凌出關','P1E11',2,1);mark('P2T金剛不壞','P2E04d',3,1);mark('P2T洞1','P2E10',2);mark('P2T洞2','P2E10',3);mark('P2T洞3','P2E10',4);mark('P2T洞9','P2E10',10);

 /* ════════ 2. 秘境・水麒麟洞（2.8.3、2.3.8、2.3.9、P2E11 每日流程）════════ */
 const Cave=(()=>{
  const C=()=>sub('cave',()=>({d0:null,cold:0,lastT:null,pill:0,pillT:null,breath:0,blood:0,heart:0,warmT:null,frozen:0,frags:[],seen:[],team:0,inside:0,wake6:null,vt:null,fight:0,fainting:0,dying:0,warn:{}}));
  /* 區域表：[關鍵字, 每時辰寒冷, 其他] —— 由細到粗 */
  const ZONES=[['罹難谷口',5,{camp:1}],['罹難谷',0,{valley:1}],['水菩提寒潭',20],['出口寒潭',20],['後門冰窟',15],['入口寒潭',10],['冰天雪原',5,{snow:1}],['冰室',8],['冰山',8],['雪谷',8],['暗河',8],['老礦洞',6],['岔路',6],['冰霧山',15],['水麒麟洞',8],
   ['冰碴段',10,{under:1}],['黑暗段',0,{under:1}],['藍光段',0,{under:1}]];
  const zc={};const CAVE_RG=['冰天雪原','雪谷暗河','罹難谷口營地','罹難谷','冰霧山區','水麒麟洞'];
  function zone(id){if(!id)return null;const d=DB.T.map[id]||{};const key=id+'|'+(d.cold!=null?d.cold:'')+(d.underwater?'u':'')+(d.caveZone||'');if(zc[key]!==undefined)return zc[key];
   /* 只認水麒麟洞的地圖：自己或往上的父圖屬於洞裡的區（或水下通道），其他地方同名的暗河、冰洞不算 */
   const MM=typeof MAP!='undefined'?MAP:{};const chain=[];for(let k=id,i=0;k&&i<8&&!chain.includes(k);i++){chain.push(k);k=(MM[k]||{}).par}
   const ok=chain.some(k=>CAVE_RG.includes((MM[k]||{}).rg)||/^水下通道/.test(k)||((DB.T.map[k]||{}).caveZone));let z=null;
   if(ok)for(const k of chain){const dk=DB.T.map[k]||{},Mk=MM[k]||{};const hay=[k,dk.caveZone,dk.name,Mk.n,Mk.rg].filter(Boolean).join('|');for(const[w,r,o]of ZONES)if(hay.includes(w)){z=Object.assign({name:w,rate:r},o||{});break}if(z)break}
   if(ok&&!z)z={name:'水麒麟洞',rate:8};if(z&&z.valley&&/深/.test(id+'|'+((MM[id]||{}).n||'')))z.deep=1;
   if(d.cold!=null){z=z||{name:d.caveZone||'秘境',rate:0};z=Object.assign({},z,{rate:+d.cold})}
   if(d.underwater){z=z||{name:'水下',rate:0};z=Object.assign({},z,{under:1})}
   if(d.fire)z&&(z=Object.assign({},z,{fire:1}));if(d.deep)z&&(z=Object.assign({},z,{deep:1}));
   return zc[key]=z}
  /* 洞日：洞日 0 佔兩天（出航、競價），之後一天一洞日；沒開洞＝-1 */
  function d0(){const c=C();if(c.d0!=null)return c.d0;const s=G.ev.P2E10;if(s&&/完成|放棄|自動/.test(s.s))return s.day;return null}
  function day(){const b=d0();if(b==null)return-1;const n=G.cal.day-b;if(n<0)return-1;return n<=1?0:n-1}
  const inCave=()=>{if(!G)return false;const z=zone(G.map);return!!z||!!C().inside||!!flag('_C2在洞')};
  const here=()=>zone(G.map);
  /* 罹難谷回暖：洞日 8 起一個時辰（120 分鐘） */
  function warmStart(){const c=C();if(c.warmT!=null)return c.warmT;if(day()==8){const t=(G.cal.day-1)*1440+8*60;if(G.t>=t)return t}if(day()>8){const dd=d0()+9;return(dd-1)*1440+8*60}return null}
  const warm=(T=G.t)=>{const t=warmStart();return t!=null&&T>=t&&T<t+120};
  function breath(){const n=day();if(n<0)return'';if(C().frozen||n>10||n==10&&Clock.hour()>=12)return'冰封';if(warm())return'吸氣';const t=warmStart();if(t!=null&&G.t>=t+120)return'回冷';return'呼氣'}
  /* 每時辰寒冷（已含篝火、鯰魚血、熊心）；罹難谷另算 */
  function rate(z,T=G.t){const c=C();if(!z)return-30;if(z.under&&!z.rate)return 0;if(c.blood>T)return 0;let r=z.rate;
   if(z.valley){const t=warmStart();if(warm(T))r=0;else if(t!=null&&T>=t+120)r=80*(z.deep?1.5:1);else r=0}
   if(z.fire||z.camp&&flag('營地篝火'))r=0;if(z.snow&&storm(G.map))r=10;if(c.heart)r*=.5;/* 防寒藥（陳家預支）：服下 1 時辰內寒冷累積少兩成（設計書第 2 期；使用者 2026-12-09：確定的直接改） */if(r>0&&(+flag('_防寒至')||0)>T)r*=.8;return r}
  /* 冰天雪原：九塊裡每天隨機三塊暴風雪 */
  let stormDay=-1,stormSet=new Set();
  function storm(id){if(stormDay!=G.cal.day){stormDay=G.cal.day;const L=Object.keys(typeof MAP!='undefined'?MAP:{}).filter(k=>{const z=zone(k);return z&&z.snow});L.sort((a,b)=>Ink.hash(a+'@'+stormDay)-Ink.hash(b+'@'+stormDay));stormSet=new Set(L.slice(0,3))}return stormSet.has(id)}
  const lethalValley=z=>z&&z.valley&&!warm()&&!(warmStart()!=null&&G.t>=warmStart()+120);
  function set(v,why){const c=C(),o=c.cold;c.cold=Math.max(0,Math.min(100,v));for(const L of[30,60,90])if(o<L&&c.cold>=L)UI.toast(L==30?'寒冷值 30：手腳發僵，敏捷 −10%':L==60?'寒冷值 60：力量、敏捷 −25%，每時辰掉血':'寒冷值 90：你快撐不住了……','gold');}
  /* 90 昏迷、100 凍死 */
  async function faint(){const c=C();if(c.fainting||c.dying||c.cold<90||UI.modal()||BV.active)return;if(c.cold>=100){die(here()&&here().valley?'D-罹難':'D-冰封');return}c.fainting=1;try{
   await UI.ask('寒冷',`<p>寒氣鑽進骨頭裡，眼前的冰稜一根一根模糊下去……</p><p class="mut">寒冷值 ${Math.round(c.cold)}：昏迷</p>`,[['……',1]]);if(c.dying||!G)return;
   if(c.team){Clock.advance(120,'昏迷');c.cold=55;c.lastT=G.t;Pl.heal(-Math.round(Pl.hpMax()*.1));await UI.ask('醒來',`<p>有人把你拖到篝火邊，灌了兩口熱湯。醒來已過了一個時辰。</p><p class="mut">寒冷值降到 55，生命 −10%</p>`,[['起身',1]]);return}
   const z=here(),r=rate(z);Clock.advance(120,'昏迷');c.lastT=G.t;c.cold=Math.min(100,c.cold+Math.max(0,r));if(c.cold>=100){die(z&&z.valley?'D-罹難':'D-冰封');return}
   c.cold=Math.min(c.cold,89);Pl.heal(-Math.round(Pl.hpMax()*.1));await UI.ask('醒來',`<p>你在冰上醒來，身上結了一層白霜。一個時辰過去了。</p><p class="mut">寒冷值 ${Math.round(c.cold)}，生命 −10%。快生火、運功，或離開這裡。</p>`,[['爬起來',1]])}finally{c.fainting=0}}
  async function die(id){const c=C();if(c.dying)return;c.dying=1;try{await Fx.run('ending '+id)}finally{if(G&&G.p2&&G.p2.cave)G.p2.cave.dying=0}}
  /* ── 每秒：寒冷、避水丹、罹難谷、冰封、六品驚醒 ── */
  function tick(){if(!G||App.mode!='game')return;const c=C();if(c.lastT==null)c.lastT=G.t;const dt=G.t-c.lastT;c.lastT=G.t;const z=here();
   if(c.pillT==null)c.pillT=G.t;
   /* 避水丹：戰鬥中不扣（打完照回合數扣，見 Fight 包裝） */
   if(!c.fight){const pd=G.t-c.pillT;c.pillT=G.t;if(z&&z.under&&pd>0){if(c.pill>0){c.pill-=pd;if(c.pill<=10&&c.pill+pd>10)UI.toast('避水丹的藥力快退了（剩 10 分鐘）','gold')}
     if(c.pill<=0){c.pill=0;if(Inv.take('避水丹',1)){c.pill=60;UI.toast(`藥力退了，你又吞下一顆避水丹（剩 ${Inv.count('避水丹')} 顆）`,'gold')}else if(c.blood>G.t&&Pl.qiMax()>0){/* 鯰魚血硬撐 */}else{c.breath+=Math.min(pd,1);if(c.breath>=3&&!c.dying){die('D-溺水');return}if(!c.warn.br){c.warn.br=1;UI.sysQueue('避水丹','胸口像被巨石壓住——沒有避水丹，再撐幾口氣就要溺死了！快回到水面。')}}}}
    else if(!(z&&z.under)){c.breath=0;c.warn.br=0}}
   badge();if(dt<=0)return;
   if(z&&!c.seen.includes(G.map)&&Pl.st('spi')>=60)c.seen.push(G.map);
   /* 罹難谷：洞日 1～7（及回暖前）進去就凍死；給 10 分鐘退出去 */
   if(lethalValley(z)){if(c.vt==null){c.vt=0;UI.sysQueue('罹難谷','寒氣像刀子一樣割進來，呼出的氣一出口就結成冰渣。這裡現在進來就是死——立刻退出去！')}else{c.vt+=Math.min(dt,1);if(c.vt>=10&&!c.dying){die('D-罹難');return}}}else c.vt=null;
   /* 寒冷累積 */
   if(z){let v=c.cold;for(let t0=G.t-dt;t0<G.t-1e-9;t0+=15){const st=Math.min(15,G.t-t0);v+=rate(z,t0+st/2)*st/120}if(v!=c.cold)set(v)}else if(c.cold>0)c.cold=Math.max(0,c.cold-30*dt/120);
   badge();
   if(z&&c.cold>=60){c.hpl=(c.hpl||0)+Pl.hpMax()*.05*dt/120;if(c.hpl>=1){const n=Math.floor(c.hpl);c.hpl-=n;if(G.p.hp>1)Pl.heal(-Math.min(n,G.p.hp-1))}}
   if(z&&c.cold>=90)faint();
   /* 第 10 日冰封 */
   const n=day();if(n>=0&&!c.frozen&&(n>10||n==10&&Clock.hour()>=12))freeze();
   if(n==9&&z&&!c.warn['d9'+Clock.hour()]&&Clock.hour()%4==0){c.warn['d9'+Clock.hour()]=1;UI.toast('冰層深處傳來低沉的轟鳴：明天午時前一定要出洞','gold')}
   /* 六品氣息驚醒水麒麟 */
   if(z&&day()>=1&&!c.wake6&&sixth()&&!flag('水麒麟洞')){c.wake6=G.t+120;UI.sysQueue('水麒麟洞','洞底傳來一聲悶響，整座冰原都在震。你的氣息……驚動了沉睡的水麒麟。')}
   if(c.wake6&&G.t>=c.wake6){c.wake6=null;World.set('水麒麟洞','全滅');World.set('四皇子','死');if(z&&!c.dying){die('D-驚醒');return}Ev.news('天元河上傳來消息：水麒麟提前甦醒，整座水麒麟洞一夜冰封，入洞的人一個也沒出來。','傳聞')}
  }
  function freeze(){const c=C();c.frozen=1;World.set('水麒麟洞冰封',1);if(here()&&!c.dying)die('D-麒麟醒')}
  /* 小指示：人在洞裡或水下時顯示 */
  function badge(){let b=$('p2cave');const z=G&&App.mode=='game'&&!BV.active?here():null;if(!z){if(b)b.hidden=true;return}if(!b){b=document.createElement('div');b.id='p2cave';document.body.append(b)}b.hidden=false;const c=C();const n=day();
   const cl=Math.round(c.cold),k=cl>=60?'r':cl>=30?'w':'';const br=breath();
   b.innerHTML=`${z.under?'水下':'水麒麟洞'}${n>=0?`・洞日 ${n}`:''}${br&&!z.under?`・<em>${br}</em>`:''}　寒冷 <b class="${k}">${cl}</b>${z.under||c.pill>0?`　避水丹 <b class="${c.pill<=10?'r':''}">${Math.ceil(c.pill)}</b> 分（剩 ${Inv.count('避水丹')} 顆）`:''}${c.blood>G.t?'　<em>鯰魚血</em>':''}${z.snow&&storm(G.map)?'　<b class="w">暴風雪</b>':''}`}
  setInterval(()=>{try{tick()}catch(e){console.error('秘境',e)}},1000);
  DB.on('enter',id=>{if(!G)return;const z=zone(id);if(z&&z.under){const c=C();if(c.pill<=0){if(Inv.take('避水丹',1)){c.pill=60;c.pillT=G.t;UI.toast(`吞下一顆避水丹，60 分鐘內能在水下呼吸（剩 ${Inv.count('避水丹')} 顆）`,'gold')}else if(!(c.blood>G.t&&Pl.qiMax()>0))UI.toast('你沒有避水丹！在水下撐不了幾口氣','gold')}}
   if(z&&z.snow&&storm(id))UI.toast('暴風雪：三步之外什麼都看不見','gold')});
  /* 子時：洞中的呼吸 */
  DB.on('day',()=>{if(!G)return;const n=day();if(n<1||n>10||!inCave())return;
   const T={1:'洞日 1：水麒麟還在呼氣，罹難谷那邊冷得能把骨頭凍成渣。',4:'洞日 4：各宗陸續往罹難谷口聚集。',8:'洞日 8：水麒麟開始吸氣——罹難谷會由外向內回暖，大約只有一個時辰。',9:'洞日 9：谷裡又冷回去了。明天就是第十天。',10:'洞日 10：寒潮要來了。午時以前不出洞，就再也出不去。'};
   UI.toast(T[n]||`洞日 ${n}：水麒麟仍在呼氣。`,'gold');if(n==8||n==10)UI.sysQueue('水麒麟洞',T[n])});
  /* 戰鬥包裝：水下每回合只扣 1 分鐘避水丹 */
  const _fs=Fight.start;Fight.start=async function(id,opt){const c=G&&G.p2?G.p2.cave:null;const z=G?here():null;if(!c||!(z&&z.under))return _fs.call(this,id,opt);c.fight=1;let r;try{r=await _fs.call(this,id,opt)}finally{if(G&&G.p2&&G.p2.cave){const cc=G.p2.cave;cc.fight=0;cc.pillT=G.t;if(cc.pill>0)cc.pill=Math.max(0,cc.pill-((r&&r.turns)||1))}}return r};
  /* 寒冷的戰鬥懲罰：30 以上敏捷 −10%；60 以上力敏 −25% */
  const _up=Units.player;Units.player=function(){const u=_up.apply(this,arguments);try{if(!G||!G.p2||!G.p2.cave||!here())return u;const cl=G.p2.cave.cold;const ka=cl>=60?.75:cl>=30?.9:1,ks=cl>=60?.75:1;if(ka==1&&ks==1)return u;
    u.atk=Math.round(u.atk*ks);u.def=Math.round(u.def*(ks+ka)/2);u.spd=Math.max(1,Math.round(u.spd*ka));u.eva=Math.round(u.eva*ka);u.hit=Math.round(90+(u.hit-90)*ka)}catch(e){}return u};
  /* ── 效果 ── */
  Fx.add('cave',async(arg,A)=>{const c=C(),op=A[0];
   if(op=='start'){c.d0=G.cal.day;return}
   if(op=='day'){const n=+A[1]||0;c.d0=n<=0?G.cal.day:G.cal.day-n-1;return}
   if(op=='enter'){c.inside=1;c.lastT=G.t;World.set('_入洞',A[1]||'名額');if(A[1]=='偷渡'&&sixth()&&!c.wake6){c.wake6=G.t+120}return}
   if(op=='leave'){c.inside=0;c.vt=null;return}
   if(op=='team'){c.team=1;return}if(op=='solo'){c.team=0;return}
   if(op=='warm'){c.warmT=G.t;UI.toast('罹難谷的寒氣退了，大約一個時辰','gold');return}
   if(op=='freeze'){freeze();return}
   if(op=='search'){if(!Inv.has('麒麟鱗甲')){World.set('_抽查','過');return}if(Math.random()<.3){World.set('_抽查','查獲');await die('D-私藏');return'end'}World.set('_抽查','私藏');World.set('私藏鱗甲',1);return}
   console.warn('看不懂的 cave：'+arg)});
  Fx.add('cold',async(arg,A)=>{const c=C(),op=A[0];
   if(op=='fire'){const h=Math.max(.5,+A[1]||1);Clock.advance(h*120,'烤火');c.lastT=G.t;c.cold=Math.max(0,c.cold-20*h);c.pillT=G.t;UI.toast(`在篝火邊烤了 ${h} 個時辰，寒冷值 ${Math.round(c.cold)}`,'gold');return}
   if(op=='qi'){const need=Math.ceil(c.cold*10),use=Math.min(need,Math.floor(G.p.qi||0));if(use<10){UI.toast(Pl.qiMax()?'氣血不夠運功驅寒':'沒有內功，運不了功');return}Pl.addQi(-use);set(c.cold-use/10);UI.toast(`運功驅寒：氣血 −${use}，寒冷值 ${Math.round(c.cold)}`,'gold');return}
   if(op=='blood'){c.blood=G.t+30;UI.toast('鯰魚血的腥熱從喉嚨燒下去：30 分鐘內不怕冷'+(Pl.qiMax()>0?'，在水下也能運功撐住':''),'gold');return}
   if(op=='heart'){c.heart=1;UI.toast('冰霜力熊心臟：之後寒冷累積永遠減半','gold');return}
   const v=String(op||'');if(v[0]=='=')set(+v.slice(1));else set(c.cold+num(v))});
  Fx.add('pill',(arg,A)=>{const c=C(),op=A[0];if(op=='take'){if(!Inv.take('避水丹',1)){UI.toast('身上沒有避水丹');return}c.pill=Math.max(c.pill,0)+60;c.pillT=G.t;UI.toast(`吞下避水丹：水下還能撐 ${Math.ceil(c.pill)} 分鐘`,'gold');return}if(op=='clear'){c.pill=0;return}c.pill=Math.max(0,c.pill+num(op));c.pillT=G.t});
  Fx.add('cavemap',async(arg,A)=>{const c=C();if(A[0]=='get'){const who=A[1]||('片'+(c.frags.length+1));Inv.give('水麒麟洞地圖',1,true);if(c.frags.includes(who))return;
    await UI.ask('系統',`<p class="systx">水麒麟洞地圖加載中……</p><p class="systx">載入完成（${Math.min(3,c.frags.length+1)}／3）。冰稜以黑點標示，紅圈是目的地。實物交出去，面板上的地圖也會留著。</p>`,[['確定',1]]);c.frags.push(who);
    if(c.frags.length==3)await UI.ask('系統','<p class="systx">三片地圖合而為一：顯示「麒麟蛻甲處」與出口寒潭。</p>',[['確定',1]]);return}console.warn('看不懂的 cavemap：'+arg)});
  /* ── 條件 ── */
  Cond.add(/^caveday(>=|<=|!=|=|>|<)(-?\d+)$/,m=>cmp(day(),m[1],+m[2]));
  Cond.add(/^cave$/,()=>inCave());
  Cond.add(/^cave:(.+)$/,m=>breath()==m[1]);
  Cond.add(/^cavewarm$/,()=>warm());
  Cond.add(/^cold(>=|<=|=|>|<)(\d+)$/,m=>cmp(C().cold,m[1],+m[2]));
  Cond.add(/^pill(>=|<=|=|>|<)(\d+)$/,m=>cmp(C().pill,m[1],+m[2]));
  Cond.add(/^cavemap(?:(>=|<=|=|>|<)(\d+))?$/,m=>m[1]?cmp(C().frags.length,m[1],+m[2]):C().frags.length>0);
  Cond.add(/^cavemap:(.+)$/,m=>C().frags.includes(m[1]));
  Cond.add(/^sixth$/,()=>sixth());
  /* ── 面板 ── */
  function panel(b){if(!G.p2||!G.p2.cave)return;const c=C(),n=day(),z=here();if(!z&&n<0&&!c.cold&&!c.frags.length)return;
   b.append(Object.assign(document.createElement('h3'),{textContent:'秘境・水麒麟洞'}));const d=document.createElement('div');d.className='card';
   const L=[];if(n>=0)L.push(`洞日 ${n}${n==0?'（出航、競價那兩天）':'（進洞第 '+n+' 天）'}　${breath()?'水麒麟'+breath():''}${n>=0&&n<=10?`　第 10 日午時冰封`:''}`);
   L.push(`寒冷值 ${Math.round(c.cold)}／100<div class="p2bar"><u style="width:${c.cold}%"></u></div><small class="mut">30 敏捷 −10%　60 力敏 −25%、每時辰生命 −5%　90 昏迷　100 凍死</small>`);
   if(z)L.push(`這裡：${esc(z.name)}，每時辰寒冷 ${Math.round(rate(z))}${z.snow&&storm(G.map)?'（暴風雪）':''}`);
   L.push(`避水丹 ${Inv.count('避水丹')} 顆${c.pill>0?`，藥力還剩 ${Math.ceil(c.pill)} 分鐘`:''}　<small class="mut">每顆 60 分鐘；水下每回合戰鬥扣 1 分鐘</small>`);
   if(c.blood>G.t)L.push('鯰魚血：還有 '+Math.ceil(c.blood-G.t)+' 分鐘不累積寒冷');if(c.heart)L.push('冰霜力熊心臟：寒冷累積永久減半');
   L.push(`地圖殘片 ${c.frags.length}／3${c.frags.length>=3?'：已顯示麒麟蛻甲處與出口寒潭':''}${c.seen.length?`　過目不忘：記下 ${c.seen.length} 處冰稜路標`:''}`);
   d.innerHTML=L.map(x=>`<p style="margin:3px 0">${x}</p>`).join('');
   if(c.cold>0&&Pl.qiMax()>0){const x=document.createElement('button');x.className='btn sm red';x.textContent='運功驅寒（每 10 氣血抵 1 點）';x.onclick=async()=>{await Fx.run('cold qi');UI.render()};d.append(x)}
   b.append(d)}
  return{zone,day,d0,inCave,breath,warm,rate,storm,C,panel,set,freeze}})();

 /* ════════ 3. 名額（2.8.5）════════ */
 const Quota=(()=>{
  const Q=()=>P().quota||null;
  const valid=()=>!!(Q()&&Inv.has('水麒麟洞通行牒'));
  Fx.add('quota',async(arg,A)=>{const op=A[0];const me=G.p.sur+G.p.name;
   if(op=='give'||op=='buy'){const src=op=='buy'?'黑市':(A[1]||'本門');P().quota={src,name:op=='buy'?(A[1]||'某位七品'):me,rank:Pl.rankTxt(),fake:op=='buy'?1:0,day:G.cal.day};if(!Inv.has('水麒麟洞通行牒'))Inv.give('水麒麟洞通行牒',1,true);World.set('名額',src);if(op=='buy')World.set('黑市名額',1);return}
   if(op=='transfer'){if(!Q())return;Inv.take('水麒麟洞通行牒',1);World.set('名額轉讓',A[1]||'他人');World.set('名額',undefined);P().quota=null;UI.toast('水麒麟洞通行牒轉讓出去了');return}
   if(op=='lose'){Inv.take('水麒麟洞通行牒',1);World.set('名額',undefined);P().quota=null;return}
   if(op=='check'){let r='過';if(!valid())r='無名額';else if(sixth())r='六品';else if(Q().fake||Q().name!=me){const p=Math.max(.05,Math.min(.4,.2+(50-Pl.st('spi'))/250));if(Math.random()<p)r='識破'}World.set('_檢測',r);return}
   console.warn('看不懂的 quota：'+arg)});
  Cond.add(/^quota$/,()=>valid());
  Cond.add(/^quota=(.+)$/,m=>valid()&&Q().src==m[1]);
  Cond.add(/^quota:冒名$/,()=>valid()&&(Q().fake||Q().name!=G.p.sur+G.p.name));
  function panel(b){const q=Q();if(!q)return;const c=document.createElement('div');c.className='card';c.innerHTML=`<b>水麒麟洞通行牒</b>　<span class="mut">${valid()?'有效':'實物不在身上'}</span><small>登記姓名：${esc(q.name)}${q.fake?'（冒名）':''}　所屬：${esc(q.src)}　品級：${esc(q.rank)}</small><small class="mut">出航時司禮監會搭手試探修為：基礎屬性達新晉六品就取消資格。</small>`;b.append(c)}
  return{valid,panel,get:Q}})();

 /* ════════ 4. 功勞簿與延遲經驗（2.8.6）════════ */
 const Merit=(()=>{
  const M=()=>sub('merit',()=>({}));
  /* 顯示用的案名：巨靈門案在夜探賀府以前叫溫府風波（測試總表 128） */const NM=k=>k=='巨靈門案'&&typeof JLM=='function'?JLM():k;
  const ent=k=>M()[k]||(M()[k]={h:0,fx:[],s:'待發',due:null,why:[]});
  async function pay(k,auto){const e=M()[k];if(!e||e.s!='待發')return;e.s='已發';e.paid=G.cal.day;const hh=Math.round(e.h/3*10)/10,x=e.h>0?Pl.hourExp(hh):0;/* 使用者 2026-12-07：功勞是整個案子的加總，照任務換算 ÷3（不設上限） */
   UI.sysQueue('功勞簿',`「${NM(k)}」${auto?'覆核完畢，':''}結案。功勞經驗入帳${x?`：${x}（約 ${hh} 個時辰）`:''}。`);if(x)Pl.gainExp(x,'功勞');for(const f of e.fx)await Fx.run(f)}
  Fx.add('merit',async(arg,A)=>{const k=A[0],op=A[1]||'';if(!k)return;const e=ent(k);
   if(/^[+-]?[\d.]+h?$/i.test(op)){if(e.s!='待發'){e.s='待發';e.h=0;e.fx=[]}e.h+=num(op);if(A[2])e.why.push(A.slice(2).join(' '));UI.toast(`功勞簿：「${NM(k)}」記上一筆（結案後發放）`,'gold');return}
   if(op=='fx'){e.fx.push(A.slice(2).join(' '));return}
   if(op=='pay'){await pay(k);return}
   if(op=='give'){const to=A[2];if(!to||e.s!='待發')return;e.s='讓出';e.to=to;World.addFav(to,20);const F=sub('favor',()=>({}));F[to]=(F[to]||0)+1;World.set('人情:'+to,F[to]);UI.toast(`把「${NM(k)}」的功勞讓給了${World.npcName(to)}：他欠你一次人情`,'gold');return}
   if(op=='clear'){delete M()[k];return}
   console.warn('看不懂的 merit：'+arg)});
  Fx.add('delayexp',(arg,A)=>{const k=A[0],n=+A[1]||0;if(!k)return;const e=ent(k);if(e.s!='待發'){e.s='待發';e.h=0;e.fx=[]}if(A[2])e.h+=num(A[2]);e.due=G.cal.day+n;UI.toast(`功勞簿：「${NM(k)}」約 ${n} 天後結案發放`,'gold')});
  Fx.add('favor',(arg,A)=>{const F=sub('favor',()=>({}));if(A[0]=='use'&&F[A[1]]>0){F[A[1]]--;World.set('人情:'+A[1],F[A[1]]||undefined);UI.toast(`用掉了${World.npcName(A[1])}的一次人情`)}});
  Cond.add(/^merit:([^<>=!]+)(>=|<=|>|<)(-?[\d.]+)$/,m=>{const e=M()[m[1]];return cmp(e&&e.s=='待發'?e.h:0,m[2],+m[3])});
  Cond.add(/^merit:([^<>=!]+)=(.+)$/,m=>{const e=M()[m[1]];return(e?e.s:'')==m[2]});
  Cond.add(/^favor:(.+)$/,m=>((P().favor||{})[m[1]]||0)>0);
  DB.on('day',()=>{if(!G||!G.p2||!G.p2.merit)return;for(const k in G.p2.merit){const e=G.p2.merit[k];if(e.s=='待發'&&e.due!=null&&G.cal.day>=e.due)pay(k,1)}});
  function panel(b){const E=Object.entries(P().merit||{});const F=P().favor||{};if(!E.length&&!Object.keys(F).length)return;b.append(Object.assign(document.createElement('h3'),{textContent:'功勞簿'}));
   for(const[k,e]of E){const c=document.createElement('div');c.className='card';c.innerHTML=`<b>${esc(NM(k))}</b>　<span class="mut">${e.s=='待發'?(e.due!=null?`約第 ${e.due} 天結案發放`:'等結案或上報覆核'):e.s=='讓出'?'讓給 '+esc(World.npcName(e.to)):'已發放'}</span><small>功勞約 ${Math.round(e.h/3*10)/10} 個時辰的經驗${e.fx.length?'，另有賞賜':''}${e.why.length?'　'+e.why.map(esc).join('、'):''}</small>`;b.append(c)}
   const fk=Object.keys(F).filter(k=>F[k]>0);if(fk.length)b.append(Object.assign(document.createElement('p'),{className:'mut',textContent:'人情：'+fk.map(k=>World.npcName(k)+(F[k]>1?' ×'+F[k]:'')).join('、')}))}
  return{pay,panel}})();

 /* ════════ 5. 天狼衛雙面人（2.8.4）════════ */
 const Spy=(()=>{
  const S=()=>sub('spy',()=>({on:0,zhao:0,rong:0,exp:0,rev:0,pend:0,r60:0,z60:0,busy:0}));
  const clamp=v=>Math.max(0,Math.min(100,v));
  function after(){const s=S();
   if(s.rong>=60&&!s.r60){s.r60=1;World.set('銅十四',1);Inv.give('天狼衛令牌',1,true);UI.sysQueue('天狼衛','銅一派人送來一塊狼頭鐵牌：從今天起，你是「銅十四」。')}
   if(s.zhao>=60&&!s.z60){s.z60=1;World.set('鐵衣暗樁',1);UI.sysQueue('鐵衣司','張虎私下找你，遞過一枚刻著暗記的腰牌：鐵衣司把你記成了暗樁。')}
   if(s.exp>=30){const cops=World.npcsOn(G.map).filter(([id])=>{const d=DB.T.npc[id]||{},pn=d.panel||{};return/捕快|鐵衣/.test((pn.job||'')+(pn.faction||'')+(d.fac||''))});
    if(cops.length&&!flag('雙面嫌疑')){World.set('雙面嫌疑',1);const who=World.npcName(cops[0][0]);World.mem(cops[0][0],'看出你三日內收過戎族好處');UI.toast(`${who}多看了你兩眼——他好像看出你這幾天收過戎族的好處`,'gold')}}
   if(s.exp>=100)setTimeout(caught,100)}
  async function caught(){const s=S();if(s.busy||s.exp<100||!G)return;s.busy=1;try{
   const c=await UI.ask('暴露',`<p>鐵衣司的人圍了上來，刀已經出鞘。你和戎族往來的事，全被翻出來了。</p>`,[['認罪',1],[`逃往戎族營地${s.rong>=50?'':'（戎族不一定收你）'}`,2],['反咬別人（比精神）',3]]);
   if(c==1){await Fx.run('ending D-雙面暴露');return}
   if(c==2){if(s.rong>=50){World.set('天狼衛','投');World.set('雙面人','逃');s.on=0;await Fx.run('ending P2S06');return}await UI.ask('暴露','<p>你逃到戎族營地外，換來的是一排對準你的弩箭——銅一不收一個已經燒掉的人。</p>',[['……',1]]);await Fx.run('ending D-雙面暴露');return}
   const p=Math.max(.1,Math.min(.9,.5+(Pl.st('spi')-60)/100));if(Math.random()<p){s.exp=60;World.set('反咬',1);karmaSafe(-20);await UI.ask('反咬','<p>你冷冷指出另一個人才是收錢的那個，證據說得頭頭是道。趙洵盯了你很久，最後揮手讓人退下。</p><p class="mut">暴露度降到 60，善惡 −20</p>',[['……',1]]);return}
   await UI.ask('反咬','<p>你的說詞漏洞百出，趙洵只聽了一半就笑了。</p>',[['……',1]]);await Fx.run('ending D-雙面暴露')}finally{s.busy=0}}
  const karmaSafe=n=>{try{Pl.karma(n)}catch(e){}};
  Fx.add('spy',async(arg,A)=>{const s=S(),op=A[0];
   if(op=='start'){if(!s.on){s.on=1;World.set('雙面人',A[1]||'1')}return}
   if(op=='rong'){if(!s.on){s.on=1;World.set('雙面人',flag('雙面人')||'1')}s.rong=clamp(s.rong+15);if(!s.rev){s.exp=clamp(s.exp+10);s.pend++}const n=1+Math.floor(Math.random()*3);Inv.give('peiyuan',n,true);UI.toast(`戎族信任 ${s.rong}　暴露 ${s.exp}`,'gold');after();return}
   if(op=='zhao'){if(!s.on){s.on=1;World.set('雙面人',flag('雙面人')||'1')}s.zhao=clamp(s.zhao+15);s.exp=clamp(s.exp+5);UI.toast(`趙國信任 ${s.zhao}　暴露 ${s.exp}`,'gold');after();return}
   if(op=='confess'){s.on=1;s.exp=0;s.rev=1;s.pend=0;World.set('反間',1);UI.toast('你成了鐵衣司的反間：暴露歸零','gold');return}
   if(op=='add'){const k=A[1];if(k in s){s[k]=clamp(s[k]+num(A[2]||0));after()}return}
   console.warn('看不懂的 spy：'+arg)});
  Fx.add('spybattle',async(arg,A,ctx)=>{const s=S();const cfg=DB.T.battle[A[0]];if(!cfg){console.warn('沒有戰鬥 '+A[0]);return}let use=cfg;if(s.pend>0&&!s.rev){use=Object.assign({},cfg,{mod:(cfg.mod||1)*1.2});s.pend=0;UI.toast('對方像是早知道你們的佈置……','gold')}
   const r=await Fight.start(use,{lethal:ctx&&ctx.lethal});World.set('_勝',r.win?1:0);if(ctx)ctx.lastBattle=r;if(r.dead)return'end'});
  Cond.add(/^spy$/,()=>!!S().on);
  Cond.add(/^spy:(rong|zhao|exp|pend)(>=|<=|!=|=|>|<)(-?\d+)$/,m=>cmp(S()[m[1]],m[2],+m[3]));
  function panel(b){const s=P().spy;if(!s||!s.on)return;b.append(Object.assign(document.createElement('h3'),{textContent:'暗線'}));const c=document.createElement('div');c.className='card';const bar=(t,v)=>`<p style="margin:2px 0">${t} ${v}<div class="p2bar"><u style="width:${v}%"></u></div></p>`;
   c.innerHTML=bar('趙國信任',s.zhao)+bar('戎族信任',s.rong)+bar('暴露度',s.exp)+`<small class="mut">${s.rev?'你是鐵衣司的反間：遞給戎族的情報先經鐵衣司審核。':'暴露 30 以上，身邊的捕快可能看出端倪；暴露 100 會被當場拿下。'}</small>`;b.append(c)}
  return{S,panel}})();

 /* ════════ 6. 收購約（2.8.8）════════ */
 DB.T.contract={};DB.contract=o=>{if(DB.T.contract[o.id])console.warn('DB.contract 重複 id：'+o.id);DB.T.contract[o.id]=o;return o};
 const Contract=(()=>{
  const K=()=>sub('con',()=>({}));const B=()=>sub('black',()=>({}));
  function elig(d){const g=d.give||{};return Object.keys(G.inv).filter(k=>{const it=DB.T.item[k];if(!it)return false;if(g.items&&g.items.includes(k))return true;if(g.cat&&(it.cat==g.cat||(it.tags||[]).includes(g.cat)))return true;return false})}
  const unitPrice=d=>{const g=d.give||{};if(g.price)return g.price;const k=(g.items||[])[0];return k&&DB.T.item[k]?DB.T.item[k].price||0:0};
  const need=d=>{const g=d.give||{};return g.value!=null?g.value:(g.n||1)};
  const byValue=d=>(d.give||{}).value!=null;
  const advPrice=d=>Object.entries(d.adv||{}).reduce((a,[k,n])=>a+((DB.T.item[k]||{}).price||0)*n,0);
  const left=(d,s)=>Math.max(0,need(d)-s.got);
  const fmt=(d,v)=>byValue(d)?Pl.fmtMoney(v):v+' 件';
  async function settle(id,auto){const d=DB.T.contract[id],s=K()[id];if(!d||!s||s.s!='簽約')return;
   if(s.got>=need(d)){s.s='履約';UI.sysQueue('收購約',`「${d.name||id}」履約完成。`);if(d.ok)await Fx.run(d.ok);return}
   if(s.got>0){const owe=byValue(d)?left(d,s):left(d,s)*unitPrice(d);s.s='補差';s.owe=owe;const paid=Math.min(owe,G.p.money);G.p.money-=paid;UI.hud();UI.sysQueue('收購約',`「${d.name||id}」交付不足，照市價補差額 ${Pl.fmtMoney(owe)}${paid<owe?`（身上只夠付 ${Pl.fmtMoney(paid)}，其餘記帳）`:''}。`);if(paid<owe)World.set('欠款:'+(d.who||id),owe-paid);if(d.short)await Fx.run(d.short);return}
   /* pen：約上寫明的違約金（沒寫就是預支物市價兩倍）；只跳一個視窗（測試總表 86） */
   const pen=d.pen!=null?d.pen:advPrice(d)*2;s.s='違約';const paid=Math.min(pen,G.p.money);G.p.money-=paid;UI.hud();const days=d.black!=null?d.black:30;if(d.who&&days)B()[d.who]=G.cal.day+days;
   UI.sysQueue('收購約',`「${d.name||id}」${auto?'期限到了，':''}你一件都沒交：照約賠 ${Pl.fmtMoney(pen)}${paid<pen?`（只賠得出 ${Pl.fmtMoney(paid)}）`:''}${d.who&&days?`，${d.who}把你列入黑名單 ${days} 天`:''}。`);if(paid<pen)World.set('欠款:'+(d.who||id),pen-paid);if(d.fail)await Fx.run(d.fail)}
  async function deliver(id){const d=DB.T.contract[id],s=K()[id];if(!d||!s){UI.toast('沒有這份收購約');return}if(s.s!='簽約'){UI.toast(`這份收購約已經${s.s}了`);return}
   for(;;){const L=elig(d);const have=L.reduce((a,k)=>a+(byValue(d)?((DB.T.item[k]||{}).price||0)*Inv.count(k):Inv.count(k)),0);
    const c=await UI.ask(esc(d.name||id),`<p>交付物：${esc((d.give||{}).cat||((d.give||{}).items||[]).map(nm).join('、'))}，要 ${fmt(d,need(d))}；已交 ${fmt(d,s.got)}</p><p>期限：開服第 ${s.due} 天（${s.due-G.cal.day>=0?'還剩 '+(s.due-G.cal.day)+' 天':'已過期'}）</p><p class="mut">身上符合的：${L.map(k=>nm(k)+' ×'+Inv.count(k)).join('、')||'沒有'}</p>`,
     [[`交出身上符合的（${fmt(d,Math.min(have,left(d,s)))}）`,1,!have||!left(d,s)],['現在結算'+(s.got>=need(d)?'（履約）':s.got?'（補差額）':'（違約）'),2],['離開',0]]);
    if(c==0)return;if(c==2){await settle(id);return}
    let want=left(d,s);for(const k of L){if(want<=0)break;const unit=byValue(d)?((DB.T.item[k]||{}).price||0):1;if(!unit)continue;const n=Math.min(Inv.count(k),Math.ceil(want/unit));Inv.take(k,n);s.got+=n*unit;want-=n*unit}UI.toast(`交出貨物，已交 ${fmt(d,s.got)}／${fmt(d,need(d))}`,'gold');
    if(s.got>=need(d)){await settle(id);return}}}
  Fx.add('contract',async(arg,A)=>{const op=A[0],id=A[1],d=DB.T.contract[id];if(!d){console.warn('沒有收購約 '+id);return}
   if(op=='sign'){if(K()[id]&&K()[id].s=='簽約')return;const due=d.due?Rank.dueOf(d.due):null;K()[id]={s:'簽約',day:G.cal.day,due:due!=null?due:G.cal.day+(d.days||30),got:0};for(const k in d.adv||{})Inv.give(k,d.adv[k],true);UI.toast(`簽下「${d.name||id}」：第 ${K()[id].due} 天前交貨`,'gold');return}
   if(op=='deliver'){await deliver(id);return}if(op=='settle'){await settle(id);return}
   console.warn('看不懂的 contract：'+arg)});
  Cond.add(/^contract$/,()=>Object.keys(P().con||{}).length>0);
  Cond.add(/^contract:([^=]+)=(.+)$/,m=>((P().con||{})[m[1]]||{}).s==m[2]);
  Cond.add(/^blacklist:(.+)$/,m=>((P().black||{})[m[1]]||0)>G.cal.day);
  DB.on('day',()=>{if(!G||!G.p2||!G.p2.con)return;for(const id in G.p2.con){const s=G.p2.con[id];if(s.s=='簽約'&&G.cal.day>s.due)settle(id,1)}});
  function panel(b){const E=Object.entries(P().con||{});if(!E.length)return;b.append(Object.assign(document.createElement('h3'),{textContent:'收購約'}));
   for(const[id,s]of E){const d=DB.T.contract[id]||{};const c=document.createElement('div');c.className='card';c.innerHTML=`<b>${esc(d.name||id)}</b>　<span class="mut">${esc(d.who||'')}・${s.s}</span><small>交付 ${fmt(d,s.got)}／${fmt(d,need(d))}　期限第 ${s.due} 天${s.s=='簽約'?`（剩 ${Math.max(0,s.due-G.cal.day)} 天）`:''}</small><small class="mut">交付不足補差額市價；完全不交賠預支物市價兩倍、列入黑名單 30 天</small>`;b.append(c)}
   const bl=Object.entries(P().black||{}).filter(([k,v])=>v>G.cal.day);if(bl.length)b.append(Object.assign(document.createElement('p'),{className:'mut',textContent:'黑名單：'+bl.map(([k,v])=>`${k}（到第 ${v} 天）`).join('、')}))}
  return{deliver,settle,panel}})();

 /* ════════ 7. 擂台比武（2.8.2）════════ */
 DB.T.arena={};DB.arena=o=>{if(DB.T.arena[o.id])console.warn('DB.arena 重複 id：'+o.id);DB.T.arena[o.id]=o;return o};
 const Arena=(()=>{
  const WPN=/刀|劍|槍|棍|鋤|鎬|器|弩|鏢|斧|鞭/;
  async function duel(f,a,i){const ed=typeof f.e=='object'?f.e:(DB.T.enemy[f.e]||EN[f.e]);if(!ed){console.warn('沒有敵人 '+f.e);return{win:true,turns:1}}
   const me=Units.player(),E=[Units.enemy(ed,f.mod)];
   if(a.rule=='拳腳'){me.atk=Math.round(me.atk-Gear.atk());me.sk=me.sk.filter(s=>s!='zao'&&!(SK[s]&&WPN.test(SK[s].t||'')));E[0].atk=Math.round(E[0].atk-(ed.weapon||0));E[0].sk=E[0].sk.filter(s=>!(SK[s]&&WPN.test(SK[s].t||'')))}
   const myPow=Pl.power();let r,turns;
   if(typeof Dev!='undefined'&&Dev.autoB){const w=Dev.autoB=='win'||(Dev.autoB=='pow'&&myPow>=E[0].pow*.9);r={win:w,flee:false,b:{units:[Object.assign(me,{hp:w?me.hp:1}),E[0]],turns:6}};turns=6;(Dev.log=Dev.log||[]).push(`擂台 ${a.id}：${w?'勝':'敗'}`)}
   else{const M=MAP[G.map]||{};await Ex.fadeOut();UI.hideSay(1);Ex.fadeIn();r=await BV.start({allies:[me],enemies:E,theme:a.theme||M.th||'day',bg:M.bg,deco:M.deco,seed:Ink.hash((a.id||'arena')+i)%90+3,W:12,H:12,title:(a.name||'擂台')+`・第 ${i+1} 場`});turns=r.b&&r.b.turns||8;await Ex.fadeOut();Snd.bgm(M.bgm||'calm');Ex.reveal()}
   Clock.advance(Math.max(15,Math.min(45,15+turns*1.5)),'擂台');const u=r.b&&r.b.units.find(q=>q.cid=='me');if(u){G.p.hp=Math.max(0,Math.round(u.hp));if(u.qi)G.p.qi=Math.round(u.mp)}
   if(!r.win)G.p.hp=Math.max(G.p.hp,Math.round(Pl.hpMax()*.1),1);UI.hud();return{win:!!r.win,flee:!!r.flee,turns}}
  /* 手弩對狙：相距五丈，各射 20 箭；精神高的每箭有預判閃避 */
  async function bow(f,a){const ed=typeof f.e=='object'?f.e:(DB.T.enemy[f.e]||{});const ma=Pl.st('agi')+Pl.boost('agi'),oa=ed.agi||20,ms=Pl.st('spi'),os=ed.spi||5,on=f.name||ed.name||'對手';
   const hit=(x,y)=>Math.max(.15,Math.min(.9,.55+(x-y)/(x+y+1)*.6)),dodge=(x,y)=>x>y?Math.min(.4,(x-y)/(x+y+1)):0;const ph=hit(ma,oa)*(1-dodge(os,ms)),oh=hit(oa,ma)*(1-dodge(ms,os));
   let me=0,op=0;const rows=[];for(let v=0;v<4;v++){let a1=0,b1=0;for(let k=0;k<5;k++){if(Math.random()<ph)a1++;if(Math.random()<oh)b1++}me+=a1;op+=b1;rows.push(`第 ${v+1} 輪：你中 ${a1}，${esc(on)}中 ${b1}`);
    await UI.ask('手弩對狙',`<p>不得出丈許的圈，相距五丈，各射 20 箭。</p><p>${rows.join('<br>')}</p><p><b>${me} ： ${op}</b></p>`,[[v<3?'下一輪':'看結果',1]])}
   let x=0;while(me==op&&x<10){x++;if(Math.random()<ph)me++;if(Math.random()<oh)op++}if(x)await UI.ask('手弩對狙',`<p>平手，加射決勝……</p><p><b>${me} ： ${op}</b></p>`,[['好',1]]);
   Clock.advance(20,'擂台');return{win:me>op,turns:4}}
  async function ptsMenu(){for(;;){const p=G.p;if(p.pts<=0)return;const L=['str','agi','spi'].map(k=>[`${Pl.NM[k]} ＋1（現在 ${p[k]}）`,k,!!Pl.canAdd(k)]);L.push(['好了',null]);
    const k=await UI.ask('擂台・加點',`<p>自由點 ${p.pts}　戰力評估：<b>${esc(evalTxt())}</b></p><p class="systx">加點即時生效。加點後可能超過七品，失去水麒麟洞資格。</p>`,L);if(!k)return;await addPtAsync(k)}}
  async function run(id){const a=DB.T.arena[id];if(!a){console.warn('沒有擂台 '+id);return}const foes=(a.foes||[]).map(f=>typeof f=='string'?{e:f}:f);if(!foes.length){console.warn('擂台沒有對手 '+id);return}
   const need=a.need||foes.length,title=esc(a.name||id),heal=a.heal!=null?a.heal:.2;let won=0,res='勝';World.set('_擂台勝場',0);
   await UI.ask(title,`<p>${esc(a.intro||'')}</p><p class="mut">十二丈見方的擂台。擊倒（生命低於一成或昏迷）、認輸、出界判負；禁止殺人。兵器、暗器、用毒都允許，運功與裝備增幅都算。${a.rule=='拳腳'?'<br><b>拳腳賽：禁兵器，刀類武技與兵器加成全部失效。</b>':a.rule=='手弩'?'<br><b>手弩對狙：中箭數多者勝。</b>':''}${need>1?`<br>要連勝 ${need} 場，每場之間恢復兩成生命與氣血。`:''}</p>`,[['上台',1]]);
   out:for(let i=0;i<need;i++){const f=foes[i%foes.length],ed=typeof f.e=='object'?f.e:(DB.T.enemy[f.e]||{}),fn=f.name||ed.name||f.e;
    for(;;){const c=await UI.ask(title,`<p>第 ${i+1}／${need} 場　對手：<b>${esc(fn)}</b>${f.fac?'（'+esc(f.fac)+'）':''}</p><p class="mut">你的生命 ${Math.round(G.p.hp)}／${Pl.hpMax()}${Pl.qiMax()?`　氣血 ${Math.round(G.p.qi)}／${Pl.qiMax()}`:''}　戰力評估 ${esc(evalTxt())}</p>`,[['迎戰',1],[`先加點（自由點 ${G.p.pts}）`,2,G.p.pts<=0],['認輸',0]]);
     if(c==2){await ptsMenu();continue}if(c==0){res='認輸';break out}break}
    const r=a.rule=='手弩'?await bow(f,a):await duel(f,a,i);if(!G)return'end';
    if(!r.win){res=r.flee?'認輸':'敗';break}
    won++;World.set('_擂台勝場',won);if(a.place!==null)Pl.fame(a.place||'雲紋省府',a.fame!=null?a.fame:5,a.name||'擂台');for(const n of f.npcs||[])World.addFav(n,-5);if(f.win)await Fx.run(f.win);
    if(a.kill!==false&&a.rule!='手弩'){const k=await UI.ask(title,`<p>${esc(fn)}倒在台上，撐了兩次都沒爬起來。</p>`,[['收手',0],['補上致命一擊（擂台禁止殺人）',1]]);
     if(k){const y=await UI.ask(title,'<p class="systx" style="color:#c0402a">擂台上殺人，會被取消資格，交四皇子處置。真的要動手？</p>',[['動手',1],['收手',0]]);if(y){World.set('_擂台','殺人');World.set('擂台:'+id,'殺人');await Fx.run(a.killFx||a.kill||'ending D-行宮');return'end'}}}
    if(i<need-1){Pl.heal(Math.round(Pl.hpMax()*heal));Pl.addQi(Math.round(Pl.qiMax()*heal))}}
   World.set('_擂台',res);World.set('擂台:'+id,res);
   await UI.ask(title,res=='勝'?`<p>${need>1?`連勝 ${won} 場，`:''}你站到了最後。</p>`:res=='認輸'?'<p>你拱手認輸，走下擂台。</p>':`<p>你被擊倒在台上。${won?`（勝 ${won} 場）`:''}</p>`,[['好',1]]);
   const fx=res=='勝'?a.win:a.lose;if(fx){const r=await Fx.run(fx);if(r==='end')return'end'}}
  Fx.add('arena',async arg=>run(arg.trim()));
  return{run,duel,bow}})();

 /* ════════ 8. 寶箱融合槽（2.8.1、附錄 E-3）════════ */
 const COL=['白','藍','銀','金','紫','翡翠','鑽石'];
 const TIER={白箱:0,藍箱:1,融合藍箱:1,銀箱:2,融合銀箱:2,金箱:3,融合金箱:3,麒麟金箱:3,紫箱:4};
 const OUT=['','融合藍箱','融合銀箱','融合金箱','紫箱'];
 const Fuse=(()=>{
  const F=()=>sub('fuse',()=>({slot:null,rate:.1}));
  const tierOf=k=>{if(TIER[k]!=null)return TIER[k];const it=DB.T.item[k];if(it&&it.chest){const i=COL.indexOf(it.chest);return i<0?null:i}return null};
  const open=()=>!!(G&&G.rank&&G.rank.first&&G.rank.first.首位40&&G.rank.first.首位40.who)&&G.p.lv>=40;
  const maxTier=()=>Phase.cur()>=8?5:Phase.cur()>=6?4:3;   /* 期6 前最高融到紫（輸入最高金）；期8 前最高融到翡翠 */
  /* 進度：1% 起跳，12 小時 45%，3 天 99%，再一個時辰 100% 揭曉 */
  function prog(m){if(m<=0)return 1;if(m<720)return 1+44*m/720;if(m<4320)return 45+54*(m-720)/3600;if(m<4440)return 99;return 100}
  async function put(){const f=F();if(!open()){UI.toast('融合槽還沒開放');return}if(f.slot){UI.toast('融合槽裡已經有寶箱在融合');return}
   const have=Object.keys(G.inv).filter(k=>tierOf(k)!=null);const cnt=t=>have.filter(k=>tierOf(k)==t).reduce((a,k)=>a+Inv.count(k),0);
   const opts=[];for(let t=0;t<=4;t++)if(cnt(t)>=2)opts.push([`兩個${COL[t]}箱 → 一個${COL[t+1]}箱`,t]);
   if(!opts.length){UI.toast('要有兩個同色的寶箱才能融合');return}
   const t=await UI.choose('放入融合槽',opts);if(t==null)return;
   if(t>=maxTier()+1||t>=4){await UI.ask('融合槽','<p class="systx">目前無法融合。</p><p class="mut">更高一級的寶箱還沒出現在這個世界上。</p>',[['確定',1]]);return}
   const ok=await UI.ask('融合槽',`<p class="systx">成功率 ${Math.round(f.rate*100)}%，失敗將失去兩個寶箱，是否融合？</p>`,[['融合',1],['算了',0]]);if(!ok)return;
   const took=[];let n=2;for(const k of have.filter(k=>tierOf(k)==t).sort((a,b)=>(TIER[a]!=null?1:0)-(TIER[b]!=null?1:0))){while(n>0&&Inv.count(k)>0){Inv.give(k,-1);took.push(k);n--}}
   f.slot={t,items:took,m:0,lastT:G.t,rate:f.rate};UI.toast('寶箱放進融合槽，進度 1%','gold')}
  function tick(){if(!G||App.mode!='game'||!G.p2||!G.p2.fuse||!G.p2.fuse.slot)return;const s=G.p2.fuse.slot;const dt=G.t-s.lastT;s.lastT=G.t;if(dt>0)s.m+=dt;if(prog(s.m)>=100)reveal()}
  let rv=0;async function reveal(){const f=F(),s=f.slot;if(!s||rv)return;rv=1;try{const win=Math.random()<s.rate;f.slot=null;
   if(win){f.rate=.1;const o=OUT[s.t+1];Inv.give(o,1);UI.sysQueue('融合槽',`進度 100%：融合成功！得到一個${COL[s.t+1]}色寶箱。`)}else{f.rate=Math.min(.4,s.rate*2);UI.sysQueue('融合槽',`進度 100%：融合失敗，兩個${COL[s.t]}箱都消失了。下一次成功率 ${Math.round(f.rate*100)}%。`)}UI.hud()}finally{rv=0}}
  setInterval(()=>{try{tick()}catch(e){console.error('融合槽',e)}},1000);
  function tab(b){const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};const f=F();
   b.append(el('h3','','寶箱融合槽'));
   if(!open()){const fst=G.rank&&G.rank.first&&G.rank.first.首位40;b.append(el('div','card p2lock',`<b>（鎖）融合槽</b><small>${fst&&fst.who?`全服首位 40 級已經出現；你到 40 級就能用（現在 ${G.p.lv} 級）。`:'全服首位 40 級出現後開放，之後 40 級以上的玩家都能用。'}</small>`));return}
   const s=f.slot;const box=el('div','p2fuse');
   if(s){const p=prog(s.m);box.append(el('div','',`<b>${COL[s.t]}箱</b><small class="mut">鎖住</small>`),el('div','mid',`<b>${Math.floor(p)}%</b><div class="p2bar"><u style="width:${p}%"></u></div><small class="mut">成功率 ${Math.round(s.rate*100)}%　100% 才揭曉成敗</small>`),el('div','',`<b>${COL[s.t]}箱</b><small class="mut">鎖住</small>`))}
   else box.append(el('div','','<small class="mut">左格</small>'),el('div','mid','<small class="mut">高一級的寶箱</small>'),el('div','','<small class="mut">右格</small>'));
   b.append(box);
   b.append(el('p','mut','左右各放一個同色寶箱，中間產出高一級的寶箱（白→藍→銀→金→紫，沒有綠色；本期最高融到紫箱）。'));
   /* 使用者 2026-12-08：成功率和融合進度兩種百分比分兩行寫 */
   b.append(el('p','mut',`成功率：下一次 ${Math.round(f.rate*100)}%（失敗後 20%、再失敗 40%，成功後回到 10%）。`));
   b.append(el('p','mut','融合進度：約 12 個遊戲小時到 45%、3 個遊戲天到 99%，到 100% 才揭曉成敗；這段時間兩個寶箱鎖住。失敗的話兩個寶箱都消失。'));
   if(!s){const x=el('button','btn red','放入寶箱');x.onclick=async()=>{await put();UI.render()};b.append(x)}
   const L=Object.keys(G.inv).filter(k=>tierOf(k)!=null);b.append(el('p','',L.length?'身上的寶箱：'+L.map(k=>`${esc(nm(k))} ×${Inv.count(k)}`).join('、'):'<span class="mut">身上沒有寶箱。</span>'))}
  tab.show=()=>!!(World.flag('融合槽開放')||(G.rank&&G.rank.first&&G.rank.first.首位40&&G.rank.first.首位40.who));/* 使用者定案：全服首位 40 級出現（公告）後才出現「融合」分頁，之前不劇透 */
  setTimeout(()=>{if(UI.addTab)UI.addTab('融合',tab,'傳聞')},0);
  Fx.add('fusion',()=>UI.open('融合'));
  Cond.add(/^fuse$/,()=>open());
  return{open,put,prog,tierOf}})();

 /* ════════ 9. 角色分頁：戰力評估、名額、功勞簿、暗線、收購約、秘境 ════════ */
 setTimeout(()=>{if(!UI.addChar)return;UI.addChar(b=>{if(!G||!G.p)return;
  if(Phase.cur()>=2||sixth()){const d=document.createElement('div');d.className='card';const six=sixth();const bad=six&&!Ev.isDone('P2E11');
   d.innerHTML=`<b>目前戰力評估：${esc(evalTxt())}</b>${Phase.cur()==2&&!Ev.isDone('P2E11')?`<small class="${bad?'':'mut'}" ${bad?'style="color:#c0402a"':''}>${bad?'已達新晉六品：水麒麟洞品級檢測會取消你的資格。':'進水麒麟洞前，別讓基礎力到 100、同時基礎敏到 70，也別同時運轉兩門內功，否則會被當成六品擋在洞外。'}</small>`:''}<small class="mut">基礎力 ${G.p.str}　基礎敏 ${G.p.agi}（裝備、精神不計）　自由點可以先留著不加，不會消失</small>`;b.append(d)}
  Quota.panel(b);Merit.panel(b);Contract.panel(b);Spy.panel(b);Cave.panel(b)})},0);

 /* ════════ 10. 期數切換：第 1 期結束 → 第 2 期 ════════ */
 async function phaseIn(){World.set('_第2期開場',1);
  const t='全服公告：神域開服的第一個階段結束了。長河州府北邊的雲紋省府、東邊的蘇洋州府、天元河一帶陸續有玩家抵達；大衍劍宗、觀星書院雲紋分院、羅漢寺開始收新弟子。';
  Ev.news(t,'公告');Snd.play('gong');await UI.ask('全服公告',`<p class="systx">${esc(t)}</p>`,[['知道了',1]]);
  await UI.ask('第 2 期開放',`<p><b>新地區</b>：雲紋省府（行宮）、蘇洋州府、天元河（水麒麟洞八十年開一次）</p><p><b>新勢力</b>：大衍劍宗（劍客）、觀星書院雲紋分院（童生）、羅漢寺（狂僧，門檻很高）</p><p><b>接下來</b>：主線在長河州府展開，時間、地點寫在任務日誌的主線分頁；想加入新勢力：大衍劍宗在蘇洋州府往南；觀星書院在雲紋省府北邊的文昌鎮；羅漢寺在東南方羅漢城北邊的山上（羅漢城不通陸路，要坐船或驛馬到羅漢城碼頭）</p><p><b>擂台比武</b>：擊倒、認輸、出界判負，禁止殺人；場與場之間可以加點</p><p><b>秘境</b>：水麒麟洞要名額、避水丹，洞裡有寒冷值；十天後冰封，死了就是真死</p><p><b>功勞簿</b>：辦案的功勞結案後才一次發經驗（角色分頁）</p><p><b>收購約</b>：預支丹藥、到期交貨的合約（角色分頁）</p><p><b>戰力評估</b>：角色分頁顯示「上七品／新晉六品」；跨入六品會失去水麒麟洞資格，加點前會提醒</p><p class="mut">全服的大事會跳「全服公告」；各地的消息多半從酒樓、告示牆和熟人口中聽到，都記在「傳聞」分頁。</p>`,[['開始第 2 期',1]]);
  UI.hud();Save.auto()}
 let pin=0,calm=0;setInterval(()=>{try{if(pin||!G||!G.flags||!G.flags.第1期結束||G.flags._第2期開場)return;if(!idle()){calm=0;return}if(++calm<3)return;calm=0;pin=1;Ex.busy=true;phaseIn().catch(e=>console.error('第2期開場',e)).finally(()=>{pin=0;Ex.busy=false})}catch(e){console.error(e)}},1500);

 /* ════════ 11. 排行榜：消失的名字（2.7.5）、每日處理 ════════ */
 function boardWatch(){if(!G||Phase.cur()<2||!Rank.open())return;const p=P();const now=Rank.board().filter(e=>!e.me).slice(0,10).map(e=>e.id);const was=p.top10||[];
  for(const id of was)if(!now.includes(id)&&DB.T.npcp[id]&&!Rank.visible(DB.T.npcp[id]))Ev.news(`排行榜上「${(DB.T.npcp[id].name||id)}」的名字不見了。酒樓裡有人壓低聲音說：名字從榜上消失，就是人沒了。`,'傳聞');p.top10=now}
 DB.on('day',()=>{if(!G)return;marks();boardWatch();if(flag('第2期結束')&&!flag('首位40'))World.set('首位40','無')});
 DB.on('hour',()=>{if(G)marks()});
 setInterval(()=>{try{if(G&&App.mode=='game')marks()}catch(e){}},3000);

 return{sixth,evalTxt,addPtAsync,marks,Cave,Quota,Merit,Spy,Contract,Arena,Fuse,TIER,COL}})();

/* ═══ 物品（秘境、名額、寶箱） ═══ 其他代理要用同一個 id；要改內容可以在自己的檔案再登記一次（DB.item 後寫的蓋前寫的） */
DB.item({id:'水麒麟洞通行牒',name:'水麒麟洞通行牒',price:0,desc:'水麒麟洞的名額。登記著姓名、所屬與品級；出航時司禮監會搭手試探修為。'});
/* 黑市價 500 兩（設計書附錄 B；原本少寫三個零，使用者 2026-12-09） */DB.item({id:'避水丹',name:'避水丹',price:500000,desc:'吞下後 60 分鐘內能在水下呼吸、抗住水壓。去程一顆、回程一顆，丟了就回不來。',use:{fx:'pill take'}});
DB.item({id:'鯰魚血',name:'鯰魚血',price:3000,desc:'天元河大鯰魚的血，腥熱。30 分鐘內不累積寒冷；有內功的人在水下也能靠它硬撐 30 分鐘。',use:{fx:'cold blood'}});
DB.item({id:'冰霜力熊心臟',name:'冰霜力熊心臟',price:0,desc:'成年冰霜力熊的心。生吃之後，寒冷累積永久減半。',use:{fx:'cold heart'}});
DB.item({id:'水麒麟洞地圖',name:'水麒麟洞地圖（殘缺）',price:0,desc:'畫在獸皮上的地圖，只有三分之一。載入面板後，實物可以交出去。',use:{fx:'call p2mapShow'}});
DB.item({id:'麒麟鱗甲',name:'麒麟鱗甲',price:0,desc:'水麒麟蛻下的鱗甲。按規矩必須上繳——私藏被查到，是抄家滅族的罪。'});
DB.item({id:'天狼衛令牌',name:'天狼衛令牌',price:0,desc:'狼頭鐵牌，背面刻著「銅十四」。戎族天狼衛認牌不認人。'});
DB.item({id:'七品麒麟靴',name:'七品麒麟靴',price:0,desc:'全服首位 40 級寶箱開出的七品靴子。敏捷 +20，附「震懾」。',eq:{slot:'feet',agi:20}});
/* 跟鐵牛訂的同一種：每把 50 兩、攻擊 80（使用者 2026-12-09 D5） */DB.item({id:'百鍊赤金飛刀',name:'百鍊赤金飛刀',unit:'把',price:50000,knife:80,desc:'百鍊赤金打的飛刀，薄而沉。攻擊 80。學了飛刀術（流星飛刀、天意神刀）才用得上：不用裝備，身上有就能出手，每次用掉一把，先用攻擊最高的那種。'});
DB.hook('p2mapShow',()=>{const c=G.p2&&G.p2.cave;const n=c?c.frags.length:0;UI.sys(`水麒麟洞地圖已載入 ${n}／3 片${n>=3?'：麒麟蛻甲處與出口寒潭都標出來了。':'。'}（角色分頁可以看）`)});
for(const[id,n,col]of[['融合藍箱','藍色寶箱','藍'],['融合銀箱','銀色寶箱','銀'],['融合金箱','金色寶箱','金'],['紫箱','紫色寶箱','紫'],['麒麟金箱','金色寶箱','金']])
 DB.item({id,name:n,price:0,chest:col,desc:'寶箱。只有你看得見，不能轉讓。使用就會打開。',use:{fx:'call openChest '+id}});
/* 寶箱內容：附錄 E-2 期1–2 的池（權重用重複項目表示） */
DB.hook('p2art',(tier,type)=>{const L=Object.values(DB.T.art).filter(a=>a.tier==tier&&(!type||a.type==type)&&!G.p.arts[a.id]&&!a.fac);if(!L.length){G.p.pts+=5;UI.toast(`沒有可學的${tier}${type||''}，改得自由屬性點 5`,'gold');return}const a=L[Math.floor(Math.random()*L.length)];Arts.learn(a.id)});
DB.hook('p2wheel',async()=>{const r=Math.random();if(r<.34){const n=10+Math.floor(Math.random()*21);G.p.pts+=n;await UI.sys(`大轉盤停在「屬性」：自由屬性點 +${n}`)}else if(r<.67){await UI.sys('大轉盤停在「內功」');await DB.T.hook.p2art('二流','內功')}else{await UI.sys('大轉盤停在「武技」');await DB.T.hook.p2art('二流','武技')}});
Rank.chest({id:'融合藍箱',pool:[['蘊靈丹 ×5','item yunling +5'],['蘊靈丹 ×5','item yunling +5'],['三流武技一門','call p2art 三流 武技'],['自由屬性點 ×5','pts +5']]});
Rank.chest({id:'融合銀箱',pool:[['二流身法一門','call p2art 二流 身法'],['百鍊赤金飛刀 ×20','item 百鍊赤金飛刀 +20'],['二流武技一門','call p2art 二流 武技'],['二流武技一門','call p2art 二流 武技']]});
Rank.chest({id:'融合金箱',pool:[['一流身法一門','call p2art 一流 身法'],['一流武技一門','call p2art 一流 武技'],['自由屬性點 ×30','pts +30'],['自由屬性點 ×30','pts +30']]});
Rank.chest({id:'紫箱',pool:[['一流身法一門','call p2art 一流 身法'],['一流內功一門','call p2art 一流 內功'],['大轉盤一次','call p2wheel'],['大轉盤一次','call p2wheel']]});
Rank.chest({id:'麒麟金箱',fixed:['七品麒麟靴（敏捷 +20、震懾）','item 七品麒麟靴; flag 麒麟靴=玩家']});
if(!DB.T.place['雲紋省府'])DB.place({id:'雲紋省府',layer:'省府',up:'全國'});

/* ═══ 首位 40 級（P2E12）═══ 照第 1 期 P1E03 的做法：誰先到 40 級（且轉職）誰拿 */
DB.event({id:'P2E12',kind:'首達',name:'首位 40 級・融合槽'});
Rank.first({id:'首位40',name:'全服首位 40 級',lv:40,job:1,ev:'P2E12',open:'融合槽開放',
 desc:'全服重要公告。首位者得金色寶箱（照小說開出七品麒麟靴：敏 +20、震懾），並解鎖寶箱融合槽；之後全服 40 級以上的玩家都能用融合槽。',
 text:'全服重要公告：恭喜玩家「{who}」成為全服首位 40 級，獲得金色寶箱一個，並解鎖「寶箱融合槽」。從今天起，40 級以上的玩家都能使用融合槽。',
 npc:[{who:'楊凌',pre:'P2E10',gap:3,lv:40,req:'!flag:楊凌死,!flag:冰霜靈芝=玩家'},{who:'楊凌',pre:'P2E10',gap:4,lv:40,req:'!flag:楊凌死'}],
 me:'call chestCondense 麒麟金箱',npcFx:'flag 麒麟靴=楊凌',fx:'call p2fuseOpen'});
DB.hook('p2fuseOpen',()=>{UI.sysQueue('功能開放','寶箱融合槽開放了：面板「融合」分頁。兩個同色寶箱放進去，有機會融出高一級的寶箱。'+(G.p.lv<40?`（你要到 40 級才能用，現在 ${G.p.lv} 級）`:''))});
DB.on('level',L=>{if(L==40&&G&&G.rank&&G.rank.first&&G.rank.first.首位40&&G.rank.first.首位40.who&&G.rank.first.首位40.who!='me')setTimeout(()=>UI.sysQueue('功能開放','你到了 40 級：寶箱融合槽可以用了（面板「融合」分頁）。'),300)});

/* ═══ 楊凌第 2 期時程（2.7.1）═══ 每點 [節點, 等級, 參考日]；P2T 開頭是本檔的時點標記（kind:'mark'，不顯示）。
   洞內等級照機緣歸屬換算（2.7.3）：冰霜靈芝被搶 38 → 麒麟鐵 +5 → 水菩提 +3；麒麟鐵被搶（分＝+2）；水菩提有人動過就沒有。 */
(()=>{const Y1=((DB.T.curve.楊凌||{}).pts||[['開服',1,1]]).slice();const F=k=>typeof G!='undefined'&&G&&G.flags?G.flags[k]:undefined;
 DB.curve({id:'楊凌',get pts(){const v2=F('冰霜靈芝')=='玩家'?38:40,t=F('麒麟鐵'),v3=v2+(t=='玩家'?0:t=='分'?2:5),v9=v3+(F('水菩提')?0:3);
  return Y1.concat([['P2T楊凌出關',33,62],['P2E04a',33,67],['P2E04d',33,70],['P2T金剛不壞',34,73],['P2E04e',37,74],['P2E08',37,85],['P2E10',37,86],['P2T洞1',37,88],['P2T洞2',v2,89],['P2T洞3',v3,90],['P2T洞9',v9,96],['P2E11',v9,97],['P2E13',v9,100]])}})})();

/* ═══ 其他 NPC 玩家（2.7.4、2.7.5）═══ 接在第 1 期的點後面（曲線只能往上，第 1 期定的值比表高的照第 1 期） */
/* 每列：[id, P2E01 結算後（P1E11+2，參考日 62）, P2E04e, P2E10, P2E13] */
for(const[id,v,a,b,c]of[['林彩衣',28,30,30,32],['薑天愛',28,30,30,32],['張神道',27,30,30,31],['李狩',27,30,30,31],['吳嘯塵',22,25,26,28],['齊凱',22,24,25,26],['方芸',22,23,24,25],['秦末',20,22,22,22],['寧希哲',20,20,21,22],['林冬冬',20,20,20,21]]){
 const cv=DB.T.curve[id];if(!cv)continue;const last=cv.pts[cv.pts.length-1][1],m=x=>Math.max(last,x);cv.pts=cv.pts.concat([['P2T楊凌出關',m(v),62],['P2E04e',m(a),74],['P2E10',m(b),86],['P2E13',m(c),100]])}
/* 張寧：慧悟死後遞補榜十；P2E10 被砍死（張寧=生 時留在榜上）。慧東：P2E10 起遞補榜十 */
DB.curve({id:'張寧',pts:[['開服',1,1],['P1E11',18,60],['P2T楊凌出關',19,62],['P2E04e',20,74],['P2E10',20,86],['P2E13',21,100]]});
Rank.npc({id:'張寧',name:'張寧',fac:'觀星書院',job:'童生',on:{pre:'P1E11',gap:1},off:{pre:'P2E10',gap:0,req:'!flag:張寧=生'}});
DB.curve({id:'慧東',pts:[['開服',1,1],['P1E11',18,60],['P2E04e',19,74],['P2E10',20,86],['P2E13',22,100]]});
Rank.npc({id:'慧東',name:'慧東',fac:'苦覺寺',job:'武僧',on:{pre:'P2E10',gap:0}});
