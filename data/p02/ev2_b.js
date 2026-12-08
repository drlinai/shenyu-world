'use strict';
/* ═══ 第 2 期主線 B：P2E08、P2E09、P2E10 ═══
   依據：設計書 c03 2.2.0、2.2.1、2.5 的 P2E08／P2E09／P2E10、2.8.2 擂台、2.9 示例 1／2／4、2.11、2.7.3（行宮彩頭）、2.4.3 路線乙（掛單牒）、2.4.2 劇情線 2～3。
   ─ 世界主線節點：P2E08 行宮比武（len 2；第 1 天行宮庭院守擂、第 2 天行宮演武場挑戰輪）、P2E10 張寧拒捕（len 2；當晚夜市長街、隔天港口棧橋）。
     兩個節點都是「會搬家」的：第 1 段打完，掛勾 B2段 把狀態改回「待發生」、where 換到第 2 段的地點；也可以選「住一晚」直接接下去。
   ─ P2E09 神仙教初現（三個時間點）：
     P2E09a 夜市傳道（小機緣 chance：P2E08 完成當晚起兩天，夜市長街「傳道的人」）＋ V入教（隔天清晨，城外廢廟）。
     P2E09b 洞內炸冰（對話 d_P2E09b：主線 C 在 X8＝洞日 8 冰霧山直接 dialog 它；後備訪客：洞日 9 申時還在洞裡、沒有 禹春春 旗標時找上門；
            已經有 禹春春 旗標就不會重複）。
     P2E09c 清剿令（公告 notice：P2E11 完成後第 2 天＝P2E13 第 3 天）；上報炸藥：雲紋鐵衣司省衙大堂、陸雲琛主事房的互動點，或主線 C 對話裡 `call B2上報神仙教`。
   ─ 宵夜（2.9 示例 4）：訪客 V宵夜，P2E08 完成當晚戌時，人在雲紋、是榜一（或楊凌活著、你跟他夠熟／一起守擂過）。
   ─ 臨江樓掌櫃依身份改稱呼（2.9 示例 1）：開機時找臨江樓的掌櫃 NPC，把開場白換成 call B2掌櫃。
   擂台：優先用系統代理的擂台（Arena.duel／Arena.bout，見 sys_p02.js）；還沒有時用本檔的 duel()：一般戰棋、輸了＝擊倒（不昏迷、不扣錢、不跳 4 小時），場間回 20%。
   寫入的旗標（設計書原名）：戒海（怒／平）、行宮（大滿貫／勝N／羅漢守擂／散席勝／藏拙／假賽）、神仙教（入教／臥底／舉報）、禹春春（死／生）、上報神仙教、
     張寧（捕／死／生）、拒捕、港口（證鐵衣／偽證）、知曉人仙傳聞、李懷義（和，擂台讓他一場）、掛單牒、四皇子好感（同步 NPC 好感）。
   本檔另訂（設計書沒寫名字）：行宮勝數、行宮晉級、行宮彩頭:<宗門>（玩家／楊凌／原宗）、七寸劍持有者、楊凌行宮、招攬（九仙道宮／神宗）、四宗盯上、羅漢寺路線=乙、
     假賽被看穿、鐵衣司懷恨、顧濰州認錯、知曉炸藥、鐵衣司線人、清剿神仙教、神仙教上報（與主線 C 共用）、P2E09b、P2E08起日、P2E10起日、宗門好感:<宗門>（call B2宗）、暫存 _B2…、_P2E08段、_P2E10段。
   讀別人的旗標：楊凌死／楊凌=死、覺明、慧悟、李懷義、隱身符持有者、造冊品級、洞日（主線 C 有寫就用）、水麒麟洞通行牒（物品）／名額類旗標。 */
const EvB2=(()=>{
 const F=k=>G&&G.flags?G.flags[k]:undefined;
 const set=(k,v)=>World.set(k,v);
 const lingDead=()=>F('楊凌')=='死'||!!F('楊凌死')||!!(G.npcs&&G.npcs.楊凌&&G.npcs.楊凌.dead);
 const member=f=>typeof Fac!='undefined'&&Fac.member(f);
 const rg=id=>{let k=id,n=0;while(k&&MAP[k]&&!MAP[k].rg&&n++<6)k=MAP[k].par;return k&&MAP[k]?MAP[k].rg||'':''};
 const doneDay=id=>{const s=G.ev[id];return s&&({完成:1,放棄:1,自動:1})[s.s]?s.day:null};
 /* 四皇子的 NPC id：地圖代理可能寫 趙征／四皇子趙征／四皇子 */
 const prince=()=>['趙征','四皇子趙征','四皇子'].find(id=>DB.T.npc[id])||'趙征';
 /* 名額：水麒麟洞通行牒（2.8.5）或各勢力給名額時設的旗標 */
 const QI=['水麒麟洞通行牒','通行牒','水麒麟洞名額','名額牒','掛單牒'];
 const QF=['水麒麟洞名額','名額','有名額','名額持有','七品考核資格','七品鐵衣考核','掛單牒'];
 const quota=()=>QI.some(i=>Inv.has(i))||QF.some(k=>{const v=F(k);return v&&v!='0'&&v!='無'&&v!='拒'})||/^(鐵衣司|苦覺寺|山河宗|礦幫|藥幫|大衍劍宗|觀星書院|羅漢寺|漕幫|天星門|黑市|三流)/.test(F('名額來源')||'');
 const inYW=()=>!!G&&(/雲紋/.test(rg(G.map))||/雲紋|行宮|臨江樓|夜市|港口棧橋/.test(G.map||''));
 const inCave=()=>!!G&&(/水麒麟|冰霧山|罹難谷|冰天雪原|雪谷|寒潭/.test(rg(G.map)+'|'+(G.map||''))||!!F('在洞內')||!!F('_C2在洞'));
 /* 洞日：主線 C 有寫 洞日 旗標就用；沒有就照 P2E10 完成日推（完成當天＝洞日 0 第 1 天，隔天＝洞日 0 第 2 天，再隔天＝洞日 1） */
 function caveDay(){if(typeof C2!='undefined'&&C2.cday){const c=C2.cday();if(c!=null&&!Ev.isDone('P2E11'))return c}const v=F('洞日');if(v!=null&&!isNaN(+v))return+v;const d=doneDay('P2E10');if(d==null||Ev.isDone('P2E11'))return-1;const o=G.cal.day-d;return o<=1?0:o-1}
 const seat=()=>member('鐵衣司')?'鐵衣司':member('羅漢寺')?'羅漢寺':'散席';
 const top1=()=>{try{return typeof Rank!='undefined'&&Rank.myRank&&Rank.myRank()==1}catch(e){return false}};
 /* 楊凌等級：系統曲線；沒有就照 2.7.1 */
 function lingLv(){const v=Ev.curve('楊凌');if(v)return v;if(Ev.isDone('P2E11'))return 48;if(Ev.isDone('P2E04e'))return 37;return 34}
 /* 六品氣息（2.8.3）：基礎力≥100 且敏≥70 */
 const sixth=(s,a)=>s>=100&&a>=70;
 /* 地圖候選：設計書地點名優先；地圖代理還沒做好時退到現有的雲紋省府地圖 */
 const MC={臨江樓:['臨江樓','雲紋省府街'],夜市長街:['夜市長街','雲紋省府街'],港口棧橋:['港口棧橋','雲紋港','雲紋省府港口'],行宮庭院:['行宮庭院'],行宮演武場:['行宮演武場','行宮庭院']};
 const mp=k=>{if(typeof MAP=='undefined')return k;for(const id of MC[k]||[k])if(MAP[id]&&MAP[id].td)return id;return null};
 return{F,set,lingDead,member,rg,doneDay,prince,quota,inYW,inCave,caveDay,seat,top1,lingLv,sixth,mp}})();

(()=>{
const B=EvB2,F=B.F,set=B.set;

/* ═══ 物品、功法（彩頭） ═══ */
S('k_qicunjian','七寸劍',{t:'劍',pw:2.3,cd:2,fx:'slash',d:'以氣血凝出七寸劍芒，貼身一刺。'});
S('k_qingjiao','青蛟遊身',{t:'身',pw:1.5,cd:1,fx:'slash',d:'身形如蛟，貼地滑開再反撲。'});
S('k_liuguang','流光步',{t:'身',pw:1.5,cd:1,fx:'slash',d:'一步一道殘影，叫人看不清虛實。'});
const art=o=>{if(!DB.T.art[o.id])DB.art(o)};
art({id:'七寸劍',name:'七寸劍',tier:'二流',type:'武技',sub:'劍',req:'spi>=30',boost:{both:[6,12,20,30,45]},qi:[20,40,60,90,140],skill:'k_qicunjian',desc:'四皇子替鐵衣司出的彩頭。以氣血凝劍，不用帶兵器，價值接近一流。'});
art({id:'大炎真經入門篇',name:'大炎真經（入門篇）',tier:'二流',type:'內功',req:'str>=20',boost:{both:[5,10,20,32,50]},qi:[20,40,80,120,200],qi0:10,desc:'極焰劍府外門真傳內功。運功時氣血帶火，第 4 期入極焰窟才用得上真本事。'});
art({id:'青蛟身法',name:'青蛟身法',tier:'二流',type:'身法',req:'agi>=25',boost:{agi:[6,12,22,34,52]},skill:'k_qingjiao',desc:'九仙道宮的身法。行宮大滿貫後楊洪招攬時給的見面禮。'});
art({id:'流光身法',name:'流光身法',tier:'二流',type:'身法',req:'agi>=25',boost:{agi:[6,12,22,34,52]},skill:'k_liuguang',desc:'神宗的身法。行宮大滿貫後李如海招攬時給的見面禮。'});
DB.item({id:'金剛菩提',name:'金剛菩提（殘次品）',price:0,desc:'羅漢寺的彩頭。只剩一成功效：力量 +5、生命 +500、氣血 +100、所有內功各 +1000 經驗。',use:{fx:'call B2菩提'}});
DB.item({id:'神魂大還丹',name:'神魂大還丹',price:0,desc:'神宗的彩頭。第一顆精神 +20，第二顆 +10，再吃就沒用了。',use:{fx:'call B2還丹'}});
DB.item({id:'七寸劍',name:'《七寸劍》秘笈',price:0,desc:'二流武技，四皇子替鐵衣司出的彩頭。要賣之前最好先問過四皇子。使用＝學會七寸劍（精神 30）。',use:{fx:'call B2學 七寸劍'}});
DB.item({id:'大炎真經入門篇',name:'《大炎真經》入門篇',price:0,desc:'極焰劍府外門真傳內功。使用＝學會（早期只能修一門內功）。',use:{fx:'call B2學 大炎真經入門篇'}});
DB.item({id:'極焰窟名額',name:'極焰窟名額',price:0,desc:'極焰劍府的彩頭。第 4 期可以進極焰窟；不是極焰內功的人進窟會受灼傷。'});
DB.item({id:'掛單牒',name:'羅漢寺掛單牒',price:0,desc:'戒海親筆的掛單牒。持牒免火工院苦役，水麒麟洞之後隨戒海回寺，直接闖十八銅人巷（羅漢寺路線乙）。'});
DB.hook('B2學',id=>{Arts.learn(id)});
DB.hook('B2菩提',()=>{const p=G.p;p.str+=5;p.hpx=(p.hpx||0)+500;p.qimax=(p.qimax||0)+100;p.qi=p.qimax;for(const a of Arts.list())if(a.d.type=='內功')Arts.gain(a.id,1000);Pl.syncHp();p.hp=Pl.hpMax();UI.toast('力量 +5、生命 +500、氣血 +100、內功經驗 +1000','gold');UI.hud()});
DB.hook('B2還丹',()=>{const n=+F('神魂丹服用')||0;const v=n==0?20:n==1?10:0;set('神魂丹服用',n+1);if(v){G.p.spi+=v;UI.toast('精神 +'+v,'gold')}else UI.toast('藥力已經沒用了');UI.hud()});

/* ═══ 共用掛勾 ═══ */
DB.hook('B2往',async(k,x)=>{const m=B.mp(k);if(m&&m!=G.map&&DB.T.hook.warp)await DB.T.hook.warp(m,x)});
DB.hook('B2noop',()=>{});
/* 宗門好感（設計書「羅漢寺 −10」這類）：存在旗標 宗門好感:<宗門> */
/* 只有羅漢寺的宗門好感之後會用到（第 3 期），其他宗門只記旗標、不跳提示（巡查 2026-12-07：沒有效果的不顯示） */
DB.hook('B2宗',(k,n)=>{n=+n||0;const key='宗門好感:'+k;set(key,(+F(key)||0)+n);if(k=='羅漢寺')UI.toast(`${k} 好感 ${n>0?'+':''}${n}`)});
DB.hook('B2皇',n=>{const id=B.prince();World.addFav(id,+n||0);set('四皇子好感',World.fav(id))});
DB.hook('B2記',k=>set(k,G.cal.day));
DB.hook('B2到',h=>{h=+h;if(Clock.hour()<h&&Clock.hour()>=5)Clock.skipTo(G.cal.day,h)});
DB.hook('B2段',(id,k)=>{set('_'+id+'段',k);const s=Ev.st(id);s.s='待發生';s.since=G.cal.day;Ex.dirty();UI.hud()});
/* 提前把節點記成完成，但完成日照原本的長度（第 2 天） */
DB.hook('B2完成',(id,k)=>{const s=Ev.st(id);s.s='完成';s.day=Math.max(G.cal.day,(+F(k)||G.cal.day)+1);Ex.dirty()});
/* 住一晚：跳到「起日＋1」的某個時辰，生命體力回滿 */
DB.hook('B2過夜',async(k,h)=>{h=+h||7;/* 隔天早上：至少是起日的隔天；晚到的話就是現在的隔天（過了子時算當天） */const d=Math.max((+F(k)||G.cal.day)+1,Clock.hour()<5?G.cal.day:G.cal.day+1);await Fx.run('fade 一夜過去。');if(G.cal.day<d||Clock.hour()<h)Clock.skipTo(d,h);Pl.heal(9999);Pl.stamina(100);if(Pl.qiMax())G.p.qi=Pl.qiMax();UI.hud()});
DB.hook('B2擲',(p,k)=>set(k,Math.random()*100<+p?1:0));
DB.hook('B2凌好感',n=>{World.addFav('楊凌',+n);const v=F('楊凌好感');const b=v!=null&&!isNaN(+v)?+v:World.fav('楊凌');set('楊凌好感',Math.max(0,Math.min(100,b+(+n))))});
/* 每段對話開頭重算的暫存旗標 */
DB.hook('B2同步',()=>{const S=(k,v)=>{if(v)G.flags[k]=v===true?1:v;else delete G.flags[k]};
 const r=Pl.rank();S('_B2凌死',B.lingDead());S('_B2席',B.seat());S('_B2品',r.k>=2);S('_B2七品',r.k>=3);
 S('_B2鐵衣',B.member('鐵衣司'));S('_B2觀星',B.member('觀星書院'));S('_B2羅漢',B.member('羅漢寺'));
 /* 戒海發難只在覺明真的下獄時 */S('_B2戒海',B.member('鐵衣司')&&F('覺明')=='下獄');
 S('_B2一流',B.member('羅漢寺'));S('_B2榜一',B.top1());S('_B2六品',B.sixth(G.p.str,G.p.agi));
 S('_B2無業',G.p.lv>=10&&!G.p.job);S('_B2流民',!(G.p.id&&G.p.id!='流民'));
 S('_B2楊凌熟',!B.lingDead()&&(World.fav('楊凌')>=20||(+F('楊凌好感')||0)>=20));
 S('_B2知炸藥',!!(F('禹春春')||F('神仙教')=='舉報'||F('神仙教')=='臥底'||F('知曉炸藥')));
 });

/* ═══ 擂台（2.8.2）═══ */
/* 對手：設計書的力／敏（全力狀態），照你的戰力壓到「k 倍」以內，避免差太多；八品上擂難度 ×1.3 */
const FOE={
 霍炎:{name:'霍炎',look:'霍炎',s:55,a:45,sp:14,k:.8,sk:['e_cut','e_fire','e_stab'],sect:'極焰劍府'},
 羅漢寺弟子:{name:'羅漢寺武僧',look:'hn',s:58,a:34,sp:15,k:.8,sk:['e_hit','e_palm','e_charge'],sect:'羅漢寺'},
 神宗弟子:{name:'神宗弟子',look:'m2',s:50,a:44,sp:20,k:.8,sk:['e_palm','e_qi','e_stab'],sect:'神宗'},
 九仙弟子:{name:'九仙道宮弟子',look:'m2',s:44,a:52,sp:20,k:.8,sk:['e_cut','e_stab','e_qi'],sect:'九仙道宮'},
 極焰弟子:{name:'極焰劍府弟子',look:'m2',s:52,a:46,sp:16,k:.8,sk:['e_cut','e_fire'],sect:'極焰劍府'},
 鐵衣七品:{name:'鐵衣司七品',look:'cop',s:56,a:42,sp:16,k:.85,sk:['e_cut','e_stab'],sect:'鐵衣司'},
 李懷義:{name:'李懷義',look:'李懷義',s:62,a:40,sp:20,k:.9,sk:['e_cut','e_poison','e_stab'],sect:'鐵衣司'},
 李狩:{name:'李狩',look:'李狩',s:46,a:30,sp:18,k:.75,sk:['e_hit','e_palm','e_roar'],sect:'羅漢寺'},
 慧石:{name:'慧石',look:'慧石',s:64,a:39,sp:25,k:1,armor:30,sk:['e_hit','e_charge'],sect:'羅漢寺'},
 慧空:{name:'慧空',look:'慧空',s:120,a:90,sp:30,k:1.25,sk:['e_palm','e_charge','e_heal','e_roar'],sect:'羅漢寺',boss:1},
 東方浩劫:{name:'東方浩劫',look:'東方浩劫',s:110,a:95,sp:30,k:1.15,sk:['e_palm','e_qi','e_stab'],sect:'神宗',boss:1},
 池清瑤:{name:'池清瑤',look:'池清瑤',s:90,a:115,sp:35,k:1.1,sk:['e_cut','e_stab','e_ice'],sect:'九仙道宮',boss:1},
 陳祚:{name:'陳祚',look:'陳祚',s:80,a:66,sp:30,k:1.05,sk:['e_cut','e_fire','e_sweep'],sect:'極焰劍府',boss:1},
 雲若:{name:'雲若',look:'雲若',s:72,a:78,sp:30,k:1.2,sk:['e_cut','e_stab','e_sweep'],sect:'鐵衣司',boss:1},
 楊凌:{name:'楊凌',look:'yang',s:60,a:150,sp:90,k:1.5,sk:['e_hit','e_charge','e_cut','e_arrow'],sect:'鐵衣司',boss:1}};
function foe(key,mod){const d=FOE[key];const P=Math.max(20,Pl.power());const low=Pl.rank().k<3?1.3:1;
 const D=d.s+d.a,T=Math.min(D,P*d.k*low)*(mod||1),f=T/D;const s=Math.max(8,Math.round(d.s*f)),a=Math.max(8,Math.round(d.a*f));
 return{id:'B2_'+key,name:d.name,look:d.look,lv:key=='楊凌'?B.lingLv():0,str:s,agi:a,spi:d.sp,hp:Math.round(s*11+a*2),armor:d.armor?Math.round(d.armor*f):0,skills:d.sk,boss:d.boss?1:0,xh:d.boss?.8:.3}}
/* 擂台：用系統代理的 arena（sys_p02.js：DB.arena＋效果 arena id，結果寫 _擂台、_擂台勝場；它會處理場間加點、六品紅字、認輸、殺人＝D-行宮）。
   對手是照你的戰力算出來的，所以每次跑之前改寫 DB.T.arena[id] 的 foes。系統不在時用本檔的簡易版。 */
const SYS=()=>typeof Sys2!='undefined'&&Sys2&&Sys2.Arena&&DB.T.arena;
for(const id of['P2E08守擂','P2E08挑戰','P2E08單場'])if(DB.arena&&DB.T.arena&&!DB.T.arena[id])DB.arena({id,name:'行宮擂台',foes:['張寧'],place:'雲紋省府',fame:5,heal:.2});
const foeEntry=(k,mod)=>{const d=FOE[k];const sw={霍炎:'fav 霍炎 -10; call B2宗 極焰劍府 5; rep 雲紋省府 10'}[k]||('call B2宗 '+d.sect+' -5');return{e:foe(k,mod),name:d.name,fac:d.sect,npcs:DB.T.npc[k]?[k]:[],win:sw}};
const rest=p=>{Pl.heal(Math.round(Pl.hpMax()*p));if(Pl.qiMax())Pl.addQi(Math.round(Pl.qiMax()*p));UI.hud()};
/* 簡易版（系統擂台不在時）：一般戰棋，擊倒不昏迷、不扣錢、不跳 4 小時 */
async function duel(k,title,mod){const e=foe(k,mod);const oa=UI.ask,oc=Clock.advance;
 UI.ask=function(t,...a){return t=='昏迷'?Promise.resolve(1):oa.call(this,t,...a)};
 Clock.advance=function(m,src){return oc.call(this,src=='昏迷'?0:m,src)};
 let r={win:false};try{r=await Fight.start({id:'B2擂台_'+k,title,enemies:[e],lethal:false,flee:false,noQuick:FOE[k].boss?1:0,lose:'call B2noop'})}finally{UI.ask=oa;Clock.advance=oc}
 if(!r.win)G.p.hp=Math.max(1,Math.round(Pl.hpMax()*.1));return!!r.win}
/* 跑一輪擂台：回傳 {res:'勝'|'敗'|'認輸', won} 或 'end'（擂台殺人，已經走 D-行宮） */
async function ring(id,name,list,intro){
 if(SYS()){const a=DB.T.arena[id];Object.assign(a,{name,intro:intro||'',need:list.length,mode:list.length>1?'守擂':'單場',foes:list.map(([k,m])=>foeEntry(k,m)),heal:.2,place:'雲紋省府',fame:5,win:'',lose:''});
  const r=await Sys2.Arena.run(id);if(r==='end'||!G)return'end';return{res:F('_擂台')||'敗',won:+F('_擂台勝場')||0}}
 let won=0;for(let i=0;i<list.length;i++){const[k,m]=list[i],d=FOE[k];
  const c=await UI.ask(name,`<p>${i==0&&intro?intro+'<br>':''}第 ${i+1}／${list.length} 場　對手：<b>${d.name}</b>（${d.sect}）</p>`,[['迎戰',1],['認輸',0]]);if(!c)return{res:'認輸',won};
  if(!await duel(k,name+`・第 ${i+1} 場`,m))return{res:'敗',won};won++;Pl.fame('雲紋省府',5,name);await Fx.run(foeEntry(k,m).win);
  const y=await UI.ask(name,`<p>${d.name}倒在台上。</p>`,[['收手',0],['補上致命一擊（擂台禁止殺人）',1]]);if(y){await Fx.run('ending D-行宮');return'end'}
  if(i<list.length-1)rest(.2)}
 return{res:'勝',won}}

/* 守擂三場（第 1 天）：結果寫 _B2守擂勝（勝場數） */
DB.hook('B2守擂',async(mode)=>{const st=B.seat();const L=[];
 if(F('_B2首戰')=='霍炎')L.push('霍炎');
 const pool=st=='鐵衣司'?['羅漢寺弟子','神宗弟子','九仙弟子','極焰弟子']:st=='羅漢寺'?['鐵衣七品','神宗弟子','極焰弟子']:['李懷義','鐵衣七品','極焰弟子','九仙弟子'];
 for(const k of pool){if(L.length>=3)break;if(k=='李懷義'&&F('李懷義')=='和')continue;if(!L.includes(k))L.push(k)}
 const list=L.slice(0,3).map(k=>[k,(F('戒海')=='怒'&&FOE[k].sect=='羅漢寺'?1.15:1)*(mode=='hide'?1.05:1)]);
 const lh=L.indexOf('李懷義');
 const intro=(mode=='hide'?'你打算只出七分力。':'')+(lh>=0?`第 ${lh+1} 場是李懷義——前幾天他才當眾質疑你沒資格去水麒麟洞。想給他台階，輪到他時可以「認輸」讓他一場（守擂就斷了）。`:'');
 const r=await ring('P2E08守擂','行宮守擂',list,intro);if(r==='end')return'end';
 if(r.res=='認輸'&&lh>=0&&r.won==lh){set('李懷義','和');World.addFav('李懷義',20);await Dlg.line('旁白','你拱了拱手，自己走下擂台。李懷義愣了一下，低聲說了句「承你的情」。')}
 set('_B2守擂勝',r.res=='勝'?3:r.won)});

/* 挑戰輪（第 2 天）：選席、車輪戰。結果寫 行宮彩頭:<席>=玩家、_B2勝羅漢、_B2挑勝、_B2四宗、行宮勝數 */
const SEATS={羅漢寺:{foes:['李狩','慧石','慧空'],prize:'金剛菩提'},神宗:{foes:['神宗弟子','東方浩劫'],prize:'神魂大還丹 2 顆'},九仙道宮:{foes:['九仙弟子','池清瑤'],prize:'蘊靈丹 100、培元丹 10'},極焰劍府:{foes:['霍炎','陳祚'],prize:'極焰窟名額、大炎真經入門篇'},鐵衣司:{foes:['雲若','楊凌'],prize:'七寸劍'}};
async function prize(seat){
 if(seat=='羅漢寺')Inv.give('金剛菩提',1,true);
 else if(seat=='神宗'){const c=await UI.ask('神宗的彩頭','<p>神宗的執事捧上兩顆神魂大還丹：「要丹，還是要換培元丹？兩顆約換三十顆。」</p>',[['要神魂大還丹',1],['換 30 顆培元丹',0]]);if(c)Inv.give('神魂大還丹',2,true);else Inv.give('peiyuan',30,true)}
 else if(seat=='九仙道宮'){Inv.give('yunling',100,true);Inv.give('peiyuan',10,true)}
 else if(seat=='極焰劍府'){Inv.give('極焰窟名額',1,true);Inv.give('大炎真經入門篇',1,true)}
 else if(seat=='鐵衣司'){Inv.give('七寸劍',1,true);set('七寸劍持有者','玩家')}
 set('行宮彩頭:'+seat,'玩家')}
const seatFoes=s=>SEATS[s].foes.filter(k=>!(k=='楊凌'&&B.lingDead())&&!(k=='霍炎'&&F('_B2首戰')=='霍炎'&&(+F('_B2守擂勝')||0)>0));
DB.hook('B2挑戰',async()=>{const me=B.seat();let won=0;set('_B2挑勝',0);
 const avail=()=>Object.keys(SEATS).filter(s=>s!=me&&!F('_B2挑過:'+s)&&!(s=='鐵衣司'&&me!='散席'));
 for(;;){const L=avail().map(s=>[`挑戰${s}席（${seatFoes(s).map(k=>FOE[k].name).join('、')}）　彩頭：${SEATS[s].prize}`,s]);
  if(!L.length)break;L.push(['收手，不再挑戰','stop']);
  const s=await UI.choose(`挑戰輪　已拿下 ${won} 席　生命 ${G.p.hp}／${Pl.hpMax()}`,L);if(s==null||s=='stop')break;
  set('_B2挑過:'+s,1);const mod=s=='羅漢寺'&&F('戒海')=='怒'?1.15:1;
  const r=await ring('P2E08挑戰',`挑戰${s}席`,seatFoes(s).map(k=>[k,mod]),`要連續打倒${s}席所有晉級的人，場間只回兩成。${s=='羅漢寺'&&F('戒海')=='怒'?'戒海記著你頂撞他，羅漢寺的人會全力出手。':''}`);
  if(r==='end')return'end';if(s=='羅漢寺'&&r.won>0)set('_B2勝羅漢',1);
  if(r.res!='勝'){await Dlg.line('旁白',`${s}席的彩頭，留給下一個挑戰的人。你也沒有力氣再上台了。`);break}
  won++;set('_B2挑勝',won);await prize(s);
  Pl.fame('雲紋省府',20,'行宮挑翻'+s);Fx.run('call B2宗 '+s+' -10');
  if(me=='鐵衣司')await Fx.run('call B2皇 10');else{const mf=typeof Fac!='undefined'&&Fac.mainId&&Fac.mainId();if(mf)Fx.run('call B2宗 '+mf+' 20')}
  Fx.run('exp 2h 行宮');rest(.5)}
 set('_B2挑勝',won);const n4=['羅漢寺','神宗','九仙道宮','極焰劍府'].filter(x=>F('行宮彩頭:'+x)=='玩家').length;set('_B2四宗',n4);set('行宮勝數',n4)});
/* 行宮結算：玩家沒拿的彩頭，楊凌活著就歸楊凌，死了留在原宗門（2.7.3 行宮彩頭） */
DB.hook('B2彩頭結算',()=>{const dead=B.lingDead();let n=0;
 for(const s of['羅漢寺','神宗','九仙道宮','極焰劍府']){if(F('行宮彩頭:'+s)=='玩家')continue;if(F('行宮=羅漢守擂')&&s=='羅漢寺'){set('行宮彩頭:'+s,'原宗');continue}set('行宮彩頭:'+s,dead?'原宗':'楊凌');if(!dead)n++}
 if(!F('七寸劍持有者')){const mine=+F('行宮勝數')||0;if(B.member('鐵衣司')&&(dead?mine>=1:mine>n)){Inv.give('七寸劍',1,true);set('七寸劍持有者','玩家');set('行宮彩頭:鐵衣司','玩家')}else{set('七寸劍持有者',dead?'四皇子':'楊凌');set('行宮彩頭:鐵衣司',dead?'原宗':'楊凌')}}
 if(!dead)set('楊凌行宮',n>=4?'大滿貫':'勝'+n)});
DB.hook('B2行宮預設',()=>{set('行宮勝數',+F('行宮勝數')||0);Fx.run('call B2彩頭結算')});

/* ═══ 敵人、戰鬥（夜市、洞內） ═══ */
DB.enemy({id:'張寧',name:'張寧',look:'張寧',lv:20,str:22,agi:18,spi:12,hp:260,skills:['e_hit','e_palm'],xh:.2});
DB.enemy({id:'雲紋捕快',name:'雲紋省府捕快',look:'cop',str:46,agi:32,spi:10,hp:520,skills:['e_cut','e_stab'],elite:1});
DB.enemy({id:'雲紋捕頭',name:'雲紋省府捕頭',look:'cop',str:70,agi:48,spi:14,hp:820,skills:['e_cut','e_sweep','e_stab'],boss:1});
DB.enemy({id:'禹春春',name:'禹春春（獻祭）',look:'禹春春',lv:27,str:19,agi:18,spi:7,hp:420,skills:['e_hit','e_fire','e_roar'],boss:1});
DB.battle({id:'B2張寧',title:'夜市長街：制伏張寧',enemies:['張寧'],lethal:false,flee:false,loseText:'張寧一掌拍在你胸口，你踉蹌坐倒在攤子上。捕快們一擁而上，替你按住了他。'});
DB.battle({id:'B2拒捕',title:'夜市長街：對捕快出手',enemies:['雲紋捕頭','雲紋捕快','雲紋捕快','雲紋捕快'],lethal:false,flee:false,lose:'call B2noop'});
DB.battle({id:'B2禹春春',title:'冰霧山：二次引爆之前',enemies:['禹春春'],mod:1.6,lethal:false,flee:false,lose:'call B2noop',loseText:'他身上的獻祭紋亮得刺眼，一拳把你砸進雪裡。'});
DB.battle({id:'B2禹春春_早',title:'冰霧山：搶在他獻祭之前',enemies:['禹春春'],mod:1.2,lethal:false,flee:false,lose:'call B2noop',loseText:'他身上的獻祭紋亮了起來，一拳把你砸進雪裡。'});
/* 襲擊捕快打輸＝D-拒捕（不跳昏迷視窗） */
DB.hook('B2死戰',async id=>{const oa=UI.ask;UI.ask=function(t,...a){return t=='昏迷'?Promise.resolve(1):oa.call(this,t,...a)};try{const r=await Fight.start(id);set('_勝',r.win?1:0)}finally{UI.ask=oa}});

/* ═══ P2E08 雲紋省府行宮比武（世界主線節點） ═══ */
DB.event({id:'P2E08',kind:'big',name:'雲紋省府行宮比武',pre:'P2E04e',gap:10,wait:1,waitFor:()=>{if(!G||World.flag('赴雲紋')!='同行')return 0;const s=G.ev['P2E07-抵雲紋'];return s&&s.s=='完成'?s.day+1:null},len:2,
 get where(){return F('_P2E08段')=='挑戰'?{map:B.mp('行宮演武場'),npc:'戒海',area:'雲紋省府・行宮演武場（挑戰輪）'}:{map:B.mp('行宮庭院'),area:'雲紋省府・行宮庭院'}},
 get when(){return F('_P2E08段')=='挑戰'?(G=>G.cal.day>(+World.flag('P2E08起日')||0)&&Clock.hour()>=7&&Clock.hour()<19):'hour:7-19'},
 get whenText(){return F('_P2E08段')=='挑戰'?`開服第 ${(+World.flag('P2E08起日')||0)+1} 天起的白天，${Clock.at(7)}～${Clock.at(19)}`:'白天'},
 elig:G=>B.quota(),
 join:'有水麒麟洞名額（到雲紋省府行宮）；七品才好上擂，八品可以報名',stances:['頂回戒海／低頭解釋（鐵衣司）','為鐵衣司守擂並挑戰四宗','為本宗出戰（羅漢寺）','散席挑戰','留手藏拙','打假賽','不參加'],
 start:'d_P2E08',def:'call B2行宮預設; call B2收赴雲紋',
 /* 沒名額、比武自己結束時跳一則說明（巡查 2026-12-08：原本只有一則傳聞，赴雲紋還照樣叫你去） */
 get autoPop(){return'你沒有水麒麟洞的名額，雲紋省府的行宮比武沒有你的份，已經照常比完了。\n'+this.defText},
 get defText(){return B.lingDead()?'雲紋行宮的比武散了。鐵衣司守擂成功的只有雲若一個，四大一流的彩頭沒人挑得動，全留在原宗門。':'雲紋行宮的比武，鐵衣司只有雲若和楊凌守擂成功。第二天楊凌把自由點全加在敏捷上，連挑羅漢寺、神宗、九仙道宮、極焰劍府，四宗彩頭全被他一個人拿走。'},
 get autoText(){return this.defText}});

/* 行宮比武結束（不管有沒有參加）：還沒動身的「赴雲紋」一起收掉 */
DB.hook('B2收赴雲紋',()=>{const s=G.ev['P2E07'];if(s&&['完成','放棄','自動'].includes(s.s))return;G.ev['P2E07']=Object.assign(s||{},{s:'自動',day:G.cal.day});if(typeof Ex!='undefined')Ex.dirty()});
DB.dialog('d_P2E08',`
# start
! call B2同步
@if flag:_P2E08段=挑戰 -> day2
! call B2記 P2E08起日
旁白：雲紋省府，行宮。朱紅宮牆裡擺滿了看台，六面旗子分別插著鐵衣司、神宗、羅漢寺、九仙道宮、極焰劍府，還有一面寫著「散席」。
旁白：四皇子趙征坐在正中的涼棚下。二十出頭，眉眼溫和，坐姿卻像一桿槍。
@if flag:_B2鐵衣 -> brief
-> brief2
# brief
四皇子：鐵衣司這三十位，這趟入洞就是你們的七品考核——考的不是殺了多少人，是我活著出來。
四皇子：今天各宗切磋，本來沒鐵衣司的事。不過各家都出了彩頭，鐵衣司不能空著手。我替你們出一份：七寸劍。
四皇子：鐵衣司的人不能挑自家的席位。明天的挑戰輪，你們三十人裡誰拿下的一流宗門席位最多，七寸劍就歸誰。
旁白：看台上一陣騷動。七寸劍是二流武技，以氣血凝劍，識貨的人都知道它值多少。
@if flag:_B2戒海 -> jiehai
-> rules
# brief2
旁白：一個司禮太監扯著嗓子念規矩：各宗切磋，點到為止，勝者得彩頭。散席的，也可以上。
@if flag:_B2一流 -> rules
@if flag:_B2鐵衣 -> rules
-> huoyan
# jiehai
旁白：羅漢寺的看台上站起一個灰袍老僧。羅漢寺六品首座，戒海。
# jh_jail
戒海：鐵衣司好大的官威。覺明上門討個公道，就被你們扣上「戎族奸細嫌疑」，連人帶徒弟關進大牢。今天佛門也想問一句：這嫌疑，是查出來的，還是安上去的？
-> jh_opt
# jh_opt
旁白：鐵衣司這邊沒人吭聲，好幾道目光落到了你身上。頂回去，羅漢寺的人上台會對你下重手；客氣一點，戒海或許記你的好。
? 頂回去：「佛門清淨地出來的人，上門打傷礦村管事，大師倒是先問問他。」 {flag 戒海=怒; call B2宗 鐵衣司 10; call B2宗 羅漢寺 -10} -> jh1
? 低頭解釋：覺明確實有嫌疑，案子查清就能保釋 {flag 戒海=平; call B2宗 羅漢寺 5} -> jh2
? 不吭聲 -> jh3
# jh1
旁白：鐵衣司的看台上有人憋不住笑出了聲。戒海的臉沉了下來。
戒海：好一張利嘴。待會兒上了擂台，但願你的拳頭也這麼利。
系統：羅漢寺席的人會對你全力出手。
-> rules
# jh2
戒海：……既然有規矩可循，老衲等著鐵衣司查個明白。
旁白：戒海坐了回去，多看了你一眼。
-> rules
# jh3
@if flag:_B2凌死 -> jh3d
楊凌：（懶洋洋地）大師要公道，去州府大牢遞狀子。在這裡喊，喊不出覺明。
旁白：戒海盯著楊凌看了很久，坐了回去。
-> rules
# jh3d
雲若：案子在辦，大師有話，請到長河州府治安處說。
旁白：戒海冷哼一聲，坐了回去。
-> rules
# huoyan
旁白：你剛在散席那頭找了個空位，一個穿赤紅勁裝的年輕人就攔在面前。腰上的劍穗是極焰劍府內門的樣式。
霍炎：哪來的散席？這裡是一流宗門和鐵衣司議事的地方。你的位子，在牆根那頭。
? 我有名額，四皇子都沒趕我。 -> hy_a
? 那你下場試試，看誰晦氣。 {flag _B2首戰=霍炎} -> hy_b
? 不理他，走去牆根坐下。 -> hy_c
# hy_a
霍炎：名額？二流宗門十幾個名額還得塞個生面孔進來，可見你們門裡沒人了。進了洞跟緊點，別死在我們劍府弟子腳邊，晦氣。
-> rules
# hy_b
霍炎：八品也敢叫陣？好，守擂第一場就你。打斷你一條胳膊，算我替你師門上一課。
-> rules
# hy_c
旁白：你在牆根坐下。旁邊一個紮馬尾的姑娘湊過來，小聲說：「別理他，他對我們外門的也是這副德性。」
旁白：是極焰劍府的玩家，姜天愛。
! fav 薑天愛 +5
-> rules
# rules
系統：擂台規矩：十二丈見方，出界、被擊倒（生命不到一成）、認輸都算輸。禁止殺人，殺人者交四皇子處置。兵器、暗器、用毒都可以。
系統：守擂：自願上台當擂主，連勝三場晉級，場間回兩成生命氣血。明天是挑戰輪：挑戰哪一席，就要連續打倒那一席所有晉級的人。
系統：比武中可以加自由點，即時生效。基礎力量 100、敏捷 70 以上就是「六品氣息」，上船時會被取消入洞資格。
@if flag:_B2品 -> pick
旁白：你的品級還不到八品，司禮太監看了你的名牌一眼，搖搖頭：「上擂要八品以上。看台上坐吧。」
-> watch
# pick
旁白：一個神宗弟子從你身後經過，袖子裡的手往你這邊一伸，是個小瓷瓶。
神宗弟子：（壓低聲音）三顆培元丹。待會兒碰上我們的人，手軟一點。
@if flag:_B2羅漢 -> pick_lh
? 上擂守擂（全力） {unflag _B2藏} -> fight
? 上擂，但留手藏拙（只守擂，明天不挑戰，也就拿不到挑戰輪的彩頭） {flag _B2藏} -> fight_h
? 收下培元丹，打假賽（拿三顆培元丹；明天不能挑戰；可能被四皇子看穿，七品考核扣分） -> fake
? 不上擂，在看台上看 -> watch
# pick_lh
? 為羅漢寺守擂（守住羅漢寺席） -> fight
? 不上擂，在看台上看 -> watch
# fight
! call B2守擂
@if flag:_B2守擂勝=3 -> win1
-> lose1
# fight_h
! call B2守擂 hide
! flag 行宮=藏拙
@if flag:_B2守擂勝=3 -> hide1
-> lose1
# hide1
旁白：三場都贏了，你每一場都贏得不太好看——剛好贏，沒有多餘的招。
! flag 行宮晉級; exp 3h 行宮
系統：你晉級了，但打算明天不挑戰。
-> night1
# win1
旁白：第三個對手被你擊倒在擂台邊，司禮太監高聲唱名：「三場連勝——晉級！」
! flag 行宮晉級; exp 3h 行宮
@if flag:_B2凌死 -> win1d
@if flag:_B2鐵衣 -> win1t
旁白：散席那邊爆出一陣叫好。今天散席裡守擂成功的，就你一個。
-> night1
# win1t
旁白：鐵衣司三十人裡，守擂成功的只有三個：雲若、楊凌，和你。
-> night1
# win1d
@if flag:_B2鐵衣 -> win1dt
-> night1
# win1dt
旁白：鐵衣司三十人裡，守擂成功的只有兩個：雲若，和你。
-> night1
# lose1
! exp 1h 行宮
@if flag:_B2鐵衣 -> lose1t
旁白：你沒能連過三場。今天守擂成功的散席不多，四宗的人看你的眼神，跟看其他散席沒什麼兩樣。
-> night1
# lose1t
@if flag:_B2凌死 -> lose1d
旁白：鐵衣司今天守擂成功的，只有雲若和楊凌。
-> night1
# lose1d
旁白：鐵衣司今天守擂成功的，只有雲若一個。
-> night1
# fake
旁白：你把瓷瓶收進袖子。第二場碰上神宗弟子，你挨了一掌，順勢倒出了擂台邊線。
! flag 行宮=假賽; item peiyuan +3; call B2擲 50 _B2穿
@if spi>=50 -> fake_hi
-> fake_chk
# fake_hi
! call B2擲 25 _B2穿
-> fake_chk
# fake_chk
@if flag:_B2穿=1 -> fake_seen
旁白：沒人看出來。神宗弟子朝你點了點頭。
-> night1
# fake_seen
旁白：涼棚下，四皇子放下了茶盞，看了你很久。他什麼也沒說。
! call B2皇 -10; flag 假賽被看穿
系統：四皇子看穿了你在打假賽。鐵衣司的考核會記上一筆。
-> night1
# watch
旁白：你在看台上看了一整天。
@if flag:_B2凌死 -> watch_d
旁白：鐵衣司守擂成功的只有雲若和楊凌。楊凌每一場都打得很快，快到看台上很多人還沒看清他出了什麼招。
-> night1
# watch_d
旁白：鐵衣司守擂成功的只有雲若一個。
-> night1
# night1
旁白：日頭偏西，守擂散了。明天辰時，行宮演武場，挑戰輪。
? 在行宮客舍住一晚，明天一早直接去演武場 {call B2過夜 P2E08起日 8} -> day2
? 先離開（明天白天到行宮演武場） {call B2段 P2E08 挑戰} -> end
# day2
! call B2同步; flag _P2E08段=挑戰
旁白：行宮演武場。中央的擂台四角各立一根旗杆，各宗晉級的人坐在自己的旗下。
@if flag:行宮=假賽 -> spect
@if flag:行宮=藏拙 -> spect
@if !flag:行宮晉級 -> spect
@if flag:_B2羅漢 -> lohan
旁白：司禮太監：「挑戰輪——要挑哪一席，就上台把那一席的人一個一個打下去！」
? 上台挑戰 -> chal
? 算了，今天就看著 -> spect
# chal
! call B2挑戰
@if flag:_B2挑勝=0 -> chal0
@if !flag:_B2鐵衣 -> sanxi
@if flag:_B2四宗=4 -> slam
! call B2行宮勝
-> after
# chal0
旁白：你沒能拿下任何一席。台下的人很快就把目光移到了下一個挑戰者身上。
-> after
# sanxi
! flag 行宮=散席勝; flag 四宗盯上
旁白：散席的人挑翻了一流宗門的席位。四宗看台上一陣騷動，好幾個執事交頭接耳。
@if flag:_B2四宗=4 -> slam
-> after
# slam
! flag 行宮=大滿貫; exp 3h 行宮
旁白：四宗的席位，全倒在你手下。整個演武場安靜了好一會兒，才有人帶頭叫好。
旁白：九仙道宮的長老楊洪、神宗的長老李如海，幾乎同時站了起來。
楊洪：小友這身本事，窩在{flag:_B2席}可惜了。九仙道宮外門的位子給你留著，青蛟身法當見面禮。
李如海：神宗不講虛的。來了就是外門，流光身法現在就能給你。
旁白：九仙道宮、神宗這一期都不在趙國開門收人。答應了也不用換門派，只是先拿一門身法（兩門身法一樣好）、欠一份人情。
? 跟楊洪去九仙道宮（外門） {flag 招攬=九仙道宮; art 青蛟身法; fav 楊洪 +20; call B2宗 九仙道宮 20} -> slam_y
? 跟李如海去神宗（外門） {flag 招攬=神宗; art 流光身法; fav 李如海 +20; call B2宗 神宗 20} -> slam_y
? 都婉拒 {flag 招攬=拒} -> slam_n
# slam_y
旁白：你點了頭，長老當場把你的名字記進了外門的名冊。你還是原來的身份，只多了一門功法、一份人情。
-> after
# slam_n
旁白：兩位長老對看一眼，各自坐下。楊洪笑了笑：「人各有志。」
-> after
# lohan
旁白：你坐在羅漢寺的旗下。慧空在你左手邊閉目養神，慧石在右手邊把胸口拍得啪啪響。
@if flag:_B2凌死 -> lohan_d
旁白：鐵衣司那邊，楊凌站起來了。他先上台，一鋤鑿碎了慧石的金鐘罩，又和慧空對了十幾招，把他逼出了界。
旁白：然後他看向你。
楊凌：最後一個？
! call B2戰楊凌守擂
@if flag:_勝=1 -> lohan_w
旁白：你倒下的時候，楊凌已經轉身去拿金剛菩提了。
-> after
# lohan_w
旁白：楊凌被你逼出了界。他站在台下看了看自己的鞋，又看了看你，什麼也沒說。
! flag 行宮=羅漢守擂; flag 行宮彩頭:羅漢寺=原宗; call facContrib 羅漢寺 500 行宮守擂; call B2凌好感 -10
旁白：金剛菩提保住了。戒海在看台上撫掌大笑。
-> after
# lohan_d
旁白：鐵衣司那邊沒人上來挑羅漢寺席。只有一個鐵衣七品硬著頭皮上台，被你三招送了下去。
! flag 行宮=羅漢守擂; flag 行宮彩頭:羅漢寺=原宗; call facContrib 羅漢寺 500 行宮守擂
-> after
# spect
@if flag:_B2凌死 -> spect_d
旁白：挑戰輪是楊凌一個人的戲。
旁白：他上台前把什麼東西往面板上一按，整個人的步子一下輕了。他用鶴嘴鋤鑿開慧石的金鐘罩，又快得讓慧空的掌風一次都沒沾上身。
旁白：之後是神宗的東方浩劫，被鑿中肩膀認輸；九仙道宮的池清瑤；極焰劍府的陳祚。
旁白：四宗的彩頭，一樣一樣擺到了他面前。他當場把金剛菩提和兩顆神魂大還丹吃了下去。
-> after
# spect_d
旁白：挑戰輪沒什麼看頭。雲若挑了一席，在第二場被逼出界；四大一流的彩頭，最後全都留在原宗門手裡。
-> after
# after
! call B2彩頭結算
@if flag:掛單牒 -> eve
@if flag:_B2羅漢 -> eve
@if flag:_B2勝羅漢 -> gd
@if flag:戒海=平 -> gd_s
-> eve
# gd_s
@if str>=40 -> gd
-> eve
# gd
旁白：散場時，戒海叫住了你。
戒海：你的拳腳，在羅漢寺能更進一步。羅漢寺的名額裡，老衲留了兩個臨場點名的。
戒海：這是掛單牒。持牒免苦役，水麒麟洞出來之後，隨老衲搭寺裡的船南下，直接闖十八銅人巷。
@if flag:_B2鐵衣 -> gd_t
? 收下掛單牒 {item 掛單牒; flag 掛單牒=1; flag 羅漢寺路線=乙} -> gd_y
? 婉拒 {flag 掛單牒=拒} -> eve
# gd_t
旁白：（你是鐵衣司的人，本來就在四皇子的隊裡。收了掛單牒也不換隊，只是多一條路。）
? 收下掛單牒 {item 掛單牒; flag 掛單牒=1; flag 羅漢寺路線=乙} -> gd_y
? 婉拒 {flag 掛單牒=拒} -> eve
# gd_y
戒海：好。進了洞，跟著慧空走。
-> eve
# eve
! call B2到 18
@if flag:_B2凌死 -> eve2
旁白：散場時夕陽已經沉到宮牆後面。四宗的玩家互相使眼色，最後一場讓羅漢寺的李狩撿了個晉級。
-> eve2
# eve2
旁白：行宮外頭，雲紋的夜市一條街一條街地亮了起來。
`);
DB.hook('B2行宮勝',()=>{const n=+F('_B2四宗')||0;set('行宮',n>=4?'大滿貫':'勝'+n)});
DB.hook('B2戰楊凌守擂',async()=>{const r=await ring('P2E08單場','行宮挑戰輪：楊凌挑戰羅漢寺席',[['楊凌',1]],'楊凌連過慧石、慧空，最後站到了你面前。');if(r==='end')return'end';set('_勝',r.res=='勝'?1:0)});

/* ═══ 宵夜（2.9 示例 4）：P2E08 完成當晚，臨江樓 ═══ */
DB.event({id:'V宵夜',kind:'visit',pre:'P2E08',gap:0,hour:20,late:0,
 req:G=>B.inYW()&&!F('_P2E10段')&&!Ev.isDone('P2E10')&&(B.top1()||!B.lingDead()&&(World.fav('楊凌')>=20||(+F('楊凌好感')||0)>=20||B.member('鐵衣司')&&!!F('行宮晉級'))),
 start:'d_B2宵夜'});
DB.dialog('d_B2宵夜',`
# start
! call B2同步; chance P2E09a heard
@if flag:_B2榜一 -> me
旁白：你正要回客棧，楊凌從後面拍了拍你的肩。
楊凌：有人請宵夜。一起？
-> go
# me
旁白：你剛走出行宮，四個人就攔在了路口。一個比一個面熟——排行榜上那幾個一流宗門的玩家。
-> go
# go
! call B2往 臨江樓 600
旁白：臨江樓，二樓臨街的雅座。
! call B2掌櫃
@if flag:_B2榜一 -> me2
林彩衣：（衝著楊凌）榜一大佬，賞臉吃個宵夜？我們四個一流宗門的，加起來都沒你一個人風光。
張神道：我就直說了，我們是來抱大腿的。我在神宗是外門，藏經閣的門檻都還沒摸過。你到底怎麼升這麼快？
楊凌：挖礦。
李狩：……我們一開始也以為你在開玩笑。
姜天愛：我信！我回去就挖！欸，極焰劍府後山有礦嗎？
? 插話：「先說你們知道什麼，我們再說我們的。」 -> b
? 低頭吃菜 -> tail
# me2
林彩衣：榜一大佬，賞臉吃個宵夜？我們四個一流宗門的，加起來都沒你一個人風光。
張神道：我就直說了，我們是來抱大腿的。我在神宗是外門，藏經閣的門檻都還沒摸過。你到底怎麼升這麼快？
? 挖礦。 -> a
? 先說你們知道什麼，我再說我的。 -> b
# a
李狩：……我們一開始也以為你在開玩笑。
姜天愛：我信！我回去就挖！欸，極焰劍府後山有礦嗎？
! fav 薑天愛 +5
-> tail
# b
林彩衣：爽快。九仙道宮那邊在傳，這次洞裡不只有水菩提，還有「一位前輩」要接回去。是誰，沒人肯說。
張神道：神宗也有人在講，戎族那邊最近很安靜——安靜得不太正常。
! flag 知曉人仙傳聞=1; fav 林彩衣 +10; fav 張神道 +10; fav 李狩 +10; fav 薑天愛 +10
-> tail
# tail
旁白：菜上到第三道，遠處街口傳來一陣叫罵和桌椅翻倒的聲音。有個年輕人扯著嗓子喊：「我是觀星書院的！你們這些衙差，誰敢動我！」
? 下樓去夜市長街看看 {call B2往 夜市長街 900} -> end
? 先吃完再說 -> end
`);
/* 臨江樓掌櫃依身份改稱呼（2.9 示例 1）：官身＞一流＞二流＞幫派＞名聲＞無 */
DB.hook('B2掌櫃',async()=>{const m=B.member,huji=G.p.id&&G.p.id!='流民';let t;
 if(m('鐵衣司')){const hi=(typeof Fac!='undefined'&&Fac.rank('鐵衣司')>=2)||/八品|七品/.test(F('造冊品級')||'');t=hi?'大人親臨，小店蓬蓽生輝！小二，把那罈二十年的女兒紅搬上來！':'喲，差爺辛苦！樓上雅座一直給您留著，今兒這頓算小店孝敬。'}
 else if(m('羅漢寺'))t='大師！素齋這就好。……您當真不喝酒？那就好，那就好。';
 else if(m('大衍劍宗'))t='原來是大衍山的少俠。這劍穗新得發亮，剛入門吧？給您打九折。';
 else if(m('觀星書院'))t='先生請上座。讀書人肯來，是小店的福氣。要不要備一副筆墨？';
 else if(World.fameOf('雲紋省府')>=60)t='您、您就是行宮那位？今晚臨江樓您包下都成，分文不收！';
 else if(!huji)t='剩飯在後門。前門別杵著，擋我客人。';
 else t='客官幾位？樓下散座請，陽春麵一碗兩文。';
 await Dlg.line('臨江樓掌櫃',t)});

/* ═══ P2E09a 夜市傳道（小機緣：P2E08 完成當晚起兩天，夜裡） ═══ */
DB.event({id:'P2E09a',kind:'chance',name:'夜市神仙教傳道',pre:'P2E08',days:[0,1],tries:[{}],when:'night',
 get where(){return{map:B.mp('夜市長街'),x:1250,label:'傳道的人',area:'雲紋省府・夜市長街'}},need:'夜裡（戌時 PM 07:00～卯時 AM 05:00）到夜市長街',start:'d_P2E09a'});
DB.dialog('d_P2E09a',`
# start
! call B2同步
@if !night -> day
旁白：夜市長街的角落，三個人圍著一張破桌子。桌上供著一尊沒有臉的泥像，香插了一大把。
傳道者：諸位道友！神仙已經降世，就在你我中間！這方天地，是神仙給我們的試煉——
傳道者：卡在十級轉不了職的，找不到門路入宗的，別灰心。神仙教不問出身，入了教，當天就能轉職！
@if flag:_B2無業 -> stuck
旁白：路過的人大多繞著走。有兩個穿粗布衣的年輕玩家停下腳步，眼睛發亮。
-> opt
# stuck
傳道者：（一眼看見你）這位道友，十級了吧？身上連個職業都沒有。來，教主說了，像你這樣的，最得神仙眷顧。
-> opt
# opt
? 跟他們走（明天清晨去城外廢廟入教） {flag 神仙教=約; chance P2E09a done} -> join
? 叫巡夜的捕快來（舉報） {chance P2E09a done} -> report
? 聽聽就走 -> end
# join
傳道者：好！明天卯時，出城往北三里，有座廢廟。報「神仙降世」四個字就行。
-> end
# report
旁白：你朝巷口巡夜的捕快招了招手。傳道的三個人還在念，就被按在了桌上，泥像摔成了兩半。
捕快：（在其中一人懷裡搜出一個油紙包，聞了聞，臉色變了）這是……火藥？
傳道者：別、別抓我！是教裡發的！說是戎族那邊來的好東西，炸礦用的！
! flag 神仙教=舉報; flag 知曉炸藥=1; camp 朝廷 +5; camp 神仙教 -20; exp 1h 舉報
旁白：捕快把人押走了，走前多看了你一眼：「多謝。這事我會報上去。」
-> end
# day
旁白：大白天的，夜市長街只剩幾個收攤的。那幾個傳道的人，要晚上才會出來。
`);
/* 隔天清晨，城外廢廟入教 */
DB.event({id:'V入教',kind:'visit',pre:'P2E08',gap:1,hour:5,req:'flag:神仙教=約',start:'d_B2入教'});
DB.dialog('d_B2入教',`
# start
旁白：天還沒亮，你照約定出了城，往北三里。廢廟的門板歪在一邊，裡面點著一圈白蠟燭。
旁白：十幾個人跪在泥像前，大多是沒轉職的玩家。一個戴斗笠的護法挨個在他們手腕上烙下一個小小的印記。
護法：入了教，就是神仙的人。神仙要你生，你就生；要你死，你也死得其所——死了，就能回去。
? 跪下入教（善惡 −100；你的職業會變成邪教徒，已經轉過職的話佔掉副職業） -> yes
? 假意入教，回頭報給鐵衣司（一樣要烙印，職業欄一樣會變成邪教徒；朝廷名聲 +10） -> spy
? 轉身走人 {flag 神仙教=拒} -> no
# yes
旁白：烙鐵貼上手腕，痛得你眼前一白。印記滲出一點黑血，很快就看不見了。
! flag 神仙教=入教; karma -100; camp 神仙教 +30; call B2邪教徒
護法：生死烙印，你已經有了。獻祭的法子，等你到了壇口再教。
-> end
# spy
旁白：烙鐵貼上手腕，痛得你眼前一白。你咬著牙磕了頭，把廟裡每一張臉都記了下來。
! flag 神仙教=臥底; flag 鐵衣司線人=1; camp 神仙教 +10; camp 朝廷 +10; call B2邪教徒
旁白：回城後，你找機會把廢廟的事告訴了鐵衣司，廟裡那十幾張臉，你一張一張說給了他們聽。
-> end
# no
護法：（在你背後冷笑）不信神仙的人，到死都回不去。
`);
DB.hook('B2邪教徒',()=>{set('技能:生死烙印',1);set('技能:獻祭',1);set('轉職:邪教徒',1);if(!G.p.job)Pl.jobChange('邪教徒');else if(!G.p.job2)Pl.jobChange('邪教徒',true)});

/* ═══ P2E10 觀星書院張寧拒捕（世界主線節點） ═══ */
DB.event({id:'P2E10',kind:'big',name:'觀星書院張寧拒捕',pre:'P2E08',gap:0,len:2,
 get where(){return F('_P2E10段')=='港口'?{map:B.mp('港口棧橋'),area:'雲紋港・港口棧橋（出航前）'}:{map:B.mp('夜市長街'),x:900,area:'雲紋省府・夜市長街，行宮比武結束當晚'}},
 get when(){return F('_P2E10段')=='港口'?(G=>G.cal.day>(+World.flag('P2E10起日')||0)&&Clock.hour()>=6&&Clock.hour()<19):'night'},
 get whenText(){return F('_P2E10段')=='港口'?`開服第 ${(+World.flag('P2E10起日')||0)+1} 天起的白天，${Clock.at(6)}～${Clock.at(19)}（出航前）`:'夜裡'},
 elig:G=>B.quota()||B.member('觀星書院')||B.inYW(),
 join:'人在雲紋夜市長街（當晚）、雲紋港（隔天）',stances:['協助拘捕','勸張寧服軟','幫張寧拒捕','旁觀','港口：為鐵衣司作證','港口：為書院作偽證','港口：沉默'],
 start:'d_P2E10',def:'call B2拒捕預設',
 get defText(){return B.lingDead()?'雲紋夜市，觀星書院的玩家張寧當街打人、掌摑捕快，拒捕被亂刀砍死。隔天港口上，顧濰州向鐵衣司問責；秦末和四大一流的四個玩家出來作證，顧濰州只好認錯。榜上第十換成了苦覺寺的慧東。':'雲紋夜市，觀星書院的玩家張寧當街打人、掌摑捕快，拒捕被亂刀砍死。隔天港口上，顧濰州向鐵衣司問責；楊凌、秦末和四大一流的四個玩家一齊作證，顧濰州只好認錯。榜上第十換成了苦覺寺的慧東。'},
 get autoText(){return this.defText}});
DB.hook('B2拒捕預設',()=>{if(!F('張寧'))set('張寧','死');set('顧濰州認錯',1)});
DB.hook('B2起日10',()=>{if(!F('P2E10起日'))set('P2E10起日',B.doneDay('P2E08')!=null?B.doneDay('P2E08'):G.cal.day)});
/* 勸服判定：精神、張寧好感、同窗 */
DB.hook('B2勸',()=>{const p=Math.max(.1,Math.min(.9,.25+(Pl.st('spi')-12)*.008+World.fav('張寧')/100+(B.member('觀星書院')?.25:0)));set('_B2勸成',Math.random()<p?1:0)});
DB.hook('B2黑榜',async()=>{await Fx.run('bounty crime 鐵衣')});

DB.dialog('d_P2E10',`
# start
! call B2同步; call B2起日10
@if flag:_P2E10段=港口 -> port
旁白：雲紋夜市長街。燈籠一盞挨一盞，烤魚、糖人、賣藥的吆喝聲擠成一團。街角幾個人圍著一尊沒有臉的泥像念念有詞。
! chance P2E09a heard
旁白：前面一個攤子被掀翻了。賣餛飩的老漢坐在地上捂著臉，一個穿儒衫的年輕人還在踹他的鍋。
張寧：狗東西！一碗餛飩敢收我五文？知道我是誰嗎？我是觀星書院的童生！
@if flag:_B2觀星 -> mate
-> cop
# mate
張寧：（看見你）欸——同窗！你來得正好！你跟這些人說說，書院的士子是不是不跪衙差！
-> cop
# cop
旁白：兩個巡夜的捕快擠了過來。年紀大的那個賠著笑：「這位公子，有話好說，先把鍋放下——」
旁白：啪。張寧一巴掌甩在捕快臉上。
張寧：衙差也配跟我說話？叫你們主事來！
旁白：四周一下子靜了。年紀大的捕快慢慢轉過頭，對同伴說了一句：「叫人。」街口很快圍上來七八個帶刀的。
@if flag:_B2鐵衣 -> pick_t
? 上前協助拘捕，制伏張寧 -> help
? 勸張寧服軟（同為玩家，勸他低頭） -> talk
? 幫張寧，對捕快出手 -> resist
? 站在一旁看 -> watch
# pick_t
? 亮出鐵衣司腰牌，協助拘捕 -> help
? 勸張寧服軟（同為玩家，勸他低頭） -> talk
? 站在一旁看 -> watch
# help
旁白：你從人群裡走出來，擋在張寧和捕快中間。
張寧：你、你又是哪根蔥？滾開！
! battle B2張寧
旁白：張寧被你按在地上，臉貼著灑了一地的餛飩湯，還在罵。
? 留活口，交給捕快 {flag 張寧=捕; camp 朝廷 +5; call B2宗 觀星書院 -10; exp 2h 拘捕} -> help_a
? 他還在掙扎——下重手 {flag 張寧=死; camp 朝廷 +5; call B2宗 觀星書院 -10; karma -10; exp 2h 拘捕} -> help_k
# help_a
旁白：捕快給張寧上了鐵鍊。他一路被拖走，一路喊著要上京告狀。
捕快頭：（揉著臉）多謝。明天港口要是有人問起，還請你說句實話。
-> night
# help_k
旁白：你手上一重，張寧不動了。捕快們面面相覷，最後還是年紀大的那個開了口：「拒捕，當場格殺。我們都看見了。」
-> night
# talk
旁白：你走到張寧身邊，壓低聲音。
我：這裡不是學校，捕快手上的刀是真的。在神域，死了就是真死。先低頭，罰點錢了事，人活著比什麼都要緊。
! call B2勸
@if flag:_B2勸成=1 -> talk_ok
張寧：（甩開你）少嚇我！書院的規矩寫得清清楚楚——你們這些沒讀過書的懂什麼！
旁白：他推開你，又朝捕快衝了過去。
? 這下只能協助拘捕了 -> help
? 退開，不管了 -> watch
# talk_ok
旁白：張寧的手抖了一下。他看看四周越圍越多的刀，又看看你，喉結動了動。
張寧：……我、我賠他的鍋。我跟你們走。
旁白：捕快頭鬆了口氣，只罰了他十兩銀子，叫他給老漢賠了攤子。
! flag 張寧=生; call B2宗 觀星書院 10; karma +20; fav 張寧 +20; exp 3h 勸服
張寧：（小聲）……謝了。我還以為，這裡跟遊戲一樣。
-> night
# resist
系統：對捕快出手＝襲擊官差：打輸當場被殺；打贏也會上鐵衣司黑榜，朝廷名聲 −30。
? 還是要動手 -> resist2
? 算了 -> pick_back
# pick_back
@if flag:_B2鐵衣 -> pick_t
? 上前協助拘捕，制伏張寧 -> help
? 勸張寧服軟（同為玩家，勸他低頭） -> talk
? 站在一旁看 -> watch
# resist2
旁白：你一拳砸倒了離張寧最近的捕快。街口響起了一片拔刀聲。
! flag 拒捕=1; camp 朝廷 -30; karma -50
! call B2死戰 B2拒捕
@if flag:_勝=0 -> resist_die
旁白：你殺出了一條血路。回頭時，張寧已經倒在亂刀底下，儒衫被血浸成了黑色。
! flag 張寧=死; call B2黑榜
旁白：你翻牆鑽進了漆黑的巷子。
! call B2完成 P2E10 P2E10起日
-> end
# resist_die
! ending D-拒捕
-> end
# watch
旁白：你沒有動。張寧推倒了第二個捕快，第三把刀就落了下來。然後是第四把、第五把。
旁白：人群散開的時候，地上只剩一灘血和一卷踩爛的書。
! flag 張寧=死
-> night
# night
旁白：捕快們收拾了現場，夜市又慢慢熱鬧起來，好像什麼都沒發生過。
旁白：明天一早，水麒麟洞的人要在雲紋港上船。觀星書院的人，肯定不會讓這件事就這麼過去。
? 回客棧睡一覺，天亮直接去港口 {call B2過夜 P2E10起日 7} -> port
? 先在夜市逛逛（明天白天到港口棧橋） {call B2段 P2E10 港口} -> end
# port
! call B2同步; flag _P2E10段=港口
旁白：雲紋港。漕幫的巨艦一艘接一艘泊在棧橋邊，水麒麟洞的名額持有者排成長隊，等著上船驗身。
@if flag:張寧=生 -> port_live
旁白：隊伍還沒動，一群穿儒衫的人就把棧橋堵住了。領頭的中年人面白無鬚，背著手，正是觀星書院雲紋分院的六品先生，顧濰州。
@if flag:張寧=捕 -> port_held
顧濰州：昨夜我書院童生張寧，在夜市被鐵衣司當街砍死。士子不跪衙差，這是國子監的規矩！今天不給個交代，我就上京告御狀！
-> port_w
# port_held
顧濰州：昨夜我書院童生張寧，在夜市被鐵衣司當街鎖走，到現在還關著！士子不跪衙差，這是國子監的規矩！今天不放人，我就上京告御狀！
# port_w
旁白：四皇子站在船頭，沒有說話。陸雲琛皺著眉，看向昨夜在場的人。
@if met:陸雲琛 -> port_w2
旁白：（陸雲琛是雲紋省府鐵衣司治安處的主事，這次管港口的秩序。）
! mem 陸雲琛 見過
# port_w2
@if flag:_B2觀星 -> port_mate
-> port_opt
# port_mate
顧濰州：（看見你）你也是書院的人。昨夜你在場——說，是不是鐵衣司濫殺？
-> port_opt
# port_opt
? 為鐵衣司作證：說出張寧當街打人、掌摑捕快的經過 {flag 港口=證鐵衣; camp 朝廷 +5; call B2皇 5; call B2宗 觀星書院 -10; exp 2h 作證} -> p_true
? 為書院作偽證：說捕快濫殺（書院的人會記你的功；但昨晚在場的人不少，四皇子會看你不順眼） {flag 港口=偽證; call B2皇 -15; call B2宗 觀星書院 20} -> p_lie
? 沉默 -> p_quiet
# p_true
@if flag:_B2觀星 -> p_true_m
-> p_true2
# p_true_m
! call B2宗 清流派 20; fav 顧濰州 -30
-> p_true2
# p_true2
旁白：你把昨夜的事一五一十說了。
@if met:秦末 -> p_true2b
旁白：（人群裡有個叫秦末的玩家，排行榜上有他一號，在雲紋省府一帶混得很熟。）
! mem 秦末 見過
# p_true2b
@if flag:_B2凌死 -> p_true_d
旁白：楊凌、秦末，還有林彩衣、姜天愛、張神道、李狩，一個接一個站了出來，說的跟你一樣。
-> p_true3
# p_true_d
旁白：秦末，還有林彩衣、姜天愛、張神道、李狩，一個接一個站了出來，說的跟你一樣。
-> p_true3
# p_true3
旁白：顧濰州的臉由白轉青，最後朝陸雲琛拱了拱手：「……是書院管教不嚴。」
! flag 顧濰州認錯=1
-> sail
# p_lie
@if flag:_B2觀星 -> p_lie_m
-> p_lie2
# p_lie_m
! call facContrib 觀星書院 300 港口作證; fav 顧濰州 +20
-> p_lie2
# p_lie2
旁白：你說，捕快不問青紅皂白就拔了刀。顧濰州立刻高聲附和。
旁白：林彩衣冷笑一聲，站了出來：「昨晚我們四個就在臨江樓上，看得清清楚楚。」張神道、李狩、姜天愛跟著點頭。
旁白：偽證當場被拆穿。四皇子看你的眼神冷了下來。
! flag 鐵衣司懷恨=1; flag 顧濰州認錯=1
-> sail
# p_quiet
旁白：你什麼也沒說。
@if flag:_B2凌死 -> p_quiet_d
旁白：楊凌、秦末和四大一流的四個玩家出來作證，顧濰州只好認錯。
! flag 顧濰州認錯=1
-> sail
# p_quiet_d
旁白：秦末和四大一流的四個玩家出來作證，顧濰州只好認錯。
! flag 顧濰州認錯=1
-> sail
# port_live
旁白：棧橋那頭，觀星書院的小隊也在排隊。張寧站在隊尾，看見你，遠遠地拱了拱手。
旁白：顧濰州聽說了昨夜的事，只把張寧叫過去罵了一頓，又朝鐵衣司那邊冷冷地哼了一聲，沒再多說什麼。
! fav 張寧 +5
-> sail
# sail
旁白：鼓聲響起，司禮監的人在跳板前擺開長桌，名額持有者一個一個上前驗身。水麒麟洞，八十年一開。
`);

/* ═══ P2E09b 洞內炸冰（洞日 8～9，冰霧山） ═══ */
/* 正常由主線 C 的 X8（洞日 8 冰霧山）直接 dialog d_P2E09b；這個訪客只是後備：洞日 9 申時還在洞裡、沒人處理過禹春春（例如楊凌已死、錯過 X8）才找上門 */
DB.event({id:'P2E09b',kind:'visit',pre:'P2E10',gap:10,hour:15,
 req:G=>B.inCave()&&B.caveDay()==9&&!F('禹春春')&&!F('P2E09b'),start:'d_P2E09b'});
DB.dialog('d_P2E09b',`
# start
! call B2同步; flag P2E09b=1
@if flag:禹春春 -> end
旁白：冰霧山腳。轟的一聲悶響，頭頂的冰層塌下一大片，碎冰像雨一樣往下砸。
旁白：煙霧散開，冰壁前蹲著一個瘦小的玩家，正往冰縫裡塞第二捆油紙包。他身後站著天狼衛的人。
@if flag:知曉人仙傳聞=1 -> hint
@if flag:神仙教=舉報 -> hint2
-> opt
# hint
系統：他們要挖的，就是林彩衣說的那位「前輩」。
旁白：你比旁人早一步看懂了他在做什麼——還來得及搶在他獻祭之前。
? 搶在他獻祭之前出手 -> kill_e
? 幫他完成炸冰（保護禹春春） -> protect
? 不管，先顧自己 -> ignore
# hint2
旁白：油紙包的樣子你見過——夜市那晚，捕快從傳道者懷裡搜出來的，就是這個。
-> opt
# opt
禹春春：（回頭看見你，咧嘴一笑）神仙要的東西，就在這底下。別擋路。
? 在他二次引爆前殺了他 -> kill
? 幫他完成炸冰（保護禹春春） -> protect
? 不管，先顧自己 -> ignore
# kill_e
! call B2死戰 B2禹春春_早
@if flag:_勝=1 -> killed
-> fail
# kill
! call B2死戰 B2禹春春
@if flag:_勝=1 -> killed
-> fail
# killed
旁白：禹春春倒在雪裡，手腕上的烙印一點一點褪成灰色。
! flag 禹春春=死; camp 神仙教 -20; camp 朝廷 +10; exp 3h 禹春春; call B2擲 30 _B2炸
@if flag:_B2炸=1 -> boom
旁白：你把他身上沒點著的油紙包全扯下來，扔進了寒潭。二次崩塌，沒有發生。
-> end
# boom
旁白：他倒下時壓著的那包炸藥被血一浸，嗤地冒起了火星——你只來得及轉身。
! hp -300
旁白：爆炸掀起的冰塊砸了你一身，冰層又塌下一角。好在最大的那一捆沒有炸。
-> end
# fail
@if flag:_B2凌死 -> fail_d
旁白：你被他一拳砸進雪裡。一把飛刀從你頭頂飛過，釘進了禹春春的喉嚨——是楊凌。
! flag 禹春春=死
-> end
# fail_d
旁白：你被他一拳砸進雪裡。等你爬起來，冰壁已經被炸開一道大口子，禹春春跟著天狼衛不見了。
! flag 禹春春=生
-> end
# protect
旁白：你擋在禹春春身前，把衝過來的人逼了回去。
@if flag:_B2凌死 -> protect2
旁白：一把飛刀破空而來，被你磕飛了。楊凌在遠處看著你，眼神冷了下來。
! call B2凌好感 -20
-> protect2
# protect2
旁白：第二聲巨響。冰壁裂開，露出深處一具人形的冰雕。禹春春大笑著，跟天狼衛一起把冰雕往外拖。
! flag 禹春春=生; camp 神仙教 +40; camp 戎族 +20; camp 朝廷 -30
-> end
# ignore
@if flag:_B2凌死 -> ignore_d
旁白：你往後退了一步。一把飛刀從人群裡飛出，釘進了禹春春的喉嚨——楊凌連頭都沒回。
! flag 禹春春=死
-> end
# ignore_d
旁白：你往後退了一步。第二聲巨響，冰壁裂開，禹春春跟著天狼衛不見了。
! flag 禹春春=生
`);

/* ═══ P2E09c 清剿令（P2E13 第 3 天）＋上報炸藥 ═══ */
DB.hook('B2上報神仙教',async()=>{if(F('上報神仙教'))return;set('上報神仙教',1);set('神仙教上報','玩家');Pl.camp('朝廷',10);await Dlg.line('旁白','你把禹春春、天狼衛和那些「戎族來的炸藥」，一五一十報了上去。')});
const canReport=G=>Ev.isDone('P2E11')&&!Ev.isDone('P2E09c')&&!F('上報神仙教')&&!!(F('禹春春')||F('神仙教')=='舉報'||F('神仙教')=='臥底'||F('知曉炸藥'));
for(const m of['鐵衣司省衙大堂','陸雲琛主事房','雲紋省府鐵衣司大堂'])DB.map({id:m,points:[{id:'B2上報',x:1100,label:'上報神仙教的炸藥',prop:'board',act:'call B2上報神仙教',cond:canReport}]});
DB.event({id:'P2E09c',kind:'notice',pre:'P2E11',gap:2,wait:1,ch:'傳聞',
 get text(){const w=F('神仙教上報')||(F('上報神仙教')?'玩家':(B.lingDead()?'秦末':'楊凌'));
  return w=='玩家'?'雲紋省府鐵衣司下令：依你上報的神仙教與戎族炸藥一案，各州府即日起嚴查夜市傳道，神仙教的人四散躲藏。':`雲紋省府鐵衣司下令：據${w}上報，神仙教勾結戎族、私藏炸藥。各州府即日起嚴查夜市傳道，神仙教的人四散躲藏。`},
 fx:'call B2清剿令'});
DB.hook('B2清剿令',()=>{set('清剿神仙教',1);if(!F('神仙教上報'))set('神仙教上報',F('上報神仙教')?'玩家':(B.lingDead()?'秦末':'楊凌'))});

/* ═══ 結局（支線代理沒寫時才補） ═══ */
addEventListener('DOMContentLoaded',()=>{try{
 if(!DB.T.ending['D-行宮'])DB.ending({id:'D-行宮',kind:'死亡',name:'行宮',text:'擂台上不准殺人。四皇子只說了一個字：「斬。」'});
 if(!DB.T.ending['D-拒捕'])DB.ending({id:'D-拒捕',kind:'死亡',name:'拒捕',text:'你和張寧倒在同一條街上。夜市第二天照樣開張。'});
 /* 臨江樓掌櫃的開場白換成依身份的稱呼 */
 for(const id in DB.T.npc){const n=DB.T.npc[id];if(!/掌櫃/.test(id+(n.name||'')))continue;const at=(n.sched||[]).some(s=>s.map=='臨江樓')||(n.at&&n.at.map=='臨江樓')||/臨江樓/.test(id+(n.name||''));if(!at||!n.talk)continue;
  const d=DB.T.dialog[n.talk];if(!d||typeof d.text!='string'||d._b2)continue;const L=d.text.split('\n');const si=L.findIndex(l=>l.trim()=='# start');if(si<0)continue;
  for(let j=si+1;j<L.length;j++){const t=L[j].trim();if(!t||t.startsWith('//')||t.startsWith('!'))continue;if(/^[^：:「」\s?!#@\-]{1,12}[：:]/.test(t))L[j]='! call B2掌櫃';break}
  d.text=L.join('\n');d._p=null;d._b2=1}
}catch(e){console.error('ev2_b 開機',e)}});
})();
