'use strict';
/* ═══ 補店舖老闆・第 2 期（使用者 2026-12-06）═══ 文昌鎮的紙坊、書坊、筆墨鋪原本沒有人。老闆全部原創，第 2 期才出現。 */
(()=>{
const P2='flag:第1期結束';
const AT=(map,x,h)=>({h,map,x}),HIDE=h=>({h,hide:1});
/* 書坊收秘笈：只列你身上有的，價錢比一般店好一點（六成） */
const S={id:'wc_book',name:'文昌書坊（收書）',items:[],rate:.6,open:'hour:8-19',closed:'書坊關門了'};
DB.shop(S);
/* DB.shop 會把資料複製一份，所以收購清單要掛在登記好的那份上，開店時才現算 */
Object.defineProperty(DB.T.shop.wc_book,'buy',{enumerable:true,configurable:true,get(){return typeof G!='undefined'&&G&&G.inv?Object.keys(G.inv).filter(k=>k.startsWith('書:')):[]}});
const P=(id,name,look,map,x,h,line,chat,opts)=>P1NPC(id,name,look,[AT(map,x,h),HIDE([h[1],h[0]])],line,{cond:P2,chat,opts:opts||[],panel:{native:1,str:6,agi:6,spi:10,job:'店家'}});
P('祁管事','祁管事','clerk','紙坊',600,[7,18],'紙坊不零賣。要紙，去書坊街。','漿池要天天換水，曬紙看天吃飯，下雨就全白忙。');
P('易老闆','易老闆','老翁','書坊',700,[8,19],'舊書、秘笈，我都收。價錢比當鋪公道。','書院的學生常來賣書換錢，畢業了，書就用不上了。',['? 賣書給他 {shop wc_book} -> start']);
P('駱老闆','駱老闆','老翁','筆墨鋪',700,[8,19],'筆墨紙硯，書院的先生、學生都在我這裡買。','春試前那幾天，我這小鋪子擠得連門都關不上。');
})();
