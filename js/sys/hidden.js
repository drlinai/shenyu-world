'use strict';
/* ═══ 精神高才看得到的隱藏點 Hid ═══（設計書 9.3.2；使用者 2026-12-07 定案）
   門檻三級：精神 20／30／50（不練精神類功法最高 30，所以 50 要練功法才看得到）。精神不夠就完全不出現，走過去也沒反應。
   四種：
     herb 隱藏藥草：比一般採藥好一階的藥材，每天能採一次。
     vein 隱藏礦脈：礦種比這張圖高一級（火晶岩→赤金→寒鐵→赤銅→冰晶石），照一般礦點的規矩挖（一天挖太多輪產量會少）。
     wu   隱藏悟道點：念經或讀書，等級經驗 ×2（跟經堂一樣），附帶的內功／精神功法經驗也 ×2；每天合計 2 個時辰；不用捐香油錢或繳束脩。
          刻文的深淺照門檻：精神 20 入門、30 中階、50 高階（經書倍率 Recite.TIER）。
     jing 隱藏靜修點：練內功速度 ×1.2（room「隱修」，Arts.rate）；只占當天的修煉時數，不放寬每天的上限。
   放在第一、二期的野外、礦洞、山上地圖，每張最多一處；位置照地圖名當種子挑走得到的空地（td.js hidPos），不用手填座標。
   第一次看到時跳提示「你的精神察覺到……」；畫面上有淡紫色的光，右上小地圖畫紫點。 */
const Hid=(()=>{
 const T=[
  /* ── 隱藏藥草 ── */
  {id:'h01',m:'青山城外荒野',k:'herb',spi:20},
  {id:'h02',m:'苦竹林子',k:'herb',spi:20},
  {id:'h03',m:'香客山道',k:'herb',spi:20},
  {id:'h04',m:'西郊山谷',k:'herb',spi:20},
  {id:'h05',m:'石家坳山路',k:'herb',spi:30},
  {id:'h06',m:'槐陰採藥山林',k:'herb',spi:30},
  {id:'h07',m:'山河後山',k:'herb',spi:30},
  {id:'h08',m:'往大衍山道',k:'herb',spi:30},
  {id:'h09',m:'星垣山道',k:'herb',spi:30},
  {id:'h10',m:'西郊山頭',k:'herb',spi:30},
  {id:'h11',m:'大衍後山',k:'herb',spi:50},
  {id:'h12',m:'罹難谷奇花坡',k:'herb',spi:50},
  {id:'h13',m:'冰霧山頂',k:'herb',spi:50},
  /* ── 隱藏礦脈（ore＝挖出來的礦） ── */
  {id:'v01',m:'qs2',k:'vein',spi:20,ore:'ore2'},
  {id:'v02',m:'cave2',k:'vein',spi:20,ore:'ore2'},
  {id:'v03',m:'石家坳三號洞',k:'vein',spi:20,ore:'ore2'},
  {id:'v04',m:'3號礦洞',k:'vein',spi:30,ore:'ore2'},
  {id:'v05',m:'赤金礦洞',k:'vein',spi:30,ore:'寒鐵'},
  {id:'v06',m:'省府礦洞三層',k:'vein',spi:50,ore:'寒鐵'},
  {id:'v07',m:'寒鐵坑三層',k:'vein',spi:50,ore:'赤銅'},
  {id:'v08',m:'寺產礦洞三層',k:'vein',spi:50,ore:'冰晶石'},
  /* ── 隱藏悟道點（念經、讀書） ── */
  {id:'w01',m:'城外破廟',k:'wu',spi:20,prop:'stele',label:'殘壁經文',find:'倒塌的牆角下，半面牆上還留著模糊的經文'},
  {id:'w02',m:'洪坤城廢墟',k:'wu',spi:20,prop:'stele',label:'斷碑',find:'瓦礫堆裡埋著半截石碑，碑上的字還認得出來'},
  {id:'w03',m:'文昌北山道',k:'wu',spi:30,prop:'stele',label:'山道古碑',find:'路旁長滿青苔的古碑，刻著一篇沒落款的文章'},
  {id:'w04',m:'苦覺後山',k:'wu',spi:30,prop:'boulder',label:'石壁經文',find:'藤蔓後面的石壁上，有人一筆一筆刻了整篇經文'},
  {id:'w05',m:'罹難谷中',k:'wu',spi:50,prop:'stele',label:'宗師石刻',find:'冰層底下的岩面刻滿了字，筆意和寒氣一起透出來'},
  /* ── 隱藏靜修點（練內功） ── */
  {id:'j01',m:'苦竹溪邊',k:'jing',spi:20,prop:'boulder',label:'溪邊靜石',find:'溪邊一塊磨得平滑的大石，坐上去心就靜了'},
  {id:'j02',m:'天元河北灘',k:'jing',spi:20,prop:'boulder',label:'灘頭靜石',find:'灘頭一塊被江水沖刷了不知多少年的大石，氣息很穩'},
  {id:'j03',m:'寒泉',k:'jing',spi:30,prop:'boulder',label:'寒泉靜石',find:'泉眼旁的一塊冷石，寒氣順著經脈往下沉'},
  {id:'j04',m:'後山瀑布',k:'jing',spi:30,prop:'boulder',label:'瀑下靜石',find:'瀑布水簾後面藏著一塊平台，水聲反而把雜念蓋住了'},
  {id:'j05',m:'冰霧山寒潭岸',k:'jing',spi:50,prop:'boulder',label:'寒潭靜石',find:'潭邊一塊結著薄冰的石頭，氣息冷得清澈'}];
 const DEF={herb:{prop:'herb',label:'隱藏藥草',find:'草叢深處有一株不起眼的藥草'},vein:{prop:'vein',label:'隱藏礦脈',find:'岩壁裡藏著一道別人看不見的礦脈'}};
 for(const h of T){const d=DEF[h.k]||{};h.prop=h.prop||d.prop;h.label=h.label||d.label;h.find=h.find||d.find}
 const SH=()=>Idle.SH,key=h=>'hid_'+h.id,spi=()=>Pl.st('spi');
 /* 這張圖登記的隱藏點（位置照這個順序配，不管看不看得到，位置都固定） */
 const all=map=>T.filter(h=>h.m==map&&MAP[map]);
 /* 看得到嗎：精神夠；藥草今天還沒採 */
 const vis=h=>spi()>=h.spi&&!(h.k=='herb'&&(G.chest||{})[key(h)]==G.day);
 /* 第一次看到：跳提示 */
 function found(h){const S=G.hidSeen||(G.hidSeen={});if(S[h.id])return;S[h.id]=G.cal.day;setTimeout(()=>{Snd.play('buff');UI.toast(`你的精神察覺到：${h.find}（精神 ${h.spi}）`,'gold')},600)}
 /* ── 藥草：門檻越高越好 ── */
 const HERB={20:[['金銀花',45,1,2],['當歸',40,1,2],['野山參',15,1,1]],30:[['當歸',50,1,2],['野山參',50,1,1]],50:[['野山參',100,2,3]]};
 function herb(h){const L=HERB[h.spi]||HERB[20];let x=Math.random()*L.reduce((a,q)=>a+q[1],0),q=L[0];for(const o of L){x-=o[1];if(x<0){q=o;break}}
  const n=q[2]+Math.round(Math.random()*(q[3]-q[2]));G.chest=G.chest||{};G.chest[key(h)]=G.day;Inv.give(q[0],n);Snd.play('gold');UI.toast(`採到：${(DB.T.item[q[0]]||{}).name||q[0]} ×${n}（${h.label}）`,'gold');UI.hud();Ex.build();Save.auto()}
 /* ── 悟道點：念經或讀書，每天合計 2 個時辰 ── */
 const TIER=s=>s>=50?'高階':s>=30?'中階':'入門';
 async function wu(h){if(Idle.on)return;const left=2*SH()-(G.daily.hwu||0);if(left<=6){UI.toast('今天在隱藏的悟道點已經悟滿 2 個時辰');return}
  if(G.p.stam<=0){UI.toast('體力用完了，先吃點東西或睡一覺');return}
  const tr=Recite.TIER[TIER(h.spi)],per=Recite.perHour(tr,true);
  const k=await UI.choose(`${h.label}（${TIER(h.spi)}）　每時辰經驗約 ${per}　今天還能悟 ${(left/SH()).toFixed(1)} 個時辰`,[[`念經<small>等級經驗 ×2，附帶內功經驗 ×2　每時辰體力 −20</small>`,'chant'],[`讀書<small>等級經驗 ×2，附帶精神類功法經驗 ×2　每時辰體力 −20</small>`,'read']]);if(!k)return;
  const H=[1,2].filter(x=>x*SH()<=left+1e-6);if(!H.length)H.push(Math.round(left/SH()*10)/10);
  const hr=await UI.choose('悟多久？',H.map(x=>[`${x} 個時辰（現實約 ${Math.round(x*4)} 分鐘）`,x]));if(!hr)return;
  if(Idle.start({kind:k,tier:tr,hall:true,book:h.label,min:Math.min(hr*SH(),left),title:`${h.label}：${k=='chant'?'念經':'讀書'}`}))G.idle.hidw=1}
 /* ── 靜修點：練內功 ×1.2 ── */
 async function jing(h){if(Idle.on)return;const A=Arts.list().filter(a=>a.d.type=='內功');if(!A.length){UI.toast('要先會一門內功');return}
  const room='隱修',l=Idle.left('inner',room);if(l<=0){UI.toast('今天的內功已經練滿上限');return}
  const id=A.length==1?A[0].id:await UI.choose(`${h.label}：練內功速度 ×1.2　今天還能練 ${(l/SH()).toFixed(2)} 個時辰`,A.map(a=>[`${a.d.name}（${a.realmName}）`,a.id]));if(!id)return;
  const H=[.5,1,2,3,4,6].filter(x=>x*SH()<=l+1e-6),opts=H.map(x=>[`${x} 個時辰（現實約 ${x*4} 分鐘）`,x]);if(!H.length||l>H[H.length-1]*SH()+1)opts.push([`練到今天的上限（${(l/SH()).toFixed(2)} 個時辰）`,l/SH()]);
  const hr=await UI.choose(`${h.label}：練多久？（速度 ×1.2）`,opts);if(!hr)return;
  Idle.start({kind:'inner',art:id,min:hr*SH(),room,title:`${h.label}：練內功`})}
 function act(h){if(Ex.busy||Idle.on)return;if(h.k=='herb')return herb(h);if(h.k=='wu')return wu(h);if(h.k=='jing')return jing(h)}
 return{T,all,vis,found,act,key}})();
