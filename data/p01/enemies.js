'use strict';
/* ═══ 第 1 期敵人（附錄 G）═══
   DB.enemy({id,name,look（BODY 圖鍵或 LOOK 鍵）,str,agi,spi,hp,exp（舊欄位，只用來判斷精英：≥500 當精英）,xh（擊殺經驗＝幾個時辰當量；不寫＝普通 0.1、精英 elite:1 為 0.3、首領 boss:1 為 2）,skills,drop:[[物品,數量,機率]],boss,elite})
   id 和舊地圖路怪同名（w_rat、zei…）的，會直接取代舊數值。開局區的異獸比附錄弱，配合第 1 天的玩家（待校準）。 */
DB.enemy({id:'五哥手下',name:'五哥的手下',look:'thug',str:6,agi:4,hp:60,exp:120,skills:['e_hit']});
DB.enemy({id:'w_rat',name:'礦鼠',look:'礦鼠',str:4,agi:6,hp:30,exp:60,skills:['e_bite'],drop:[['moss',1,.3]]});
DB.enemy({id:'w_bat',name:'洞蝠',look:'p_bat',str:3,agi:8,hp:25,exp:60,skills:['e_claw']});
DB.enemy({id:'w_wolf',name:'山狼',look:'p_wolf',str:10,agi:9,hp:100,exp:190,skills:['e_bite','e_claw']});
DB.enemy({id:'w_bandit',name:'流寇',look:'流寇',str:10,agi:8,hp:100,exp:240,skills:['e_cut','e_stab'],drop:[['money',30,1]]});
DB.enemy({id:'zei',name:'礦賊',look:'礦賊',str:10,agi:8,hp:100,exp:240,skills:['e_hit','e_cut'],drop:[['ore',2,.5]]});
DB.enemy({id:'scorp',name:'礦蟲',look:'scorp',str:8,agi:8,hp:80,exp:190,skills:['e_sting']});
DB.enemy({id:'w_spider',name:'岩蛛',look:'岩蛛',str:12,agi:10,hp:120,exp:260,skills:['e_bite','e_web']});
DB.enemy({id:'鐵刺蜘蛛',name:'鐵刺蜘蛛',look:'鐵刺蜘蛛',str:18,agi:12,hp:180,exp:380,skills:['e_bite','e_poison']});
DB.enemy({id:'bx_流寇頭子',name:'流寇頭子',look:'流寇頭子',str:12,agi:9,hp:200,exp:1200,skills:['e_cut','e_stab','e_charge'],boss:1});
DB.enemy({id:'b_queen',name:'礦蟲王',look:'礦蟲王',str:24,agi:14,hp:700,exp:1300,skills:['e_sting','e_claw','e_charge'],boss:1});
DB.enemy({id:'b_spider',name:'洞底蛛母',look:'蛛母',str:26,agi:16,hp:800,exp:1500,skills:['e_bite','e_web','e_poison'],boss:1});
DB.enemy({id:'b_eagle',name:'斷崖金雕',look:'鷹主',str:24,agi:22,hp:700,exp:1500,skills:['e_claw','e_charge'],boss:1});
/* 戰鬥：DB.battle({id,title,enemies,lethal（輸了會死）,flee（能不能逃）,win/lose（效果）,loseText}) */
DB.battle({id:'新人稅_動手',title:'新人稅：動手',enemies:['五哥手下','五哥手下'],lethal:false,flee:false,loseText:'兩個手下把你按在地上揍了一頓，五哥拿走了你身上的礦。'});
DB.battle({id:'P1E01a_反抗',title:'五哥勒索：拒絕',enemies:['五哥手下','五哥手下'],lethal:false,flee:false,loseText:'你被打倒在礦渣裡。醒來時，身上的礦全沒了。'});
DB.battle({id:'P1Q04_流寇',title:'翻倒的貨車',enemies:['w_bandit'],lethal:false,flee:true});
/* 地圖上用到、之前沒登記的兩種小怪（使用者 2026-12-11 首領檢查時補上） */
DB.enemy({id:'手弩盜匪',name:'手弩盜匪',look:'手弩盜匪',str:22,agi:14,hp:220,exp:300,skills:['e_arrow','e_cut']});
if(typeof LOOK!='undefined'&&!LOOK['骷髏戰士'])LOOK['骷髏戰士']={robe:'#d9d3c2',acc:'#8f8676',hair:'bald',evil:1,weapon:'blade',h:1.05,bulk:.9};
DB.enemy({id:'骷髏戰士',name:'骷髏戰士',look:'骷髏戰士',str:60,agi:45,hp:600,exp:500,skills:['e_cut','e_stab']});
