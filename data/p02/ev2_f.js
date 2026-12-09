'use strict';
/* ═══ 第 2 期舊勢力：鐵衣司、苦覺寺、山河宗、礦幫、藥幫的第 2 期勢力主線（2.4.4） ═══
   勢力主線一律 kind:'fac'（用第 1 期 ev_e.js 的 E5.N、e5next）。台詞全部原創，不放小說原文。
   時間只掛世界主線節點（2.2.0）：P1E11、P2E04a、P2E04d、P2E04e、P2E08、P2E10、P2E11、P2E13。
     設計書寫「P2E03 起」＝P1E11 後第 3 天；「P2E05／P2E06」＝P2E04e 後第 1／2 天；「P2E04e 第 N 天」＝P2E04d 完成後第 N-1 天。
   「最晚跟著 P2E04e 抓捕期」「報名截止＝比試當天」這種不是「某節點開始前」的期限，用 F2.until 自己判斷（過期照預設）。
   「最晚第 3 期第一個世界節點之前」的段落本期不設期限。

   id：P2F鐵01～03、P2F苦01、P2F苦02（報名）＋P2F苦02b（比試）、P2F苦03、P2F山01～04、
       P2F礦01（名額差事）＋P2F礦01b（賀系重分・鬥礦）、P2F礦02、P2F礦03、P2F藥01、P2F藥02（報名）＋P2F藥02b（試藥）、P2F藥03（收貨棚）＋P2F藥03b（追約）。
   這個檔案寫的旗標（設計書原名）：鐵衣派系差事、宋平、孫彪帳、慧悟失蹤、明心留意、慧悟公審、苦覺派系、明心洞情（之後由出洞劇情寫）、
     苦覺保釋文書、覺明口供、慧悟遺骨、山河帳本線、搜山、山河執事、楊志文私窖、礦幫名額、綿正東舊圖、賀府暗室、賀家礦脈、
     戴懷瑾驗屍、藥幫名額、收貨棚、追約。
   另外補的旗標：名額:勢力＝來源、水麒麟洞名額＝勢力（拿到名額；並給「水麒麟洞通行牒」）、巨靈門功勞（數字，協查功勞累計）、
     人情:孫彪、鐵衣調州府、礦股加成（數字）、藥幫收購約＝楚家｜白馬｜陳家、苦覺報名、藥幫報名、試藥前八、覺明陪練、曲衡被擒、赤金礦歸屬。
   讀別人的旗標：派系、捕頭、調州府、P1E05、P1E05軍令、P1E09、P1E11、何秋白帳本、賀東風召見、結識張藥師、戴懷瑾來訪（第 1 期）；
     慧悟、覺明、巨靈門、巨靈門眼線、戴懷瑾、P2Q05（第 2 期主線／支線，沒寫時照預設推算）；楊凌死。 */

const F2=(()=>{
 const F=k=>World.flag(k);
 /* 第一個已經存在的地圖 id（地圖代理還沒做好時退回第 1 期的現成地圖） */
 const pick=(...ids)=>{for(const i of ids)if(typeof MAP!='undefined'&&MAP[i])return i;return ids[ids.length-1]};
 const dday=id=>{const s=G.ev[id];return s&&{完成:1,放棄:1,自動:1}[s.s]?s.day:null};
 /* 慧悟的下場：P2E01 寫 慧悟=；沒寫時照 P1E11 推 */
 const huiwu=()=>{const v=F('慧悟');if(v)return v;return{殺:'玩家殺',饒:'放走',說:'說服',勒索:'勒索得逞'}[F('P1E11')]||'楊凌殺'};
 const hwDead=()=>/殺/.test(huiwu());
 /* 覺明的下場：P2E05 寫 覺明=；慧悟死了卻沒寫時照預設（下獄），慧悟活著＝沒觸發 */
 const jueming=()=>{const v=F('覺明');if(v)return v;return hwDead()?'下獄':''};
 const moved=()=>F('調州府')=='答應'||!!F('鐵衣調州府');
 const UNTIL={};
 /* 勢力主線：steps 可以是函式（依版本換地點）；until:()=>布林 過期照預設 */
 function N(o){if(o.until){UNTIL[o.id]=o.until;delete o.until}
  if(o.steps){const S=o.steps;delete o.steps;const cur=()=>{const L=typeof S=='function'?S():S;return L[Math.min(G?E5.step(o.id):0,L.length-1)]||{}};
   Object.defineProperty(o,'where',{enumerable:true,get(){const s=cur();return{map:s.map,npc:s.npc,area:s.area,x:s.x}}});
   Object.defineProperty(o,'when',{enumerable:true,get(){return cur().when}});
   Object.defineProperty(o,'whenText',{enumerable:true,get(){return cur().whenText}})}
  return E5.N(o)}
 return{F,pick,dday,huiwu,hwDead,jueming,moved,N,UNTIL}})();

/* ── 掛勾 ── */
/* 臨時旗標給對話判斷 */
DB.hook('f2chk',()=>{const f=G.flags,S=(k,v)=>{if(v)f[k]=v;else delete f[k]};
 S('_楊凌死',E5.yangDead()?1:0);S('_慧悟',F2.huiwu());S('_覺明',F2.jueming()||'無');S('_在青山',F2.moved()?0:1);
 S('_捕頭是我',F2.F('捕頭')=='玩家'?1:0);S('_軍令敗',F2.F('P1E05軍令')=='敗'?1:0);
 S('_帳本',F2.F('何秋白帳本')||'無');S('_召見',F2.F('賀東風召見')||'無');S('_鐵衣',Fac.member('鐵衣司')?1:0)});
/* 不結束節點，留在原步驟（條件不夠、跟丟了、明天再來） */
DB.hook('f2stay',id=>{const s=Ev.st(id);s.s='待發生';s.since=G.cal.day;Ex.dirty()});
/* 巨靈門案協查功勞：數字記在旗標「巨靈門功勞」（排名用）；鐵衣司成員同時記功勞（勢力貢獻）；
   經驗走系統的功勞簿（merit 巨靈門案，每 10 點功勞＝1 個時辰當量，結案時發）；結案以後才記的直接給經驗。f2merit clear＝這個檔案記的協查功勞全部作廢 */
DB.hook('f2merit',async(n,...w)=>{const why=w.filter(x=>typeof x=='string').join(' ');
 if(n=='clear'){const h=+World.flag('_f2功勞h')||0;World.set('巨靈門功勞',0);World.set('_f2功勞h',0);if(h&&DB.T.hook&&Fx)await Fx.run(`merit 巨靈門案 -${h}h 協查功勞作廢`);UI.toast('巨靈門案的協查功勞被取消了');return}
 n=+n;World.set('巨靈門功勞',(+World.flag('巨靈門功勞')||0)+n);const h=Math.round(n/10*10)/10;
 if(Fac.member('鐵衣司'))await Fx.run(`call facContrib 鐵衣司 ${n>=0?'+':''}${n} ${why||JLM()}`);else UI.toast(`${JLM()}協查功勞 ${n>=0?'+':''}${n}${why?'（'+why+'）':''}`,'gold');
 if(h>0){if(Ev.isDone('P2E04e'))await Fx.run(`exp ${h}h`);else{World.set('_f2功勞h',(+World.flag('_f2功勞h')||0)+h);await Fx.run(`merit 巨靈門案 +${h}h ${why||'協查'}`)}}});
/* 水麒麟洞名額（2.8.5）：系統的 quota give 發通行牒；另記「名額:勢力＝來源」 */
DB.hook('f2quota',async(fac,src)=>{World.set('名額:'+fac,src||1);await Fx.run(`quota give ${fac}`);UI.sysPop('水麒麟洞名額',`${fac}的名額（${src||''}）。通行牒上登記了你的姓名、所屬和品級。`)});
/* 人情（2.8.6；和系統的 favor 同一份帳） */
DB.hook('f2favor',who=>{const P=G.p2||(G.p2={});const F=P.favor||(P.favor={});F[who]=(F[who]||0)+1;World.set('人情:'+who,F[who]);UI.toast(`${World.npcName?World.npcName(who):who}欠你一次人情`,'gold')});
/* 礦股 +n（每月初一照每股 20 兩分紅，見下方 month） */
DB.hook('f2share',n=>{World.set('礦股加成',Math.max(0,(+World.flag('礦股加成')||0)+(+n)));UI.toast(`礦股 ${+n>=0?'+':''}${n}`,'gold')});
/* 藥幫份例 +n */
/* 份例換配給（使用者 2026-12-09 D3）：份例（立功加、坐堂每月 +10、掌櫃每月 +50）在州府藥幫公所的份例房換蘊靈丹，每 10 點換 1 顆，換了就扣掉 */
DB.hook('f2fenGet',async()=>{const s=Fac.st('藥幫');if(!s||!Fac.member('藥幫')){await UI.sys('份例房的帳房先生：「份例是給幫裡兄弟的。」');return}
 const n=Math.floor((s.fen||0)/10);
 if(!n){await UI.sys(`帳房先生：「你的份例才 ${s.fen||0}，滿 10 才換得到一顆蘊靈丹。替幫裡多辦幾件事，或升上坐堂，每個月都有份例。」`);return}
 s.fen-=n*10;Inv.give('yunling',n,true);await UI.sys(`帳房先生撥了撥算盤：「份例換蘊靈丹 ${n} 顆，剩下的份例 ${s.fen}。」（每 10 點換 1 顆）`)});
DB.map({id:'藥幫份例房',points:[{x:900,label:'用份例換蘊靈丹',prop:'desk',act:'call f2fenGet',cond:'fac:藥幫'}]});
DB.hook('f2fen',n=>{const s=Fac.st('藥幫');if(!s||!Fac.member('藥幫'))return;s.fen=Math.max(0,(s.fen||0)+(+n));UI.toast(`份例 ${+n>=0?'+':''}${n}`,+n>=0?'gold':'')});
/* 升一階（最高到 max；已到頂改給貢獻 bonus） */
DB.hook('f2up',(id,max,bonus)=>{if(!Fac.member(id))return;const r=Fac.rank(id);if(r<+max)Fx.run(`call facRank ${id} ${r+1}`);else if(+bonus)Fx.run(`call facContrib ${id} +${bonus} 已是最高職位`)});
/* 降一階（劇情懲罰） */
DB.hook('f2down',id=>{const r=Fac.rank(id);if(r>0)Fx.run(`call e5demote ${id} ${r-1}`)});
/* 革職（照門規；辭別流程） */
DB.hook('f2fire',id=>{if(Fac.member(id)){UI.sysQueue(DB.T.faction[id].name,'巡查處查到了。你被革職，交回官刀官服。');Fac.leave(id)}});
/* 苦覺寺比試：三場擂台 */
DB.hook('f2kujueFight',async()=>{const f=G.flags;let win=0,retry=F2.F('苦覺派系')=='武僧堂'?1:0;f._重來=0;
 for(let i=1;i<=3;i++){await Dlg.line('旁白',`擂台第 ${i} 場。對面是武僧堂的八品武僧。`);let r=await Fight.start({id:'F2_苦覺擂台',title:`苦覺寺名額比試：第 ${i} 場`,enemies:['苦覺擂台武僧'],lethal:false,flee:false,loseText:'你被一棍掃下擂台。'});
  if(!G)return;if(!r.win&&retry){retry=0;f._重來=1;await Dlg.line('覺忘','武僧堂舉薦的人，再上一次。');r=await Fight.start({id:'F2_苦覺擂台',title:`苦覺寺名額比試：第 ${i} 場（重來）`,enemies:['苦覺擂台武僧'],lethal:false,flee:false});if(!G)return}
  if(r.win){win++;Fx.run('call facContrib 苦覺寺 +20 擂台勝一場')}}
 f._擂台勝=win});
/* 礦幫鬥礦（賀系兩個名額）：照一個時辰的鑿擊數排名次 */
DB.hook('f2douk',()=>{const k=Inv.pickMult()||1;const me=Math.round((60+Pl.st('str')*2)*k*(Fac.hasSkill('勘脈')?1.1:1));
 const R=[['綿家的礦頭',320],['梁家的礦頭',270],['石紅姑',230],['亭江的老礦頭',190]];const rank=1+R.filter(r=>r[1]>me).length;
 World.set('_鬥礦斤',me);World.set('_鬥礦名次',rank)});
/* 藥幫試藥：二十種樣本認得幾種 */
DB.hook('f2shiyao',careful=>{let n=Math.round(6+Pl.st('spi')/6+(Fac.hasSkill('辨藥')?4:0)+(World.flag('識藥考過')?1:0)+(+careful?2:0));n=Math.max(4,Math.min(20,n));World.set('_試藥',n)});
/* 覺明陪練：每天 1 時辰，武技熟練度 ×1.3（設計書寫棍類；目前沒有棍法，開放所有武技，棍法優先列在前面） */
DB.hook('f2jmTrain',async()=>{if(!World.flag('覺明陪練')||World.flag('第2期結束')){UI.toast('覺明不在練功場');return}if(G.daily.f2覺明){UI.toast('今天已經陪覺明練過了');return}
 const L=Arts.list().filter(a=>a.d.type=='武技'||a.d.type=='外功').sort((a,b)=>(b.d.sub=='棍')-(a.d.sub=='棍'));if(!L.length){UI.toast('你還沒有可以練的武技');return}
 if(G.p.stam<10){UI.toast('體力不夠');return}
 const id=await UI.choose('陪覺明練功（1 個時辰，熟練度 ×1.3）',L.map(a=>[`${a.d.name}（${a.realmName}）`,a.id]));if(!id)return;
 const v=Arts.rate(id,'')*(Idle.SH/60)*1.3;G.daily.f2覺明=1;Arts.gain(id,v);Pl.stamina(-10);Clock.advance(Idle.SH,'陪覺明練功');UI.toast(`陪覺明練了一個時辰：熟練度 +${v.toFixed(1)}`,'gold')});
/* 防寒藥（陳家預支）：服下 1 時辰（120 分鐘）內寒冷累積少兩成，效果在 sys_p02 的寒冷速率裡算 */
DB.hook('f2fanghan',()=>{World.set('_防寒至',G.t+120);UI.toast('服下防寒藥：1 個時辰內，寒冷值漲得慢兩成')});

/* 過期處理（不是「某節點開始前」的期限） */
DB.on('day',()=>{if(!G)return;for(const id in F2.UNTIL){const e=DB.T.event[id];if(!e||!Fac.member(e.fac))continue;const s=Ev.st(id);if({完成:1,放棄:1,自動:1,進行中:1}[s.s])continue;let x=false;try{x=F2.UNTIL[id]()}catch(err){}if(!x)continue;
 s.s='放棄';s.day=G.cal.day;if(e.def)Fx.run(e.def,{ev:id});Ev.news(Txt.fill(e.defText||`來不及處理勢力主線「${e.name}」，事情照原本的樣子發展了。`),'傳聞');Ex.dirty()}});
/* 每月初一：礦股加成分紅、紅姑分成、調州府加俸、張藥師的培元丹配額 */
DB.on('month',()=>{if(!G)return;const L=[];
 const sh=+World.flag('礦股加成')||0;if(sh&&Fac.member('礦幫')){G.p.money+=sh*20000;L.push(`礦股加成 ${sh} 股分紅 ${Pl.fmtMoney(sh*20000)}`)}
 if(World.flag('賀家礦脈')=='紅姑'&&!World.flag('賀家礦脈查出')){G.p.money+=50000;L.push(`石紅姑送來第四條礦脈的分成 ${Pl.fmtMoney(50000)}`)}
 if(World.flag('鐵衣調州府')&&Fac.member('鐵衣司')){G.p.money+=2000;L.push('調州府治安處，月俸加 2 兩')}
 if(World.flag('張藥師配額')&&Fac.member('藥幫')){Inv.give('peiyuan',1,true);L.push('張藥師多撥給你一顆培元丹')}
 if(L.length)UI.sysQueue('每月結算（第 2 期）',L.join('\n'))});

/* ── 物品、敵人、戰鬥（別人已經登記的就不重複）── */
if(!DB.T.item['水麒麟洞通行牒'])DB.item({id:'水麒麟洞通行牒',name:'水麒麟洞通行牒',price:0,desc:'朝廷發的水麒麟洞名額。登記了姓名、所屬、品級，出航時憑牒上船、領避水丹。'});
if(!DB.T.item['防寒藥'])DB.item({id:'防寒藥',name:'防寒藥',unit:'帖',price:3000,desc:'陳家的方子，聞起來一股辛辣味。服下後 1 個時辰內，寒冷值漲得慢兩成。',use:{fx:'call f2fanghan'}});
if(!DB.T.item['巨靈門令牌'])DB.item({id:'巨靈門令牌',name:'巨靈門令牌',price:0,desc:'黑鐵令牌，一面刻著巨人，一面是戎文。從曲衡身上搜出來的。'});
if(!DB.T.item['礦幫暗帳'])DB.item({id:'礦幫暗帳',name:'礦幫的暗帳',price:0,desc:'賀東風別院暗室裡抽出來的帳：礦幫賣給賀東風的每一筆礦，都記在上面。'});
if(!DB.T.item['戴懷瑾投資冊'])DB.item({id:'戴懷瑾投資冊',name:'戴懷瑾的投資冊',price:0,desc:'死人谷戴懷瑾的小冊子，記著他送過培元丹的人。'});
const F2E=(id,o)=>{if(!DB.T.enemy[id])DB.enemy(Object.assign({id},o))};
F2E('宋平',{name:'宋平',look:'cop',str:30,agi:18,hp:380,xh:.3,skills:['e_cut','e_stab']});
F2E('曲衡',{name:'曲衡',look:'gd',str:36,agi:24,hp:450,xh:.6,skills:['e_cut','e_stab','e_charge']});
F2E('山河九品師弟',{name:'山河宗九品弟子',look:'gd',str:22,agi:15,hp:250,xh:.25,skills:['e_cut']});
F2E('假礦賊',{name:'「礦賊」',look:'礦賊',str:26,agi:16,hp:350,xh:.25,skills:['e_hit','e_cut']});
F2E('楊志文暗樁',{name:'楊志文的暗樁',look:'thug',str:30,agi:20,hp:360,xh:.25,skills:['e_cut','e_stab']});
F2E('戎族殘黨',{name:'戎族殘黨',look:'天狼衛',str:45,agi:30,hp:650,xh:.4,skills:['e_cut','e_charge']});
F2E('巨靈門九品',{name:'巨靈門武者',look:'天狼衛',str:30,agi:20,hp:360,xh:.25,skills:['e_cut','e_stab']});
F2E('苦覺擂台武僧',{name:'武僧堂八品武僧',look:'hn',str:40,agi:20,hp:600,xh:.3,skills:['e_hit','e_charge']});
F2E('深層礦蟲',{name:'深層礦蟲',look:'scorp',str:26,agi:22,hp:380,xh:.15,skills:['e_hit']});
DB.battle({id:'F2_宋平',title:'爛泥巷：宋平拒捕',enemies:['宋平'],lethal:false,flee:false,loseText:'宋平撞翻你，翻牆跑了。'});
DB.battle({id:'F2_曲衡夜襲',title:'夜裡的刀：曲衡',enemies:['曲衡','山河九品師弟','山河九品師弟'],lethal:false,flee:false,loseText:'你被砍倒在路邊，曲衡啐了一口，帶人走了。'});
DB.battle({id:'F2_暗樁',title:'赤金礦：楊志文的暗樁',enemies:['楊志文暗樁','楊志文暗樁'],lethal:false,flee:true});
DB.battle({id:'F2_堵後山',title:'金剛竹林：堵截曲衡',enemies:['曲衡','山河九品師弟','山河九品師弟'],lethal:false,flee:true,loseText:'曲衡帶著家眷和帳冊鑽進了竹林深處。'});
DB.battle({id:'F2_堵師弟',title:'金剛竹林：堵截兩名師弟',enemies:['山河九品師弟','山河九品師弟'],lethal:false,flee:true});
DB.battle({id:'F2_私窖蟲',title:'廢礦洞：礦蟲',enemies:['深層礦蟲','深層礦蟲'],lethal:false,flee:true});
DB.battle({id:'F2_私窖樁',title:'私窖：楊志文的暗樁',enemies:['楊志文暗樁','楊志文暗樁'],lethal:false,flee:true,loseText:'你被逼出了洞口。'});
DB.battle({id:'F2_私窖戎',title:'私窖：戎族殘黨',enemies:['戎族殘黨','戎族殘黨','戎族殘黨'],lethal:false,flee:true,loseText:'你被逼出了洞口。'});
DB.battle({id:'F2_押車',title:'官道劫車：「礦賊」',enemies:['假礦賊','假礦賊','假礦賊'],lethal:false,flee:false,loseText:'「礦賊」砍斷車轅，把一車赤金拉走了。'});
DB.battle({id:'F2_護送戴',title:'護送戴懷瑾：巨靈門伏擊',enemies:['巨靈門九品','巨靈門九品'],lethal:false,flee:false,loseText:'戴懷瑾被補了一刀，好在沒傷到要害。'});
DB.battle({id:'F2_護送戴1',title:'護送戴懷瑾：巨靈門伏擊',enemies:['巨靈門九品'],lethal:false,flee:false,loseText:'戴懷瑾被補了一刀，好在沒傷到要害。'});
DB.battle({id:'F2_遺骨',title:'36 號礦洞深處：礦蟲',enemies:['深層礦蟲','深層礦蟲','深層礦蟲'],lethal:false,flee:true,loseText:'礦蟲太多，你退回了上一層。'});

/* 山河宗本期多一個「執事」（2.4.4 P2F山03：本期職位上限從監事提到執事；只能經劇情任命） */
{const d=DB.T.faction['山河宗'];if(d&&!d.ranks.some(r=>r.name=='執事'))d.ranks.push({name:'執事',cond:'flag:山河執事=玩家',need:'宗主殿議事時爭到執事之位（第 2 期劇情）',pay:100000,perk:'月俸照監事（100 兩）',cap:1})}
/* 覺明陪練的互動點 */
DB.map({id:'武僧堂練功場',points:[{x:1300,label:'陪覺明練功',look:'覺明',act:'call f2jmTrain',cond:'flag:覺明陪練,!flag:第2期結束'}]});
/* 私留的戎文密信：之後交給治安處，功勞減半 */
DB.map({id:'治安處值房',points:[{x:500,label:'交出戎文密信',prop:'desk',act:'dialog d_F2交密信',cond:'flag:搜山密信=私留,has:戎文密信'}]});
DB.dialog('d_F2交密信',`
# start
旁白：值房的書吏接過密信，翻了兩頁，抬頭看你一眼。
書吏：搜山那天的東西，今天才交？……記你一半的功。
! item 戎文密信 -1; flag 搜山密信=補交; call f2merit +10 補交戎文密信
`);

/* ═══════════════════════ 鐵衣司 ═══════════════════════ */

/* P2F鐵01 派系差事（P1E11 後第 1 天，最晚 P2E04a 之前）　旗標：鐵衣派系差事=史信|雲若|推掉|預設、鐵衣調州府、青山捕頭接任 */
F2.N({id:'P2F鐵01',fac:'鐵衣司',name:'派系差事',pre:'P1E11',gap:1,by:'P2E04a',
 steps:()=>{const s0=!F2.moved()?{map:'巡查處大堂',npc:'林言',area:'長河州府・巡查處大堂（林言轉交州府的信）'}:F2.F('派系')=='雲若'?{map:'雲若小院',npc:'雲若',area:'長河州府・雲若官舍'}:F2.F('派系')=='史信'?{map:'緝盜處大堂',npc:'史信',area:'長河州府・緝盜處大堂'}:{map:'長河州府鐵衣司',area:'長河州府・鐵衣司府衙'};
  const s1=F2.F('_鐵01差事')=='雲若'?{map:F2.pick('溫府門廳','溫府','州府官宅區'),area:'長河州府・溫府一帶'}:{map:'州府礦幫會館前',area:'長河州府・礦幫會館前',when:'hour:18-5',whenText:'晚上'};return[s0,s1]},
 join:'鐵衣司成員',stances:['接史信的差事','接雲若的差事','兩邊都推掉'],start:'d_P2F鐵01',def:'flag 鐵衣派系差事=預設',
 defText:'史信和雲若各自把人推上了水麒麟洞的名單，這一輪沒有你的事。'});
DB.dialog('d_P2F鐵01',`
# start
! call f2chk
@if flag:步:P2F鐵01>=1 -> job
@if flag:_在青山=1 -> qs
旁白：水麒麟洞的消息還沒傳開，州府鐵衣司裡已經有人在排名單了。
-> offer
# qs
林言：你來了。州府鐵衣司來了兩封信，都是找你的。一封是史大人，一封是雲若。
林言：水麒麟洞的名額要八品鐵衣，還要案子上的功勞。兩邊都想先把自己的人喂飽。你挑吧，挑了就是站了隊。
@if flag:派系=雲若 -> yunL
@if flag:派系=史信 -> shiL
-> letters
# yunL
雲若（信上）：你是我這邊的人，我就直說。溫府的帳房這幾天要跑錢莊，我要你暗中護他跑一趟。史信那邊應該也會找你，你自己掂量。
史信（信上）：礦幫會館最近不太乾淨。找個晚上盯著，記下誰和降龍幫的人來往。
-> pick
# shiL
史信（信上）：一年之約，提前了。礦幫會館最近不乾淨，找個晚上盯著，記下誰和降龍幫來往。雲若大概也會找你，她給的那些，我給得起更多。
雲若（信上）：溫府的帳房這幾天要跑幾趟錢莊，我不放心。暗中跟他跑一趟，順便把溫府的路摸熟。
-> pick
# offer
@if flag:派系=雲若 -> yun
@if flag:派系=史信 -> shi
# letters
史信（信上）：礦幫會館最近不太乾淨。找個晚上盯著，記下誰和降龍幫的人來往。
雲若（信上）：溫府的帳房這幾天要跑幾趟錢莊，我不放心。暗中跟他跑一趟，順便把溫府的路摸熟。
-> pick
# yun
雲若：你是我這邊的人，我就直說。溫府的帳房這幾天要跑錢莊，我要你暗中護他跑一趟。
雲若：史信那邊應該也會找你。你自己掂量。
-> pick
# shi
史信：一年之約，提前了。礦幫會館最近不乾淨，找個晚上盯著，記下誰和降龍幫來往。
史信：雲若大概也會找你。她給的那些，我給得起更多。
# pick
系統：兩份差事都記功勞 30，對方好感 +10。
? 接史信的差事：盯礦幫會館（摸清降龍幫的人，之後抓人時對手弱一點） {flag _鐵01差事=史信} -> go
? 接雲若的差事：暗中護送溫府帳房（摸熟溫府，之後進溫府不用帖子） {flag _鐵01差事=雲若} -> go
? 兩邊都推掉，自己巡街（史信、雲若都不太高興） -> no
# no
旁白：你把兩封信都壓在案頭，第二天照常巡街。
! flag 鐵衣派系差事=推掉; fav 史信 -5; fav 雲若 -5; unflag _鐵01差事
-> end
# go
@if flag:_捕頭是我=1 -> heir
-> go2
# heir
林言：你要是調去州府，青山城捕頭的位子要先交代清楚。你挑一個接手，還是交還給我安排？
? 交給老趙，他在衙門待得最久 {flag 青山捕頭接任=老趙} -> go2
? 交還林捕頭安排 {flag 青山捕頭接任=林言安排} -> go2
# go2
! call e5next P2F鐵01 1
@if flag:_鐵01差事=雲若 -> tipY
系統：下一步：晚上（酉時以後）到長河州府的礦幫會館前蹲點，任務日誌有標記。
-> end
# tipY
系統：下一步：到長河州府溫府一帶，暗中跟著帳房，任務日誌有標記。
-> end
# job
@if flag:_鐵01差事=雲若 -> wen
旁白：這一晚，你蹲在礦幫會館對面的茶棚裡。
! time +240
旁白：降龍幫的人來得很勤。一個叫劉武的刀客從側門進去，跟著出來的總是賀府的兩個護院。
旁白：那兩個人走路腳跟不沾地，是八品的底子。你把他們的長相記得清清楚楚。
史信：做得好。這兩張臉，你記住了，到時候用得上。
! flag 鐵衣派系差事=史信; call f2merit +30 盯礦幫會館; fav 史信 +10; exp 5h
-> moved
# wen
旁白：你遠遠跟著溫府的帳房，走遍了錢莊、當鋪和溫府的三道門。
! time +240
旁白：半路有兩個閒漢想湊近帳房，你先一步擋在巷口，他們看了你的腰牌，轉身就走。
雲若：溫府的前門、側門、後院，你都熟了？好。往後溫府有事，你不用等帖子。
! flag 鐵衣派系差事=雲若; call f2merit +30 護送溫府帳房; fav 雲若 +10; exp 5h
# moved
@if flag:_在青山=1 -> trans
! unflag _鐵01差事
-> end
# trans
系統：差事辦完，州府把你調進治安處。品級照舊，月俸加 2 兩。
! flag 鐵衣調州府; unflag _鐵01差事
`);

/* P2F鐵02 名冊上的同僚（P2E04e 第 1 天，最晚 P2E08 之前）　旗標：宋平=拿下|查清|放走|收錢 */
F2.N({id:'P2F鐵02',fac:'鐵衣司',name:'名冊上的同僚',pre:'P2E04d',gap:0,by:'P2E08',
 steps:()=>[{map:'巡查處大堂',npc:'林言',area:'長河州府・巡查處大堂'},{map:F2.pick('宋平宅','爛泥巷'),area:'長河州府・爛泥巷宋平家',when:'hour:18-5',whenText:'晚上'}],
 join:'鐵衣司成員',stances:['照名冊拿下','先用洞察查清','放他逃走','收錢放人'],start:'d_P2F鐵02',def:'flag 宋平=拿下',
 defText:'緝盜處捕快宋平以通敵論處，是史信的人照名冊拿下的。'});
DB.dialog('d_P2F鐵02',`
# start
! call f2chk
@if flag:步:P2F鐵02>=1 -> house
@if flag:巨靈門=擊殺 -> nolist
旁白：名冊抄本一份份發下來。緝盜處那一頁，有個名字：宋平——緝盜處的捕快，跟你同在州府鐵衣司當差。
-> lin
# nolist
旁白：賀東風死了，名冊沒找到。崔濤在偵訊室裡供出一串名字，其中一個是緝盜處的宋平。
# lin
林言：宋平跟我喝了十年的酒。他收過崔濤的銀子，替曾權的火油車開過城門，這些我都信。
林言：可他貪是貪，他不知道那是戎族的錢。……我不是要你徇私，我只求你先看清楚再動手。
旁白：宋平今晚在爛泥巷的家裡。
! call e5next P2F鐵02 1
-> end
# house
旁白：宋平家的門虛掩著。他正在收拾包袱，看見你，手停在半空。
宋平：……是你。名冊上有我，對吧？
? 照名冊拿下（功勞 20；林言會難過） -> take
? 用洞察看清楚他知道多少（功勞 10；林言會感激你） [sku:洞察] {call skUse 洞察} -> eye
? 叫他趁夜走（林言感激你；有三成機會被查到，降一級） -> free
? 他塞過來的二百兩，收下（有三成機會被查到，革職） -> money
# take
宋平：我不知道那是巨靈門的錢……我真的不知道。
! battle F2_宋平
@if flag:_勝=1 -> take2
旁白：宋平翻牆跑了，可沒跑出爛泥巷，就被巷口的捕快按住了。
# take2
旁白：宋平以通敵論處，押進州府大牢，秋後問斬。林言那天一個人去了酒樓。
! flag 宋平=拿下; call f2merit +20 拿下宋平; fav 林言 -10; exp 4h
-> end
# eye
系統：洞察：三日內，收過一個綢衫商人五十兩，替南郊一間倉庫的車開過一次城門；那商人叫曾權。
旁白：他只知道是走私，不知道車上是火油，更不知道錢從北邊來。
宋平：我認。革職、流放，都認。
旁白：宋平改判革職流放。林言沒說什麼，只是第二天在你桌上放了一壺酒。
! flag 宋平=查清; flag 曾權倉庫線索; call f2merit +10 查清宋平; fav 林言 +15; exp 5h
-> end
# free
旁白：你轉過身，看著牆。身後傳來後窗被推開的聲音。
! flag 宋平=放走; karma -10; fav 林言 +20; exp 3h; call e5roll _放走被查 0.3
@if flag:_放走被查=1 -> caught
-> end
# caught
旁白：巡查處的人第二天就查到，宋平是在你去過之後才跑的。
系統：照「收賄」論處，降一級。
! call f2down 鐵衣司
-> end
# money
旁白：銀票還帶著體溫。宋平鞠了個躬，從後門走了。
! flag 宋平=收錢; money +200000; karma -20; call e5roll _收錢被查 0.3
@if flag:_收錢被查=1 -> fire
-> end
# fire
! call f2fire 鐵衣司
`);

/* P2F鐵03 孫彪的交接帳（P2E06＝P2E04e 後第 2 天，最晚第 3 期第一個世界節點之前）
   旗標：孫彪帳=巡查處|抹平|史信|楚家補繳、人情:孫彪 */
F2.N({id:'P2F鐵03',fac:'鐵衣司',name:'孫彪的交接帳',pre:'P2E04e',gap:2,wait:1,
 where:{map:'治安處值房',npc:'史信',area:'長河州府・治安處值房'},join:'鐵衣司成員',stances:['交巡查處張鐵','替孫彪抹平','原封交給史信'],
 start:'d_P2F鐵03',def:'flag 孫彪帳=史信',defText:'史信自己清完了治安處一處的舊帳，有一本私帳收進了他的抽屜。'});
DB.dialog('d_P2F鐵03',`
# start
旁白：孫彪調任京都的公文貼出來了。治安處一處暫由史信代管。
史信：一處的舊帳亂得像一窩麻。你幫我清點，三天能清完最好。
! time +240
旁白：帳冊翻到第七本，夾層裡掉出一本薄薄的私帳。字是孫彪的。
旁白：這幾年各家商行、幫派給一處的「孝敬」，一筆一筆。楚家那筆最大。
旁白：你走出值房時，巡查處的張鐵正好在門口，笑著問你最近在忙什麼帳。
! call facContrib 鐵衣司 +20 清點一處舊帳; exp 5h
? 交給巡查處張鐵（張鐵好感 +20；孫彪會恨你） -> zhang
? 燒了，替孫彪抹平（孫彪欠你人情；壞事，有兩成機會被查到，扣貢獻 100） -> burn
? 原封交給史信（史信好感 +10） -> shi
? 先去問問楚華天 [?flag:P1E09=翻案｜flag:P1E09=救錢] -> chu
# zhang
張鐵：好，好。這本帳，我替朝廷收下了。
旁白：孫彪照樣調任，一點處分都沒有。只是他離開長河那天，在城門口回頭看了你很久。
! flag 孫彪帳=巡查處; camp 朝廷 +5; fav 張鐵 +20; fav 孫彪 -50
-> end
# burn
旁白：私帳在火盆裡捲成一團灰。你把灰撥散，什麼都沒留下。
旁白：幾天後，孫彪托人帶了一句話：「這份情，我記著。」
! flag 孫彪帳=抹平; call f2favor 孫彪; karma -20; call e5roll _抹平被查 0.2
@if flag:_抹平被查=1 -> burnc
-> end
# burnc
旁白：巡查處還是查到了火盆裡沒燒乾淨的一角。
! call facContrib 鐵衣司 -100 毀帳被查
-> end
# shi
史信：……嗯。這本帳，我先收著。
旁白：他拉開抽屜，把帳放進去，再也沒提過。
! flag 孫彪帳=史信; fav 史信 +10
-> end
# chu
楚華天：孫大人那筆？……楚家認。我們自己補繳一半，帳上就說是借款，還了。
旁白：張鐵收到楚家的銀子，不再追問。孫彪知道後，派人送來一壺好茶。
! flag 孫彪帳=楚家補繳; fav 楚華天 +10; fav 孫彪 +10
`);

/* ═══════════════════════ 苦覺寺 ═══════════════════════ */

/* P2F苦01 慧悟失蹤／慧悟回寺（P1E11 後第 1 天，最晚 P2E04e 之前）
   旗標：慧悟失蹤=告覺明|告明心|瞞下|抹痕|自首|慧東、明心留意、慧悟公審=作證|求情 */
F2.N({id:'P2F苦01',get name(){return G&&!F2.hwDead()?'慧悟回寺':'慧悟失蹤'},fac:'苦覺寺',pre:'P1E11',gap:1,by:'P2E04e',
 req:()=>F2.huiwu()!='勒索得逞'||Ev.isDone('P2E04d'),
 steps:()=>F2.hwDead()?[{map:'武僧堂練功場',npc:'覺忘',area:'苦覺山・武僧堂練功場'},{map:'赤金礦村',area:'赤金礦・礦工村'}]:[{map:'大雄寶殿',area:'苦覺山・大雄寶殿（戒律院審案）'}],
 join:'苦覺寺弟子',stances:['回報覺明','稟報講經堂明心','把線索壓下'],start:'d_P2F苦01',def:'flag 慧悟失蹤=慧東',
 defText:'慧東回寺把慧悟失蹤的事報給了覺明。'});
DB.dialog('d_P2F苦01',`
# start
! call f2chk
@if flag:_慧悟=放走 -> alive
@if flag:_慧悟=說服 -> alive
@if flag:_慧悟=勒索得逞 -> alive
@if flag:步:P2F苦01>=1 -> trail
旁白：慧悟帶著三個師兄弟下山，一夜沒回來。早課時他的蒲團空著。
覺忘：慧東，你和{姓}{師兄姐}去找。活要見人。
旁白：慧東是寺裡另一個玩家武僧，話不多，手上全是繭。
慧東：他們出寺前說要去赤金礦，找一個人「問點東西」。
! call e5next P2F苦01 1
-> end
# trail
旁白：赤金礦的礦工村。有人說半夜看見四個和尚摸進了監事宅那邊。
旁白：36 號礦洞口的碎石上，有拖行的痕跡，一路延伸進黑暗裡。
@if flag:_慧悟=玩家殺 -> self
慧東：……人多半是沒了。回去怎麼說？
? 回報覺明：慧悟是去找人後失蹤的（覺明好感 +20、功德 30；覺明會自己去查，這件事可能牽出巨靈門） -> jm
? 稟報講經堂明心（明心好感 +15） -> mx
? 把線索壓下，什麼都不說 -> hide
# jm
覺明：找誰？在哪？……好，貧僧自己去問。
旁白：覺明把棍子擱在膝上，坐了一夜沒動。
! flag 慧悟失蹤=告覺明; call facContrib 苦覺寺 +30 尋找慧悟; fav 覺明 +20; exp 4h
-> end
# mx
明心：家醜不可外揚。此事貧僧來處理，你不要再對旁人提起。
! flag 慧悟失蹤=告明心; flag 明心留意; fav 明心 +15; exp 4h
-> end
# hide
旁白：你什麼都沒說。可覺明還是從別的武僧那裡聽說了。
! flag 慧悟失蹤=瞞下; exp 3h
-> end
# self
旁白：你很清楚那天夜裡發生了什麼。慧悟是死在你手上的。
慧東：怎麼了？臉色不太好。
? 趁慧東不注意，把痕跡抹掉 [spi>=40] -> wipe
? 回寺向戒律院自首（面壁七天，功德扣五十） -> conf
? 什麼都不說 -> hide2
# wipe
旁白：你借著查看的名義，把礦洞口的拖痕和腳印一點點踩亂。慧東什麼都沒看出來。
! flag 慧悟失蹤=抹痕; exp 4h
-> end
# conf
旁白：戒律院的長老聽完，沉默了很久。
戒律院長老：夜襲在先，你是自衛。可殺生就是殺生。面壁七日，功德扣五十。
旁白：覺明聽說後，提著棍子在戒律院外站了一整天。
! flag 慧悟失蹤=自首; call facContrib 苦覺寺 -50 自首殺生; karma +10; exp 3h
-> end
# hide2
! flag 慧悟失蹤=瞞下; exp 3h
-> end
# alive
旁白：慧悟回寺了。戒律院要審他夜襲的事，派人把知情的你叫去作證。
旁白：大殿側廳裡，慧悟跪在蒲團上，頭垂得很低。
? 照實作證（功德 30） -> wit
? 替他求情（慧悟好感 +20） -> plea
# wit
戒律院長老：夜襲同道，逼人交出功法，罪證確鑿。面壁十五日。
! flag 慧悟公審=作證; call facContrib 苦覺寺 +30 公審作證; exp 4h
-> end
# plea
旁白：你說他是一時糊塗，人也沒傷到。長老看了慧悟一眼，罰得輕了些。
慧悟：……多謝。這份情，我記住了。
! flag 慧悟公審=求情; fav 慧悟 +20; exp 4h
`);

/* P2F苦02 十個名額：報名（P1E11 後第 3 天起；報名截止＝比試當天）　旗標：苦覺報名、苦覺派系=武僧堂|講經堂|無 */
F2.N({id:'P2F苦02',fac:'苦覺寺',name:'十個名額：報名',pre:'P1E11',gap:3,wait:1,elig:'!flag:覺明=死',
 until:()=>{const d=F2.dday('P2E04e');return d!=null&&G.cal.day>=d+1||Ev.isDone('P2E08')},
 where:{map:'武僧堂練功場',npc:'覺忘',area:'苦覺山・武僧堂練功場'},join:'苦覺寺弟子，功德 50 以上',stances:['掛武僧堂的名','掛講經堂的名','不掛名'],
 start:'d_P2F苦02',def:'flag 苦覺派系=未報名',defText:'苦覺寺的名額比試報名截止了，你沒有報名。',autoText:'你殺了覺明，苦覺寺的名額與你無關。'});
DB.hook('f2kujueGong',()=>{World.set('_功德',Fac.contrib('苦覺寺'))});
DB.dialog('d_P2F苦02',`
# start
! call f2kujueGong
旁白：練功場邊上貼了一張紅紙：朝廷分給苦覺寺水麒麟洞名額十個，州府那件大案結案後隔天比試定人選。
@if facc:苦覺寺<50 -> poor
覺忘：要報名？比試分三項：木人巷計時、擂台三場、功德排名。前十拿名額；拿第一的，免功德門檻學苦覺心經，還在外院的升進武僧堂。
覺忘：方丈不管事，名額怎麼分，我和講經堂各推一批人。你要掛誰的名，現在說。
? 掛武僧堂的名（覺忘舉薦：擂台輸一場可以重來） -> wu
? 掛講經堂的名（明心舉薦，送五瓶金瘡藥） -> jing
? 不掛名，憑自己本事 -> self
# poor
覺忘：功德不到五十，名字寫上去也是給人笑。先去攢夠了再來。
系統：報名條件：功德 50（目前 {flag:_功德}）。
! call f2stay P2F苦02
-> end
# wu
覺忘：好。武僧堂的人，擂台上別給我丟臉。
! flag 苦覺派系=武僧堂; flag 苦覺報名; fav 覺忘 +15
-> fin
# jing
旁白：當天晚上，明心差小沙彌送來一瓶藥，附了一張字條。
明心（字條）：比試前用。洞裡若見了什麼稀奇事，回來講給貧僧聽。
! flag 苦覺派系=講經堂; flag 苦覺報名; fav 明心 +15; item jcy +5
-> fin
# self
旁白：你在紅紙上寫下自己的名字，底下沒有任何人的舉薦。
! flag 苦覺派系=無; flag 苦覺報名
# fin
系統：比試在巨靈門案結案隔天，地點武僧堂練功場。
`);

/* P2F苦02b 十個名額：比試（P2E04e 結案後隔天：wait:1，gap:5 是小說參考日；最晚 P2E08 之前。紅紙原本寫「第五日」，2026-12-07 照共通規則「不寫死天數」改成隔天）　旗標：苦覺名額=1|讓出、苦覺比試第一 */
F2.N({id:'P2F苦02b',fac:'苦覺寺',name:'十個名額：比試',pre:'P2E04e',gap:5,wait:1,by:'P2E08',elig:'flag:苦覺報名',
 where:{map:'武僧堂練功場',npc:'覺忘',area:'苦覺山・武僧堂練功場'},when:'hour:6-18',whenText:'白天',join:'已報名的苦覺寺弟子',stances:['出戰','贏了讓給師兄弟'],
 start:'d_P2F苦02b',def:'flag 苦覺名額=0',defText:'苦覺寺十個水麒麟洞名額照排名給了武僧，慧東在其中。',autoText:'苦覺寺十個水麒麟洞名額照排名給了武僧，慧東在其中。'});
DB.dialog('d_P2F苦02b',`
# start
旁白：練功場四周站滿了人。覺忘、明心分坐兩邊，誰也不看誰。
旁白：第一項，木人巷計時。
@if agi>=40 -> fast
旁白：木人一個接一個掄過來，你硬吃了幾下，總算衝到了巷尾。成績中等。
! hp -15%
-> ring
# fast
旁白：你在木人之間穿過去，衣角都沒被碰到。計時的沙彌愣了一下才敲鑼。
# ring
! call f2kujueFight
@if flag:_擂台勝=3 -> top
@if flag:_擂台勝=2 -> ok
旁白：三場擂台只贏了 {flag:_擂台勝} 場，再加上功德，名次排在十名以外。
慧東（拍拍你的肩）：洞裡我替你多看兩眼。
! flag 苦覺名額=0; exp 4h
-> end
# ok
旁白：擂台贏了兩場，加上功德排名，你排進了前十。
-> give
# top
@if flag:_重來=1 -> ok2
旁白：三戰全勝。覺忘當場站了起來。
覺忘：比試第一。好！
! flag 苦覺比試第一
-> give
# ok2
旁白：三場都贏了，只是有一場是重來的。排名第二，第一是慧東。
# give
旁白：排在你後面一名的，是苦竹村出身的師弟，眼巴巴望著那張名單。
? 收下名額 -> keep
? 把名額讓給後面的師弟（功德 50；讓了就下不了水麒麟洞） -> yield
# keep
! flag 苦覺名額; call f2quota 苦覺寺 名額比試; exp 6h
@if flag:苦覺比試第一 -> first
-> end
# yield
師弟：……{師兄姐}，這、這怎麼使得！
覺忘：讓得好。佛門的名額，不是拿來搶的。
! flag 苦覺名額=讓出; call facContrib 苦覺寺 +50 讓出名額; fav 慧遠 +20; exp 6h
@if flag:苦覺比試第一 -> first
-> end
# first
系統：比試第一名：免功德門檻，可以直接學苦覺心經。
@if art:苦覺心經 -> first2
! art 苦覺心經
# first2
@if facr:苦覺寺=1 -> promo
-> end
# promo
覺忘：還在外院？明天搬去武僧堂。
! call facRank 苦覺寺 2
`);

/* P2F苦03 覺明的去留（P2E05 結算後，最晚第 3 期第一個世界節點之前）
   旗標：苦覺保釋文書、覺明口供、慧悟遺骨、覺明陪練（依 覺明= 換版本） */
F2.N({id:'P2F苦03',fac:'苦覺寺',name:'覺明的去留',pre:'P2E04e',gap:1,elig:'!flag:覺明=死',
 req:()=>Ev.isDone('P2E05')||G.cal.day>=(F2.dday('P2E04e')||0)+1,
 steps:()=>{const j=F2.jueming();if(j=='下獄')return[{map:'大雄寶殿',area:'苦覺山・大雄寶殿（方丈室外）'},{map:'州府大牢',area:'長河州府・州府大牢'}];
  if(j=='理虧')return[{map:'武僧堂練功場',area:'苦覺山・武僧堂練功場'},{map:'赤金36號礦洞',area:'赤金礦・36 號礦洞'}];
  if(j=='賠錢')return[{map:'大雄寶殿',area:'苦覺山・大雄寶殿'}];return[{map:'武僧堂練功場',npc:'覺明',area:'苦覺山・武僧堂練功場'}]},
 join:'苦覺寺弟子',stances:['遞保釋文書','探監問話','不管'],start:'d_P2F苦03',def:'flag 覺明去留=預設',
 defText:'覺明的事，苦覺寺沒有再派人過問。',autoText:'覺明死了。殺他的人是你，苦覺寺不會讓你碰他的後事。'});
DB.dialog('d_P2F苦03',`
# start
! call f2chk
@if flag:_覺明=下獄 -> jail
@if flag:_覺明=理虧 -> bone
@if flag:_覺明=賠錢 -> rite
旁白：覺明沒有下山。巨靈門案鬧得滿城風雨，他整天在練功場上打木人。
覺明：你，過來。陪我練。
覺明：每天一個時辰，我看著你練。練到這一期結束，你手上的功夫會不一樣。
! flag 覺明陪練; call facContrib 苦覺寺 +30 陪覺明練功; fav 覺明 +10; exp 4h
系統：之後每天可以在武僧堂練功場「陪覺明練功」一個時辰，武技熟練度 ×1.3。
-> end
# jail
@if flag:步:P2F苦03>=1 -> cell
知客僧：方丈的意思：覺明是寺裡的人，關在州府大牢裡不成樣子。你下山一趟，看能不能把他弄出來。
知客僧：寺裡出一千兩，文書你去跑。
! call e5next P2F苦03 1
-> end
# cell
旁白：州府大牢。覺明的臉還腫著，坐在牢房角落，背挺得筆直。
旁白：獄卒說，史信大人交代過：「雲紋那邊的事了了再說。」
? 遞保釋文書 [?!flag:苦覺保釋文書] -> bail
? 探監問話 [?!flag:覺明口供] -> ask
? 就這樣吧，回寺 -> done
# bail
旁白：一千兩的保釋文書遞上去了。書吏收下，說要等上頭審。
旁白：看這架勢，覺明這一期是出不來了。可文書在案，總有用上的一天。
! flag 苦覺保釋文書; call facContrib 苦覺寺 +80 遞保釋文書; fav 覺明 +30; exp 4h
-> cell
# ask
覺明：那天跑來跟我說慧悟失蹤的，是個玩家武僧。
@if flag:慧悟失蹤=告覺明 -> ask2
覺明：那人事前常往講經堂跑。……我當時氣昏了頭，沒細想。
! flag 覺明口供; exp 2h
-> cell
# ask2
覺明：不是你，是另一個。那人那陣子老往講經堂跑，跑完就來找我說三道四。
! flag 覺明口供; exp 2h
-> cell
# done
旁白：你離開大牢時，覺明在身後說了一句：「替我給慧悟上炷香。」
旁白：（覺明的事，你就管到這裡為止了。）
-> end
# bone
@if flag:步:P2F苦03>=1 -> cave
旁白：覺明被覺忘罰面壁。你去送飯時，他把碗推開。
覺明：慧悟還在 36 號礦洞深處。我出不去，你替我把他背回來，火化了。
! call e5next P2F苦03 1
-> end
# cave
@if flag:_苦03敗>=2 -> bhelp
旁白：36 號礦洞越往下越熱。第三層的岩壁上爬滿了礦蟲。
! battle F2_遺骨
@if flag:_勝=1 -> bone2
旁白：礦蟲太多。你退回上一層喘口氣，得再下去一次。
! call dAdd _苦03敗 1
! call f2stay P2F苦03
-> end
# bhelp
旁白：下了兩回都被礦蟲逼回來。這一回，你去武僧堂找了三個師兄弟，舉著火把一起下去。
旁白：火把一照，礦蟲退進了岩縫。你們在第三層一路燒過去。
! call facContrib 苦覺寺 -20 請師兄弟幫忙; unflag _苦03敗
-> bone2
# bone2
旁白：在最深處的一道石縫裡，你找到了慧悟。你用僧袍把遺骨包好，一步一步背了出來。
覺明：……好孩子。
! flag 慧悟遺骨; call facContrib 苦覺寺 +80 背回慧悟遺骨; fav 覺明 +40; exp 6h
-> end
# rite
旁白：慧悟的屍首交回來了。覺明在大殿替他辦法事，你跪在旁邊陪了一整天。
! time +480; flag 覺明去留=法事; call facContrib 苦覺寺 +30 陪覺明辦法事; fav 覺明 +20; exp 4h
`);

/* ═══════════════════════ 山河宗 ═══════════════════════ */

/* P2F山01 帳本的回聲（P1E11 後第 1 天；勒索版第 3 天夜裡；最晚 P2E04a 之前）
   旗標：山河帳本線=跟蹤|作證|殺手|對帳|運金|自首、曲衡被擒、曲衡起疑 */
F2.N({id:'P2F山01',fac:'山河宗',pre:'P1E11',get gap(){return G&&F2.F('P1E05')!='楊志文'&&F2.F('何秋白帳本')=='勒索'?3:1},wait:1,by:'P2E04a',
 get name(){if(!G)return'帳本的回聲';return F2.F('P1E05')=='楊志文'?'滅口的前夜':'帳本的回聲'},
 steps:()=>{const b=F2.F('何秋白帳本');if(F2.F('P1E05')=='楊志文')return[{map:'赤金礦',area:'赤金礦・收礦廣場'}];
  if(b=='交徐青')return[{map:'赤金礦',npc:'徐青',area:'赤金礦・收礦廣場'},{map:'州府礦幫會館前',area:'長河州府・礦幫會館後巷',when:'hour:18-5',whenText:'晚上'}];
  if(b=='交鐵衣司')return[{map:'山河宗主峰',area:'山河宗・宗主殿前'}];
  if(b=='勒索')return[{area:'你的落腳處',when:'hour:20-5',whenText:'夜裡'}];
  return[{map:'山河宗礦業帳房',npc:'王敬',area:'山河宗・礦業帳房'}]},
 join:'山河宗弟子',start:'d_P2F山01',def:'flag 山河帳本線=預設',defText:'何秋白那邊風平浪靜，像什麼事都沒有。'});
DB.dialog('d_P2F山01',`
# start
! call f2chk
@if flag:P1E05=楊志文 -> yang
@if flag:_帳本=交徐青 -> xu
@if flag:_帳本=交鐵衣司 -> iron
@if flag:_帳本=勒索 -> killer
-> audit
# xu
@if flag:步:P2F山01>=1 -> tail
徐青：那本戎文帳本，我和紅英師叔商量過了。何師叔動不得，他的人動得。
徐青：曲衡，何師叔的親傳弟子，八品。這幾天他常往州府跑。你跟著他，看他見了誰。
! call e5next P2F山01 1
-> end
# tail
@if flag:_軍令敗=1 -> tailfight
-> tail2
# tailfight
旁白：剛進會館後巷，兩個面生的漢子就攔住了你。他們腰上掛的，是赤金礦的腰牌。
! battle F2_暗樁
# tail2
@if agi>=40 -> seen
@if spi>=30 -> seen
@if flag:_山01跟丟>=2 -> bribe
! call dAdd _山01跟丟 1
旁白：曲衡在巷子裡拐了三個彎，你跟丟了。晚上再來會館後巷守著吧。
! call f2stay P2F山01
-> end
# bribe
旁白：跟丟了兩回，你換了個辦法：塞給會館後門看燈的小廝二兩銀子，讓他盯著曲衡進了哪個門。
旁白：小廝回話：曲衡在後巷最暗的那盞燈底下，和一個佩刀的漢子說了一刻鐘的話，懷裡多了一封信。
旁白：那漢子是降龍幫的供奉，「狂刀」劉武。
徐青：劉武……降龍幫……好。雖然繞了點路，總算摸到了。到時候該抓誰，你就給我指誰。
! money -2000; flag 山河帳本線=跟蹤; flag 曲衡露面; call facContrib 山河宗 +30 跟蹤曲衡; fav 徐青 +5; exp 4h
-> end
# seen
旁白：會館後巷最暗的那盞燈底下，曲衡和一個佩刀的漢子低聲說話。
旁白：那漢子是降龍幫的供奉，「狂刀」劉武。兩人說完各自走開，曲衡懷裡多了一封信。
徐青：劉武……降龍幫……好。這件事你辦得乾淨。到時候該抓誰，你就給我指誰。
! flag 山河帳本線=跟蹤; flag 曲衡露面; call facContrib 山河宗 +50 跟蹤曲衡; fav 徐青 +10; exp 5h
-> end
# iron
雲若（托人捎來的信）：戎文帳本收到了，鐵衣司這邊記你一功。
! call f2merit +30 交出戎文帳本
旁白：信才收好，曲衡就在宗主殿前攔住了你。
曲衡：{師兄姐}，何師叔書房裡少了一樣東西。你那陣子常在書房附近走動，可曾看見什麼人？
? 「我也聽說了，那天看見一個外門弟子鬼鬼祟祟的。」 [spi>=25] -> lie
? 「沒看見。」 -> plain
# lie
曲衡：……是嗎？多謝{師兄姐}。
旁白：他信了。至少臉上是信了。
! flag 山河帳本線=作證; exp 5h
-> end
# plain
曲衡：沒看見啊……那就好。
旁白：他笑著走了。那個笑，你很熟悉，何秋白也是這樣笑的。
! flag 山河帳本線=作證; flag 曲衡起疑; exp 4h
-> end
# killer
旁白：半夜，窗紙上映出三條人影。門閂被刀尖輕輕挑開。
曲衡：{師兄姐}，何師叔問你好。那本帳，你拿去換的兩百兩，花完了嗎？
! battle F2_曲衡夜襲
@if flag:_勝=1 -> kwin
旁白：你被砍倒在路邊，醒來時天已經亮了。傷口不深，血卻流了一地，渾身使不上力。
! flag 山河帳本線=殺手; hp -80%; exp 3h
-> end
# kwin
旁白：曲衡被你按在地上。從他懷裡搜出一塊黑鐵令牌，一面刻著巨人，一面是戎文。
! flag 山河帳本線=殺手; flag 曲衡被擒; item 巨靈門令牌; exp 6h
? 把曲衡和令牌交給鐵衣司 -> kiron
? 先押回宗門交給徐青 -> kxu
# kiron
旁白：鐵衣司的人看見令牌，臉色都變了。
! item 巨靈門令牌 -1; call f2merit +30 擒獲曲衡交出令牌; camp 朝廷 +5
-> end
# kxu
徐青：令牌我先收著。曲衡關進後山石牢，等鐵衣司來要人。
! item 巨靈門令牌 -1; call facContrib 山河宗 +30 擒獲曲衡; fav 徐青 +10
-> end
# audit
徐青（托王敬傳話）：礦業帳房的帳，你幫我核一遍。赤金的出貨和入庫，一斤一斤對。
! time +240
@if flag:_軍令敗=1 -> afight
-> audit2
# afight
旁白：你核到一半，帳房外來了兩個楊志文的人，說帳房夜裡不准留人。話沒說兩句就動了手。
! battle F2_暗樁
# audit2
旁白：對到第三本，數目開始對不上了。每個月都差一點，加起來是好幾千斤。
王敬：差的這些……運單上寫的是「北」。
! flag 山河帳本線=對帳; call facContrib 山河宗 +30 核對礦業帳; exp 4h
-> end
# yang
楊志文：火晶岩礦區有一批赤金，今晚要運出去。你幫我押一趟，以前的事，我們一筆勾銷。
旁白：他說得輕描淡寫。可你知道，這批赤金一出礦區，就是往北走的。
? 照辦（幫他運私貨；壞事。事情爆了你也脫不了身，可能被逐出山河宗，或被通緝） -> ydo
? 去找徐青自首（扣貢獻 200，宗門保你） -> yconf
# ydo
! time +360
旁白：天亮前，最後一車赤金過了北邊的關卡。押車的人說的都是北方話。
! flag 山河帳本線=運金; flag 楊志文同黨; karma -50; camp 戎族 +5; exp 3h
旁白：（你沒去找徐青自首。從這一刻起，楊志文的事也算你一份。）
-> end
# yconf
徐青：你幫過楊志文？……好，你肯說，宗門就保你。
徐青：門規照罰：貢獻扣兩百。往後楊志文再找你，一個字都別應。
! flag 山河帳本線=自首; flag 山河自首; call facContrib 山河宗 -200 自首; exp 3h
`);

/* P2F山02 搜山之日（P2E04e 第 2 天，最晚跟著 P2E04e 第 3 天抓捕期結束）
   旗標：搜山=堵截|勸交|私搜|放走|自首|逃|預設、搜山密信=交出|私留 */
F2.N({id:'P2F山02',fac:'山河宗',name:'搜山之日',pre:'P2E04d',gap:1,
 until:()=>{const d=F2.dday('P2E04d');return d!=null&&G.cal.day>d+2},
 where:{map:'山河宗宗主殿',npc:'梁嶽',area:'山河宗・宗主殿'},join:'山河宗弟子',stances:['堵後山','勸梁嶽交人','趁亂搜何秋白書房','放曲衡走'],
 start:'d_P2F山02',def:'flag 搜山=預設',defText:'鐵衣司上山拿人，徐青在後山攔下了曲衡，梁嶽交出了何秋白。何秋白供出楊志文和三十多個名字。'});
DB.dialog('d_P2F山02',`
# start
! call f2chk
@if flag:P1E05=楊志文,!flag:山河自首 -> me
@if flag:_楊凌死=1 -> yd
旁白：鐵衣司上山要人。來的只有一個人，站在宗主殿外，說要帶何秋白走。
-> scene
# yd
旁白：雲若帶著兩名鐵衣上山，站在宗主殿外，說要帶何秋白走。
# scene
旁白：梁嶽在殿裡慢慢喝茶，說宗門的事要議一議。紅英和徐青站在殿下，主張交人。
旁白：有個外門弟子跑來報信：曲衡帶著兩個師弟，正往後山金剛竹林去，車上是何秋白的家眷，還有一口箱子。
@if flag:山河帳本線=跟蹤 -> know
-> pick
# know
旁白：你跟蹤過曲衡，他那條路你閉著眼都能走。
# pick
? 去後山堵曲衡（要打一場） -> block
? 進殿勸梁嶽交人 [spi>=30｜fav:梁嶽>=30] -> talk
? 趁亂去何秋白書房搜一搜 -> search
? 去後山，放曲衡走（壞事） -> letgo
# block
@if flag:曲衡被擒 -> block2
! battle F2_堵後山
@if flag:_勝=1 -> bwin
旁白：曲衡帶著家眷鑽進竹林深處。好在帳冊箱子太重，被他丟在了路邊。
! flag 搜山=堵截; call facContrib 山河宗 +50 堵後山; fav 紅英 +5; exp 4h
-> end
# bwin
旁白：曲衡的刀斷在你手裡。家眷和那口箱子都截下了，箱子裡是何秋白的帳冊。
紅英：好！這才是山河宗的刀。
! flag 搜山=堵截; flag 搜山帳冊; call facContrib 山河宗 +100 堵截曲衡; fav 紅英 +15; call f2merit +20 搜山協查; exp 6h
-> end
# block2
旁白：曲衡已經在石牢裡了。帶車的只剩兩個九品師弟。
! battle F2_堵師弟
旁白：兩個師弟被你攔下，家眷和箱子都截回來了。
! flag 搜山=堵截; flag 搜山帳冊; call facContrib 山河宗 +50 堵截師弟; fav 紅英 +8; call f2merit +10 搜山協查; exp 4h
-> end
# talk
旁白：你進殿，把外面的情形一五一十說了：人在殿外等，後山有人跑，拖下去，山河宗就成了窩藏。
梁嶽：……罷了。何秋白，你自己出去吧。
旁白：何秋白出殿時沒有回頭。宗門裡沒有一個人受傷。
! flag 搜山=勸交; fav 梁嶽 +15; call facContrib 山河宗 +30 勸宗主交人; exp 5h
-> end
# search
旁白：書房裡沒有人。你撬開書桌底下的暗格，裡面是一封戎文密信，和一疊銀票，三百兩。
? 當場交給鐵衣司（功勞 20、貢獻 30） -> s_hand
? 銀票和密信都揣進懷裡（三百兩；壞事） -> s_keep
# s_hand
! flag 搜山=私搜; flag 搜山密信=交出; call f2merit +20 搜出戎文密信; call facContrib 山河宗 +30 搜書房; exp 4h
-> end
# s_keep
旁白：你把東西揣進懷裡，從書房後窗翻了出去。
! flag 搜山=私搜; flag 搜山密信=私留; item 戎文密信; money +300000; karma -20; exp 3h
系統：密信之後可以交到長河州府治安處值房，但功勞減半。
-> end
# letgo
曲衡：……{師兄姐}？
旁白：你讓開了路。曲衡愣了一下，抱拳，帶著人消失在竹林裡。聽說他走的是往北的那條路。
! flag 搜山=放走; karma -30; camp 戎族 +5; exp 3h
-> end
# me
旁白：鐵衣司上山拿人。何秋白在殿上開口，一個名字一個名字地念。念到第十七個，是你。
旁白：殿上所有人都轉過頭來看你。梁嶽坐在上首，連眼皮都沒抬。
? 認罪，自首（逐出山河宗，念你自首不收押） -> m_conf
? 求梁嶽保你（看他的臉色，多半沒用） -> m_plea
? 拔刀衝出去（等於背叛山河宗，被鐵衣司通緝） -> m_run
# m_plea
梁嶽：保你？拿什麼保？山河宗今天要是保了你，明天就是窩藏戎族的宗門。
! fav 梁嶽 -20
-> me2
# me2
? 認罪，自首（逐出山河宗，念你自首不收押） -> m_conf
? 拔刀衝出去（等於背叛山河宗，被鐵衣司通緝） -> m_run
# m_conf
旁白：你被逐出山河宗。鐵衣司的人把你帶到殿外問了一個時辰的話，錄完口供、畫了押，念你自首，沒有收押。
! flag 搜山=自首; time +120; call facLeave 山河宗
-> end
# m_run
! battle F_山河追捕
旁白：你衝出了山門。從今天起，鐵衣司的黑榜上多了你的畫像，賞金八百兩。
! flag 搜山=逃; bounty crime 鐵衣; call facBetray 山河宗 通敵拒捕
`);

/* P2F山03 宗主殿議事（P2E04e 後第 3 天，最晚 P2E08 之前）　旗標：山河執事=徐青|玩家|梁嶽、山河名額、赤金礦歸屬=徐青|宗門 */
F2.N({id:'P2F山03',fac:'山河宗',name:'宗主殿議事',pre:'P2E04e',gap:3,wait:1,by:'P2E08',
 where:{map:'山河宗宗主殿',npc:'梁嶽',area:'山河宗・宗主殿'},join:'山河宗弟子',stances:['推徐青','自己爭執事','附和梁嶽'],
 start:'d_P2F山03',def:'flag 山河執事=徐青',defText:'山河宗議事：徐青接了執事，六個水麒麟洞名額給了內門弟子。'});
DB.dialog('d_P2F山03',`
# start
! call f2chk
旁白：何秋白、楊志文都落網了。山河宗空出一個執事的位子，楊志文在赤金礦那一份也要重分。
梁嶽：還有一件事：朝廷分給山河宗六個水麒麟洞名額。照貢獻排，貢獻滿三百的才排得上。
梁嶽：先議執事。誰來坐何秋白那張椅子？
! call facContrib 山河宗 +30 參加議事
? 推徐青 -> xu
? 我自己來坐 [facr:山河宗>=1,facc:山河宗>=800,flag:搜山=堵截｜facr:山河宗>=1,facc:山河宗>=800,flag:搜山=勸交] -> me
? 附和宗主，讓宗主的人接 -> liang
# xu
紅英：徐青。他守了赤金礦這麼久，這個位子他坐得穩。
徐青：……我盡力。{師兄姐}，這份情我記著。
! flag 山河執事=徐青; fav 徐青 +15; call f2up 山河宗 3 100
-> mine
# me
旁白：你站了出來。殿上安靜了一瞬。
梁嶽：堵後山、勸交人，都是你。貢獻也夠。……好，就你。
徐青（低聲）：恭喜。
! flag 山河執事=玩家; fav 徐青 -10; call facRank 山河宗 4
-> mine
# liang
梁嶽：還是自己人辦事放心。
! flag 山河執事=梁嶽; fav 梁嶽 +20; fav 紅英 -10
# mine
@if flag:_軍令敗=1 -> chijin
-> quota
# chijin
梁嶽：再議一件：赤金礦往後歸誰管？
? 歸徐青，紅英一系管 {flag 赤金礦歸屬=徐青; fav 徐青 +10} -> quota
? 歸宗門直管 {flag 赤金礦歸屬=宗門; fav 梁嶽 +10} -> quota
# quota
@if facr:山河宗>=1,facc:山河宗>=300 -> got
旁白：名額照貢獻排下來，六個名字裡沒有你。
@if fac:礦幫 -> alt
旁白：散會時徐青提了一句：礦幫那邊也有名額，替梁宗主辦事也能拿。
! exp 4h
-> end
# alt
旁白：你還是礦幫的人。礦幫那八個名額，或許還有機會。
! exp 4h
-> end
# got
旁白：名額照貢獻排下來，你的名字排在六個裡面。
! flag 山河名額; call f2quota 山河宗 宗門貢獻排名; exp 5h
`);

/* P2F山04 楊志文的私窖（P2E10 完成當天，最晚第 3 期第一個世界節點之前）　旗標：楊志文私窖=上交|充公|私吞 */
F2.N({id:'P2F山04',fac:'山河宗',name:'楊志文的私窖',pre:'P2E10',gap:0,
 steps:()=>[{map:'赤金礦',npc:'徐青',area:'赤金礦・收礦廣場',when:'hour:8-18',whenText:'白天（徐青在礦上）'},{map:F2.pick('楊志文私窖','qs3'),area:'火晶岩礦區・礦脈東段的廢礦洞'}],
 join:'山河宗弟子',stances:['全數上交宗門','報鐵衣司充公','私吞一成'],start:'d_P2F山04',def:'flag 楊志文私窖=徐青起出'});
DB.dialog('d_P2F山04',`
# start
! call f2chk
@if flag:步:P2F山04>=1 -> cave
徐青：何秋白的供詞裡說，楊志文在火晶岩礦區藏了一批赤金，原本要運去北方。
徐青：鐵衣司的人都去雲紋了，這批東西宗門自己起。礦脈東段有個封掉的廢洞，就是那裡。
! call e5next P2F山04 1
-> end
# cave
@if flag:_山04敗>=2 -> help
旁白：廢洞口的封石被人挪過。往下三層，越走越悶，礦壁上爬滿了礦蟲。
! battle F2_私窖蟲
@if flag:_勝=1 -> deep
旁白：礦蟲把你逼回了洞口。整頓一下再下去。
! call dAdd _山04敗 1
! call f2stay P2F山04
-> end
# deep
旁白：最深一層用木板隔出一個窖。窖口坐著看守。
@if flag:_軍令敗=1 -> rong
! battle F2_私窖樁
@if flag:_勝=1 -> gold
旁白：你被看守打退了回來。
! call dAdd _山04敗 1
! call f2stay P2F山04
-> end
# rong
旁白：看守說的是北方話。三個人，刀都是戎族的樣式。
! battle F2_私窖戎
@if flag:_勝=1 -> gold
旁白：你被看守打退了回來。
! call dAdd _山04敗 1
! call f2stay P2F山04
-> end
# help
旁白：下了兩回都沒能走到底。你回宗門求援，徐青撥了五個刀衛跟你下去。
旁白：人多刀快，礦蟲和窖口的看守都沒撐多久。
! unflag _山04敗; fav 徐青 -5
-> gold
# gold
@if flag:_軍令敗=1 -> gold2
旁白：窖裡碼著一箱箱赤金，點一點，五百斤。
-> pick
# gold2
旁白：窖裡的赤金堆到了頂，點一點，兩千斤。
# pick
? 全數上交宗門（記貢獻） -> up
? 報鐵衣司，充公（謝銀五百兩；梁宗主會不高興） -> iron
? 私下留八十斤（壞事；有三成機會被查到，扣貢獻 300） -> keep
# up
@if flag:_軍令敗=1 -> up2
徐青：五百斤，一斤不少。好。
! flag 楊志文私窖=上交; call facContrib 山河宗 +200 起出楊志文私窖; fav 徐青 +10; exp 6h
-> end
# up2
徐青：兩千斤……楊志文這些年，到底往北邊送了多少？
! flag 楊志文私窖=上交; call facContrib 山河宗 +400 起出楊志文私窖; fav 徐青 +10; exp 6h
-> end
# iron
旁白：鐵衣司留守的書吏驗過赤金，寫了充公的文書，給了你五百兩謝銀。
梁嶽（後來聽說）：胳膊往外拐。
! flag 楊志文私窖=充公; camp 朝廷 +5; money +500000; fav 梁嶽 -10; exp 6h
-> end
# keep
旁白：你從箱子裡挑了八十斤，藏進自己的包袱。
! flag 楊志文私窖=私吞; item ore2 +800; karma -20; call facContrib 山河宗 +100 起出私窖; exp 5h; call e5roll _私吞被查 0.3
@if flag:_私吞被查=1 -> caught
-> end
# caught
徐青：數目不對。你自己說，還是我去查？
系統：吃裡扒外，貢獻 −300（第一次不逐出）。
! call facContrib 山河宗 -300 私吞赤金
`);

/* ═══════════════════════ 礦幫 ═══════════════════════ */

/* P2F礦01 名額差事（P1E11 後第 3 天，最晚 P2E08 之前）　旗標：礦幫名額=梁嶽|綿正東、綿正東舊圖、礦幫名額差事=等賀系|失手 */
F2.N({id:'P2F礦01',fac:'礦幫',name:'名額差事',pre:'P1E11',gap:3,wait:1,by:'P2E08',
 steps:()=>{const c=F2.F('_礦01差事');const s1=c=='梁嶽'?{map:'州府官道二',area:'青山城往長河州府的官道'}:{map:'礦股帳房',area:'會館街・礦股帳房（舊檔庫）'};return[{map:'會館執事院',npc:'會館執事',area:'會館街・執事院'},s1]},
 join:'礦幫成員',stances:['替梁嶽押車','替綿正東翻舊檔','等賀系名額重分'],start:'d_P2F礦01',def:'flag 礦幫名額差事=預設',
 defText:'礦幫的八個水麒麟洞名額給了各系的礦頭。'});
DB.dialog('d_P2F礦01',`
# start
@if flag:步:P2F礦01>=1 -> job
會館執事：朝廷給了礦幫八個名額。梁宗主那一系三個，綿正東那一系三個，賀長老那一系兩個。
會館執事：想拿？替其中一位辦件事。梁宗主要人押一車赤金，從青山城運到州府會館，得在這幾天辦完。綿正東要人去舊檔庫翻點老東西。
? 替梁嶽押車（路上不太平，要有打一場的準備） [?!node:P2E04a] {flag _礦01差事=梁嶽} -> go
? 替綿正東翻舊檔 {flag _礦01差事=綿正東} -> go
? 先不急，等等看 -> wait
# wait
會館執事：等？賀長老那兩個名額，可不是誰都能分。
! flag 礦幫名額差事=等賀系; unflag _礦01差事
旁白：（梁宗主和綿正東那兩系的名額，不會再留給你了。）
-> end
# go
! call e5next P2F礦01 1
-> end
# job
@if flag:_礦01差事=綿正東 -> mian
@if node:P2E04a -> late
旁白：一車赤金，兩匹騾子。走到官道一半，路邊林子裡竄出四個蒙面人。
礦賊：車留下，人滾！
! battle F2_押車
@if flag:_勝=1 -> lwin
旁白：車被劫走了。梁宗主那一系的名額，沒你的份了。
! flag 礦幫名額差事=失手; unflag _礦01差事; exp 2h
-> end
# late
旁白：會館早就另派人把車押走了。這趟差事，你來晚了。
! flag 礦幫名額差事=失手; unflag _礦01差事
-> end
# lwin
旁白：「礦賊」倒了三個，剩下一個趴在地上。他手腕上紋著一條龍，降龍幫的人。
? 綁了交給鐵衣司 -> lcatch
? 踢開他，趕路要緊 -> lgo
# lcatch
! call f2merit +10 押車擒獲活口
# lgo
旁白：赤金一斤不少地送進了州府會館。
梁嶽（托人帶話）：辦得好。名額有你一個。
! flag 礦幫名額=梁嶽; call f2share 1; call f2quota 礦幫 梁嶽系; fav 梁嶽 +10; call facContrib 礦幫 +20 押車; unflag _礦01差事; exp 5h
-> end
# mian
旁白：舊檔庫的灰有一指厚。你翻了大半天，終於找到一本八十年前的冊子：「天元河老礦洞開採記」。
! time +180
旁白：冊子裡夾著一塊老礦樣，黑裡透青。要對上冊子裡的礦脈圖，得看出礦樣是從哪一層挖出來的。
@if skill:勘脈 -> mok
@if spi>=30 -> mok
@if flag:_礦01看樣>=2 -> mhelp
! call dAdd _礦01看樣 1
旁白：你看了半天，看不出名堂。也許該換個時候、換雙眼睛再來。
! call f2stay P2F礦01
-> end
# mhelp
旁白：第三回你學乖了，花一兩銀子請會館裡挖了四十年礦的老礦工來看。老人把礦樣舔了一下，說是第三層的貨。
! money -1000
-> mok
# mok
旁白：礦樣的紋路和冊子裡第三層的礦脈圖對上了。綿正東看完，捻著鬍子笑了。
綿正東：八十年了，總算有人看懂這張圖。名額給你一個。洞裡要是到了第三層，記得先找我。
! flag 礦幫名額=綿正東; flag 綿正東舊圖; call f2share 1; call f2quota 礦幫 綿正東系; fav 綿正東 +15; call facContrib 礦幫 +20 翻舊檔; unflag _礦01差事; exp 5h
`);

/* P2F礦01b 賀系名額重分・鬥礦（P2E04e 後第 2 天，最晚 P2E08 之前）　旗標：礦幫名額=賀系 */
F2.N({id:'P2F礦01b',fac:'礦幫',name:'賀系名額重分',pre:'P2E04e',gap:2,wait:1,by:'P2E08',elig:'!flag:礦幫名額,!flag:巨靈門眼線',
 where:{map:'礦石交易所',area:'會館街・礦石市交易所'},when:'hour:6-18',whenText:'白天',join:'沒拿到名額的礦幫成員（當過降龍幫供奉的不行）',stances:['鬥礦'],
 start:'d_P2F礦01b',def:'flag 礦幫名額賀系=預設',defText:'賀系的兩個名額重分了，鬥礦第一、二名都是綿家和梁家的礦頭。',autoText:'賀系的兩個名額在礦石市重分了，沒有你的份。'});
DB.dialog('d_P2F礦01b',`
# start
! call f2douk
旁白：賀東風落網，賀系的兩個名額作廢重分。礦石市搭了台子，比誰挖得多。
系統：力氣大、鎬子好就佔便宜。前兩名拿名額，頭名另分一份礦股。
! time +60
旁白：一個時辰到。秤台上，你的礦堆是 {flag:_鬥礦斤} 斤，排第 {flag:_鬥礦名次}。
@if flag:_鬥礦名次=1 -> r1
@if flag:_鬥礦名次=2 -> r2
旁白：沒進前二。賀系的名額，給了綿家和梁家的礦頭。
! call facContrib 礦幫 +10 鬥礦; exp 4h
-> end
# r1
旁白：頭名！台下的礦工吼成一片。
! flag 礦幫名額=賀系; call f2share 1; call f2quota 礦幫 賀系重分; call facContrib 礦幫 +30 鬥礦頭名; exp 6h
-> end
# r2
旁白：第二名，剛好擠進去。
! flag 礦幫名額=賀系; call f2quota 礦幫 賀系重分; call facContrib 礦幫 +20 鬥礦; exp 5h
`);

/* P2F礦02 長老的別院（P2E04e 第 1 天，最晚跟著 P2E04e 第 3 天抓捕期結束）　旗標：賀府暗室=全交|抽帳|私藏|龐萬山 */
F2.N({id:'P2F礦02',fac:'礦幫',name:'長老的別院',pre:'P2E04d',gap:0,elig:'!flag:P2S02',
 until:()=>{const d=F2.dday('P2E04d');return d!=null&&G.cal.day>d+2},
 steps:[{map:'會館執事院',area:'會館街・執事院'},{map:'賀府',area:'會館街・賀東風別院'}],
 join:'礦幫成員',stances:['帶鐵衣司進暗室，帳冊全交','搶先抽走礦幫那本帳','抽走後自己收著'],start:'d_P2F礦02',def:'flag 賀府暗室=龐萬山',
 defText:'會館大執事龐萬山搶先抽走了一半帳冊，剩下的交給了鐵衣司。',autoText:'賀東風的別院被鐵衣司搜了，你不在場。'});
DB.dialog('d_P2F礦02',`
# start
! call f2chk
@if flag:步:P2F礦02>=1 -> room
@if flag:_召見=通報 -> tell
龐萬山：鐵衣司要搜賀長老的別院。暗室裡有一本帳，礦幫賣礦給賀東風、他再轉手往北送，一筆一筆都記著。
龐萬山：當年會館收了分紅。這本帳要是落到鐵衣司手上，礦幫要吐出來的礦脈就不止那幾座了。
龐萬山：你明白我的意思。
! call e5next P2F礦02 1
-> end
# tell
旁白：鐵衣司的人在執事院等你。你當初通報過賀東風押運的事，是案子的證人。
鐵衣司捕快：別院你熟，帶路。
旁白：會館大執事龐萬山站在廊下看著你，一句話都沒說。
! call e5next P2F礦02 1
-> end
# room
旁白：別院正廳的屏風後面，有一道暗門。暗室裡兩樣東西：一櫃子帳冊，一口箱子。
旁白：箱子裡是銀錠，兩千兩。帳冊最上面一本，封皮寫著「礦」。
@if flag:_召見=通報 -> only
@if flag:_召見=照辦 -> mine
-> pick
# mine
旁白：你翻開那本帳。第三頁上，你押運「特殊礦」的那一趟，寫著你的名字。
? 先把自己那一頁撕下來 [?!flag:_撕頁] {flag _撕頁; karma -20} -> mine
? 繼續 -> pick
# pick
@if flag:_召見=照辦,!flag:_撕頁 -> mark
-> pick2
# mark
旁白：（你沒撕那一頁。帳上白紙黑字，記著你替賀東風押過特殊礦。帳要是交上去，你也脫不了身。）
# pick2
? 帶鐵衣司進來，帳冊全交（功勞 30；龐萬山會記恨） -> all
? 趁鐵衣司進門前，抽走礦幫那本帳（會館記你一份；壞事，有三成機會被看出來，之前查案的功勞全沒了） -> pull
? 抽走那本帳，自己收著（壞事；有三成機會被看出來，之前查案的功勞全沒了） -> hold
# only
旁白：鐵衣司的人跟在你身後進了暗室。龐萬山不會來找你商量了。
! flag 賀府暗室=全交; camp 朝廷 +10; call f2merit +50 帶路搜暗室; fav 會館執事 -20; flag 龐萬山記恨
-> box
# all
! flag 賀府暗室=全交; camp 朝廷 +10; call f2merit +30 暗室帳冊全交; fav 會館執事 -20; flag 龐萬山記恨
@if flag:_召見=照辦,!flag:_撕頁 -> allmark
-> box
# allmark
! flag 巨靈門眼線=1
旁白：（記著你押運特殊礦的那一頁，跟著帳冊一起進了鐵衣司。從此你也算是替巨靈門跑過腿的人。）
-> box
# pull
旁白：你把那本「礦」字帳塞進懷裡，才喊鐵衣司的人進來。
龐萬山（事後）：會館記你一份。
! flag 賀府暗室=抽帳; fav 會館執事 +20; call f2share 1; karma -20
-> seen
# hold
旁白：你把那本帳塞進懷裡。這東西交給誰、什麼時候交，往後是你說了算。
! flag 賀府暗室=私藏; item 礦幫暗帳; karma -20
-> seen
# seen
! call e5roll _藏帳被看出 0.3
@if flag:_藏帳被看出=1 -> caught
-> box
# caught
旁白：三天後，一個鐵衣司捕快在會館門口攔住你，盯著你看了很久。
鐵衣司捕快：暗室那天，你懷裡揣了什麼？
! call f2merit clear; fav 雲若 -30; fav 史信 -30
# box
旁白：那箱銀子照例上交，鐵衣司賞了一成，二百兩。
! money +200000; unflag _撕頁; exp 5h
`);

/* P2F礦03 賀家的礦脈清單（P2E10 完成當天，最晚第 3 期第一個世界節點之前）　旗標：賀家礦脈=上報|瞞報|紅姑 */
F2.N({id:'P2F礦03',fac:'礦幫',name:'賀家的礦脈清單',pre:'P2E10',gap:0,
 steps:[{map:'礦股帳房',area:'會館街・礦股帳房'},{map:'石家坳礦頭屋',npc:'石紅姑',area:'石家坳・石紅姑的礦頭屋'}],
 join:'礦幫成員',stances:['四條都照實上報','瞞下第四條留給礦幫','交給石紅姑私下經營'],start:'d_P2F礦03',def:'flag 賀家礦脈=預設'});
DB.dialog('d_P2F礦03',`
# start
@if flag:步:P2F礦03>=1 -> hong
會館執事：賀東風名下的礦股、礦脈都要充公。鐵衣司叫我們自己列清單。
會館執事：三座礦，長河州府周邊。你帶人去，用勘脈一座一座點清楚。
! time +480
旁白：三座礦點完了。礦脈的走向、儲量，你都寫進了清單。
! call f2share 1; exp 4h
旁白：回程經過石家坳，石紅姑托人叫你過去一趟。
! call e5next P2F礦03 1
-> end
# hong
石紅姑：清單我看了，三條。賀東風在這兒還有第四條，後山，他私下開的，哪本帳上都沒有。
@if flag:賀府暗室=全交 -> known
石紅姑：你打算怎麼寫？
? 四條都照實上報 -> up
? 第四條不報，留給礦幫 -> hide
? 第四條交給紅姑，私下經營 -> her
# known
石紅姑：……可惜，暗室那本帳上也寫著，鐵衣司早就知道了。
! flag 賀家礦脈=上報; fav 史信 +10; call f2merit +20 礦脈清單; exp 3h
-> end
# up
! flag 賀家礦脈=上報; fav 史信 +10; fav 會館執事 -10; exp 3h
-> end
# hide
會館執事：第四條？什麼第四條？清單上就三條。……做得好。
! flag 賀家礦脈=瞞報; fav 會館執事 +20; exp 3h
@if facr:礦幫=2 -> promo
-> end
# promo
系統：會館把你從堂口管事提為會館執事。
! call facRank 礦幫 3
-> end
# her
石紅姑：夠意思。往後每個月，分你五十兩。
! flag 賀家礦脈=紅姑; fav 石紅姑 +20; exp 3h
`);

/* ═══════════════════════ 藥幫 ═══════════════════════ */

/* P2F藥01 戴懷瑾的後事／回禮（P2E04a 後第 1 天，最晚 P2E04e 之前）
   旗標：戴懷瑾驗屍=報官|死人谷|投資冊、張藥師配額、戴懷瑾回禮=護送 */
F2.N({id:'P2F藥01',get name(){return G&&F2.F('戴懷瑾')=='生'?'戴懷瑾的回禮':'戴懷瑾的後事'},fac:'藥幫',pre:'P2E04a',gap:1,by:'P2E04e',
 steps:()=>F2.F('戴懷瑾')=='生'?[{map:'藥幫公所',area:'藥行街・藥幫公所'},{map:'楚家藥圃管事屋',area:'槐陰鎮・楚家藥圃'}]:[{map:'醫館後堂',area:'藥行街・醫館後堂'}],
 join:'藥幫成員',stances:['驗屍結果交孫彪','交給死人谷','投資冊自己收著'],start:'d_P2F藥01',def:'flag 戴懷瑾驗屍=預設',
 defText:'藥幫公所草草收殮了戴懷瑾，死人谷派人把屍首領了回去。'});
DB.dialog('d_P2F藥01',`
# start
! call f2chk
@if flag:戴懷瑾=生 -> live
旁白：醫館後堂停著戴懷瑾。死人谷的弟子，掛名在藥幫，昨夜離開溫府不到一刻鐘就死在街尾。
公所管事：你懂辨藥，替他驗一驗。死人谷的人明天就來領屍。
旁白：你解開他的衣襟。
系統：辨藥：銀針囊裡少了一根針。胸口一個拳印，骨頭整片塌陷，是極剛猛的硬功，不是一般武者打得出來的。
旁白：他貼身的口袋裡有一本小冊子，記著他送過培元丹的人。
@if flag:_楊凌死=1 -> book2
旁白：第一行寫著「楊凌，十顆」。
-> pick
# book2
旁白：第一行原本寫了一個名字，被劃掉了，旁邊空著。
# pick
? 驗屍結果交給治安處孫彪（之後抓那個兇手時，能當面拿出來對質） -> sun
? 交給死人谷（李懷義好感 +20） -> dead
? 投資冊自己收著，照冊子去攀交情 -> book
# sun
孫彪：銀針、拳印……好，好。有人想讓我背這口鍋，我偏不背。
旁白：孫彪把驗屍單折好收進懷裡。下次在治安處見到那位賀長老，你手上就有東西可以對質。
! flag 戴懷瑾驗屍=報官; fav 孫彪 +20; call f2merit +20 戴懷瑾驗屍; exp 5h
-> end
# dead
李懷義：師兄的事，死人谷記下了。
旁白：他看你的眼神，比看別的藥幫弟子多了一分客氣。
! flag 戴懷瑾驗屍=死人谷; fav 李懷義 +20; fav 死人谷 +10; exp 5h
-> end
# book
旁白：你把投資冊揣進懷裡。冊子上的名字，每一個都是戴懷瑾看中的人。
! flag 戴懷瑾驗屍=投資冊; item 戴懷瑾投資冊; exp 4h
@if flag:結識張藥師=有 -> zhang
-> end
# zhang
旁白：幾天後，死人谷的張藥師托人帶話：戴懷瑾的線，往後由你接。
系統：每月多 1 顆培元丹配額（張藥師撥給）。
! flag 張藥師配額
-> end
# live
@if flag:步:P2F藥01>=1 -> road
戴懷瑾：那一拳要是再偏半寸，我就躺在醫館後堂了。
戴懷瑾：長河待不得。送我去槐陰鎮楚家藥圃，躲幾天。路上不會太平。
! call e5next P2F藥01 1
-> end
# road
旁白：西郊官道上，兩個戴斗笠的人從林子裡出來，一前一後堵住了路。
@if flag:戴懷瑾來訪=有 -> road1
! battle F2_護送戴
-> arrive
# road1
戴懷瑾：是你啊。上回在藥行見過。……後面那個交給我，前面那個歸你。
! battle F2_護送戴1
# arrive
旁白：楚家藥圃的管事屋很偏，戴懷瑾一進門就倒在床上。
戴懷瑾：這條命欠你的。往後公所分份例，我替你多爭一份。
! flag 戴懷瑾回禮=護送; call f2fen 10; fav 戴懷瑾 +20; exp 5h
`);

/* 藥幫名額的收購約（2.8.8；交付物：奇花異草 3 株，出洞後交給掛名的那一家） */
/* 奇花異草每株照市價兩千兩（使用者 2026-12-09：跟死人谷的約、搶摘的市價統一，原本只賠二十兩）；一株都沒交就三株全額賠（不然全不交比少交一株還便宜） */
/* 簽收購約前先跳條款，按「簽約」才算數（使用者 2026-12-09 D4） */
DB.hook('f2Sign',async id=>{const c=DB.T.contract&&DB.T.contract[id];if(!c){World.set('_約ok',1);return}const g=c.give||{},nm=k=>(DB.T.item[k]||{}).name||k;
 const adv=Object.entries(c.adv||{}).map(([k,v])=>nm(k)+' '+v).join('、')||'沒有';
 const r=await UI.ask('收購約條款',`<p><b>${c.name}</b></p><p>・交貨：${g.n} 株${g.cat}，簽約後 ${c.days} 天內交給藥幫公所</p><p>・預支：${adv}（簽約當場拿到）</p><p>・少交：每少一株照市價補 ${Pl.fmtMoney(g.price)}</p><p>・一株都沒交：全額賠 ${Pl.fmtMoney(c.pen)}，藥幫 ${c.black} 天不跟你做生意</p>`,[['簽約',1],['再想想',0]]);
 World.set('_約ok',r?1:0)});
const F2約=(id,name,adv)=>{if(!DB.T.contract||DB.T.contract[id])return;DB.contract({id,name,who:'藥幫',adv,give:{cat:'奇花異草',n:3,price:2000000},pen:6000000,days:60,black:30})};
if(typeof DB.contract=='function'){F2約('P2F藥約楚家3','楚家收購約（預支培元丹 3 顆）',{peiyuan:3});F2約('P2F藥約楚家2','楚家收購約（預支培元丹 2 顆）',{peiyuan:2});
 F2約('P2F藥約楚家1','楚家收購約（預支培元丹 1 顆）',{peiyuan:1});F2約('P2F藥約公所','楚家席收購約（公所代管，沒有預支）',{});
 F2約('P2F藥約白馬','白馬藥行收購約（預支殘次蘊靈丹 10 顆）',{yunling2:10});F2約('P2F藥約陳家','陳家收購約（預支防寒藥 5 帖）',{'防寒藥':5})}
/* P2F藥02 試藥定名額：報名（P1E11 後第 3 天起；報名截止＝試藥當天）　旗標：藥幫報名、藥幫收購約=楚家|白馬|陳家 */
F2.N({id:'P2F藥02',fac:'藥幫',name:'試藥定名額：報名',pre:'P1E11',gap:3,wait:1,
 until:()=>{const d=F2.dday('P2E04e');return d!=null&&G.cal.day>=d+1||Ev.isDone('P2E08')},
 where:{map:'藥幫公所',area:'藥行街・藥幫公所'},join:'藥徒以上',stances:['掛楚家','掛白馬藥行','掛陳家'],
 start:'d_P2F藥02',def:'flag 藥幫報名=0',defText:'藥幫的試藥大會報名截止了，你沒有報名。'});
DB.dialog('d_P2F藥02',`
# start
旁白：公所門口貼了告示：藥幫水麒麟洞名額八個，只給簽了收購約的人。巨靈門案結案隔天，公所辦「試藥」定人選。
@if facr:藥幫<1 -> kid
公所管事：簽約的人比名額多。楚家、白馬藥行、陳家各推人，你要掛哪一家，就簽哪一家的約。
公所管事：約是這樣的：預支的東西先給你，簽約起六十天內，交三株奇花異草給那一家。進不進得了洞、試藥過不過，貨都得交。
公所管事：少一株，照市價每株補兩千兩；一株都沒交，三株全額賠六千兩，三十天內藥幫不跟你做生意。
@if flag:P1E09=冤殺 -> c_dead
@if flag:_楊凌死=1 -> c_dead
? 掛楚家 -> chu
? 掛白馬藥行（黃四海推薦） -> bai
? 掛陳家（亭江陳老爺子推薦） -> chen
? 再想想 -> later
# c_dead
旁白：楚家那一席，告示上寫著「公所代管」。楚元昊掌家以後，楚家被名冊牽出了一批人。
? 掛公所代管的楚家席（沒有預支） -> chu0
? 掛白馬藥行（黃四海推薦） -> bai
? 掛陳家（亭江陳老爺子推薦） -> chen
? 再想想 -> later
# chu0
公所管事：楚家那一席歸公所管，預支的東西是沒有的。約照簽。
! call f2Sign P2F藥約公所
@if !flag:_約ok=1 -> later
! contract sign P2F藥約公所
-> chuok
# later
! call f2stay P2F藥02
-> end
# kid
公所管事：藥童？先把識藥考過，當上藥徒再來。
! call f2stay P2F藥02
-> end
# chu
@if flag:P1E09=翻案 -> chu3
@if flag:P1E09=救錢 -> chu3
@if flag:P1E09=兩吃 -> chu1
楚華天：楚家推你。預支兩顆培元丹。
! call f2Sign P2F藥約楚家2
@if !flag:_約ok=1 -> later
! contract sign P2F藥約楚家2
-> chuok
# chu3
楚華天：楚家欠你的。預支三顆培元丹，洞裡的事，我們信你。
! call f2Sign P2F藥約楚家3
@if !flag:_約ok=1 -> later
! contract sign P2F藥約楚家3; fav 楚華天 +10
-> chuok
# chu1
楚華天：……楚家不太信你。預支一顆，夠意思了。
! call f2Sign P2F藥約楚家1
@if !flag:_約ok=1 -> later
! contract sign P2F藥約楚家1
# chuok
! flag 藥幫收購約=楚家; flag 藥幫報名
-> fin
# bai
黃四海：白馬推你。殘次蘊靈丹十顆，先拿去用。
沈荷：洞裡冷，記得多帶件衣服。
! call f2Sign P2F藥約白馬
@if !flag:_約ok=1 -> later
! contract sign P2F藥約白馬; fav 沈荷 +10; flag 藥幫收購約=白馬; flag 藥幫報名
-> fin
# chen
陳老爺子（信上）：陳家推你。防寒藥五帖，先拿去。
! call f2Sign P2F藥約陳家
@if !flag:_約ok=1 -> later
! contract sign P2F藥約陳家; flag 藥幫收購約=陳家; flag 藥幫報名
# fin
系統：試藥在巨靈門案結案隔天，地點藥幫公所。二十株樣本，要認對十四株才擠得進前八，前八名拿名額。
`);

DB.hook('f2yaoQuota',()=>{World.set('藥幫名額',World.flag('藥幫收購約')||'公所')});
/* P2F藥02b 試藥大會（P2E04e 後第 3 天，最晚 P2E08 之前）　旗標：藥幫名額=楚家|白馬|陳家、試藥前八 */
F2.N({id:'P2F藥02b',fac:'藥幫',name:'試藥大會',pre:'P2E04e',gap:3,wait:1,by:'P2E08',elig:'flag:藥幫報名',
 where:{map:'藥幫公所',area:'藥行街・藥幫公所'},when:'hour:7-19',whenText:'白天',join:'已報名的藥幫成員',stances:['試藥'],
 start:'d_P2F藥02b',def:'flag 藥幫名額=0',defText:'藥幫的八個名額給了試藥前八名的藥徒。',autoText:'藥幫的試藥大會辦完了，八個名額給了別人。'});
DB.dialog('d_P2F藥02b',`
# start
旁白：公所大堂擺了二十個托盤，每盤一株奇花異草的樣本，照死人谷的圖譜挑的。
公所管事：一炷香，認得幾株寫幾株。認錯倒扣。
? 照平常的速度認 {call f2shiyao 0} -> res
? 一株一株仔細比對（多花一個時辰，多認兩株） {call f2shiyao 1; time +120} -> res
# res
旁白：你在紙上寫下了 {flag:_試藥} 個名字。
@if flag:_試藥>=19 -> first
@if flag:_試藥>=14 -> top8
旁白：成績排在八名以外。這一輪的名額，沒有你的份。
! flag 藥幫名額=0; call facContrib 藥幫 +10 參加試藥; exp 4h
-> end
# top8
旁白：成績進了前八。公所管事在名冊上添了你的名字——名額有你一個。
! call f2yaoQuota; flag 試藥前八; call f2quota 藥幫 試藥前八; call facContrib 藥幫 +20 試藥前八; exp 5h
-> end
# first
旁白：試藥第一。公所管事把你的紙拿去給每個藥徒看。
! call f2yaoQuota; flag 試藥前八; call f2quota 藥幫 試藥第一; call f2fen 10; call facContrib 藥幫 +30 試藥第一; exp 6h
@if facr:藥幫=1 -> promo
-> end
# promo
系統：還是藥徒的，升坐堂。
! call facRank 藥幫 2
`);

/* P2F藥03 雲紋港收貨棚（P2E10 完成當天；洞裡那幾天搭棚，P2E11 完成就收）　旗標：收貨棚 */
F2.N({id:'P2F藥03',fac:'藥幫',name:'雲紋港收貨棚',pre:'P2E10',gap:0,
 until:()=>Ev.isDone('P2E11'),
 get where(){return{map:G?F2.pick('港口棧橋','雲紋港','藥幫公所'):'藥幫公所',area:'雲紋省府・雲紋港'}},
 join:'藥幫成員（留守的人）',stances:['搭棚、打聽死人谷的開價'],start:'d_P2F藥03',def:'flag 收貨棚=0',defText:'藥幫在雲紋港的收貨棚搭起來了，是別人去搭的。'});
DB.dialog('d_P2F藥03',`
# start
旁白：巨艦出航了。藥幫要在雲紋港搭一座收貨棚，等入洞的人出來交貨。
! time +240
旁白：棚子搭好，你順便在港口轉了幾圈。死人谷的秦長老也派了人在收貨，你從那人嘴裡套出了死人谷的底價。
系統：知道秦長老的底價，之後賣奇花異草給秦長老多一成。
! flag 收貨棚; call facContrib 藥幫 +15 搭收貨棚; exp 4h
`);

/* P2F藥03b 追約（P2E13 第 2 天＝P2E11 後第 1 天；P2E13 完成前沒追的改在長河公所）　旗標：追約=押回|調停|放水 */
const F2違約=()=>{const c=(G.p2&&G.p2.con)||{};return Object.keys(c).some(k=>(k=='P2Q05'||k.startsWith('P2F藥約'))&&c[k].s=='違約')||/違約|死人谷/.test(String(World.flag('P2Q05')||''))};
F2.N({id:'P2F藥03b',fac:'藥幫',name:'追約',pre:'P2E11',gap:1,elig:()=>!F2違約(),
 get where(){if(!G||Ev.isDone('P2E13'))return{map:'藥幫公所',area:'長河州府・藥幫公所'};return{map:F2.pick('死人谷藥鋪','港口棧橋','雲紋港','藥幫公所'),area:'雲紋省府・死人谷收購處'}},
 join:'藥幫成員',stances:['押回來照約交貨','三方調停','收錢放水'],start:'d_P2F藥03b',def:'flag 追約=預設',
 defText:'兩名違約的藥幫弟子被列入藥幫黑名單三十天。',autoText:'你自己也違了約，公所沒派你去追約。'});
DB.dialog('d_P2F藥03b',`
# start
@if map=藥幫公所 -> home
旁白：公所派人找到你：兩個簽了約的弟子，想把洞裡帶出來的奇花異草偷賣給死人谷的秦長老。
旁白：你在死人谷的收購處門口堵到了他們，兩個人懷裡都鼓鼓的。
? 押回來，照約交貨 -> back
? 一半交藥幫、一半賣死人谷，差額照約補 -> mid
? 他們塞過來的五百兩，收下（壞事；有三成機會被查到） -> bribe
# home
旁白：那兩個弟子已經回到長河了。公所把他們叫到大堂，讓你來談。
? 押著他們照約交貨 -> back
? 他們塞過來的五百兩，收下（壞事；有三成機會被查到） -> bribe
# back
旁白：兩個人垂頭喪氣地把東西交了出來。
@if map=藥幫公所 -> back2
秦長老：藥幫的人，手伸得真長。
! fav 秦長老 -10
# back2
! flag 追約=押回; call f2fen 10; exp 4h
-> end
# mid
秦長老：一半就一半。藥幫有你這樣的人，算他們運氣。
旁白：兩個弟子照約補了差額，誰都沒撕破臉。
! flag 追約=調停; call f2fen 5; fav 秦長老 +10; exp 4h
-> end
# bribe
旁白：你把銀票收進袖子，看著他們走進收購處。
! flag 追約=放水; money +500000; karma -20; exp 2h; call e5roll _放水被查 0.3
@if flag:_放水被查=1 -> caught
-> end
# caught
旁白：公所還是查出來了。
! call f2fen -20
`);
