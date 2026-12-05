'use strict';
/* ═══ 期數與區域開放 ═══
   目前期數＝第一個沒有「第N期結束」旗標的 N（第 1 期結束 → 第 2 期）。
   地圖代理登記：Phase.region(2,'雲紋省府','蘇洋州府')；到了那一期才加進 Ex.OPEN，回到前面的存檔或開新遊戲會再關上。
   條件可用 Phase.cur()；設計書寫「第 2 期才開放」的東西，用條件 flag:第1期結束。 */
const Phase=(()=>{const R={};
 function cur(){if(typeof G=='undefined'||!G)return 1;let n=1;while(World.flag('第'+n+'期結束'))n++;return n}
 function sync(){if(typeof Ex=='undefined'||!Ex.OPEN)return;const c=cur();for(const n in R)for(const r of R[n]){if(+n<=c)Ex.OPEN.add(r);else Ex.OPEN.delete(r)}}
 function region(n,...names){(R[n]=R[n]||[]).push(...names.flat());sync()}
 setInterval(sync,1000);
 return{cur,sync,region,R}})();
