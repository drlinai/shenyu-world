'use strict';
/* ═══ 第 1 期交通站（設計書 1.9、第 12 章）═══
   車＝馬車（車馬行之間）、商＝商隊（辰時到午時出發；礦幫、藥幫成員坐自家商隊免費）、船＝坐船（碼頭之間）。
   pos＝相對位置（里；東為正、北為負），只用來算價錢和畫世界圖。付錢後瞬間到達，不花遊戲時間。 */
DB.station({id:'礦場驛車',name:'火晶岩礦・礦場大門',region:'火晶岩礦',map:'礦工村外',at:[24,16.8],kinds:['車'],pos:[-30,0]});
DB.station({id:'青山車馬行',name:'青山城・東市車馬行',region:'青山城',map:'青山車馬行',x:600,kinds:['車','商'],pos:[0,0],hub:1});
DB.station({id:'青山碼頭',name:'青山城・河岸碼頭',region:'青山碼頭',map:'青山城碼頭',x:1850,kinds:['船'],pos:[12,14]});
DB.station({id:'柳樹鎮驛站',name:'柳樹鎮驛站',region:'柳樹鎮',map:'柳樹鎮驛站',x:600,kinds:['車'],pos:[0,30]});
DB.station({id:'赤金大門',name:'赤金礦・大門',region:'赤金礦',map:'赤金礦大門',x:700,kinds:['車'],pos:[0,60]});
DB.station({id:'石家坳',name:'石家坳・礦場大門',region:'石家坳',map:'石家坳大門',x:700,kinds:['商'],caravan:'礦幫',pos:[-50,-62]});
DB.station({id:'會館車隊',name:'長河州府・會館街車隊大院',region:'長河州府',map:'車隊大院',x:600,kinds:['車','商'],caravan:'礦幫',pos:[290,-280]});
DB.station({id:'藥車行',name:'長河州府・藥行街藥車行',region:'州府藥行街',map:'藥車行',x:600,kinds:['車','商'],caravan:'藥幫',pos:[262,-290]});
DB.station({id:'州府碼頭',name:'長河州府・南門碼頭',region:'州府碼頭',map:'州府南門碼頭',x:1850,kinds:['船'],pos:[280,-262]});
DB.station({id:'槐陰驛站',name:'槐陰鎮・驛站馬廄',region:'槐陰鎮',map:'槐陰驛站',x:600,kinds:['車','商'],caravan:'藥幫',pos:[222,-338]});
DB.station({id:'亭江碼頭',name:'亭江城・江岸碼頭',region:'亭江城',map:'亭江城碼頭',x:1850,kinds:['船'],pos:[362,-200]});
