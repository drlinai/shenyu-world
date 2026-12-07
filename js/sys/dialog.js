'use strict';
/* ═══ 對話 Dlg ═══ 對話是文字腳本，寫法：
   # 標籤                     段落起點（從 # start 開始，沒有就從第一行）
   王叔：台詞                  說話（全形或半形冒號）。名字「旁白」或空白＝旁白，「系統」＝系統視窗，「我」＝玩家
   ? 選項文字 [條件] {效果} -> 標籤   選項；連續幾行 ? 會一起列出。[條件] 不符時選項變灰並顯示原因；[?條件] 不符時直接隱藏
   ! 效果; 效果                執行效果（Fx，見 db.js）
   -> 標籤 / -> end            跳到標籤 / 結束
   @if 條件 -> 標籤            條件成立才跳
   // 註解
   台詞裡可以用 {稱呼}{姓}{名}{全名}{師兄姐} 等變數。 */
const Dlg=(()=>{
 const RX_OPT=/^\?\s*(.*?)\s*(?:\[(\??)([^\]]*)\])?\s*(?:\{([^}]*)\})?\s*(?:->\s*(\S+))?\s*$/;
 function parse(src){const L=[],labels={};let brk=0;for(const raw of String(src).split('\n')){const t=raw.trim();if(!t||t.startsWith('//'))continue;let m;
  if(t[0]=='#'){labels[t.slice(1).trim()]=L.length;brk=1;continue}
  /* 標籤會把選項分成兩組（測試總表 75：兩組依身分分開的選項中間只隔一個標籤，被接成一組） */
  if(t[0]=='?'&&(m=t.match(RX_OPT))){L.push({k:'opt',t:m[1],hide:m[2]=='?',cond:m[3]||'',fx:m[4]||'',go:m[5]||'',brk});brk=0;continue}
  brk=0;
  if(t.startsWith('->')){L.push({k:'go',to:t.slice(2).trim()});continue}
  if(m=t.match(/^@if\s+(.+?)\s*->\s*(\S+)$/)){L.push({k:'if',cond:m[1],to:m[2]});continue}
  if(t[0]=='!'){L.push({k:'fx',fx:t.slice(1).trim()});continue}
  if(m=t.match(/^([^：:「」\s]{1,12})[：:](.*)$/))L.push({k:'say',n:m[1],t:m[2].trim()});else L.push({k:'say',n:'',t})}
  return{L,labels}}
 /* 名字 → 立繪 */
 /* 沒有專屬立繪的路人：依身份套用現成的路人立繪 */
 const ROLE=[[/捕頭/,'lin'],[/捕快|鐵衣司|押車|卡口|官差|衙役/,'cop'],[/書吏|帳房|管事|執事|公所|仵作|師爺/,'niu'],[/掌櫃|老闆|廚/,'bing'],[/小二|伙計|跑堂/,'clerk'],[/貨郎|掮客|人牙子|商販|小販/,'hawk'],[/礦頭|工頭/,'m1'],[/礦工|老蔫|苦力|搬運/,'m3'],[/鐵匠/,'smith'],[/武僧|老僧|和尚|戒律|羅漢|慧|覺|戒/,'hn'],[/長老|門房|老頭|老翁|老漢|老丈/,'wang'],[/護衛|護院|守衛|兵/,'gd'],[/打手|惡霸|地痞/,'thug'],[/流寇|礦賊|水寨|夜行人|殺手|刺客|賊|匪/,'zei'],[/流民|乞丐|難民/,'np2'],[/戎族|護法|頭目/,'wu5'],[/公子|少爺|世子/,'wj'],[/弟子|師兄|師弟|書生|儒生/,'lgl'],[/茶客|路人|村民|漢子|車夫|船夫/,'zh']];
 function roleArt(n){const A=typeof ART!='undefined'?ART:{};if(DB.T.enemy){const e=DB.T.enemy[n];if(e&&typeof e.look=='string'&&A[e.look])return A[e.look]}if(/女|師太|姑|娘|嬸|婆|妹|姐|妃|夫人/.test(n))return null;for(const[re,k]of ROLE)if(re.test(n)&&A[k])return A[k];return null}
 function portOf(n){if(n=='我')return Look.portrait();for(const id in DB.T.npc){const d=DB.T.npc[id];if(d.name==n||id==n){const A=typeof ART!='undefined'?ART:{};for(const k of [d.port,d.look,d.name,id])if(typeof k=='string'&&A[k])return A[k];return roleArt(d.name)||holder(d.name)}}return typeof ART!='undefined'&&ART[n]||roleArt(n)||null}
 /* 沒有立繪的 NPC：先用佔位頭像（名字第一個字） */
 const HC={};function holder(n){if(HC[n])return HC[n];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const h=[...n].reduce((a,ch)=>a+ch.charCodeAt(0),0);x.fillStyle=`hsl(${h%360},22%,32%)`;x.fillRect(0,0,256,256);x.fillStyle='rgba(255,240,210,.12)';x.beginPath();x.arc(128,110,62,0,7);x.fill();x.beginPath();x.ellipse(128,250,96,70,0,0,7);x.fill();x.fillStyle='#f3e6c8';x.font='700 96px KaiTi,"DFKai-SB",serif';x.textAlign='center';x.textBaseline='middle';x.fillText([...n][0]||'？',128,112);return HC[n]=c.toDataURL()}
 async function line(n,t,npc){n=Txt.fill(n||'');t=Txt.fill(t||'');const kind=n=='系統'?'sys':!n||n=='旁白'?'nar':'say';await UI.say(kind,n=='我'?G.p.sur+G.p.name:(kind=='say'?n:kind=='sys'?'神域':''),t,kind=='say'?portOf(n):null);if(!depth&&!(typeof Ev!='undefined'&&Ev.running))UI.hideSay(1)}
 let depth=0;
 async function run(id,npc,ctx={}){const d=DB.T.dialog[id];if(!d){console.warn('沒有對話 '+id);return}if(!d._p)d._p=parse(d.text);const{L,labels}=d._p;ctx.npc=ctx.npc||npc;
  const jump=to=>{if(to=='end')return-1;if(labels[to]==null){console.warn(`對話 ${id} 沒有標籤 ${to}`);return-1}return labels[to]};
  /* 回到選單不重播開場白（使用者 2026-12-06：買完東西按離開、閒聊說完，應該直接回到選項，不是又從第一句話重來）：
     跳到某個標籤時，往下看：中間只有台詞、效果（!）、@if，最後回到這次對話已經出現過的同一組選項，就進入「安靜」：
     效果照常執行（例如開頭的劇情檢查 call cScene），台詞（開場白）略過，直接出選項。
     中間另外跳走（->，例如閒聊說完一句再回 start）、或走到別組選項，照原本一句一句演。 */
  const shown=new Set();let quiet=false;const back=t=>{let k=t,n=0;while(k>=0&&k<L.length&&n++<60){const c=L[k];if(c.k=='say'||c.k=='fx'){k++;continue}if(c.k=='if'){k=Cond.ok(c.cond)?jump(c.to):k+1;continue}break}quiet=k>=0&&k<L.length&&L[k].k=='opt'&&shown.has(k);return t};
  let i=ctx.at&&labels[ctx.at]!=null?labels[ctx.at]:labels.start!=null?labels.start:0;/* ctx.at：從指定段落開始（門人帶路後直接接上那條路的下一步） */depth++;Clock.pause('dialog');
  try{while(i>=0&&i<L.length){const c=L[i];
   if(c.k=='say'){if(!quiet)await line(c.n,c.t,npc);i++}
   else if(c.k=='fx'){const r=await Fx.run(c.fx,ctx);if(r==='end')break;if(r&&r.goto){i=jump(r.goto);continue}i++}
   else if(c.k=='go')i=back(jump(c.to));
   else if(c.k=='if')i=Cond.ok(c.cond)?jump(c.to):i+1;
   else if(c.k=='opt'){quiet=false;shown.add(i);let j=i;const O=[];while(j<L.length&&L[j].k=='opt'&&(j==i||!L[j].brk)){O.push(L[j]);j++}
    const show=O.filter(o=>!(o.hide&&o.cond&&!Cond.ok(o.cond)));
    const pick=await UI.options(show.map(o=>{const ok=!o.cond||Cond.ok(o.cond);const lb=Cond.label(o.cond);return{t:Txt.fill(o.t)+(lb?`〔${lb}〕`:''),dis:!ok}}));
    const o=show[pick];let r=null;if(o.fx)r=await Fx.run(o.fx,ctx);if(r==='end')break;if(r&&r.goto){i=back(jump(r.goto));continue}i=o.go?back(jump(o.go)):j}
   else i++}}
  finally{depth--;if(!depth){UI.hideSay();Clock.resume('dialog')}}}
 return{parse,run,line,portOf,get depth(){return depth}}})();
