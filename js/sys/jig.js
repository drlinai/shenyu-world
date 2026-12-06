'use strict';
/* ═══ 對話立繪的胸部晃動（使用者 2026-12-06：女角胸部要晃動；只做對話時的頭像，全部女角，明顯一點，站著也要動）═══
   做法沿用舊專案 shenyu-next 的 jig.js：在頭像上標兩個橢圓（胸口），用彈簧＋呼吸做局部位移。
   每換一句台詞彈一下；平常一直跟著呼吸輕晃。
   畫法：原本的 #sayimg 照樣排版但不顯示（visibility:hidden），在它正上方蓋一張同大小的 canvas 來畫，所以手機、電腦各種版面都對得上。
   位置：[中心x, 中心y, 半徑x, 半徑y]，以圖寬高的比例表示。設計書寫明所有女角都是成年人。 */
const Jig=(()=>{
/* 舊專案量好的 16 張（同一張圖，直接沿用） */
const OLD={'ji':[[0.6786,0.4069,0.0953,0.0807],[0.8105,0.4069,0.0953,0.0807]],'nana':[[0.4942,0.394,0.1086,0.0938],[0.6613,0.394,0.1086,0.0938]],'紅英':[[0.5387,0.4267,0.1256,0.0857],[0.7126,0.4267,0.1256,0.0857]],'雲若':[[0.5821,0.392,0.1067,0.0715],[0.7222,0.3871,0.1067,0.0715]],'池清瑤':[[0.6003,0.3772,0.1021,0.0751],[0.74,0.3772,0.1021,0.0751]],'吞天掌教':[[0.5877,0.392,0.1104,0.0861],[0.7441,0.3871,0.1104,0.0861]],'芸娘':[[0.5529,0.3723,0.1375,0.083],[0.7501,0.3674,0.1375,0.083]],'神宗女弟子':[[0.5937,0.3871,0.1023,0.08],[0.7261,0.3871,0.1023,0.08]],'天狼衛女子':[[0.6,0.3822,0.0962,0.0774],[0.7332,0.3772,0.0962,0.0774]],'方芸':[[0.6206,0.4069,0.1248,0.0835],[0.7909,0.4069,0.1248,0.0835]],'女子':[[0.6352,0.3871,0.0898,0.07],[0.7412,0.392,0.0898,0.07]],'林彩衣':[[0.6086,0.3743,0.0987,0.0791],[0.741,0.3743,0.0987,0.0791]],'張妍':[[0.6103,0.3871,0.1247,0.0696],[0.7781,0.3851,0.1247,0.0696]],'女隊員':[[0.5575,0.3674,0.1246,0.0695],[0.7301,0.3674,0.1246,0.0695]],'霍雲珠':[[0.6148,0.394,0.1315,0.0869],[0.7896,0.394,0.1315,0.0869]],'青雲師妹':[[0.6811,0.3788,0.0858,0.0635],[0.7364,0.3686,0.0858,0.0635]]};
/* 這次新標的 17 張（含女主角的 4 種頭像） */
const N=(a,b,rx,ry)=>[[a[0],a[1],rx,ry],[b[0],b[1],rx,ry]];
const NEW={'wm':N([.40,.52],[.58,.52],.09,.06),'崔鶯':N([.43,.50],[.67,.50],.08,.055),'薑天愛':N([.45,.51],[.60,.51],.07,.055),
 'pc2p':N([.52,.72],[.78,.71],.10,.07),'pc3p':N([.47,.71],[.76,.71],.11,.07),'pc2bp':N([.40,.68],[.66,.68],.10,.07),'pc3bp':N([.40,.69],[.68,.69],.11,.07),
 '苗三娘':N([.55,.62],[.78,.62],.11,.07),'錢家娘子':N([.42,.62],[.70,.62],.10,.06),'沈荷':N([.40,.59],[.62,.58],.10,.06),'石紅姑':N([.47,.56],[.70,.55],.09,.05),
 '江小魚':N([.55,.59],[.78,.58],.10,.06),'阿禾':N([.48,.60],[.67,.60],.09,.06),'葉霜遲':N([.35,.57],[.58,.57],.10,.06),'沈青梧':N([.42,.57],[.65,.56],.10,.06),
 '段小蠻':N([.45,.54],[.72,.54],.11,.06),'銅四':N([.45,.62],[.70,.62],.10,.06)};
const CF=Object.assign({},OLD,NEW);
const AMP=1.8,BR=3.4,CAP=24;/* 幅度（舊專案 1.05、呼吸 2、上限 15；使用者要明顯） */
const $=k=>document.getElementById(k);
let bySrc=null,id=null,raf=0,y=0,v=0,last=0,cv=null;const im={};
function keyOf(src){if(!src||typeof ART=='undefined')return null;if(!bySrc){bySrc=new Map();for(const k in CF)if(ART[k])bySrc.set(ART[k],k)}return bySrc.get(src)||null}
function el(){if(cv)return cv;cv=document.createElement('canvas');cv.id='sayjig';cv.style.cssText='position:fixed;pointer-events:none;z-index:0';cv.hidden=true;$('say').append(cv);/* 放在對話層裡、字框（z-index 1）底下 */return cv}
function off(){id=null;if(cv)cv.hidden=true;const s=$('sayimg');if(s)s.style.visibility=''}
/* 對話換頭像時呼叫：src＝頭像圖（沒有就傳 null） */
function set(src){const k=keyOf(src);if(!k){off();return}el();if(!im[k]){im[k]=new Image();im[k].src=ART[k]}const n=id!==k;id=k;v+=n?320:220;
 const s=$('sayimg'),cs=getComputedStyle(s);cv.style.webkitMaskImage=cs.webkitMaskImage;cv.style.maskImage=cs.maskImage;cv.style.filter=cs.filter;
 if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(t){const I=im[id],s=$('sayimg');if(!id||!s||$('say').hidden||s.hidden){raf=0;off();return}raf=requestAnimationFrame(tick);if(!I.complete||!I.naturalWidth)return;
 const R=s.getBoundingClientRect();if(!R.width||!R.height)return;s.style.visibility='hidden';cv.hidden=false;
 Object.assign(cv.style,{left:R.left+'px',top:R.top+'px',width:R.width+'px',height:R.height+'px'});
 const dt=Math.min(.04,(t-last)/1000);last=t;v+=(-150*y-5.2*v)*dt;y+=v*dt;
 const W=I.naturalWidth,H=I.naturalHeight;if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 const x=cv.getContext('2d'),c=CF[id],sc=H/600;x.clearRect(0,0,W,H);x.drawImage(I,0,0);
 const br=Math.sin(t*.0023)*BR,A=c.map((l,i)=>{const a=(y*.8+br)*AMP*(i?.9:1)+Math.sin(t*.0023+i)*.8;return Math.max(-CAP,Math.min(CAP,a))*sc});
 const L=c.map(l=>[l[0]*W,l[1]*H,l[2]*W,l[3]*H]);
 const x0=Math.max(0,Math.floor(Math.min(...L.map(l=>l[0]-l[2])))),x1=Math.min(W,Math.ceil(Math.max(...L.map(l=>l[0]+l[2])))),y0=Math.max(0,Math.floor(Math.min(...L.map(l=>l[1]-l[3])))),y1=Math.min(H,Math.ceil(Math.max(...L.map(l=>l[1]+l[3]))));
 const d=(a,b)=>{let s2=0;for(let i=0;i<L.length;i++){const u=(a-L[i][0])/L[i][2],w=(b-L[i][1])/L[i][3],r=u*u+w*w;if(r<1)s2+=A[i]*(1-r)*(1-r)}return s2};
 x.clearRect(x0,y0,x1-x0,y1-y0);const cw=3,ch=6;for(let a=x0;a<x1;a+=cw){const w=Math.min(cw,x1-a),mx=a+w/2;let p=y0+d(mx,y0);for(let b=y0;b<y1;b+=ch){const h=Math.min(ch,y1-b),q=b+h+d(mx,b+h);x.drawImage(I,a,b,w,h,a,p,w+.4,q-p+.4);p=q}}}
return{set,off,CF}})();
