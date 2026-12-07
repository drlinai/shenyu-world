'use strict';
/* ═══ 第 1 期練級點（出力打工）、住宿、念經、釣魚、交赤金、公告牆 ═══
   DB.work 欄位見 js/sys/faction.js 的 Work。倍率＝經驗倍率（1.0＝火晶岩表層挖一個時辰）。 */
DB.work({id:'礦區修屋',name:'礦工村：幫人修屋、搬貨',rate:.4,pay:3,cap:4});
DB.work({id:'拉風箱',name:'王鐵匠的鐵匠鋪：拉風箱、打鐵',rate:.5,pay:3,cap:6,fav:['王鐵匠',1]});
/* 青山城的鐵匠鋪是馮鐵匠的（使用者 2026-12-07 巡任務邏輯）：不加王鐵匠好感、不算王鐵匠的幫工委託 */
DB.work({id:'青山拉風箱',name:'青山城鐵匠鋪：拉風箱、打鐵',rate:.5,pay:3,cap:6});
DB.work({id:'巡街',name:'巡街',rate:.5,pay:0,cap:6,fac:'鐵衣司',c:.5,req:'fac:鐵衣司',reqMsg:'只有捕快能巡街。',fx:'call patrolCase'});
/* 蛇幫抄掉以後（使用者 2026-12-07）：碼頭歸力工自己管（韓烈當話事人），不再抽成 */
DB.work({id:'青山扛包',name:'青山城碼頭：扛包',rate:.6,pay:20,cut:()=>World.flag('蛇幫')=='覆滅'?0:.5,cutWhy:'碼頭是蛇幫的地盤，工錢五五分',cap:4,first:'call qsDockFirst'});
DB.hook('qsDockFirst',()=>{if(World.flag('蛇幫')!='覆滅')return Fx.run('sys 碼頭的蛇幫打手抽走了一半工錢：「碼頭是蛇幫的地盤，規矩就是五五分。」')});
DB.work({id:'州府扛包',name:'州府南門碼頭：扛包',rate:.6,pay:20,cap:4});
DB.work({id:'楚家藥倉',name:'楚家藥倉：搬藥、搗藥',rate:.5,pay:10,cap:6,fac:'藥幫',c:1,fav:['錢掌櫃',1],fx:'flag 藥倉做工',first:'dialog d_錢掌櫃初見'});
DB.work({id:'倒夜香',name:'爛泥巷：倒夜香',rate:.4,pay:15,cap:4});
DB.work({id:'搗藥',name:'丹藥坊：搗藥、煉藥',rate:.5,pay:8,cap:6,fac:'藥幫',c:1});
DB.work({id:'晒藥',name:'晒藥場：晒藥、分揀',rate:.4,pay:8,cap:6,fac:'藥幫',c:.5});
DB.work({id:'挑水',name:'挑水上山（一擔一個時辰）',rate:.7,pay:1,cap:12,/* 苦竹村出身認了莊頭的剋扣：從認的那天起 30 天，一擔只拿半文（dialogs_births.js 莊頭事件） */cut:()=>World.flag('莊頭')=='認'&&G.cal.day<(G.flags._莊頭起!=null?+G.flags._莊頭起:1)+30?.5:0,cutWhy:'你認了莊頭的剋扣，做滿一個月（30 天）為止',fac:'苦覺寺',c:1,fx:'call trialWater',first:'dialog d_慧遠收水'});
DB.work({id:'砍苦竹',name:'苦竹林：砍苦竹',rate:.8,pay:3,cap:4,fx:'item kuzhu +3'});
DB.work({id:'砍金剛竹',name:'後山：砍金剛竹',rate:1.2,pay:0,cap:4,req:'fac:山河宗',reqMsg:'金剛竹林只給山河宗的人砍。',fac:'山河宗',c:1,fx:'item jgzhu +2'});
DB.work({id:'寺田幫工',name:'寺田：幫佃農幹活',rate:.5,pay:2,cap:4});
DB.work({id:'補網',name:'蘆花灣：補網',rate:.5,pay:3,cap:6,fav:['江伯',1]});
DB.work({id:'採石',name:'青石採石場：鑿青石',rate:.8,pay:12,cap:6,first:'toast 一鎚一鑿之間，有一股冰涼的氣息流進四肢——鑿石頭也能練身子。'});

/* 巡街遇到小案（30%） */
DB.battle({id:'巡街小案',title:'巡街：抓小偷',enemies:['小偷'],lethal:false,flee:true});
DB.hook('patrolCase',async()=>{if(Math.random()>=.3)return;G.flags._巡街案=1;setTimeout(async()=>{if(Ex.busy||Idle.on)return;await Dlg.line('旁白','巡街時，有人大喊「抓賊啊！」');const r=await Fight.start({id:'巡街小案',title:'巡街：抓小偷',enemies:['小偷'],flee:true,lethal:false});if(r.win)Fac.addC('鐵衣司',1+(Math.random()<.5?1:0),'抓小偷')},300)});
/* 住宿：call inn 價錢 [條件（符合就免費）] */
DB.hook('inn',async(c,...w)=>{const cost=+c||0,cond=w.filter(x=>typeof x=='string').join(' ');const free=cond&&Cond.ok(cond);
 if(!free&&cost){if(G.p.money<cost){UI.toast('錢不夠');return}const ok=await UI.ask('住宿',`<p>睡一晚 ${Pl.fmtMoney(cost)}。</p>`,[['睡',1],['算了',0]]);if(!ok)return;G.p.money-=cost}await App.sleep()});
/* 念經：講經堂，苦覺寺的人才能參加 */
DB.hook('chant',async()=>{if(!Fac.member('苦覺寺')){UI.toast('講經堂的念經只給寺內弟子參加');return}if(Idle.on)return;
 /* 經書：記名弟子讀入門經文；轉職武僧後可讀中階經書（設計書 1.5.2、總覽 6.2） */
 const monk=/武僧|狂僧/.test(G.p.job||'');const B=[['入門經文（《心經》早晚課）','入門']];if(monk)B.push(['中階經書（《金剛經》講經堂）','中階']);
 const b=B.length>1?await UI.choose('講經堂念經：選經書',B.map(x=>[x[0]+`<small>每時辰經驗約 ${Recite.perHour(Recite.TIER[x[1]],true)}</small>`,x[1]])):B[0][1];if(!b)return;
 const H=[1,2,4].map(h=>[`${h} 個時辰（現實約 ${h*4} 分鐘）`,h]);const h=await UI.choose('念幾個時辰？每個時辰體力 −20',H);if(!h)return;
 Idle.start({kind:'chant',tier:Recite.TIER[b],hall:true,book:b,min:h*Idle.SH,title:'講經堂念經（'+(b=='中階'?'中階經書':'入門經文')+'）'})});
/* 釣魚小遊戲：時機條（設計書 1.4.3） */
/* call fish 6：最多拉 6 竿就收（賭局用）；不寫就一直釣到自己收竿 */
DB.hook('fish',max=>new Promise(res=>{max=+max||0;if(Idle.on){res();return}const W=document.createElement('div');W.style.cssText='position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35)';
 W.innerHTML='<div style="background:#f3e3bf;border:3px solid #6b4a25;border-radius:12px;padding:16px 20px;width:min(92vw,420px);font:16px serif;color:#3a2410;text-align:center"><b>釣魚</b><p style="margin:6px 0">浮漂一沉就收竿！指針停在綠色區域裡就上鉤。</p><div id="fbar" style="position:relative;height:22px;background:#d8c49a;border-radius:6px;overflow:hidden"><i id="fzone" style="position:absolute;top:0;bottom:0;background:#5aa05a"></i><i id="fneedle" style="position:absolute;top:-2px;bottom:-2px;width:4px;background:#b5322a"></i></div><p style="margin:10px 0 0"><button id="fpull" class="btn red">收竿（空白鍵）</button> <button id="fquit" class="btn">不釣了</button></p><p id="fmsg" class="mut" style="min-height:1.3em;margin:6px 0 0"></p></div>';
 document.body.append(W);Clock.pause('fish');const z=W.querySelector('#fzone'),n=W.querySelector('#fneedle'),msg=W.querySelector('#fmsg');let zx=0,zw=0,t0=performance.now(),run=true,sp=0,caught=0,tries=0;
 const roll=()=>{zw=14+Math.random()*10;zx=Math.random()*(96-zw);z.style.left=zx+'%';z.style.width=zw+'%';sp=.06+Math.random()*.05+tries*.004;t0=performance.now()};roll();
 const pos=()=>{const p=((performance.now()-t0)*sp)%200;return p>100?200-p:p};
 const loop=()=>{if(!run)return;n.style.left=pos()+'%';requestAnimationFrame(loop)};loop();
 const pull=()=>{const p=pos();tries++;Clock.advance(20,'釣魚');if(p>=zx&&p<=zx+zw){caught++;Inv.give('fish',1,true);if(G.p.priv.mineExp)Pl.gainExp(Pl.hourExp(.08),'出力');msg.textContent=`上鉤了！（今天釣到 ${caught} 條）`;G.flags.釣到魚=(G.flags.釣到魚||0)+1}else msg.textContent='魚跑了。';if(max){if(tries>=max){msg.textContent+=`　${max} 竿拉完了。`;setTimeout(end,900);return}msg.textContent+=`（還剩 ${max-tries} 竿）`}roll()};
 const end=()=>{run=false;document.removeEventListener('keydown',kd,true);W.remove();Clock.resume('fish');DB.emit('fish',caught);res(caught)};
 const kd=e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();e.stopPropagation();pull()}if(e.key=='Escape'){e.stopPropagation();end()}};document.addEventListener('keydown',kd,true);
 W.querySelector('#fpull').onclick=pull;W.querySelector('#fquit').onclick=end}));
/* 赤金礦管事桌：登記礦工、交赤金（山河宗弟子每斤 1 點宗門貢獻） */
DB.dialog('d_赤金管事桌',`
# start
旁白：管事桌後面坐著一個打算盤的帳房。
帳房：登記下礦？還是交赤金？
? 登記成赤金礦工（礦洞才能下） [?!flag:赤金礦工] {flag 赤金礦工} -> reg
? 交赤金（身上的赤金全部賣掉，每兩 40 文；山河宗弟子每十兩另記 1 點宗門貢獻） {call sellOre2} -> start
? 離開 -> end
# reg
帳房：記下了。表層一天只有三個時辰有礦，礦洞裡多，但有礦鼠。
-> start
`);
DB.hook('sellOre2',async()=>{const who=G.map=='石家坳秤房'?'秤房先生':'帳房';const n=Inv.count('ore2');if(!n){await Dlg.line(who,'你身上一兩赤金都沒有。');return}const pay=n*40;Inv.take('ore2',n);G.p.ore2Total=(G.p.ore2Total||0)+n;Pl.money(pay);
 const c=Math.floor(((G.p.ore2Frac||0)+n)/10);G.p.ore2Frac=((G.p.ore2Frac||0)+n)%10;if(c&&Fac.member('山河宗'))Fac.addC('山河宗',c,'交赤金');await Dlg.line(who,`${n} 兩赤金，給你 ${pay} 文。`)});
/* 石家坳收礦秤房：火晶岩、赤金都收（測試總表 38：石家坳挖的礦、漁村州府出身的人原本沒地方交）；累計算進礦幫入會的交礦帳 */
DB.map({id:'石家坳秤房',points:[{x:900,label:'秤台（交火晶岩、赤金）',prop:'desk',act:'dialog d_石家坳秤房'}]});
DB.dialog('d_石家坳秤房',`
# start
旁白：秤房裡一桿大秤，秤房先生正撥著算盤。
秤房先生：交礦？火晶岩一兩十文，赤金一兩四十文。都記進礦幫的帳。
? 交火晶岩（身上的全部） {call sellOreSJ} -> start
? 交赤金（身上的全部；山河宗弟子每十兩另記 1 點宗門貢獻） {call sellOre2} -> start
? 離開 -> end
`);
DB.hook('sellOreSJ',async()=>{const n=Inv.count('ore');if(!n){await Dlg.line('秤房先生','你身上一兩火晶岩都沒有。');return}const pay=n*10;Inv.take('ore',n);G.p.oreTotal=(G.p.oreTotal||0)+n;Pl.money(pay);await Dlg.line('秤房先生',`${n} 兩火晶岩，給你 ${pay} 文。`)});
/* 公告牆（別的檔案沒寫才用這個） */
if(!DB.T.dialog.d_公告牆)DB.dialog('d_公告牆',`
旁白：公告牆上貼滿了告示，最上面是鐵衣司的黑榜。
系統：黑榜：「囚人屠」張豪、「血狼」屠剛、「白面郎」柳無痕、「黑水雙煞」魏大魏二、「毒娘子」苗三娘、惡僧覺癡、「狼牙」拓跋烈、「屠戶」鄭大刀。府衙通緝：「鬼手」孫瘸子、「斷刀」秦五。
系統：犯人交給鐵衣司拿功勞；交給府衙賞金多兩成。
`);
/* 劇情傳送：call warp 地圖 [x] */
DB.hook('warp',async(map,x)=>{if(!MAP[map])return;await Ex.fade(()=>Ex.enter(map,typeof x=='string'||typeof x=='number'?+x:null))});
