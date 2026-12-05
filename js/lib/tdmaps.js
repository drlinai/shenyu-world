'use strict';
/* ═══ 俯視地圖資料 ═══ 每塊 40×30 格；line＝演出線（劇情的橫向位置沿線排列） */
const REG={青山礦區:{n:'青山礦區',grid:[['qs1','qs2','qs3'],['village','vein','qs6'],['qs7','礦工村外','qs9']]}};
/* 寶物表：[物品或 wx 銅錢 fx 歷練, 數量, 機率] */
const LOOT={
 common:[['wx',[20,60]],['ore',[1,3],.6],['herb',[1,2],.5]],
 good:[['wx',[80,180]],['pill2',1,.7],['ore',[3,6]],['xpill',1,.35]],
 rare:[['wx',[200,400]],['xpill',1],['pill3',1,.6],['core',1,.5]],
 dig:[['wx',[8,40],.7],['ore',[1,2],.7],['moss',1,.4],['loot',1,.25],['pill2',1,.12]],
 bossA1:[['wx',500],['xpill2',1],['core',3],['c2',1],['fx',60]],bossA:[['wx',[160,260]],['core',[1,2]],['xpill',1,.6],['fx',25]],
 bossB1:[['wx',700],['xpill2',1],['o2',1],['fx',80]],bossB:[['wx',[200,320]],['loot',[2,4]],['xpill',1,.7],['fx',30]],
 bossC1:[['wx',900],['xpill2',2],['a2',1],['shell',8],['fx',100]],bossC:[['wx',[260,400]],['shell',[3,6]],['xpill2',1,.35],['fx',40]]};
/* 野外怪與首領（原創，數值隨楊凌調整） */
(()=>{const mk=(id,n,look,tier,sk,mov)=>{EN[id]={id,n,look,tier,kind:'beast',str:5,agi:5,hk:1,sk,mov:mov||4}};
 const L=k=>typeof BODY!='undefined'&&BODY[k]?k:null;
 mk('w_rat','礦鼠',L('礦鼠')||'p_rat','weak',['e_bite'],5);mk('w_wolf','山狼','p_wolf','mid',['e_bite','e_claw'],5);mk('w_spider','岩蛛',L('岩蛛')||'scorp','mid',['e_bite','e_web'],4);mk('w_bat','洞蝠','p_bat','weak',['e_claw'],6);mk('w_bandit','流寇','zei','mid',['e_cut','e_stab'],4);
 mk('b_queen','礦蟲王',L('礦蟲王')||'scorp','boss',['e_sting','e_claw','e_charge','e_roar'],5);mk('b_eagle','斷崖金雕',L('鷹主')||'p_bat','boss',['e_claw','e_charge','e_roar'],6);mk('b_spider','洞底蛛母',L('蛛母')||'scorp','boss',['e_bite','e_web','e_poison','e_roar'],4)})();
(()=>{
/* 開口：東西向在第 12~17 列，南北向在第 18~23 欄 */
const E=[12,17],N=[18,23];
const td=(k,o)=>{MAP[k].td=o};
const nw=(k,n,o,t)=>{MAP[k]=Object.assign({n,bg:'forest',th:'day',deco:'forest',bgm:'calm',w:2400,pos:[0,0],noworld:1,prop:[],exit:[]},o,{td:t})};
/* ── 火晶岩礦脈（中央） ── */
td('vein',{tex:{base:'mine',alt:'dirt',road:'road',wall:'wall'},
 paint:[['noise',1,9,3.2],['border',4,3,{w:E,e:E,s:N,n:N}],['blob',4,15,3,5,2.2],['blob',4,27,4,4,2.4],['blob',4,36,25,4,3],['blob',4,5,25,5,3],['blob',4,15,14.2,3.4,2],['blob',4,25.4,11,2.4,2]],
 line:[[1,15],[10,15],[10,8],[20,8],[20,20],[30,20],[30,10],[37,10]],
 roads:[[[37,10],[37,14],[39,14.5]],[[20,20],[20.5,29]],[[20,8],[20.5,0]]],
 scatter:[['boulder',8,[0,1],.6,1],['dead',6,[0,1],.7,1],['barrel',5,[0,1],.8,1]],
 veins:[[10.8,24.4],[14,24.6],[27,26],[34,20.8]],chests:[[35,6.6,'good'],[14.5,26.4,'common']],digs:[[13,21,'dig'],[33,23,'dig'],[25,15,'dig']],
 pos:{1:[7.4,20.8],2:[9.6,13],3:[14.4,11.7],7:[23.2,6.6],8:[24.6,12.6],9:[22.4,17.6],10:[17.6,22.4],11:[26.2,18.8],12:[30.8,18.2],13:[27,23.8]},stone:[14,18],mobs:[['w_rat',2,2,3]],
 doors:[]});
/* ── 礦工村（西） ── */
td('village',{tex:{base:'dirt',alt:'grass',road:'road'},
 paint:[['noise',1,14,4],['border',4,2,{e:E,n:N,s:N}],['blob',3,31,6.4,4.4,2.6],['blob',1,6,8,5,4],['rect',2,26,25,9,3],['rect',2,28,21,4,5]],
 line:[[2,22],[12,22],[12,10],[23,10],[23,21],[33,21],[33,14.5],[39,14.5]],
 roads:[[[20,10],[20.5,0]],[[20.5,29],[20,21],[23,21]]],
 scatter:[['tree',12,[0,1],.75,1.05],['bush',10,[1],.7,1],['crate',3,[0],.8,1],['lamp',3,[0,1],.8,.9],['pine',6,[1],.8,1.1],['fence',5,[0,1],.8,1],['barrel',4,[0],.8,1],['well',1,[0],.9,.9]],
 pos:{1:[8.2,15.8],3:[18.4,17.4],7:[30.4,18.8],8:[27.6,19.8],9:[30,25.8]},chests:[[4,4.6,'common']],digs:[[36,25,'dig'],[6,27,'dig']],stone:[20.4,14.6],
 doors:[]});
MAP.village.td.door0=1;
/* ── 礦工村外（南） ── */
td('礦工村外',{tex:{base:'grass',alt:'dirt',road:'road'},
 paint:[['noise',1,8,3],['border',4,2,{n:N,w:E,e:E}],['blob',3,9,24,5,3],['blob',4,31,7,3,2]],
 line:[[20.5,0],[20.5,8],[10,8],[10,17],[30,17],[30,25],[18,25]],
 roads:[[[0,14.5],[10,14.5]],[[30,17],[39,14.5]]],
 scatter:[['tree',30,[0,1],.8,1.2],['bush',14,[0,1],.7,1],['pine',14,[0,1],.85,1.2],['stump',5,[0,1],.8,1],['boulder',4,[0],.6,.9]],
 chests:[[35,4.6,'common'],[4,17,'common']],digs:[[25,21,'dig'],[14,12,'dig']],mobs:[['w_wolf',2,3,4],['w_bandit',2,1,8]]});
/* ── 其餘六塊 ── */
nw('qs1','後山林','',{tex:{base:'grass',alt:'dirt',road:'road'},paint:[['noise',1,9,3],['border',4,3,{e:E,s:N}],['blob',4,12,8,4,2.4],['blob',3,30,22,5,3]],line:[[39,14.5],[28,14],[20,18],[20.5,29]],roads:[[[20,18],[8,17],[7,9]]],scatter:[['pine',34,[0,1],.85,1.25],['bush',12,[0,1],.7,1],['tree',18,[0,1],.8,1.15],['boulder',6,[0,1],.6,.9]],chests:[[7,6.6,'good'],[34,6,'common']],digs:[[13,24,'dig'],[26,8,'dig']],mobs:[['w_wolf',2,4,2],['w_bat',3,2,2]],stone:[10,19]});
nw('qs2','北礦坑',{bg:'vein',th:'dusk',bgm:'mine'},{tex:{base:'mine',alt:'dirt',road:'road'},paint:[['noise',1,8,3],['border',4,4,{w:E,e:E,s:N}],['blob',4,14,9,3.6,2.4],['blob',4,28,10,3.4,2.2],['blob',4,10,22,3,2],['blob',4,30,22,4,2]],line:[[0,14.5],[12,15],[20,15],[20.5,29]],roads:[[[20,15],[39,14.5]],[[20,15],[20,7]]],scatter:[['boulder',14,[0,1],.6,1.05],['dead',8,[0,1],.7,1],['barrel',5,[0,1],.8,1]],veins:[[8,8],[17,6.6],[24,6.6],[33,16],[27,19],[13,19]],chests:[[34,6.6,'good'],[6,25,'common']],digs:[[16,25,'dig'],[34,12,'dig']],mobs:[['w_rat',3,3,2],['scorp',3,2,6]]});
nw('qs3','斷崖',{bg:'vein',th:'dusk'},{tex:{base:'stone',alt:'mine',road:'road'},paint:[['noise',1,8,3],['border',4,3,{w:E,s:N}],['blob',4,16,7,6,2.4],['blob',4,10,22,5,3],['blob',4,33,20,4,4],['blob',3,27,25,3,2]],line:[[0,14.5],[14,14.5],[22,16],[20.5,29]],roads:[[[22,16],[30,12],[32,8]]],scatter:[['boulder',16,[0,1],.6,1.1],['pine',10,[0,1],.8,1.1],['dead',6,[0,1],.7,1]],chests:[[36,14,'rare'],[5,6,'common']],digs:[[25,21,'dig']],veins:[[8,12],[27,7]],mobs:[['w_bat',3,3,3],['w_wolf',3,2,8]],boss:[{id:'eagle',n:'斷崖金雕',en:'b_eagle',look:EN.b_eagle.look,s:1.35,at:[32,9],adds:['w_bat','w_bat'],d:'盤踞崖頂的巨雕，俯衝極快。',first:'bossB1',loot:'bossB'}]});
nw('qs6','東礦坡',{bg:'vein',th:'dusk',bgm:'mine'},{tex:{base:'mine',alt:'grass',road:'road'},paint:[['noise',1,7,3],['border',4,3,{w:E,n:N,s:N}],['blob',4,12,8,4,2],['blob',4,29,21,5,3],['blob',4,32,7,3,2]],line:[[0,14.5],[12,14.5],[20,14],[20.5,29]],roads:[[[20,14],[20.5,0]],[[20,14],[33,14]]],scatter:[['boulder',10,[0,1],.6,1],['tree',10,[0,1],.75,1],['dead',6,[0,1],.7,1]],veins:[[8,11],[26,8.6],[35,11.6],[14,22]],chests:[[36,25,'good']],digs:[[7,22,'dig'],[28,16,'dig']],mobs:[['w_rat',2,2,2],['w_spider',2,2,5],['w_bandit',2,2,9]],stone:[24,17],
 doors:[[35,16.4,'cave_h','裂縫',[20,27]]]});
nw('qs7','南溪谷','',{tex:{base:'grass',alt:'dirt',road:'road'},paint:[['noise',1,8,3],['border',4,2,{e:E,n:N}],['path',3,1,[[6,0],[8,8],[14,14],[12,22],[18,29]]],['blob',4,30,23,5,3]],line:[[20.5,0],[21,10],[26,14],[39,14.5]],roads:[[[26,14],[16,18],[4,18]],[[16,18],[7,24]]],scatter:[['tree',24,[0,1],.8,1.15],['bush',14,[0,1],.7,1],['pine',10,[0,1],.85,1.2],['stump',4,[0,1],.8,1]],chests:[[4,25,'good'],[35,6,'common']],digs:[[25,24,'dig'],[4,8,'dig']],mobs:[['w_wolf',2,3,2]],stone:[29,17]});
nw('qs9','亂石崗',{bg:'forest',th:'dusk'},{tex:{base:'stone',alt:'grass',road:'road'},paint:[['noise',1,9,3],['border',4,2,{w:E,n:N}],['blob',4,10,8,4,2.4],['blob',4,28,10,4,2.6],['blob',4,16,23,5,2.4],['blob',4,33,22,3,2]],line:[[0,14.5],[12,14.5],[20,14],[20.5,0]],roads:[[[20,14],[26,18],[26,25]]],scatter:[['boulder',22,[0,1],.6,1.15],['dead',10,[0,1],.7,1.05],['pine',6,[0,1],.8,1]],veins:[[7,20],[36,14]],chests:[[26,27,'rare'],[36,5,'common']],digs:[[13,18,'dig'],[30,27,'dig']],mobs:[['w_bandit',3,3,4],['w_spider',2,2,6]]});
/* ── 室內與礦洞 ── */
td('hut',{room:1,W:20,H:13,tex:{base:'wood',wall:'wall'},paint:[['rect',4,0,0,20,3],['rect',4,0,0,1,13],['rect',4,19,0,1,13],['rect',4,0,12,20,1],['rect',0,9,12,3,1]],line:[[2.6,8],[17,8]],pos:{0:[6,5.6],1:[10,4.6],2:[15.6,5.2]},doors:[[10,12.2,'village','出門',[8.2,17.1]]],in0:520});
td('吳監事住所',{room:1,W:22,H:14,tex:{base:'wood',wall:'wall'},paint:[['rect',4,0,0,22,3],['rect',4,0,0,1,14],['rect',4,21,0,1,14],['rect',4,0,13,22,1],['rect',0,10,13,3,1]],line:[[2.6,9],[19,9]],doors:[[11,13.2,'village','出門',[30,26.7]]],in0:500});
const cave=(k,o)=>td(k,Object.assign({W:40,H:30,lineT:0,dark:.12,tex:{base:'cave',alt:'mine',road:'mine',wall:'wall'},anim:1},o));
const CV=o=>[['fill',4],...o];
cave('cave1',{line:[[20,27],[20,21],[9,21],[9,11],[20,11],[20,6],[32,6],[32,16]],paint:CV([['path',0,2,[[20,28],[20,21],[9,21],[9,11],[20,11],[20,6],[32,6],[32,16],[32,23]]],['blob',0,9,16,4,3],['blob',0,21,11,5,3],['blob',0,32,8,4,3],['blob',0,32,22,4.4,3],['blob',0,20,23,4,2.6],['path',0,1,[[9,11],[5,6]]],['blob',0,5,6,2.6,2]]),veins:[[7,14.4],[23,9.4],[35,20]],chests:[[5,6,'good'],[33,24,'good']],digs:[[22,24,'dig'],[34,8,'dig']],mobs:[['w_rat',2,3,2],['zei',2,3,9],['w_bat',3,2,4]],doors:[[20,28.6,'vein','出洞',null]],scatter:[['boulder',6,[0],.5,.8],['crystal',5,[0],.5,.8]]});
cave('cave2',{line:[[20,27],[20,20],[30,20],[30,10],[18,10],[10,10],[10,17]],paint:CV([['path',0,2,[[20,28],[20,20],[30,20],[30,10],[18,10],[10,10],[10,18]]],['blob',0,30,15,4.6,3.6],['blob',0,18,9,5,3],['blob',0,9,18,4.4,3],['blob',3,14,15,2.6,1.6],['path',0,1,[[30,10],[35,6]]],['blob',0,35,6,2.6,2]]),veins:[[32,12.4],[16,7.4]],chests:[[35,6,'good'],[7,19,'common']],digs:[[28,18,'dig']],mobs:[['scorp',3,4,5],['w_bat',3,2,4]],doors:[[20,28.6,'vein','出洞',null]],scatter:[['boulder',6,[0],.5,.8],['crystal',6,[0],.5,.9]]});
cave('cave5',{tint0:1,line:[[20,27],[20,18],[10,18],[10,9],[22,9],[32,9],[32,18]],paint:CV([['path',0,2,[[20,28],[20,18],[10,18],[10,9],[22,9],[32,9],[32,20]]],['blob',0,10,13,4.6,4],['blob',0,22,8,5,3.2],['blob',0,32,20,4.6,3.4],['blob',3,21,14,3,1.6]]),veins:[[8,10.4],[24,6.4],[35,17.4]],chests:[[7,15,'good'],[35,22,'good']],digs:[[24,11,'dig']],mobs:[['scorp',4,4,8],['w_spider',2,2,9]],doors:[[20,28.6,'vein','出洞',null],[32,22.6,'cave5b','往下：五號洞底',[20,26.4]]],scatter:[['boulder',6,[0],.5,.8],['crystal',8,[0],.6,1]],stone:[12.8,14.6]});
cave('4號礦洞',{line:[[20,27],[20,19],[9,19],[9,9],[30,9],[30,19]],paint:CV([['path',0,2,[[20,28],[20,19],[9,19],[9,9],[30,9],[30,20]]],['blob',0,9,14,4,3.6],['blob',0,20,9,5,3],['blob',0,30,17,4.6,3.6]]),veins:[[7,11.4],[32,14.4],[22,6.6]],chests:[[32,20,'good']],digs:[[11,16,'dig']],mobs:[['scorp',3,3,12]],doors:[[20,28.6,'vein','出洞',null]],scatter:[['boulder',6,[0],.5,.8],['crystal',5,[0],.5,.9]]});
nw('cave5b','五號洞底',{bg:'cave',th:'deep',deco:'cave',bgm:'mine',tint:'rgba(140,24,10,.16)'},{W:40,H:30,lineT:0,dark:.16,tex:{base:'cave',alt:'lava',road:'mine',wall:'wall'},line:[[20,27],[20,18],[20,10]],paint:CV([['path',0,2,[[20,28],[20,10]]],['blob',0,20,11,10,6.5],['blob',1,13,9,2.6,1.6],['blob',1,27,13,2.4,1.5],['path',0,1,[[12,12],[6,17]]],['blob',0,6,18,3,2.4],['path',0,1,[[28,10],[34,7]]],['blob',0,34,7,3,2.2]]),veins:[[14,6.6],[25,6.4]],chests:[[6,18.6,'rare'],[34,7,'rare']],digs:[[17,15,'dig']],mobs:[['scorp',4,3,9]],doors:[[20,28.6,'cave5','往上',[32,20.6]]],scatter:[['crystal',10,[0],.7,1.1],['boulder',6,[0],.5,.8]],boss:[{id:'queen',n:'礦蟲王',en:'b_queen',look:EN.b_queen.look,s:1.35,at:[20,9],adds:['scorp','scorp','scorp'],d:'五號礦洞最深處的蟲王，毒刺與衝撞都很兇。',first:'bossA1',loot:'bossA'}]});
nw('cave_h','裂縫石窟',{bg:'cave',th:'mine',deco:'cave',bgm:'mine'},{W:30,H:30,lineT:0,dark:.16,tex:{base:'cave',alt:'mine',road:'mine',wall:'wall'},line:[[15,28],[15,18],[15,9]],paint:CV([['path',0,1,[[20,29],[19,25],[15,18],[15,9]]],['blob',0,15,9,7,4.6],['blob',3,15,17,3.6,1.4],['path',0,1,[[10,18],[15,13]]],['path',0,1,[[15,18],[20,19],[22,12]]],['blob',0,24,12,2.4,2]]),veins:[[11,6.4],[20,6.4]],chests:[[24.5,12,'rare'],[9.6,10.4,'good']],digs:[[18,11,'dig']],mobs:[['w_spider',3,2,0]],doors:[[19.6,28.8,'qs6','出洞',[34,17.6]]],scatter:[['crystal',8,[0],.6,1]],boss:[{id:'spider',n:'洞底蛛母',en:'b_spider',look:EN.b_spider.look,s:1.4,at:[15,8],adds:['w_spider','w_spider'],d:'八足如戟，吐絲纏人。',first:'bossC1',loot:'bossC'}]});
/* 礦脈上的洞口：進洞後落在洞口內；出洞回到對應洞口 */
const back={cave1:1560,cave2:2060,cave5:2880,'4號礦洞':2460};
for(const k in back){const d=MAP[k].td.doors[0];d[4]=()=>{const i=MAP.vein.prop.findIndex(q=>q[1]==back[k]),o=MAP.vein.td.pos[i];if(o)return[o[0],o[1]+1.2];const p=TD.beside(back[k],-TD.TS*.9,MAP.vein);return[p[0]/TD.TS,p[1]/TD.TS]};MAP[k].td.in0=90}
/* 村裡的門：木屋、監事院 */
const vdoor=(x,k,l)=>({x,k,l});
MAP.village.td.vd=[[420,'hut','進木屋',[9.8,11]],[2500,'吳監事住所','吳監事的院子',[10.8,12]]];
})();
