'use strict';
/* ═══ 招式範圍表（使用者 2026-12-06）═══
   「戰棋招式應該要有不同範圍才有策略，現在都是單一對象攻擊，非常無聊。可參考大俠立志傳等的技能範圍。」
   使用者定案：普通攻擊也依武器分範圍；敵人也有範圍招（首領放大招前先蓄勢一回合）；範圍招倍率照舊、不打折，我方的單體招 ×1.5（battle.js 的 pw）；不會打到自己人。
   形狀（battle.js）：single 單體、line 直線貫穿、arc 橫斬（身前三格）、cone 扇形、cross 十字、ring 周身八格、self 周身上下左右、diamond 落點範圍。
   附加：dash 衝刺到目標面前、push 擊退、pull 拉到身前、tele 蓄勢一回合（只有敵方會蓄勢）。
   注意：main.js 開局時 Battle.widen() 會把直線長度、遠程射程各加一格（大棋盤），所以下面直線寫「想要的格數 − 1」。
   這個檔要在所有招式、敵人、武學資料之後載入。 */
(()=>{
const set=(id,o)=>{const k=SK[id];if(!k){console.warn('招式範圍：沒有招式 '+id);return}Object.assign(k,o)};
const art=n=>{const a=DB.T.art[n];return a&&a.skill};
const byArt=(n,o)=>{const id=art(n);if(id)set(id,o);else console.warn('招式範圍：沒有武學 '+n)};
const LINE=n=>({sh:'line',n2:n-1,rg:[1,1]});

/* ── 普通攻擊（依武器，fight.js 選用）── */
S('b_fist','揮擊',{d:'空手一擊。'});
S('b_pick','鎬擊',{t:'鎬',fx:'pick',d:'掄起鎬子砸下去。'});
S('b_dagger','短打',{t:'刀',fx:'thrust',d:'短兵貼身一刺。'});
S('b_blade','橫斬',{t:'刀',sh:'arc',fx:'slash',d:'刀鋒橫掃身前一排。'});
S('b_sword','直刺',{t:'劍',...LINE(2),fx:'thrust',d:'一劍刺穿身前兩格。'});
S('b_staff','掃棍',{t:'棍',sh:'ring',n2:1,rg:[0,0],fx:'fist',d:'長棍掄圓，掃到四周一圈。'});
set('sweep',{sh:'ring',n2:1});

/* ── 武技（表照使用者核准的分配）── */
byArt('擒賊刀法',{sh:'arc'});
byArt('山河拔刀術',{dash:1,rg:[1,2]});
byArt('蛇幫刀法',{eff:[['bleed',.5,2]]});
byArt('開山掌',LINE(3));
byArt('羅漢拳',LINE(2));
byArt('青鋒劍法',LINE(2));
byArt('擒虎刀法',{sh:'cone',n2:2});
byArt('山河十二拳',{sh:'cross',n2:1});
byArt('張家腿法',{sh:'ring',n2:1,rg:[0,0]});
byArt('伏魔棍法',{sh:'ring',n2:1,rg:[0,0]});
byArt('十二路金剛腿',{sh:'ring',n2:1,rg:[0,0],push:1});
byArt('流星飛刀',LINE(5));
byArt('天羅索',{pull:2});
byArt('天意神刀',LINE(6));
byArt('大衍十三劍',LINE(3));
byArt('大力金剛掌',{sh:'cone',n2:2,push:1});
byArt('青蛟身法',{dash:1,rg:[1,2]});
byArt('流光身法',{dash:1,rg:[1,2]});
/* 開碑手、崩山拳（單體＋擊退）、黑虎拳、百草拳、擒拿手、七寸劍、春秋筆：維持單體（吃 ×1.5） */

/* ── 敵人的一般招式 ── */
set('e_charge',{dash:1,rg:[1,2]});
set('e_sweep',{sh:'ring',n2:1});
set('e_poison',{sh:'diamond',n2:1});
set('e_stab',LINE(2));

/* ── 首領的範圍大招：放之前蓄勢一回合，地上會標出要打的格子，可以先躲開 ── */
S('e_bigslash','迴旋斬',{t:'刀',pw:1.6,cd:3,sh:'cone',n2:2,tele:1,fx:'slash',d:'掄刀蓄勢，斬向前方一片。'});
S('e_quake','震地',{pw:1.5,cd:3,sh:'ring',n2:1,rg:[0,0],tele:1,fx:'quake',d:'蓄力一跺，震到四周一圈。'});
S('e_pounce','猛撲',{t:'獸',pw:1.6,cd:3,sh:'cone',n2:2,tele:1,fx:'bite',d:'伏低蓄勢，撲向前方一片。'});
S('e_miasma','毒霧',{t:'獸',pw:1,cd:3,rg:[1,3],sh:'diamond',n2:2,tele:1,fx:'bite',eff:[['poison',.8,2]],d:'鼓起毒囊，噴出一大片毒霧。'});
S('e_volley','連珠箭',{t:'暗',pw:1.3,cd:3,...LINE(6),tele:1,fx:'thrust',d:'屏息瞄準，一排箭射穿過去。'});
const big=sk=>{const h=s=>sk.includes(s),o=[];
 if(h('e_poison'))o.push('e_miasma');
 if(h('e_arrow')||h('e_jlfd'))o.push('e_volley');
 if(h('e_cut'))o.push('e_bigslash');
 else if(h('e_bite')||h('e_claw'))o.push('e_pounce');
 else if(h('e_hit')||h('e_roar')||h('k_heihu'))o.push('e_quake');
 return o.slice(0,2)};
const add=(d,key)=>{if(!d||!d.boss)return;const L=d[key];if(!Array.isArray(L))return;for(const s of big(L))if(!L.includes(s))L.push(s)};
for(const id in DB.T.enemy){const d=DB.T.enemy[id];add(d,d.skills?'skills':'sk')}
for(const id in EN)add(EN[id],'sk');
})();
