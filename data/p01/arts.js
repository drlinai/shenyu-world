'use strict';
/* ═══ 第 1 期功法（附錄 A-5）═══
   DB.art({id,name,tier,type:'內功'|'外功'|'武技'|'身法',sub,req（參悟條件）,desc,
     boost:{str|agi|spi|all|both:[初窺,融會,爐火,登堂,出神]}（運功增幅，只在戰鬥生效）,
     pts:[…]（自由點）, hp:[…], qi:[…]（氣血）, perm:{str:[…]}（永久屬性）, skill:'招式id', skills:[[境界,招式id]], qi0（學會內功時的氣血）, maxR, spirit:true（精神類）})
   招式用舊戰棋的 S(id,名,{...})，欄位見 js/lib/basedata.js。 */
S('k_qinzei','擒賊刀法',{t:'刀',pw:1.45,cd:1,fx:'slash',d:'鐵衣司的入門刀法，出刀快。'});
S('k_kaibei','開碑手',{t:'掌',pw:1.5,cd:1,push:1,fx:'fist',d:'一掌劈出，擊退一格。'});
S('k_heihu','黑虎拳',{pw:1.5,cd:1,fx:'fist',d:'山河宗外傳的拳法。'});
S('k_baodao','山河拔刀術',{t:'刀',pw:1.6,cd:2,fx:'slash',d:'拔刀一瞬斬出。'});
S('k_bengshan','崩山拳',{pw:2.1,cd:2,push:1,fx:'fist',d:'心意如山，一拳好似巨山傾塌。'});
S('k_jifeng','疾風步',{t:'腿',kind:'buff',rg:[0,0],sh:'self',cd:6,fx:'gold',eff:[['haste',1,3]],d:'身法一展，移動和速度變快。'});
DB.art({id:'擒賊刀法',name:'擒賊刀法',tier:'不入流',type:'武技',sub:'刀',req:'str>=3,agi>=5',boost:{agi:[3,6,9,12,20]},skill:'k_qinzei',desc:'入職捕快即發。'});
DB.art({id:'鐵衣心法',name:'鐵衣心法',tier:'三流',type:'內功',req:'str>=10,spi>=8',boost:{both:[5,10,20,30,45]},pts:[1,2,4,8,15],qi:[10,30,60,100,200],qi0:5,desc:'九品鐵衣的入門心法。'});
DB.art({id:'開碑手',name:'開碑手',tier:'不入流',type:'武技',sub:'掌',req:'str>=6',boost:{str:[3,6,9,12,20]},skill:'k_kaibei',desc:'苦覺寺記名弟子可學。'});
DB.art({id:'疾風步',name:'疾風步',tier:'三流',type:'身法',req:'agi>=8',boost:{agi:[3,6,12,18,30]},skill:'k_jifeng',desc:'苦覺寺招牌身法。'});
DB.art({id:'金剛明王功',name:'金剛明王功',tier:'一流',type:'內功',req:'str>=10,spi>=10',realms:['未入層','第一層','第二層','第三層','登堂入室','出神入化'],boost:{all:[15,30,60,60,100]},pts:[5,10,20,40,100],hp:[100,200,500,0,0],qi:[30,50,100,1000,0],desc:'一流內功，分層計算。'});
DB.art({id:'黑虎拳',name:'黑虎拳',tier:'不入流',type:'武技',sub:'拳',req:'str>=5',boost:{str:[3,6,9,12,20]},skill:'k_heihu',desc:'山河宗准許外傳的拳法。'});
DB.art({id:'鐵皮功',name:'鐵皮功',tier:'不入流',type:'外功',req:'str>=8',desc:'物理減傷 2／4／6／8／12%（減傷之後的期數接上戰鬥）。'});
DB.art({id:'山河拔刀術',name:'山河拔刀術',tier:'不入流',type:'武技',sub:'刀',req:'agi>=6',boost:{agi:[4,8,12,16,25]},skill:'k_baodao',desc:'山河宗外門刀法。'});
DB.art({id:'崩山拳',name:'崩山拳',tier:'不入流',type:'武技',sub:'拳',req:'str>=8,spi>=3',boost:{str:[3,6,9,12,20]},skill:'k_bengshan',desc:'礦工間流傳的拳法，張偉在賣。'});
DB.art({id:'礦脈心法',name:'礦脈心法',tier:'三流',type:'內功',req:'str>=8,spi>=5',boost:{str:[6,12,20,30,45]},qi:[10,30,60,100,200],qi0:5,desc:'礦幫外門心法。挖礦經驗 +5～30%（之後的期數接上）。'});
