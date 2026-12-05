'use strict';
/* ═══ 地圖 ═══ prop:[種類,x,大小,標籤?] crowd:[x,樣貌,姿勢] exit:[x,目的,到達x,名稱] */
const MAP={
vein:{bg:'vein',n:'火晶岩礦脈',th:'dusk',deco:'dead',bgm:'mine',w:3200,pos:[70,42],
 prop:[['gate',170,1,'礦脈出口'],['hut',420,.8],['torch',300,1],['vein',760,1],['cart',900,1],['vein',1080,1],['rock',1220,1],['vein',1330,1],['mouth',1560,1.1,'1號礦洞'],['vein',1760,1],['rubble',1880,1],['mouth',2060,1,'2號礦洞'],['cart',2240,.9],['vein',2360,1],['vein',2520,1],['rock',2660,1.1],['mouth',2880,1.15,'5號礦洞'],['torch',3080,1]],
 crowd:[[840,'m1','mine'],[1160,'m2','mine'],[1400,'m3','mine'],[1840,'m1','mine'],[2290,'m2','mine'],[2590,'m3','mine'],[520,'gd','idle']],
 exit:[[40,'village',2860,'礦工村']],spot:[[420,'sell','交礦處'],[1560,'cave1','進1號礦洞'],[2060,'cave2','進2號礦洞'],[2880,'cave5','進5號礦洞']]},
village:{bg:'village',n:'礦工村',th:'day',deco:'dead',bgm:'calm',w:3000,pos:[44,52],
 prop:[['gate',180,1,'村口'],['hut',420,1,'楊凌的木屋'],['hut',700,.85],['cart',800,1],['forge',1030,1.05,'王鐵匠的鐵匠鋪'],['house',1500,1,'藥房'],['stall',1780,1,'乾糧鋪'],['hut',2060,.9,'趙侯的住所'],['torch',2220,1],['hall',2500,1,'吳監事的院子']],
 crowd:[[740,'m3','idle'],[1640,'m1','idle'],[2300,'m2','idle']],
 exit:[[420,'hut',120,'進木屋'],[2960,'vein',180,'礦脈']],spot:[[1500,'yao','藥房'],[1780,'bing','乾糧鋪']]},
hut:{bg:'hut',n:'楊凌的木屋',th:'mine',deco:'beams',bgm:'calm',w:1300,pos:[36,44],prop:[['bed',360,1.2],['torch',600,.9],['crate',760,1]],exit:[[50,'village',470,'出門']],spot:[[360,'bed','床'],[600,'train','練功']]},
cave1:{bg:'cave',n:'1號礦洞',th:'mine',deco:'beams',bgm:'mine',w:2400,pos:[62,74],cave:1,prop:[['torch',160,1],['rubble',420,1],['rock',760,1],['vein',1080,.9],['rubble',1300,1],['vein',1640,1],['rock',1900,1],['vein',2180,1]],exit:[[40,'vein',1560,'出洞']],mob:[[820,'zei',2,9],[1460,'zei',3,9],[2060,'zei',3,14]]},
cave5:{bg:'cave',tint:'rgba(140,24,10,.2)',n:'5號礦洞',th:'deep',deco:'cave',bgm:'mine',w:2400,pos:[88,74],cave:1,prop:[['rock',320,1],['vein',560,.9],['rubble',820,1],['vein',1120,1],['rock',1460,1.1],['rubble',1760,1],['rock',2260,1]],exit:[[40,'vein',2880,'出洞']],mob:[[640,'scorp',4,13],[1320,'scorp',5,13],[2040,'scorp',6,18]]},
cave2:{bg:'cave',n:'2號礦洞',th:'mine',deco:'cave',bgm:'mine',w:2000,pos:[75,78],cave:1,prop:[['torch',140,1],['rock',420,1],['vein',760,1],['rubble',1000,1],['vein',1300,1],['rock',1680,1]],exit:[[40,'vein',2060,'出洞']],mob:[[600,'scorp',3,13],[1120,'zei',3,14],[1560,'zei',4,20]]}
};
