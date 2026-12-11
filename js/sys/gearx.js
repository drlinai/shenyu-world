'use strict';
/* ═══ 裝備品質、詞綴、套裝、改裝備（使用者 2026-12-11）═══
   - 掉下來的裝備每件都是獨立的一件（實例）：存在 G.gx[實例id]={b:底材id,t:品級 9/8/7/6,q:品質 0～4,a:[[詞綴,數值]…],s:靈性}，
     讀檔時登記成 DB.T.item[實例id]，行囊、裝備欄照舊用 id 處理。商店買的仍是普通的（尋常）。
   - 品級：九、八、七品照現有掉落規則；首領專屬的四套數值寫的是七品，八品 ×0.5；注靈成六品 ×1.5。
   - 品質：尋常 0 條、精良 1、上乘 2、極品 3、傳世 4 條詞綴（傳世的數值從範圍上半段骰）。
   - 套裝：鐵血、嘯林、寒淵、地脈，各 6 件，2／4／6 件加成。
   - 改裝備（鐵匠）：拆解首領專屬→首領精魄；洗詞綴；升品質；注靈（州府鐵牛、赤金礦鐵匠鋪）。 */
const GearX=(()=>{
 const QN=['尋常','精良','上乘','極品','傳世'],QC=['','#3d7a2e','#2f5f9e','#7a3f9e','#b07a10'],QP=[1,1.3,1.7,2.4,4];
 const TN={9:'九品',8:'八品',7:'七品',6:'六品'},TF={9:.2,8:.5,7:1,6:1.5};
 /* 品質機率：首殺、首領、精英（含寶箱）、一般怪 */
 const QR={first:[0,0,.7,.25,.05],boss:[0,.45,.33,.17,.05],elite:[.5,.4,.1,0,0],mob:[.7,.25,.05,0,0]};
 /* 詞綴：屬性類寫七品範圍（八品 ×0.5、九品 ×0.25、六品 ×1.5），百分比類各品級另列 */
 const AF={str:['力量',3,8],agi:['敏捷',3,8],spi:['精神',2,5],hp:['生命',40,120],atkx:['攻擊',5,14],def:['防禦',2,6]};
 const AP={crit:['暴擊率',{9:[1,2],8:[1,3],7:[2,5],6:[3,7]}],spd:['速度',{9:[1,1],8:[1,1],7:[1,2],6:[2,3]}],ls:['吸血',{9:[1,2],8:[1,3],7:[2,5],6:[3,6]}],
  bossd:['對首領傷害',{9:[2,4],8:[3,6],7:[4,10],6:[6,14]}],dr:['受到傷害',{9:[1,2],8:[1,3],7:[2,5],6:[3,6]}],expb:['打怪經驗',{9:[1,3],8:[2,5],7:[3,8],6:[5,10]}],gold:['打怪掉錢',{9:[2,5],8:[3,8],7:[5,15],6:[8,20]}]};
 const AK=[...Object.keys(AF),...Object.keys(AP)],AFF={9:.25,8:.5,7:1,6:1.5};
 const SETS={
  鐵血:{b:[[2,{atkP:.08},'攻擊 +8%'],[4,{bossd:15},'對首領傷害 +15%'],[6,{rage:1},'血戰：生命低於一半時，攻擊 +30%']]},
  嘯林:{b:[[2,{spd:2},'速度 +2'],[4,{crit:8},'暴擊率 +8%'],[6,{chase:1},'追擊：暴擊後再打一次（每回合一次）']]},
  寒淵:{b:[[2,{hpP:.1},'生命 +10%'],[4,{regen:.03},'每回合回 3% 生命'],[6,{undying:1},'不死：受到致命傷害時留 1 點生命，並回 30%（每場一次）']]},
  地脈:{b:[[2,{defP:.1},'防禦 +10%'],[4,{dr:10},'受到傷害 −10%'],[6,{thorn:1},'反震：被近身打中時，反彈兩成傷害，並讓對方中毒']]}};
 /* 精血與注靈的靈性：攻擊打中時 15% 讓對方中狀態 */
 const SPN={stun:['冰','暈眩 1 回合'],burn:['火','灼燒 3 回合'],poison:['毒','中毒 3 回合'],bleed:['獸','流血 3 回合']};
 const BLOOD={spider:'poison',queen:'poison',eagle:'bleed',x_竹林狼王:'bleed',x_南苑狼王:'bleed',x_霧中白狼:'bleed',x_象峰鷹王:'bleed',x_飛龍山鷹主:'bleed',
  x_湖心水怪:'stun',x_水麒麟殘影:'stun',x_寒潭冰蛟:'stun',x_湖底老黿:'stun',x_冰殼蟲后:'stun',x_暴雪熊王:'stun',x_沉船巨鰍:'stun',x_火脈鱷王:'burn',x_岩漿巨鱷:'burn'};
 DB.item({id:'jingpo',name:'首領精魄',price:1000,cat:'材料',desc:'拆解首領專屬裝備得到的精魄。在鐵匠鋪洗詞綴、升品質要用。'});
 const BN={stun:'寒冰精血',burn:'烈火精血',poison:'劇毒精血',bleed:'猛獸精血'};
 for(const k in BN)DB.item({id:'xue_'+k,name:BN[k],price:20000,cat:'材料',desc:`${SPN[k][0]}系異獸首領的精血。到州府鐵牛鐵匠鋪或赤金礦鐵匠鋪，能把一件七品裝備注靈成六品神兵：基本數值 ×1.5，攻擊打中時 15% 讓對方${SPN[k][1]}。`});
 const MASTER=['鐵牛','赤金礦鐵匠鋪'],FEE={9:300,8:800,7:2000,6:5000},UPN=[2,5,15,40],DIS=[1,1,2,4,10],SPFEE=10000;
 const esc=s=>UI.esc(s==null?'':s);
 const S=()=>G.gx||(G.gx={});
 const pick=w=>{let r=Math.random();for(let i=0;i<w.length;i++){if(r<w[i])return i;r-=w[i]}return w.length-1};
 /* 底材原本的品級：套裝寫 tier:7；掉落池照池子；其他照價格 */
 function natT(bd){if(bd.tier)return bd.tier;const P=GearDrop.POOL;for(const t in P)if(P[t].includes(bd.id))return+t;return bd.price<5000?9:bd.price<25000?8:7}
 function range(k,t){if(AF[k]){const f=AFF[t]||1;return[Math.max(1,Math.round(AF[k][1]*f)),Math.max(1,Math.round(AF[k][2]*f))]}return AP[k][1][t]||AP[k][1][7]}
 function rollAff(t,q,have){const pool=AK.filter(k=>!have.includes(k)),k=pool[Math.floor(Math.random()*pool.length)],[a,b]=range(k,t);return[k,Math.round(a+(b-a)*(q>=4?.5+Math.random()*.5:Math.random()))]}
 /* 登記一件實例 */
 function build(iid){const g=S()[iid],bd=g&&DB.T.item[g.b];if(!bd)return null;const f=bd.scal?TF[g.t]:TF[g.t]/TF[natT(bd)];
  const eq={};for(const k in bd.eq){const v=bd.eq[k];eq[k]=typeof v=='number'&&k!='mine'?Math.max(1,Math.round(v*f)):v}const base=Object.assign({},eq);for(const[k,v]of g.a)eq[k]=(eq[k]||0)+v;
  const sp=g.s?`靈性（${SPN[g.s][0]}）：攻擊打中時 15% 讓對方${SPN[g.s][1]}。`:'';
  const it={id:iid,name:bd.name,price:Math.round(bd.price*f*QP[g.q]),eq,base,gx:1,bid:g.b,sig:bd.sig,gs:bd.gs,cat:'裝備',desc:`${bd.flav||bd.desc}${bd.gs?'（首領專屬・'+bd.gs+'套）':''}${sp}`};
  DB.T.item[iid]=it;if(typeof IT!='undefined')IT[iid]={id:iid,n:it.name,k:'eq',p:it.price,d:it.desc};return it}
 function make(bid,t,q){const bd=DB.T.item[bid];if(!bd||!bd.eq)return null;G.gxN=(G.gxN||0)+1;const iid='gx'+G.gxN,a=[];for(let i=0;i<q;i++)a.push(rollAff(t,q,a.map(x=>x[0])));S()[iid]={b:bid,t,q,a};build(iid);Inv.give(iid,1);return iid}
 const bossTier=pow=>GearDrop.up(GearDrop.tierOf(pow));
 /* 掉落：bid＝底材；t＝品級（0＝照首領強度或底材）；kind＝first|boss|elite|mob */
 function drop(bid,t,kind,pow,L,how){const bd=DB.T.item[bid];if(!bd)return null;t=t||(bd.scal?bossTier(pow):natT(bd));const iid=make(bid,t,pick(QR[kind]||QR.mob)),it=DB.T.item[iid];
  const h=`${how||'掉落'}：${nameH(it)}　<span class="mut">${esc(tag(it))}${affTxt(it).length?'；'+esc(affTxt(it).join('、')):''}</span>`;if(L)L.push(h);else UI.toast(`${how||'獲得'} ${tag(it)} ${it.name}`,'gold');return iid}
 /* ── 文字 ── */
 const g0=it=>it&&it.gx?S()[it.id]:null;
 function fmt(k,v){if(k=='dr')return`受到傷害 −${v}%`;const n=(AF[k]||AP[k])[0];return AP[k]&&k!='spd'?`${n} +${v}%`:`${n} +${v}`}
 function affTxt(it){const g=g0(it);return g?g.a.map(([k,v])=>fmt(k,v)):[]}
 function tag(it){const g=g0(it);if(g)return TN[g.t]+'・'+QN[g.q];return it&&it.eq?TN[natT(it)]+'・尋常':''}
 const color=it=>{const g=g0(it);return g?QC[g.q]:''};
 const nameH=it=>{const c=color(it);return`<b${c?` style="color:${c}"`:''}>${esc(it.name)}</b>`};
 const EQN={str:'力量',agi:'敏捷',spi:'精神',atk:'攻擊',def:'防禦',hp:'生命'};
 function baseTxt(e){const L=[];for(const k in EQN)if(e[k])L.push(EQN[k]+(k=='atk'||k=='def'?' ':' +')+e[k]);if(e.mine)L.push('鑿擊 ×'+e.mine);return L.join('、')}
 const short=it=>[baseTxt(it.base||it.eq),...affTxt(it)].filter(Boolean).join('、')||'沒有加成';
 /* ── 套裝 ── */
 function setCount(){const c={},seen=new Set();for(const s of Gear.K){const it=Gear.it(s);if(!it||!it.gs)continue;const b=it.bid||it.id;if(seen.has(b))continue;seen.add(b);c[it.gs]=(c[it.gs]||0)+1}return c}
 function bonus(){const o={atkP:0,defP:0,hpP:0,spd:0,crit:0,bossd:0,dr:0,regen:0};if(!G||!G.p)return o;const c=setCount();for(const n in c)for(const[k,e]of SETS[n].b)if(c[n]>=k)for(const x in e)o[x]=(o[x]||0)+e[x];return o}
 const members=n=>Object.values(DB.T.item).filter(i=>i.gs==n&&!i.gx);
 function setLines(n){const c=setCount()[n]||0;return SETS[n].b.map(([k,,t])=>`<span style="color:${c>=k?'#3d7a2e':'#8a7a62'}">${k} 件：${esc(t)}${c>=k?'（生效）':''}</span>`)}
 function setInfo(it){if(!it||!it.gs)return'';const n=it.gs,c=setCount()[n]||0;return`<small><b>${n}套</b>（穿著 ${c}／6）：${members(n).map(i=>esc(i.name)).join('、')}</small><small>${setLines(n).join('　')}</small>`}
 function detail(it){if(!it||!it.eq)return'';const A=affTxt(it);return`<small>${esc(tag(it))}　${esc(baseTxt(it.base||it.eq))}</small>${A.length?`<small style="color:${color(it)||'#5a4a32'}">詞綴：${esc(A.join('、'))}</small>`:''}${setInfo(it)}`}
 function summary(){const c=setCount();return Object.keys(c).map(n=>`${n}套 ${c[n]}／6：${setLines(n).join('　')}`)}
 /* ── 戰鬥用 ── */
 function combat(){const B=bonus(),sum=k=>Gear.sum(k),sp=[];for(const s of Gear.K){const g=g0(Gear.it(s));if(g&&g.s)sp.push(g.s)}
  return{atkx:sum('atkx'),atkP:B.atkP,defP:B.defP,spd:sum('spd')+B.spd,crit:Math.min(25,sum('crit'))+B.crit,ls:Math.min(20,sum('ls'))/100,bossd:(sum('bossd')+B.bossd)/100,dr:Math.min(40,sum('dr')+B.dr)/100,
   regen:B.regen,rage:!!B.rage,chase:!!B.chase,undying:!!B.undying,thorn:!!B.thorn,sp}}
 const expK=()=>1+Math.min(50,Gear.sum('expb'))/100,goldK=()=>1+Math.min(100,Gear.sum('gold'))/100;
 /* ── 讀檔：登記實例、清掉已經不在身上的；舊存檔補骰（使用者 2026-12-11：首領專屬一律補成上乘、兩條詞綴） ── */
 const OLD={金雕羽靴:'金雕爪套',分水刺:'分水快靴',百長狼頭刀:'百長狼頭盔',骨將碑甲:'骨將碑紋護腕',飛龍翎靴:'飛翎刀',老黿殼盔:'老黿龜甲墜',鱷王皮甲:'鱷王皮靴'};
 function nowTier(){try{const x=Boss.find('spider');const e=Units.enemy(Boss.units(x.b,G.p.lv)[0]);return bossTier(e.pow)}catch(e){return G.p.lv<24?8:7}}
 function load(){if(!G)return;const g=S();for(const iid in g){if(!G.inv[iid]&&!Gear.K.some(s=>G.p[s]==iid)){delete g[iid];continue}build(iid)}
  if(G.gxV)return;G.gxV=1;const L=[];
  for(const id of Object.keys(G.inv)){const nb=OLD[id]||id,bd=DB.T.item[nb],cur=DB.T.item[id];if(!bd||!bd.sig||(cur&&cur.gx))continue;const n=G.inv[id],slots=Gear.K.filter(s=>G.p[s]==id);delete G.inv[id];for(const s of slots)G.p[s]=null;
   for(let i=0;i<n;i++){const iid=make(nb,bd.scal?nowTier():natT(bd),2);/* 改部位的（例如金雕羽靴→金雕爪套）換到對的格子 */if(slots[i]){const t=Gear.fits(iid,slots[i])?slots[i]:Gear.slotsOf(iid).find(x=>!G.p[x]);if(t)G.p[t]=iid}L.push(nb)}}
  if(L.length){Pl.syncHp();(G.log=G.log||[]).push({t:'裝備改版：首領專屬裝備補成上乘、各兩條詞綴（'+L.join('、')+'）',day:G.day})}}
 /* ── 改裝備（鐵匠）── */
 /* 普通的（商店買的）先拆一件出來變成實例；穿著的話換成新的那件 */
 function inst(k){const it=DB.T.item[k];if(it.gx)return k;const ws=Gear.K.filter(s=>G.p[s]==k);Inv.take(k,1);const iid=make(k,natT(it),0);const s=ws.find(s=>G.p[s]!=k)||ws[0];if(s)G.p[s]=iid;return iid}
 const tierOfItem=it=>{const g=g0(it);return g?g.t:natT(it)};
 function refine(at){return new Promise(res=>{const master=MASTER.includes(at);
  const draw=()=>{const XS=Object.keys(BN).filter(k=>Inv.count('xue_'+k)).map(k=>`${BN[k]} ${Inv.count('xue_'+k)}`).join('、')||'沒有';
   const b=UI.box('改裝備',`<p>身上 <b>${Pl.fmtMoney(G.p.money)}</b>　首領精魄 <b>${Inv.count('jingpo')}</b>　精血：${esc(XS)}</p>
<p class="mut">拆解：首領專屬裝備拆成精魄（尋常、精良 1，上乘 2，極品 4，傳世 10），要先卸下。<br>洗詞綴：重骰其中一條，其他保留，要 2 個精魄。<br>升品質：品質升一級、多一條詞綴；升精良 2、上乘 5、極品 15、傳世 40 個精魄。<br>${master?'注靈：七品裝備加一份精血，九成機會變成六品神兵（基本數值 ×1.5，多一條靈性）；失敗只會失去精血。':'注靈：要到州府的鐵牛鐵匠鋪或赤金礦鐵匠鋪。'}</p>`);
   const add=(h,btns)=>{const c=document.createElement('div');c.className='card';c.innerHTML=h;const r=document.createElement('div');for(const[t,f,off]of btns){const x=document.createElement('button');x.className='btn sm '+(off?'ln':'red');x.textContent=t;x.disabled=!!off;x.onclick=async()=>{await f();draw()};r.append(x)}c.append(r);b.append(c)};
   const L=Object.keys(G.inv).filter(k=>DB.T.item[k]&&DB.T.item[k].eq).sort((a,c)=>((g0(DB.T.item[c])||{}).q||0)-((g0(DB.T.item[a])||{}).q||0));
   if(!L.length)b.append(Object.assign(document.createElement('p'),{className:'mut',textContent:'行囊裡沒有裝備。'}));
   for(const k of L){const it=DB.T.item[k],g=g0(it),t=tierOfItem(it),q=g?g.q:0,worn=Gear.worn(k)>0;
    add(`${nameH(it)}${G.inv[k]>1?' ×'+G.inv[k]:''}${worn?'　<span class="mut">（裝備中）</span>':''}${detail(it)}`,[
     ['拆解',()=>dis(k),!(g&&it.sig)||worn],
     ['洗詞綴',()=>wash(k),!(g&&g.a.length)],
     ['升品質',()=>up(k),q>=4],
     ['注靈',()=>spirit(k),!master||t!=7]])}
   const x=document.createElement('button');x.className='btn ln';x.textContent='離開';x.onclick=()=>{document.getElementById('pickbox').hidden=true;res()};b.append(x)};
  const done=(h)=>{Pl.syncHp();UI.hud();return UI.ask('改裝備',h,[['好',1]])};
  async function dis(k){const it=DB.T.item[k],g=g0(it),n=DIS[g.q];if(!await UI.ask('拆解',`<p>把 ${nameH(it)}（${esc(tag(it))}）拆成 ${n} 個首領精魄？</p><p class="mut">拆了就沒了。</p>`,[['拆解',1],['算了',0]]))return;
   Inv.take(k,1);delete S()[k];Inv.give('jingpo',n);Clock.advance(5,'改裝備');await done(`<p>拆下 ${n} 個首領精魄。</p>`)}
  async function wash(k){const it=DB.T.item[k],g=g0(it),fee=FEE[g.t];const i=await UI.choose('要重骰哪一條？',g.a.map(([a,v],j)=>[fmt(a,v),j]));if(i==null)return;
   if(Inv.count('jingpo')<2||G.p.money<fee){UI.toast(`要 2 個首領精魄和 ${Pl.fmtMoney(fee)}`);return}
   if(!await UI.ask('洗詞綴',`<p>重骰 ${nameH(it)} 的「${esc(fmt(...g.a[i]))}」？</p><p class="mut">2 個首領精魄、${Pl.fmtMoney(fee)}。其他詞綴不變，新的可能更好也可能更差。</p>`,[['洗',1],['算了',0]]))return;
   Inv.take('jingpo',2);Pl.money(-fee);const old=fmt(...g.a[i]);g.a[i]=rollAff(g.t,g.q,g.a.filter((x,j)=>j!=i).map(x=>x[0]));build(k);Clock.advance(15,'改裝備');await done(`<p>${esc(old)} → <b>${esc(fmt(...g.a[i]))}</b></p>`)}
  async function up(k){let it=DB.T.item[k];const g=g0(it),q=g?g.q:0,n=UPN[q],t=tierOfItem(it),fee=FEE[t]*2;
   if(Inv.count('jingpo')<n||G.p.money<fee){UI.toast(`升到${QN[q+1]}要 ${n} 個首領精魄和 ${Pl.fmtMoney(fee)}`);return}
   if(!await UI.ask('升品質',`<p>把 ${nameH(it)} 從${QN[q]}升到<b style="color:${QC[q+1]}">${QN[q+1]}</b>？</p><p class="mut">${n} 個首領精魄、${Pl.fmtMoney(fee)}。多一條隨機詞綴。</p>`,[['升',1],['算了',0]]))return;
   Inv.take('jingpo',n);Pl.money(-fee);const iid=inst(k),h=S()[iid];h.q++;h.a.push(rollAff(h.t,h.q,h.a.map(x=>x[0])));if(h.q>=4)h.a=h.a.map(([a,v])=>{const[lo,hi]=range(a,h.t);return[a,Math.max(v,Math.round((lo+hi)/2))]});it=build(iid);Clock.advance(15,'改裝備');
   await done(`<p>${nameH(it)} 升到${QN[h.q]}，多了「${esc(fmt(...h.a[h.a.length-1]))}」。</p>`)}
  async function spirit(k){let it=DB.T.item[k];const have=Object.keys(BN).filter(x=>Inv.count('xue_'+x));if(!have.length){UI.toast('沒有精血。異獸類首領會掉精血。');return}
   const el=have.length>1?await UI.choose('用哪一種精血？',have.map(x=>[`${BN[x]}（${SPN[x][0]}：${SPN[x][1]}）`,x])):have[0];if(!el)return;
   if(G.p.money<SPFEE){UI.toast('注靈要 '+Pl.fmtMoney(SPFEE));return}
   if(!await UI.ask('注靈',`<p>用${BN[el]}替 ${nameH(it)} 注靈？</p><p class="mut">${Pl.fmtMoney(SPFEE)}、花一個時辰。成功（九成）：變成六品神兵，基本數值 ×1.5，攻擊打中時 15% 讓對方${SPN[el][1]}。失敗：精血沒了，裝備不變。</p>`,[['注靈',1],['算了',0]]))return;
   Inv.take('xue_'+el,1);Pl.money(-SPFEE);Clock.advance(60,'注靈');if(Math.random()>=.9){await done('<p>精血一入爐就散了，靈性沒能留住……</p><p class="mut">裝備沒事，精血沒了。</p>');return}
   const iid=inst(k),h=S()[iid];h.t=6;h.s=el;it=build(iid);Snd.play('level');await done(`<p>爐火轉成${SPN[el][0]}色，${nameH(it)} 成了<b>六品神兵</b>。</p><p class="mut">${esc(short(it))}</p>`)}
  draw()})}
 Fx.add('refine',arg=>refine(String(arg||'').trim()));
 return{QN,QC,TN,QR,SETS,BLOOD,BN,SPN,make,build,drop,load,bonus,combat,expK,goldK,setCount,summary,detail,affTxt,tag,color,nameH,short,refine,natT,range,inst}})();
