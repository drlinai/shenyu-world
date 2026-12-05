'use strict';
/* ═══ 出生地（設計書 3.2）═══
   DB.birth({id,name,period（開放期，>1 的建角時顯示鎖住）,diff,desc,map,x 或 pos:[格x,格y],money（文）,items:{物品:數量},wield,open（開場對話 id 或效果）}) */
DB.birth({id:'礦區',name:'青山城礦區',period:1,diff:'普通',desc:'礦工身份，挖礦方便。開局會被礦工頭和老礦工欺負。',map:'vein',x:520,money:30,items:{cloth:1},open:'d_open_礦區'});
DB.birth({id:'貧民巷',name:'長河州府貧民巷',period:1,diff:'普通',desc:'住在州府城裡，消息靈通、委託多。但開銷大、地痞多。',map:'爛泥巷',x:900,money:60,items:{cloth:1},open:'d_open_貧民巷'});
DB.birth({id:'漁村',name:'亭江城漁村',period:1,diff:'簡單',desc:'會水，可以捕魚賺錢，有漁村人脈。',map:'蘆花灣',x:800,money:50,items:{cloth:1},open:'d_open_漁村'});
DB.birth({id:'苦竹村',name:'寺廟山腳農村（苦竹村）',period:1,diff:'簡單',desc:'離苦覺寺近，可以先當寺裡的雜役。生活清苦但安全。',map:'土地廟',x:600,money:40,items:{cloth:1},open:'d_open_苦竹村'});
DB.birth({id:'象峰',name:'象峰州府流民營',period:3,diff:'困難',desc:'處境最差，但離烈金礦近。從第 101 天開始。'});
DB.birth({id:'戎族',name:'戎族邊城',period:3,diff:'困難',desc:'你是戎族玩家。趙國是敵國。從第 101 天開始。'});
DB.birth({id:'京都',name:'京都漕幫碼頭',period:5,diff:'普通',desc:'漕丁身份，靠搬貨升級。從第 181 天開始。'});
