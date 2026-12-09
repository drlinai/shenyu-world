'use strict';
/* ═══ 圖片素材：背景、人物、物件 ═══ 人物圖一律面向右 */
const Spr=(()=>{
const load=u=>{const i=new Image();i.src=u;return i};
const body={},obj={},bg={};
for(const k in BODY)body[k]={i:load(BODY[k][0]),w:BODY[k][1],h:BODY[k][2],a:BODY[k][3]};
for(const k in OBJ)obj[k]={i:load(OBJ[k][0]),w:OBJ[k][1],h:OBJ[k][2]};
for(const k in BGI)bg[k]={i:load(BGI[k])};
const ok=o=>o&&o.i.complete&&o.i.naturalWidth;
/* 物件在場景中的高度 */
const OH={coach1:230,coach2:240,coach3:230,vein:150,vein_r:150,vein_l:150,rubble:96,cart:130,mouth:268,hut:262,forge:268,yao:256,hall:300,house:290,stall:216,gate:380,torch:156,chest:84,bed:128,board:178,herb:80,wallgate:400,yamen:300,inn:310,mansion:300,daogong:330,paifang:330,yurt:270,temple:270,tea:240,ship:400,pier:200,iron:310,snowpine:215,ice:130,bamboo:200,bones:84,grave:110,stele:150,reed:120,lavarock:130,boat:110,swordrock:150,screen:150,desk:140,counter:160,cage:170,incense:120,rack:140,lotus:60,vein_k:150,tent:230,table:112,shelf:190,hay:140,anvil:104,tree:215,pine:215,dead:180,boulder:120,crystal:112,barrel:74,fence:74,well:160,stump:64,stone:160,lamp:128,bush:76,open:92,crate:116,dug:44};
const AL={vein2:'vein_r',rock:'rubble'};
/* 30 種新房子（art7.js，使用者 2026-12-09 同意接進地圖）：高度照同類舊圖；圖還沒下載好時畫舊圖（OLD） */Object.assign(OH,{b01:256,b02:260,b03:268,b04:270,b05:310,b06:360,b07:240,b08:290,b09:280,b10:262,b11:256,b12:262,b13:300,b14:262,b15:300,b16:310,b17:290,b18:300,b19:300,b20:190,b21:300,b22:200,b23:320,b24:400,b25:275,b26:280,b27:250,b28:190,b29:285,b30:280});
const OLD={b01:'yao',b02:'yao',b03:'forge',b04:'house',b05:'inn',b06:'inn',b07:'tea',b08:'hall',b09:'house',b10:'house',b11:'house',b12:'house',b13:'house',b14:'house',b15:'yamen',b16:'iron',b17:'iron',b18:'hall',b19:'hall',b20:'hall',b21:'temple',b22:'temple',b23:'daogong',b24:'temple',b25:'yamen',b26:'house',b27:'hut',b28:'house',b29:'mansion',b30:'house'};
/* 新圖比舊圖寬：寬度最多是同類舊圖的 1.12 倍，太寬的整張等比例縮小，免得蓋到旁邊的房子（地圖的房子間距是照舊圖排的） */for(const k in OLD){const n=OBJ[k],o=OBJ[OLD[k]];if(!n||!o)continue;const ow=OH[OLD[k]]*o[1]/o[2]*1.12,nw=OH[k]*n[1]/n[2];if(nw>ow)OH[k]=Math.round(ow*n[2]/n[1])}
function prop(x,k,X,Y,s=1){if(k=='none')return true;k=AL[k]||k;let o=k=='bed'?body.bed:obj[k];if(!ok(o)&&OLD[k]){s=s*OH[k]/OH[OLD[k]];k=OLD[k];o=obj[k]}if(!ok(o))return false;const h=OH[k]*s,w=h*o.w/o.h;x.drawImage(o.i,X-w/2,Y-h+6,w,h);return true}
const propH=(k,s=1)=>(OH[AL[k]||k]||150)*s;
/* 招牌在畫面上的位置（店名寫進招牌，使用者 2026-12-09）：SIGN 是 0～1 比例，以 art7 的圖為準（shenyu-art 量的，原檔 js/lib/art7_signs.json）；沒有招牌、或圖還沒下載好就回 null */
const SIGN={"b01":{"x":0.414,"y":0.379,"w":0.236,"h":0.069},"b02":{"x":0.41,"y":0.469,"w":0.207,"h":0.061},"b03":{"x":0.816,"y":0.62,"w":0.133,"h":0.066},"b04":{"x":0.36,"y":0.31,"w":0.28,"h":0.09},"b05":{"x":0.858,"y":0.47,"w":0.095,"h":0.24,"v":1},"b06":{"x":0.348,"y":0.643,"w":0.206,"h":0.048},"b07":{"x":0.42,"y":0.45,"w":0.221,"h":0.063},"b08":{"x":0.273,"y":0.296,"w":0.199,"h":0.073},"b09":{"x":0.394,"y":0.341,"w":0.234,"h":0.062},"b10":{"x":0.361,"y":0.385,"w":0.293,"h":0.071},"b11":{"x":0.876,"y":0.447,"w":0.093,"h":0.175,"v":1},"b12":{"x":0.362,"y":0.36,"w":0.265,"h":0.077},"b13":{"x":0.37,"y":0.368,"w":0.26,"h":0.066},"b14":{"x":0.405,"y":0.406,"w":0.276,"h":0.074},"b15":{"x":0.355,"y":0.331,"w":0.278,"h":0.078},"b16":{"x":0.377,"y":0.363,"w":0.23,"h":0.074},"b17":{"x":0.474,"y":0.363,"w":0.197,"h":0.065},"b18":null,"b19":{"x":0.388,"y":0.385,"w":0.263,"h":0.08},"b20":null,"b21":{"x":0.432,"y":0.449,"w":0.225,"h":0.073},"b22":{"x":0.502,"y":0.391,"w":0.227,"h":0.055},"b23":{"x":0.452,"y":0.382,"w":0.171,"h":0.054},"b24":{"x":0.44,"y":0.755,"w":0.29,"h":0.035},"b25":{"x":0.424,"y":0.391,"w":0.195,"h":0.066},"b26":null,"b27":null,"b28":null,"b29":null,"b30":null};
function signBox(k,X,Y,s=1){const b=SIGN[k],o=obj[k];if(!b||!ok(o))return null;const h=OH[k]*s,w=h*o.w/o.h,L=X-w/2,T=Y-h+6;return{x:L+b.x*w,y:T+b.y*h,w:b.w*w,h:b.h*h,v:!!b.v}}
/* 背景：遠景慢捲、地面同步捲，左右鏡射延伸 */
function tiles(x,im,off,sx,sy,sh,dy,dw,dh){const p=dw*2;let o=-(((off%p)+p)%p);for(let k=0;o<x.canvas.width*3&&k<12;k++,o+=dw){const m=k%2;x.save();if(m){x.translate(o+dw,0);x.scale(-1,1)}else x.translate(o,0);x.drawImage(im,0,sy,im.naturalWidth,sh,-.5,dy,dw+1,dh);x.restore();if(o>6000)break}}
const strip={};
function gstrip(k){if(strip[k])return strip[k];const im=bg[k].i,W=im.naturalWidth,H=im.naturalHeight,y=Math.round(H*.7),c=document.createElement('canvas');c.width=W;c.height=H-y;const g=c.getContext('2d');g.drawImage(im,0,-y);g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,0,0,c.height*.3);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,W,c.height);c.naturalWidth=W;return strip[k]=c}
function scene(x,k,cam,W,H){const b=bg[k];if(!ok(b))return false;const im=b.i,hi=Math.max(780,H),dw=hi*im.naturalWidth/im.naturalHeight,top=H-hi;tiles(x,im,cam*.55+dw*.2,0,0,im.naturalHeight,top,dw,hi);const g=gstrip(k);tiles(x,g,cam+dw*.2,0,0,g.height,top+hi*.7,dw,hi*.3);return true}
function cover(x,k,W,H,px=0){const b=bg[k];if(!ok(b))return false;const im=b.i,s=Math.max(W*1.15/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;x.drawImage(im,(W-w)/2-Math.max(-W*.06,Math.min(W*.06,px*.05)),(H-h)/2,w,h);return true}
/* 人物：sk 樣貌鍵、pz 姿勢、p 進度 0~1 */
/* 動作圖（art5.js）：鍵_動作1／鍵_動作2 兩格輪播，或單格 鍵_動作 */
const ACTS={mine:[.0016,.6],ham:[.0014,.55],axe:[.0014,.55],chant:[.0018,.5],read:[.00035,.8],farm:[.0012,.6],drill:[.0011,.5],net:[.0009,.6],pound:[.0015,.5],carry:[.002,.5],sit:[0,1],pole:[0,1],punch:[.001,.75]};
const isAct=pz=>!!ACTS[pz];
function actFrame(sk,pz,t,p){const A=ACTS[pz];if(!A)return null;if(body[sk+'_'+pz+'1']){if(!body[sk+'_'+pz+'2'])return sk+'_'+pz+'1';/* 手動鑿一下（p 從 0 跑到 1）：先舉起、擊中那一刻（一半）才砸下，不照時鐘輪播（使用者 2026-12-06：有時先砸下再舉起，像在拔） */if(pz=='mine'&&p<1)return p<.5?sk+'_mine1':sk+'_mine2';return((t*A[0])%1)<A[1]?sk+'_'+pz+'1':sk+'_'+pz+'2'}if(body[sk+'_'+pz]){if(pz=='punch')return p<.15||p>.92?sk:sk+'_punch';return sk+'_'+pz}return null}
/* 走路圖（art5.js 鍵_walk1～鍵_walk4，2026-12-07 主角 8 種樣貌）：有就輪播，actor 不再套晃動和旋轉；沒有的（NPC）照舊晃 */
const WALKMS=130;
function frame(sk,pz,t,p){const af=actFrame(sk,pz,t,p);if(af)return af;/* 往上、往下走（使用者 2026-12-08）：有 鍵_up1／鍵_down1 就輪播正面、背面走路圖，沒有就照側面走路 */if(pz=='walku'||pz=='walkd'){const d=pz=='walku'?'up':'down';if(body[sk+'_'+d+'1'])return sk+'_'+d+(1+Math.floor(t/WALKMS)%4);pz='walk'}if(pz=='walk'&&body[sk+'_walk1'])return sk+'_walk'+(1+Math.floor(t/WALKMS)%4);if(sk=='yang'||sk=='yangb'){if(pz=='walk')return['y_w1','y_w2','y_w3','y_w2'][Math.floor(t/130)%4];if(pz=='dig')return p<.1?'y_idle':p<.5?'y_up':p<.86?'y_dn':'y_idle';if(pz=='slash')return p<.42?'y_up':'y_dn';if(pz=='cast')return p<.3?'y_guard':p<.9?'y_push':'y_idle';if(pz=='hit'||pz=='down')return'y_hit';if(pz=='kick')return p<.2?'y_idle':p<.85?'y_kick':'y_idle';if(pz=='mine')return p<1?(p<.5?'y_up':'y_dn'):(t*.0016%1)<.6?'y_up':'y_dn';if(pz=='punch')return p<.2?'y_idle':p<.85?'y_punch':'y_idle';if(pz=='guard')return'y_guard';return'y_idle'}
 if(sk=='zei'&&(pz=='slash'||pz=='punch'||pz=='cast'))return'zei2';return sk}
function actor(x,X,Y,k,sk,pz,t,face=1,o={}){const f=frame(sk,pz,t,o.p==null?1:o.p),b=body[f];if(!ok(b))return false;const s=.385*k,w=b.w*s,h=b.h*s,p=o.p==null?1:o.p;x.save();x.translate(X,Y);if(o.alpha!=null)x.globalAlpha*=o.alpha;x.scale(face<0?-1:1,1);let dy=0,rot=0,dx=0;
 const yang=sk=='yang'||sk=='yangb'||f.indexOf(sk+'_')==0;
 if(pz=='walk'&&!yang){dy=-Math.abs(Math.sin(t*.011))*5;rot=Math.sin(t*.011)*.035}
 else if(pz=='mine'&&!yang){const q=(t*.0014)%1;rot=q<.6?-.16*q/.6:-.16+.22*Math.min(1,(q-.6)/.12);dy=q>.6?2:0}
 else if(pz=='hit'){rot=-.16*Math.sin(Math.PI*p);dx=-8*Math.sin(Math.PI*p)}
 else if(pz=='down'){const q=Math.min(1,p);rot=-1.5*q;dy=-6*q;if(o.fade)x.globalAlpha*=1-q}
 else if((pz=='punch'||pz=='kick'||pz=='slash'||pz=='cast')&&!yang){const q=Math.sin(Math.PI*p);dx=16*q;rot=.09*q}
 else if(pz=='idle'||pz=='ready')x.scale(1,1+Math.sin(t*.0022)*.006);
 x.translate(dx,dy);x.rotate(rot);x.drawImage(b.i,-w*b.a,-h,w,h);if(o.flash){x.globalCompositeOperation='lighter';x.globalAlpha*=.6;x.drawImage(b.i,-w*b.a,-h,w,h)}x.restore();return true}
/* 俯視地面貼圖 */
const tex={};if(typeof TEX!='undefined')for(const k in TEX)tex[k]=load(TEX[k]);
const TXA={mine:['mine','dirt','cave'],dirt:['dirt','mine'],grass:['grass','dirt'],cave:['cave','mine'],snow:['snow','stone'],lava:['lava','cave'],wood:['wood','dirt'],stone:['stone','cave'],road:['road','dirt'],wall:['wall','cave'],water:['water']};
const pat={};function texOf(k){for(const q of TXA[k]||[k])if(tex[q]&&tex[q].complete&&tex[q].naturalWidth)return q;return null}
function ground(x,k,X,Y,W,H){const q=texOf(k);if(!q)return false;const p=x.createPattern(tex[q],'repeat');x.save();x.translate(X,Y);x.fillStyle=p;x.fillRect(0,0,W,H);x.restore();return true}
function horizon(x,k,X,Y,W,H){const b=bg[k];if(!ok(b))return;const im=b.i,w=im.naturalWidth,h=im.naturalHeight*.62;const c=strip['h'+k]||(strip['h'+k]=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#000');q.addColorStop(.72,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h);return c})());const dw=H*w/h;for(let i=0,o=0;o<W;i++,o+=dw){x.save();if(i%2){x.translate(X+o+dw,Y);x.scale(-1,1)}else x.translate(X+o,Y);x.drawImage(c,-.5,0,dw+1,H);x.restore()}}
/* 俯視走路圖（四向三格） */
function walk(dir,t){const b=body['yw_'+dir+'0'];if(!b||!ok(b))return null;const i=t?[0,1,0,2][Math.floor(t/130)%4]:0;return body['yw_'+dir+i]||b}
function img(x,b,X,Y,h){const w=h*b.w/b.h;x.drawImage(b.i,X-w*b.a,Y-h,w,h)}
const icon=k=>typeof SKICON!='undefined'&&SKICON[k]||null;
/* 換景前先備妥背景與人物圖 */
async function warm(k,L){const q=[];if(bg[k])q.push(bg[k].i);for(const s of L||[])if(body[s])q.push(body[s].i);await Promise.all(q.map(i=>i.decode?i.decode().catch(()=>0):0));if(ok(bg[k]))gstrip(k)}
const has=sk=>!!body[sk=='yang'||sk=='yangb'?'y_idle':sk];
const topH=(sk,k=1)=>{const b=body[sk=='yang'||sk=='yangb'?'y_idle':sk];return b?b.h*.385*k:150};
return{isAct,walk,img,warm,ground,horizon,icon,texOf,tex,prop,propH,signBox,scene,cover,actor,has,topH}})();
