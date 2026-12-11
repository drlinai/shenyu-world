'use strict';
/* ═══ 俯視探索 ═══ 從 shenyu-next 複製後修改：章節閘門改由 Ex（js/sys/explore.js）判斷；玩家用自訂外觀繪製。
   MAP[id].td 有設定的地圖用這裡的畫面；舊資料的橫向位置 x 由「演出線」line 換算成平面位置 */
const TD=(()=>{
const TS=48,$=id=>document.getElementById(id);
/* 地格：0 底 1 副地 2 路 3 水(擋) 4 山壁(擋) 5 橋板 6 虛空(擋) */
const BLOCK={3:1,4:1,6:1};
let m=null,td=null,id='',g=null,W=0,H=0,gr=null,cam=[0,0],vx=0,vy=0,path=null,ptar=null,dir='d',walkT=0,stick=null,edgeT=0,mobs=[],block=null,swimT=0,seenDirty=0;
const rng=s=>Ink.rng(s);
/* ── 演出線 ── */
function lineOf(M){const t=M.td;if(t._L)return t._L;const P=t.line.map(p=>[p[0]*TS+TS/2,p[1]*TS+TS/2]);let L=0;const S=[0];for(let i=1;i<P.length;i++){L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);S.push(L)}return t._L={P,S,L,k:L/M.w}}
/* x → [X,Y,方向x,方向y] */
function at(x,M=m){const l=lineOf(M);let d=Math.max(0,Math.min(l.L,x*l.k)),i=1;while(i<l.S.length-1&&l.S[i]<d)i++;const a=l.P[i-1],b=l.P[i],n=l.S[i]-l.S[i-1]||1,k=(d-l.S[i-1])/n;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,(b[0]-a[0])/n,(b[1]-a[1])/n]}
/* 平面 → 最近的 x */
function inv(X,Y){const l=lineOf(m);let best=[1e9,0];for(let i=1;i<l.P.length;i++){const a=l.P[i-1],b=l.P[i],n=l.S[i]-l.S[i-1]||1;let k=((X-a[0])*(b[0]-a[0])+(Y-a[1])*(b[1]-a[1]))/(n*n);k=Math.max(0,Math.min(1,k));const d=Math.hypot(X-a[0]-(b[0]-a[0])*k,Y-a[1]-(b[1]-a[1])*k);if(d<best[0])best=[d,(l.S[i-1]+n*k)/l.k]}return best[1]}
/* 站在線旁：側＝±1 */
function beside(x,off,M=m){const p=at(x,M),h=Math.abs(p[2])>=Math.abs(p[3]);return h?[p[0],p[1]+off]:[p[0]-off*1.15,p[1]]}
/* ── 產生地格 ── */
function gen(M,key){const t=M.td;if(t._g)return t._g;const w=t.W||40,h=t.H||30,r=rng(Ink.hash(key)%9973+7),a=Array.from({length:h},()=>new Uint8Array(w));
 const set=(x,y,v)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<w&&y<h)a[y][x]=v};
 const blob=(v,cx,cy,rx,ry)=>{const n=[0,1,2,3,4,5,6,7].map(()=>.78+r()*.44);for(let y=Math.floor(cy-ry*1.3);y<=cy+ry*1.3;y++)for(let x=Math.floor(cx-rx*1.3);x<=cx+rx*1.3;x++){const u=(x-cx)/rx,q=(y-cy)/ry,d=Math.hypot(u,q),an=(Math.atan2(q,u)+Math.PI)/6.2832*8,i=an|0,k=an-i,e=n[i%8]*(1-k)+n[(i+1)%8]*k;if(d<e)set(x,y,v)}};
 const road=(v,wd,P,br)=>{for(let i=1;i<P.length;i++){const[A,B]=[P[i-1],P[i]],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])*2));for(let k=0;k<=n;k++){const x=A[0]+(B[0]-A[0])*k/n,y=A[1]+(B[1]-A[1])*k/n;for(let q=-wd;q<=wd;q++)for(let p=-wd;p<=wd;p++)if(p*p+q*q<=wd*wd+.6){const X=Math.round(x+p),Y=Math.round(y+q);set(X,Y,br&&a[Y]&&(a[Y][X]==3||a[Y][X]==5)?5:v)}}}};
 for(const c of t.paint||[]){const[k,v,...o]=c;
  if(k=='fill')for(const R of a)R.fill(v);
  else if(k=='blob')blob(v,...o);
  else if(k=='rect')for(let y=o[1];y<o[1]+o[3];y++)for(let x=o[0];x<o[0]+o[2];x++)set(x,y,v);
  else if(k=='path')road(v,o[0],o[1]);
  else if(k=='noise')for(let i=0;i<o[0];i++)blob(v,r()*w,r()*h,o[1]*(.6+r()*.8),o[1]*.7*(.6+r()*.8));
  else if(k=='border'){const[th,gaps]=o;for(let i=0;i<w;i++)for(const s of['n','s']){const q=gaps[s];if(q&&i>=q[0]&&i<=q[1])continue;const n=th+Math.round(Math.sin(i*.7+Ink.hash(key+s)%9)*1.1+r()*.9);for(let y=0;y<n;y++)set(i,s=='n'?y:h-1-y,v)}for(let i=0;i<h;i++)for(const s of['w','e']){const q=gaps[s];if(q&&i>=q[0]&&i<=q[1])continue;const n=th+Math.round(Math.sin(i*.8+Ink.hash(key+s)%7)*1.1+r()*.9);for(let x=0;x<n;x++)set(s=='w'?x:w-1-x,i,v)}}}
 /* 演出線一定走得通 */
 const rd=t.room?null:t.lineT==null?2:t.lineT,P=t.line;for(let i=1;i<P.length;i++){const[A,B]=[P[i-1],P[i]],n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])*2);for(let k=0;k<=n;k++){const x=Math.round(A[0]+(B[0]-A[0])*k/n),y=Math.round(A[1]+(B[1]-A[1])*k/n);for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const X=x+p,Y=y+q;if(X<0||Y<0||X>=w||Y>=h)continue;if(a[Y][X]==3)a[Y][X]=5;else if(rd!=null&&a[Y][X]!=5&&!(p&&q))a[Y][X]=rd;else if(BLOCK[a[Y][X]])a[Y][X]=rd==null?0:rd}}}
 for(const q of t.roads||[])road(t.lineT==null?2:t.lineT,1,q,1);
 return t._g={a,w,h}}
/* ── 地面畫布 ── */
const TX={base:'dirt',alt:'grass',road:'road',water:'water',wall:'wall',wood:'wood'};
const PROC={mine:'#7d5a44',dirt:'#97805c',grass:'#6f7f45',road:'#b09468',water:'#3f6f8c',wall:'#5f4d40',wood:'#7a5636',cave:'#4b4039',snow:'#dfe7ea',stone:'#85807a',lava:'#5a2c20',void:'#0d0a09'};
const pc={};function proc(k){if(pc[k])return pc[k];const c=Ink.cv(256,256),x=c.getContext('2d'),r=rng(Ink.hash(k)%997),col=PROC[k]||'#777';x.fillStyle=col;x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=r()<.5?Ink.mix(col,'#000000',.08+r()*.2):Ink.mix(col,'#ffffff',.05+r()*.14);const s=1+r()*(k=='grass'?3:6),X=r()*256,Y=r()*256;for(const[a,b]of[[0,0],[256,0],[0,256],[-256,0],[0,-256]]){x.beginPath();x.ellipse(X+a,Y+b,s,s*(k=='grass'?2.4:.7),r()*.6,0,7);x.fill()}}return pc[k]=c}
function tex(k){const q=Spr.texOf(k);return q?Spr.tex[q]:proc(k)}
function scl(k){const q=Spr.texOf(k);return q?(TS*5.2)/Spr.tex[q].naturalWidth:1}
function ground(M,key){const t=M.td;const G0=gen(M,key),{a,w,h}=G0,Wp=w*TS,Hp=h*TS,c=Ink.cv(Wp,Hp),x=c.getContext('2d'),T=Object.assign({},TX,t.tex);
 const fill=(cx,k)=>{const p=cx.createPattern(tex(k),'repeat'),s=scl(k);cx.save();cx.scale(s,s);cx.fillStyle=p;cx.fillRect(0,0,Wp/s+1,Hp/s+1);cx.restore()};
 fill(x,T.base);
 const D=8,mk=f=>{const q=Ink.cv(w*D,h*D),y=q.getContext('2d'),r=rng(5);y.fillStyle='#000';for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(f(i,j)){y.beginPath();y.arc((i+.5)*D+(r()-.5)*1.6,(j+.5)*D+(r()-.5)*1.6,D*(.64+r()*.1),0,7);y.fill();for(const[p,o]of[[1,0],[0,1]])if(i+p<w&&j+o<h&&f(i+p,j+o))y.fillRect((i+.5)*D-(o?D*.42:0),(j+.5)*D-(p?D*.42:0),p?D:D*.84,o?D:D*.84);if(i+1<w&&j+1<h&&f(i+1,j)&&f(i,j+1)&&f(i+1,j+1))y.fillRect((i+.5)*D,(j+.5)*D,D,D);if(i==0)y.fillRect(0,j*D,D/2,D);if(j==0)y.fillRect(i*D,0,D,D/2);if(i==w-1)y.fillRect((i+.5)*D,j*D,D/2,D);if(j==h-1)y.fillRect(i*D,(j+.5)*D,D,D/2)}return q};
 const layer=(f,k,sh,al)=>{const q=mk(f);if(sh){x.save();x.globalAlpha=sh;const s=Ink.cv(Wp/4,Hp/4),y=s.getContext('2d');y.imageSmoothingEnabled=true;y.drawImage(q,0,0,Wp/4,Hp/4);x.drawImage(s,-5,-3,Wp+10,Hp+14);x.restore()}const l=Ink.cv(Wp,Hp),y=l.getContext('2d');fill(y,k);y.globalCompositeOperation='destination-in';y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';y.drawImage(q,0,0,Wp,Hp);x.globalAlpha=al||1;x.drawImage(l,0,0);x.globalAlpha=1};
 const any=v=>a.some(R=>R.includes(v));
 if(any(1))layer((i,j)=>a[j][i]==1,T.alt,0);
 if(any(2))layer((i,j)=>a[j][i]==2||a[j][i]==5,T.road,.18);
 if(any(3))layer((i,j)=>a[j][i]==3||a[j][i]==5,T.water,.5);
 if(any(5)){for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(a[j][i]==5){x.save();x.beginPath();x.rect(i*TS,j*TS,TS,TS);x.clip();fill(x,T.wood);x.strokeStyle='rgba(20,12,6,.5)';x.lineWidth=2;for(let k=0;k<4;k++){x.beginPath();x.moveTo(i*TS,(j+k/4)*TS);x.lineTo((i+1)*TS,(j+k/4)*TS);x.stroke()}x.restore()}}
 if(any(6)){layer((i,j)=>a[j][i]==6,'void',0)}
 if(any(4)){const wl=(i,j)=>j<0||i<0||i>=w||j>=h?false:a[j][i]==4;layer((i,j)=>wl(i,j),T.wall,.55);
  /* 洞窟的岩壁頂壓暗，通道才清楚 */
  const shade=(q,f)=>{const l=Ink.cv(Wp,Hp),y=l.getContext('2d');f(y);y.globalCompositeOperation='destination-in';y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';y.drawImage(q,0,0,Wp,Hp);x.drawImage(l,0,0)};
  if(t.dark)shade(mk((i,j)=>wl(i,j)),y=>{y.fillStyle='rgba(8,6,6,.66)';y.fillRect(0,0,Wp,Hp)});
  else if(t.room)shade(mk((i,j)=>wl(i,j)),y=>{y.fillStyle='rgba(20,12,8,.45)';y.fillRect(0,0,Wp,Hp)});
  /* 正面崖壁：有厚度的立面 */
  const fc=(i,j)=>wl(i,j)&&j+1<h&&!wl(i,j+1)&&a[j+1][i]!=6,fm=mk(fc),run=(i,j)=>{let q=i;while(!fc(q,j)&&q<i+1)q++;if(!fc(q,j)){q=i-1}let a0=q,b0=q;while(fc(a0-1,j))a0--;while(fc(b0+1,j))b0++;return b0-a0+1},fa=(i,j)=>{const n=run(i,j);return n<2?.22:n<3?.4:n<4?.7:1};
  layer(fc,T.wall,0);shade(fm,y=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(fc(i,j)||fc(i-1,j)||fc(i+1,j)){const Y=j*TS-6,g2=y.createLinearGradient(0,Y,0,Y+TS+16);const k0=fa(i,j);g2.addColorStop(0,`rgba(70,50,34,${.12*k0})`);g2.addColorStop(.35,`rgba(48,33,22,${.45*k0})`);g2.addColorStop(1,`rgba(26,18,12,${.74*k0})`);y.fillStyle=g2;y.fillRect(i*TS,Y,TS,TS+16);y.strokeStyle='rgba(20,12,6,.35)';y.lineWidth=2.5;for(let k=0;k<2;k++){const X=i*TS+((i*31+k*23+j*17)%TS);y.beginPath();y.moveTo(X,Y+10);y.lineTo(X+((i+k)%3-1)*7,Y+TS*.55);y.lineTo(X+((i*3+k)%3-1)*9,Y+TS+6);y.stroke()}}});
  /* 崖腳陰影 */
  shade(mk((i,j)=>j>0&&fc(i,j-1)&&run(i,j-1)>2),y=>{for(let i=0;i<w;i++)for(let j=1;j<h;j++)if(fc(i,j-1)||fc(i-1,j-1)||fc(i+1,j-1)){const g2=y.createLinearGradient(0,j*TS,0,j*TS+34);g2.addColorStop(0,'rgba(0,0,0,.5)');g2.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g2;y.fillRect(i*TS,j*TS,TS,34)}});
  /* 崖頂亮邊 */
  x.strokeStyle='rgba(255,240,210,.28)';x.lineWidth=3;x.lineCap='round';for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(fc(i,j)&&run(i,j)>2){x.beginPath();x.moveTo(i*TS+2,j*TS+2+Math.sin(i*2.1)*3);x.lineTo((i+1)*TS-2,j*TS+2+Math.sin(i*2.1+2)*3);x.stroke()}}
 if(t.dark){x.fillStyle=`rgba(6,4,4,${t.dark})`;x.fillRect(0,0,Wp,Hp)}
 if(m&&M.tint){x.fillStyle=M.tint;x.fillRect(0,0,Wp,Hp)}
 return c}
const cache=new Map();function groundOf(k){if(cache.has(k))return cache.get(k);const c=ground(MAP[k],k);cache.set(k,c);if(cache.size>3)cache.delete(cache.keys().next().value);return c}
const thumbs={};function thumb(k){if(thumbs[k])return thumbs[k];const c=Ink.cv(240,180);const M=MAP[k],{a,w,h}=gen(M,k),x=c.getContext('2d'),col={0:'#e8d3a6',1:'#d9c998',2:'#cfae80',3:M.td.tex&&M.td.tex.water=='lava'?'#dd6a34':'#6f9cc4',4:'#f6e6c2',5:'#b98a5a',6:'#f6e6c2'};x.fillStyle='#f6e6c2';x.fillRect(0,0,240,180);const s=240/w,q=180/h;for(let j=0;j<h;j++)for(let i=0;i<w;i++){x.fillStyle=BLOCK[a[j][i]]&&a[j][i]!=3?'#f6e6c2':col[a[j][i]==1?0:a[j][i]];x.fillRect(i*s-.5,j*q-.5,s+1,q+1)}x.strokeStyle='#9a6a44';x.lineWidth=1.5;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const b=a[j][i]==4||a[j][i]==6;if(i+1<w&&b!=(a[j][i+1]==4||a[j][i+1]==6)){x.beginPath();x.moveTo((i+1)*s,j*q);x.lineTo((i+1)*s,(j+1)*q);x.stroke()}if(j+1<h&&b!=(a[j+1][i]==4||a[j+1][i]==6)){x.beginPath();x.moveTo(i*s,(j+1)*q);x.lineTo((i+1)*s,(j+1)*q);x.stroke()}}return thumbs[k]=c}

/* ── 自動配置：寶箱、礦脈、挖掘點、傳送石、首領（固定種子，保證走得到） ── */
function prep(k){const M=MAP[k],t=M&&M.td;if(!t||!t.auto||t._p)return;t._p=1;const{a,w,h}=gen(M,k),A=t.auto;if(!A.hb&&wild(k))A.hb=HERBN;const r=rng(Ink.hash(k)%8887+11),blk=new Set(),C=(i,j)=>i+','+j;
 const foot=(p,X,Y)=>{const f=FOOT[p];if(!f||!f[0])return[];const i0=Math.round(X-f[0]/2),j=Math.floor(Y-.08),o=[];for(let i=0;i<f[0];i++)o.push(C(i0+i,j));return o};
 (M.prop||[]).forEach((p,i)=>{const q=t.pos&&t.pos[i]||beside(p[1],p[0]=='gate'?0:-TS*2.1,M).map(v=>v/TS);foot(p[0],q[0],q[1]).forEach(c=>blk.add(c))});(t.objs||[]).forEach(o=>foot(o[0],o[1],o[2]).forEach(c=>blk.add(c)));
 const ok=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&!BLOCK[a[j][i]]&&!blk.has(C(i,j));
 const L=[];t.line.forEach((p,i)=>{if(!i)return;const q=t.line[i-1],n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])*2)||1;for(let s=0;s<=n;s++)L.push([Math.floor(q[0]+.5+(p[0]-q[0])*s/n),Math.floor(q[1]+.5+(p[1]-q[1])*s/n)])});
 const bfs=()=>{const D=new Map(),Q=[];for(const[i,j]of L)if(ok(i,j)&&!D.has(C(i,j))){D.set(C(i,j),0);Q.push([i,j])}for(let z=0;z<Q.length;z++){const[i,j]=Q[z],d=D.get(C(i,j));for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])if(ok(i+x,j+y)&&!D.has(C(i+x,j+y))){D.set(C(i+x,j+y),d+1);Q.push([i+x,j+y])}}return D};
 let D=bfs();const used=[];(t.doors||[]).forEach(d=>used.push([d[0],d[1],3]));(t.objs||[]).forEach(o=>{const hh=Spr.propH(o[0],(o[3]||1)*(PS[o[0]]||.72))/TS;for(let b=0;b<hh;b++)used.push([o[1],o[2]-b,hh>3?3.2:1.8])});
 const gap=(x,y)=>(x<4||x>w-5)&&Math.abs(y-14.5)<5||(y<4||y>h-5)&&Math.abs(x-20.5)<5;
 const find=(sc,sep,n)=>{const c=[];for(const[q,d]of D){const[i,j]=q.split(',').map(Number);if(i<2||j<3||i>w-3||j>h-3||t.auto&&!t.room&&gap(i,j))continue;const v=a[j][i];if((v==2||v==5)&&!t.lineT&&t.lineT!==0)continue;if(used.some(u=>Math.hypot(u[0]-i-.5,(u[1]-j-.5))<Math.max(u[2],sep)))continue;const s=sc(i,j,d);if(s!=null)c.push([s+r()*3,i,j])}c.sort((x,y)=>y[0]-x[0]);return c.slice(0,n||40)};
 const open3=(i,j,m)=>{for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++)if(!ok(i+x,j+y))return false;return true};
 const put1=(list,kind,X,Y)=>{const f=foot(kind,X,Y),n0=D.size;f.forEach(c=>blk.add(c));const D2=bfs();if(D2.size<n0-f.length-1){f.forEach(c=>blk.delete(c));return false}D=D2;return true};
 const take=(n,kind,sc,sep,cb)=>{let q=0;for(let g=0;g<n*3&&q<n;g++){let hit=0;for(const[,i,j]of find(sc,sep)){const X=i+.5,Y=j+.85;if(!ok(i,j+1)&&kind)continue;if(kind&&!put1(0,kind,kind=='vein'?X+.5:X,Y))continue;cb(kind=='vein'?X+.5:X,Y);used.push([X,Y,sep]);q++;hit=1;break}if(!hit)break}};
 if(A.st)take(1,'stone',(i,j,d)=>d>=2&&d<=5&&open3(i,j,1)?10-Math.abs(i-w/2)*.2:null,3,(X,Y)=>{t.stone=[X,Y]});
 for(const b of t.boss||[]){let z=0;for(const m of[2,1,0]){for(const[,i,j]of find((i,j,d)=>d>=(t.room?1:3)&&open3(i,j,m)?d:null,m+1)){b.at=[i+.5,j+.8];used.push([i+.5,j+.5,4.5]);z=1;break}if(z)break}if(!z){const p=t.line[t.line.length-1];b.at=[p[0],p[1]-.6]}}
 t.chests=t.chests||[];take(A.c,'chest',(i,j,d)=>d>=(t.room?1:4)?d*.8:null,t.room?2.2:5,(X,Y)=>t.chests.push([X,Y,A.ct[t.chests.length%A.ct.length]]));
 t.veins=t.veins||[];take(A.v,'vein',(i,j,d)=>d>=1&&d<14?(!ok(i,j-1)&&a[j-1]&&a[j-1][i]==4?8:0)+(!ok(i,j-2)?2:0):null,3.4,(X,Y)=>t.veins.push([X,Y]));
 t.digs=t.digs||[];take(A.d,'',(i,j,d)=>d>=2&&d<12?1:null,4,(X,Y)=>t.digs.push([X,Y,'dig']));
 const H2=[];take(A.hb,'',(i,j,d)=>d>=2&&d<14?1:null,3,(X,Y)=>H2.push(['herb',X,Y,1]));t.herbs=H2}
/* ── 進場 ── */
function keep(){if(!G||!mobs.length)return;G.mobp=G.mobp||{};for(const o of mobs)G.mobp[o.mob]=[Math.round(o.X),Math.round(o.Y),Math.round(G.clk)]}
function enter(k,x,pos){keep();prep(k);id=k;m=MAP[k];td=m.td;g=gen(m,k);W=g.w;H=g.h;gr=groundOf(k);path=ptar=null;vx=vy=0;stick=null;mobs=[];G.seen=G.seen||{};G.seen[k]=1;let p=pos||at(G.x);if(!free(p[0],p[1]))p=near2(p[0],p[1]);G.px=p[0];G.py=p[1];if(pos)G.x=inv(p[0],p[1]);cam=camTo(G.px,G.py);edgeT=performance.now()+700}
function leave(){if(td)keep();mobs=[];m=td=null}
function zoom(){return App.h<App.w?Math.max(App.h/(15.5*TS),App.w/(34*TS)):Math.max(App.w/(11.5*TS),App.h/(26*TS))}
function camTo(X,Y){const z=zoom(),vw=App.w/z,vh=App.h/z,Wp=W*TS,Hp=H*TS;return[vw>=Wp?(Wp-vw)/2:Math.max(0,Math.min(Wp-vw,X-vw/2)),vh>=Hp?(Hp-vh)/2:Math.max(0,Math.min(Hp-vh,Y-vh*.54))]}
/* ── 碰撞 ── */
const tile=(X,Y)=>{const i=Math.floor(X/TS),j=Math.floor(Y/TS);return i<0||j<0||i>=W||j>=H?6:g.a[j][i]};
function open(X,Y){const i=Math.floor(X/TS),j=Math.floor(Y/TS);return i>=0&&j>=0&&i<W&&j<H&&!BLOCK[g.a[j][i]]&&!(block&&block.has(i+','+j))}
function free(X,Y){const r=13;return open(X-r,Y-6)&&open(X+r,Y-6)&&open(X-r,Y+6)&&open(X+r,Y+6)}
function near2(X,Y){for(let d=0;d<24;d++)for(let a=0;a<16;a++){const x=X+Math.cos(a*.393)*d*20,y=Y+Math.sin(a*.393)*d*20;if(free(x,y))return[x,y]}return[X,Y]}
/* A*（格子） */
function find(X0,Y0,X1,Y1){const s=[Math.floor(X0/TS),Math.floor(Y0/TS)];let e=[Math.floor(X1/TS),Math.floor(Y1/TS)];const ok=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!BLOCK[g.a[j][i]]&&!(block&&block.has(i+','+j));
 if(!ok(...e)){let b=null;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(ok(i,j)){const d=Math.hypot(i-e[0],j-e[1]);if(!b||d<b[0])b=[d,i,j]}if(!b)return null;e=[b[1],b[2]]}
 const K=(i,j)=>j*W+i,O=[[0,s[0],s[1]]],gs=new Map([[K(...s),0]]),pr=new Map();let n=0;while(O.length&&n++<4000){let bi=0;for(let i=1;i<O.length;i++)if(O[i][0]<O[bi][0])bi=i;const[,i,j]=O.splice(bi,1)[0];if(i==e[0]&&j==e[1]){const p=[];let k=K(i,j);while(k!=null){p.unshift([(k%W+.5)*TS,(Math.floor(k/W)+.5)*TS]);k=pr.get(k)}p.shift();if(open(X1,Y1)&&p.length)p[p.length-1]=[X1,Y1];return p}
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=i+dx,b=j+dy;if(!ok(a,b)||dx&&dy&&(!ok(i+dx,j)||!ok(i,j+dy)))continue;const c=gs.get(K(i,j))+(dx&&dy?1.414:1);if(gs.has(K(a,b))&&gs.get(K(a,b))<=c)continue;gs.set(K(a,b),c);pr.set(K(a,b),K(i,j));O.push([c+Math.hypot(a-e[0],b-e[1]),a,b])}}return null}
/* ── 物件 ── */
const FOOT={yamen:[4,1],inn:[4,1],mansion:[4,1],daogong:[5,1],yurt:[4,1],temple:[4,1],tea:[4,1],iron:[4,1],ship:[0,0],pier:[0,0],wallgate:[0,0],paifang:[0,0],tent:[3,1],snowpine:[1,1],ice:[1,1],bamboo:[1,1],bones:[1,1],grave:[2,1],stele:[1,1],lavarock:[2,1],swordrock:[1,1],screen:[3,1],desk:[3,1],counter:[3,1],cage:[2,1],incense:[1,1],rack:[2,1],table:[2,1],shelf:[2,1],hay:[2,1],anvil:[1,1],hut:[3,1],forge:[3,1],yao:[3,1],hall:[4,1],house:[3,1],stall:[2,1],gate:[0,0],vein:[2,1],vein2:[2,1],rock:[1,1],rubble:[1,1],cart:[2,1],mouth:[0,0],board:[1,1],torch:[1,1],chest:[1,1],crate:[1,1],bed:[2,1],tree:[1,1],pine:[1,1],boulder:[2,1],crystal:[1,1],fence:[2,1],well:[2,1],barrel:[1,1],stump:[1,1],stone:[1,1],dead:[1,1],lamp:[1,1],bush:[1,1]};
/* 新房子的擋路寬度照畫出來的寬度算（跟舊圖同一套比例：寬 ×0.72 ÷ 格寬） */for(let i=1;i<=30;i++){const k='b'+String(i).padStart(2,'0'),o=OBJ[k];if(o)FOOT[k]=[Math.max(2,Math.round(Spr.propH(k,.88*.95)*o[1]/o[2]*.72/TS)),1]}
/* ═══ 30 種新房子（方案_房子接進地圖_2026-12-09，使用者 2026-12-09 同意）：照地點名字配新圖；名字看不出來的照舊圖的種類換（民宅、茅屋、大宅、寺廟、宗門）。
   不是房子的地點：練功場地畫演武場；其他（樹林、瀑布、棧橋、街巷、空地）不畫房子，只留入口光圈和地名（使用者 2026-12-09 選 A）。 ═══ */
const HR=[[/西郊槐樹林|金剛竹林|後山瀑布|港口棧橋|收貨棚|溫府街尾|^爛泥巷$|夜市長街|晒藥場|藥材市場|碑廊|泮池水榭|採石場|地下拳場/,'none'],
 [/演武|練功場|演劍坪|射圃|切磋場|看棚|木人巷|木人劍陣|銅人巷|負石石階|試劍石/,'b20'],
 [/牢獄|大牢|審訊室/,'b17'],[/鐵衣司/,'b16'],[/衙門|府衙|鎮公所|治安處|緝盜處|巡查處|捕快房|戶房/,'b15'],[/府兵營|護衛哨|守備房/,'b18'],
 [/帳房|庫房|倉庫|貨棧|倉房|藥庫|藥倉/,'b30'],[/藥車行|驛站|馬廄|車馬行|車隊大院|運輸行/,'b08'],[/藥神廟|土地廟|破廟/,'b22'],
 [/藥農家|看守屋|管事屋|木屋|象峰民宅|破屋|草棚|田老漢家|宋平家|獵戶小屋|漁家|磨坊|柴房/,'b27'],[/弟子房|弟子舍|禪房|齋舍|僧寮|宿舍/,'b28'],
 [/銀庫|錢莊/,'b13'],[/典當|當鋪/,'b09'],[/醫館/,'b02'],[/藥鋪|藥行|丹藥坊/,'b01'],[/鐵匠|鍛造房|神兵閣|劍爐/,'b03'],[/兵器鋪/,'b04'],
 [/醉仙樓|臨江樓|酒樓/,'b06'],[/茶館|茶樓|茶寮|茶攤|茶棚|酒棚|聽雨軒/,'b07'],[/客棧|驛館|客房/,'b05'],[/雜貨|乾糧|收購行|介紹所|交易所|秤房/,'b10'],
 [/伙房|齋堂|香積廚|膳堂/,'b11'],[/布莊|紙坊/,'b12'],[/書坊|藏經閣|藏武樓|藏書樓/,'b14'],
 [/大衍殿|宗主殿|藏劍閣|拍賣院|議事殿|劍廬/,'b23'],[/總堂|分舵|總舵|會館大堂|議事廳|執事堂|外務堂|戒劍堂|藥幫公所/,'b19'],
 [/大雄寶殿|^戒律院$|達摩院|火工院|觀音堂|問心堂|苦覺寺南院/,'b21'],[/鐘樓|鐘鼓樓|觀星台|塔林/,'b24'],[/明倫堂|講堂|縣學|講經堂|書院門房|星社/,'b25'],
 [/大宅|正堂|私宅$|別院|賀府|溫府門廳|舊宅|林言宅|捕頭宅|監事宅|住所|宅院|小院$|客院|掌教居所|執事院|山長院|行宮庭院|杖責堂|方丈院/,'b29'],
 [/宅|住處|官舍|居所|書房|靜室|石室|雜役院|內室|屋內|護衛房|客堂/,'b26']];
const HOLD={house:'b26',hut:'b27',mansion:'b29',temple:'b21',daogong:'b23',yamen:'b15',iron:'b16',inn:'b05',forge:'b03',yao:'b01',hall:'b19',tea:'b07'};
/* 不換的：礦洞口、船、牌樓、城門、帳篷、攤子等特殊外觀 */
const hkey=(k,n)=>{if(!HOLD[k])return k;if(n){for(const[r,v]of HR)if(r.test(n))return v}return HOLD[k]};
function put(s,X,Y){s.X=X;s.Y=Y}
/* 由 Ex.build 呼叫：補上這張地圖的物件 */
function build(sp){block=new Set();const bl=(k,X,Y)=>{const f=FOOT[k];if(!f||!f[0])return;const i0=Math.round(X/TS-f[0]/2),j=Math.floor((Y-4)/TS);for(let i=0;i<f[0];i++)block.add((i0+i)+','+j)};const add=o=>{sp.push(o);return o};
 const E=td;
 /* 原有佈景 */
 (m.prop||[]).forEach((p,i)=>{if(E.skip&&E.skip.includes(i))return;const o={x:p[1],prop:hkey(p[0],p[3]),s:p[2],bg:1,sign:p[3]};const q=E.pos&&E.pos[i]?[E.pos[i][0]*TS,E.pos[i][1]*TS]:beside(p[1],p[0]=='gate'?0:-TS*2.1);put(o,q[0],q[1]);vein(o,G.map+i);add(o);bl(o.prop,o.X,o.Y)});
 (E.veins||[]).forEach((v,i)=>{const o={x:0,prop:'vein',s:.8,bg:1};put(o,v[0]*TS,v[1]*TS);vein(o,G.map+'t'+i);add(o);bl('vein',o.X,o.Y)});
 (E.objs||[]).forEach(v=>{const o={x:0,prop:hkey(v[0],v[4]),s:v[3]||1,bg:1,sign:v[4]};put(o,v[1]*TS,v[2]*TS);add(o);bl(o.prop,o.X,o.Y)});
 for(const o of scatter()){add(Object.assign({},o));bl(o.prop,o.X,o.Y)}
 (m.spot||[]).forEach(q=>{const cv=q[1].startsWith('cave');if(!Ex.spotOk(q))return;const i=(m.prop||[]).findIndex(p=>Math.abs(p[1]-q[0])<5),b=i>=0?sp.find(s=>s.bg&&s.x==q[0]):null;const o={x:q[0],label:q[2],spot:1,act:()=>Ex.spotAct(q,go)};const p=b?[b.X,b.Y+26]:beside(q[0],0);put(o,p[0],p[1]);add(o)});
 /* 精神高才看得到的隱藏點（hidden.js）：精神不夠完全不出現；位置照地圖名當種子挑空地（hidPos），看不看得到位置都固定 */
 if(typeof Hid!='undefined'){const HL=Hid.all(G.map);if(HL.length){const P=hidPos(G.map,HL.length);HL.forEach((h,i)=>{const p=P[i];if(!p||!Hid.vis(h))return;const o={x:0,prop:h.prop,s:h.s||1,hid:1,label:h.label};put(o,p[0]*TS,p[1]*TS);
   if(h.k=='vein'){vein(o,Hid.key(h));if(o.vein){o.ore=h.ore;o.label=`採礦（${h.label}・${(DB.T.item[h.ore]||{}).name||h.ore}）`}else o.label=null}else o.act=()=>Hid.act(h);
   add(o);if(h.k!='herb')bl(o.prop,o.X,o.Y);Hid.found(h)})}}
 if(!E.herbs)handHerbs(G.map);(E.herbs||[]).forEach((v,i)=>{const k=G.map+'h'+i;if((G.chest||{})[k]==G.day)return;const o={x:0,prop:'herb',s:1,label:'採藥',act:()=>{G.chest[k]=G.day;pickHerb();Ex.build()}};put(o,v[1]*TS,v[2]*TS);add(o)});
 (E.doors||[]).forEach(d=>{if(typeof d[5]=='function'&&!d[5]())return;const lk=Ex.doorLock(d);const o={x:0,exit:1,label:d[3],door:d[2],act:lk?()=>UI.toast(lk):()=>go(d[2],typeof d[4]=='function'?d[4]():d[4])};put(o,d[0]*TS,d[1]*TS);add(o)});
 (E.vd||[]).forEach(d=>{const b=sp.find(q=>q.bg&&q.x==d[0]),p=b?[b.X,b.Y+22]:beside(d[0],-TS*1.55),o={x:0,exit:1,label:d[2],act:()=>go(d[1],d[3])};put(o,p[0],p[1]);add(o)});
 (m.crowd||[]).forEach((c,i)=>{if(G.flags.alone&&c[2]=='mine')return;const o={x:c[0],look:LOOK[c[1]],sk:c[1],ps:c[2],bgp:1,ph:i*733};const p=beside(c[0],c[2]=='mine'?-TS*1.15:TS*1.2);put(o,p[0]+(c[2]=='mine'?-46:0),p[1]);add(o)});
 /* 寶箱、挖掘點、傳送石、首領、路怪 */
 G.chest=G.chest||{};(E.chests||[]).forEach((c,i)=>{const k=G.map+'c'+i,got=G.chest[k];const o={x:0,prop:got?'open':'chest',s:.8,label:got?null:'打開寶箱'};put(o,c[0]*TS,c[1]*TS);if(!got)o.act=()=>{G.chest[k]=1;loot(c[2],'寶箱');Ex.build()};add(o);bl('chest',o.X,o.Y)});
 (E.digs||[]).forEach((c,i)=>{const k=G.map+'d'+i;if(G.chest[k]==G.day)return;const o={x:0,dig:1,label:'挖挖看'};put(o,c[0]*TS,c[1]*TS);o.act=()=>{if(Ex.busy)return;Ex.busy=true;Ex.dig('翻開鬆動的土','挖！').then(()=>{G.chest[k]=G.day;loot(c[2],'挖到');Ex.busy=false;Ex.build()})};add(o)});
 if(E.stone&&Ex.stones){const o={x:0,prop:'stone',s:1,label:G.flags['st_'+id]?'傳送石':'觸碰傳送石',act:()=>stone()};put(o,E.stone[0]*TS,E.stone[1]*TS);add(o);bl('stone',o.X,o.Y)}
 (E.boss||[]).forEach(b=>{if(!Ex.bossOk(b))return;if(!bossUp(b))return;const o={id:null,x:0,boss:b,look:LOOK[b.look]||LOOK.scorp,sk:b.look,label:b.n,ps:'',ph:300,f:0,tag:b.n,act:()=>Ex.fightBoss(b)};put(o,b.at[0]*TS,b.at[1]*TS);add(o)});
 spawn(sp);
 rescue();
 /* 其餘由劇情、支線加入的（只有 x） */
 }
function vein(o,k){if(o.prop!='vein')return;const v=G.vein[k]||(G.vein[k]={hp:100,t:0});if(v.hp<=0&&G.stats.play>=v.t)v.hp=100;if(v.hp<=0)o.prop='rubble';else{o.label='採礦';o.vein=k;o.act=()=>Ex.hitVein(o)}}
/* 沒有平面座標的（人物、支線、目標）放到線上或線旁 */
function place(sp){for(const s of sp){if(s.X!=null&&!s.lin)continue;if(s.prop=='herb'){const q=beside(s.x,(Ink.hash(id+s.x)%2?1:-1)*TS*1.6);const p=open(...q)?q:beside(s.x,0);put(s,p[0],p[1])}else if(s.prop=='board'){const q=beside(s.x,-TS*1.7);put(s,q[0],q[1])}else if(s.id&&s.id.startsWith('f_')){const q=beside(s.x,TS*1.25);const p=open(...q)?q:beside(s.x,-TS*.4);put(s,p[0],p[1])}else if(s.mob&&s.X==null){const p=at(s.x);put(s,p[0],p[1]);s.hx=p[0];s.hy=p[1]}else{s.lin=1;const o=s.id?((Ink.hash(s.id)%5)-2)*8:0;const p=beside(s.x,o);s.X=p[0];s.Y=p[1]}}
 /* 人不站在物件上（使用者 2026-12-10：林捕頭卡在醉仙樓的點菜櫃台裡）：放在線上的人物跟櫃台、桌子、香爐這類互動點重疊時，往旁邊挪 */
 for(const s of sp){if(!s.lin||!(s.npc||s.look)||s.prop||s.mob)continue;const q=sp.find(q=>q!==s&&q.prop&&q.prop!='none'&&q.X!=null&&Math.abs(q.X-s.X)<70&&Math.abs(q.Y-s.Y)<50);if(!q)continue;
  for(const d of(s.x<(q.x==null?s.x+1:q.x)?[-96,96,-150,150,-210,210]:[96,-96,150,-150,210,-210])){const o=s.id?((Ink.hash(s.id)%5)-2)*8:0,p=beside(s.x+d,o);if(!open(...p))continue;if(sp.some(r=>r!==s&&(r.prop&&r.prop!='none'||r.npc||r.look)&&r.X!=null&&Math.abs(r.X-p[0])<(r.prop?70:90)&&Math.abs(r.Y-p[1])<50))continue;/* 也不擠到別人身上（名字會疊在一起）；改線上位置 x（每幀照 x 重算座標） */s.x+=d;s.X=p[0];s.Y=p[1];break}}}
/* 散落的樹石（固定亂數，避開路與物件） */
function scatter(){const E=td;if(E._sc)return E._sc;const out=[],r=rng(Ink.hash(id)%7919+3),used=new Set();const near=(i,j)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(used.has((i+a)+','+(j+b)))return true;return false};const pts=[];(E.objs||[]).forEach(o=>pts.push([o[1],o[2]]));for(const k of['veins','chests','digs'])(E[k]||[]).forEach(o=>pts.push([o[0],o[1]]));(E.doors||[]).forEach(o=>pts.push([o[0],o[1]]));if(E.stone)pts.push(E.stone);(E.boss||[]).forEach(b=>pts.push(b.at));(m.prop||[]).forEach(p=>{const i=m.prop.indexOf(p),q=E.pos&&E.pos[i]?[E.pos[i][0]*TS,E.pos[i][1]*TS]:beside(p[1],p[0]=='gate'?0:-TS*2.1),h=Math.ceil(Spr.propH(p[0],(p[2]||1)*(PS[p[0]]||.72))/TS),w=h>3?2:0;for(let b=0;b<Math.max(1,h-1);b++)for(let a=-w;a<=w;a++)pts.push([q[0]/TS+a,q[1]/TS-b])});
 /* 驛車馬車（data 的互動點寫了 at、圖是 coach）：周圍不放樹叢等裝飾（使用者 2026-12-07：馬車要放在寬敞處） */for(const q of(typeof DB!='undefined'&&DB.T.map[id]&&DB.T.map[id].points)||[])if(q.at&&/^coach/.test(q.prop||''))for(let b=-4;b<=3;b++)for(let a=-3;a<=3;a++)pts.push([q.at[0]+a,q.at[1]-b]);
 for(const[k,n,on,s0,s1]of E.scatter||[]){let c=0,t=0;while(c<n&&t++<n*14){const i=1+(r()*(W-2)|0),j=2+(r()*(H-3)|0),v=g.a[j][i];if(!(on||[0,1]).includes(v)||near(i,j))continue;if(pts.some(p=>Math.abs(p[0]-i)<2.6&&Math.abs(p[1]-j)<2.4))continue;let bad=false;for(let b=-1;b<=1&&!bad;b++)for(let a=-1;a<=1;a++){const q=g.a[j+b]&&g.a[j+b][i+a];if(q==2||q==5)bad=true}if(!bad&&E.auto&&FOOT[k]){const sw=FOOT[k][0]>1?2:1;for(let b=-1;b<=1&&!bad;b++)for(let a=-sw;a<=sw;a++){const X=i+a,Y=j+b;if(!g.a[Y]||BLOCK[g.a[Y][X]]||g.a[Y][X]==null||block&&block.has(X+','+Y))bad=true}}if(bad)continue;used.add(i+','+j);c++;out.push({x:0,prop:k,s:(s0||.85)+r()*((s1||1.15)-(s0||.85)),bg:1,X:(i+.3+r()*.4)*TS,Y:(j+.6+r()*.3)*TS,flip:r()<.5})}}return E._sc=out}
/* 從演出線走得到的格子 */
function flood(){const st=new Set(),q=[];const ok=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!BLOCK[g.a[j][i]]&&!(block&&block.has(i+','+j));const l=lineOf(m);let best=null;for(let k=0;k<=40&&!best;k++){const p=at(m.w*(.5+(k%2?-1:1)*Math.ceil(k/2)/80));const i=Math.floor(p[0]/TS),j=Math.floor(p[1]/TS);if(ok(i,j))best=[i,j]}if(!best)return st;q.push(best);st.add(best+'');while(q.length){const[i,j]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(ok(x,y)&&!st.has(x+','+y)){st.add(x+','+y);q.push([x,y])}}}return st}
function rescue(){if(Ex.digging||waitMv)return;const st=flood();if(!st.size)return;const i=Math.floor(G.px/TS),j=Math.floor(G.py/TS);if(st.has(i+','+j)&&free(G.px,G.py))return;let b=null;for(const k of st){const[x,y]=k.split(',').map(Number),X=(x+.5)*TS,Y=(y+.5)*TS;if(!free(X,Y))continue;const d=Math.hypot(X-G.px,(Y-G.py)*(Y<G.py?1.3:1));if(!b||d<b[0])b=[d,X,Y]}if(b){G.px=b[1];G.py=b[2];G.x=inv(G.px,G.py)}}
/* 稽核：所有可互動的東西都走得到（開發用） */
function audit(){const st=flood(),bad=[];for(const s of Ex.sp){if(!s.act||s.X==null)continue;let ok=0;for(const k of st){const[x,y]=k.split(',').map(Number);if(Math.hypot((x+.5)*TS-s.X,((y+.5)*TS-s.Y)*1.15)<78){ok=1;break}}if(!ok)bad.push(s.label||s.prop)}const R=region();if(R){for(const[dx,dy,n]of[[1,0,'東'],[-1,0,'西'],[0,1,'南'],[0,-1,'北']]){const row=R.r.grid[R.j+dy];if((!row||!row[R.i+dx])&&!cross(R,dx,dy))continue;let ok=0;for(let k=0;k<(dx?H:W);k++){const i=dx>0?W-1:dx<0?0:k,j=dy>0?H-1:dy<0?0:k;if(st.has(i+','+j))ok=1}if(!ok)bad.push('往'+n+'不通')}}return bad}
/* ── 換地圖 ── */
function go(k,pos){return Ex.fade(()=>{const M=MAP[k];if(!M.td)return Ex.enter(k,150);Ex.enter(k,pos?0:M.td.in0==null?150:M.td.in0,false,pos?[pos[0]*TS,pos[1]*TS]:null)})}
function region(){for(const k in REG)for(let j=0;j<REG[k].grid.length;j++){const i=REG[k].grid[j].indexOf(id);if(i>=0)return{r:REG[k],k,i,j}}return null}
/* 跨區：回傳 [圖鍵, 未開放章(0=可去), 區名] */
function cross(R,dx,dy){if(typeof WORLD=='undefined')return null;let p=null;WORLD.forEach((r,j)=>r.forEach((n,i)=>{if(n==R.r.n)p=[i,j]}));if(!p)return null;const n=WORLD[p[1]+dy]&&WORLD[p[1]+dy][p[0]+dx];if(!n||!REG[n])return null;const g=REG[n],i=dx>0?0:dx<0?g.grid[0].length-1:R.i,j=dy>0?0:dy<0?g.grid.length-1:R.j;/* 隔壁區域不是 3×3 也不會出錯 */const k=(g.grid[j]||[])[i];if(!k)return null;return[k,Ex.regionLock(n),n]}
/* 連結（TDGEN.link）：走到這一邊就到目標圖的那一邊 */
function linkGo(L){const M=MAP[L[0]];if(!M||!M.td)return false;const w=M.td.W||40,h=M.td.H||30,e=L[1];const lk=Ex.linkLock?Ex.linkLock(L[0]):'';if(lk){UI.toast(lk);return'lock'}go(L[0],e=='n'?[20.5,1.4]:e=='s'?[20.5,h-1.6]:e=='w'?[1.3,14.5]:[w-1.7,14.5]);return true}
function edge(){if(performance.now()<edgeT)return;const R=region();const Wp=W*TS,Hp=H*TS;let dx=0,dy=0;if(G.px<25)dx=-1;else if(G.px>Wp-25)dx=1;else if(G.py<20)dy=-1;else if(G.py>Hp-20)dy=1;else return;const row=R&&R.r.grid[R.j+dy];let k=row&&row[R.i+dx];edgeT=performance.now()+900;
 if(!k&&typeof TDGEN!='undefined'){const L=TDGEN.linkOf(id,dx<0?'w':dx>0?'e':dy<0?'n':'s');if(L){const r=linkGo(L);if(r=='lock'){G.px-=dx*26;G.py-=dy*26;edgeT=performance.now()+1600}if(r)return}}
 if(!R||R.r.own&&!k)return;if(!k){const q=cross(R,dx,dy);if(!q)return;if(q[1]){UI.toast(q[1]);G.px-=dx*26;G.py-=dy*26;edgeT=performance.now()+1600;return}k=q[0]}const M=MAP[k],w=(M.td.W||40)*TS,h=(M.td.H||30)*TS;const fx=G.px/Wp,fy=G.py/Hp;go(k,dx?[(dx>0?40:w-40)/TS,fy*h/TS]:[fx*w/TS,(dy>0?40:h-38)/TS])}
/* ── 寶物 ── */
function loot(t,how){return Ex.loot(t,how)}
/* ═══ 野外採藥（使用者 2026-12-06：地圖外圍郊區都要有採藥點，採了隨機出各種藥材，委託才解得了）═══
   哪些算郊區：戶外、不是城鎮街道（沒有人潮）、不是室內、礦洞、雪地、船上；礦區只算有怪的那幾張（收礦廣場這種工地不算）；宗門裡的門面也不算。
   每張 4 個點（本來就有寫的照舊，例如槐陰藥田 6、採藥山林 8）；每個點一天採一次。
   採到什麼：草地、泥地多半是草藥；石頭地、礦坡多半是岩苔；偶爾金銀花、當歸，很少野山參。 */
const HERBN=4,NOWILD=new Set(['官道茶攤','山河宗山門','星垣射圃','星垣書院大門','星垣觀星台','大衍山門','大衍外務堂','大衍劍冢','羅漢山門','羅漢塔林']);
function wild(k){const M=MAP[k],t=M&&M.td;if(!t||t.room||!t.line||M.crowd||NOWILD.has(k))return false;const A=t.auto,b=(t.tex||{}).base;if(A&&A.d!=2)return false;if(b=='cave'||b=='snow'||b=='wood')return false;if(b=='mine'&&!(t.mobs||[]).length)return false;return true}
const HT={g:[['herb',60,1,2],['moss',14,1,2],['金銀花',15,1,2],['當歸',9,1,1],['野山參',2,1,1]],s:[['moss',55,1,2],['herb',25,1,2],['金銀花',8,1,2],['當歸',10,1,1],['野山參',2,1,1]]};
function pickHerb(){const b=(td.tex||{}).base,T=HT[b=='stone'||b=='mine'?'s':'g'].filter(q=>DB.T.item[q[0]]);let x=Math.random()*T.reduce((a,q)=>a+q[1],0),q=T[0];for(const o of T){x-=o[1];if(x<0){q=o;break}}
 const n=q[2]+Math.round(Math.random()*(q[3]-q[2]));Inv.give(q[0],n);Snd.play('gold');UI.toast('採到：'+DB.T.item[q[0]].name+' ×'+n,'gold');UI.hud()}
/* 手工畫的郊區地圖（青山礦區外圍那幾張）沒有自動生成：照地圖名當種子挑走得到的空地，避開門口、寶箱、礦脈、擺設 */
function handHerbs(k){const E=td;if(E.herbs||!wild(k))return;E.herbs=[];const r=rng(Ink.hash(k+'hb')%9973+7),av=[];
 (E.doors||[]).forEach(d=>av.push([d[0],d[1],3.5]));(E.chests||[]).concat(E.digs||[],E.veins||[]).forEach(v=>av.push([v[0],v[1],2.5]));(E.objs||[]).forEach(o=>av.push([o[1],o[2],3]));if(E.stone)av.push([E.stone[0],E.stone[1],3]);
 const C=(i,j)=>i+','+j,ok=(i,j)=>open((i+.5)*TS,(j+.5)*TS),seen=new Set(),Q=[];for(const p of E.line||[]){const i=Math.floor(p[0]),j=Math.floor(p[1]);if(ok(i,j)&&!seen.has(C(i,j))){seen.add(C(i,j));Q.push([i,j])}}
 for(let z=0;z<Q.length;z++){const[i,j]=Q[z];for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])if(ok(i+x,j+y)&&!seen.has(C(i+x,j+y))){seen.add(C(i+x,j+y));Q.push([i+x,j+y])}}
 for(let z=0;z<600&&E.herbs.length<HERBN;z++){const i=3+(r()*(W-6)|0),j=4+(r()*(H-7)|0),X=i+.5,Y=j+.85;if(!seen.has(C(i,j))||!free(X*TS,Y*TS))continue;if(av.some(a=>Math.hypot(a[0]-X,a[1]-Y)<a[2]))continue;if(E.herbs.some(h=>Math.hypot(h[1]-X,h[2]-Y)<4))continue;E.herbs.push(['herb',X,Y,1])}}
/* 隱藏點的位置：照地圖名當種子，從入口路線走得到的空地裡挑；避開門口、寶箱、礦脈、擺設、採藥點，彼此至少隔 5 格；挑不到就放寬距離 */
function hidPos(k,n){const E=td;if(E._hp&&E._hp.length>=n)return E._hp;const r=rng(Ink.hash(k+'hid')%9967+11),av=[],out=[];
 (E.doors||[]).forEach(d=>av.push([d[0],d[1],3.5]));(E.chests||[]).concat(E.digs||[],E.veins||[]).forEach(v=>av.push([v[0],v[1],2.5]));(E.objs||[]).forEach(o=>av.push([o[1],o[2],3]));(E.herbs||[]).forEach(h=>av.push([h[1],h[2],3]));if(E.stone)av.push([E.stone[0],E.stone[1],3]);
 const C=(i,j)=>i+','+j,ok=(i,j)=>open((i+.5)*TS,(j+.5)*TS),seen=new Set(),Q=[];for(const p of E.line||[]){const i=Math.floor(p[0]),j=Math.floor(p[1]);if(ok(i,j)&&!seen.has(C(i,j))){seen.add(C(i,j));Q.push([i,j])}}
 for(let z=0;z<Q.length;z++){const[i,j]=Q[z];for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])if(ok(i+x,j+y)&&!seen.has(C(i+x,j+y))){seen.add(C(i+x,j+y));Q.push([i+x,j+y])}}
 for(const loose of[0,1])for(let z=0;z<900&&out.length<n;z++){const i=2+(r()*(W-4)|0),j=3+(r()*(H-5)|0),X=i+.5,Y=j+.85;if(!seen.has(C(i,j))||!free(X*TS,Y*TS))continue;if(!loose&&av.some(a=>Math.hypot(a[0]-X,a[1]-Y)<a[2]))continue;if(out.some(h=>Math.hypot(h[0]-X,h[1]-Y)<(loose?2:5)))continue;out.push([X,Y])}
 return E._hp=out}
function loot_old(t,how){const L=(typeof t=='string'?LOOT[t]:t)||LOOT.common;const got=[];const gain=(k,n)=>{if(k=='wx'){G.wx+=n;got.push(Core.money(n))}else if(k=='fx'){Core.fexp(n);got.push('歷練 +'+n)}else if(IT[k]){Core.give(k,n);got.push(IT[k].n+' ×'+n)}};const sc=G.ch<26?1:1+G.y.lv*.05;for(const q of L){if(q[2]!=null&&Math.random()>q[2])continue;const n=Array.isArray(q[1])?q[1][0]+Math.round(Math.random()*(q[1][1]-q[1][0])):q[1];gain(q[0],q[0]=='wx'?Math.round(n*sc):n)}Snd.play('gold');UI.toast(how+'：'+(got.join('、')||'空的'),'gold');UI.hud();Save.auto()}
/* ── 傳送石 ── */
function stone(){const f='st_'+id;if(!G.flags[f]){G.flags[f]=1;Snd.play('level');UI.banner('傳送石已啟用',m.n);Ex.build();Save.auto();return}for(const k in MAP)if(MAP[k].td&&G.flags['st_'+k])prep(k);const L=Object.keys(MAP).filter(k=>MAP[k].td&&MAP[k].td.stone&&G.flags['st_'+k]&&k!=id);UI.pick('傳送石',L.length?L.map(k=>[MAP[k].n,'',()=>{const s=MAP[k].td.stone;go(k,[s[0],s[1]+1.4])}]):[['還沒有啟用其他傳送石','',()=>{}]])}
/* ── 首領 ── */
const bossUp=b=>{if(typeof Boss!='undefined')return Boss.up(b);const t=(G.bossk=G.bossk||{})[b.id];return!t||G.day>t[0]&&G.hour>=6&&G.clk-t[1]>=1200||G.day>t[0]+1};
async function fightBoss(b){if(Ex.busy)return;const c=await UI.ask2('首領：'+b.n,b.d,'挑戰','離開');if(!c)return;Ex.busy=true;const sk=Ex.fieldSk();const r=await Ex.battle({title:'首領：'+b.n,en:[b.en,...(b.adds||[])],pet:1,sk,boss:1,W:11,H:8,seed:b.id.length*7+3,flee:1,raw:1,bgk:m.bg});if(!r.win&&!r.flee){Side.newDay();Ex.enter('hut',360)}await Ex.reveal();if(r.win){G.bossk[b.id]=[G.day,G.clk];const first=!G.flags['bk_'+b.id];G.flags['bk_'+b.id]=1;loot(first?b.first:b.loot,first?'首次擊倒 '+b.n:'擊倒 '+b.n)}else if(r.flee){G.py+=60;if(!free(G.px,G.py))[G.px,G.py]=near2(G.px,G.py)}else UI.toast('傷重不支，醒來已在木屋');Ex.busy=false;Ex.build();UI.hud();Save.auto()}
/* ── 路怪 ── */
function rpos(r,far){for(let t=0;t<200;t++){const X=(1.5+r()*(W-3))*TS,Y=(2+r()*(H-4))*TS;if(free(X,Y)&&(!far||Math.hypot(X-G.px,Y-G.py)>far)&&!(region()&&(X<90||Y<110||X>W*TS-90||Y>H*TS-90)))return[X,Y]}return null}
function spawn(sp){G.mobt=G.mobt||{};const L=td.mobs||[];let n=0;L.forEach((b,i)=>{const[en,cnt,num,f,t]=b;if(!Ex.mobOk(b,i))return;for(let c=0;c<num;c++){const k=id+'r'+i+'_'+c;if((G.mobt[k]||0)>G.clk)continue;let o=mobs.find(q=>q.mob==k);if(!o){const mp=(G.mobp||{})[k],old=mp&&G.clk-mp[2]<120&&(G.mobt[k]||0)<mp[2]&&free(mp[0],mp[1])?[mp[0],mp[1]]:null;const p=old||rpos(rng((Ink.hash(k)+Math.floor(G.clk))%99991),G.mobt[k]?620:260);if(!p)continue;o={mob:k,td:1,en,n:cnt+(Ink.hash(k)%2),look:LOOK[EN[en].look]||LOOK.scorp,ph:n*911,X:p[0],Y:p[1],hx:p[0],hy:p[1],wt:0,ux:0,uy:0,wf:1,x:0};mobs.push(o)}sp.push(o);n++}});mobs=mobs.filter(o=>sp.includes(o))}
function moveMob(s,dt,t){const d=Math.hypot(G.px-s.X,G.py-s.Y);const chase=d<200&&t>Ex.grace&&!(s.give>t);let ux,uy,sp=.055;if(chase){ux=(G.px-s.X)/(d||1);uy=(G.py-s.Y)/(d||1);sp=.125;s.alert=t}else{if(t>s.wt){s.wt=t+900+Math.random()*2200;if(Math.random()<.4){s.ux=s.uy=0}else{const back=Math.hypot(s.X-s.hx,s.Y-s.hy)>210,a=back?Math.atan2(s.hy-s.Y,s.hx-s.X):Math.random()*6.28;s.ux=Math.cos(a);s.uy=Math.sin(a)}}ux=s.ux;uy=s.uy}const nx=s.X+ux*dt*sp,ny=s.Y+uy*dt*sp;s.mvg=0;if(free(nx,s.Y)){if(Math.abs(nx-s.X)>.2)s.mvg=1;s.X=nx}else s.wt=0;if(free(s.X,ny)){if(Math.abs(ny-s.Y)>.2)s.mvg=1;s.Y=ny}else s.wt=0;if(Math.abs(ux)>.15)s.wf=ux>0?1:-1}
/* ── 更新 ── */
let waitMv=null;
function moveYang(x){return new Promise(r=>{const p=at(x);if(UI.skipping){G.px=p[0];G.py=p[1];G.x=x;r();return}path=find(G.px,G.py,p[0],p[1])||[[p[0],p[1]]];waitMv=()=>{G.x=x;r()};if(!path.length){const w=waitMv;waitMv=null;w()}})}
function setStick(v){stick=v}
function update(dt,t,keys,mv){
 const sp=Ex.sp;let dx=0,dy=0,run=.27*(Ex.speedMul?Ex.speedMul():1);
 if(mv||waitMv){if(!waitMv){if(keys.ArrowLeft||keys.a)dx-=1;if(keys.ArrowRight||keys.d)dx+=1;if(keys.ArrowUp||keys.w)dy-=1;if(keys.ArrowDown||keys.s)dy+=1;if(stick){dx=stick[0];dy=stick[1]}}
  if(dx||dy){path=null;ptar=null;const n=Math.hypot(dx,dy);if(n>1){dx/=n;dy/=n}}
  else if(path&&path.length){const p=path[0],d=Math.hypot(p[0]-G.px,p[1]-G.py);if(d<9){path.shift();if(!path.length){path=null;const s=ptar;ptar=null;if(waitMv){const w=waitMv;waitMv=null;w()}else if(s&&s.act&&Math.hypot(s.X-G.px,s.Y-G.py)<110)Ex.pickup(s)}}else{dx=(p[0]-G.px)/d;dy=(p[1]-G.py)/d}
   if(ptar&&ptar.act&&!waitMv&&Math.hypot(ptar.X-G.px,ptar.Y-G.py)<58){const s=ptar;path=ptar=null;dx=dy=0;Ex.pickup(s)}}}
 vx=dx;vy=dy;if(dx||dy){const nx=G.px+dx*dt*run,ny=G.py+dy*dt*run,fr=waitMv?()=>true:free;let ok=0;if(fr(nx,G.py)){G.px=nx;ok=1}if(fr(G.px,ny)){G.py=ny;ok=1}if(!ok&&path){path=null;if(waitMv){const w=waitMv;waitMv=null;w()}}
  dir=Math.abs(dx)>Math.abs(dy)*1.1?(dx>0?'r':'l'):dy>0?'d':'u';Ex.face('yang',dx<0?-1:dx>0?1:Ex.faceV);Ex.ypose0();walkT+=dt;if(walkT>300){walkT=0;Snd.play('step')}G.x=inv(G.px,G.py);if(mv)edge()}
 for(const s of sp)if(s.lin){const o=s.id?((Ink.hash(s.id)%5)-2)*8:0,p=beside(s.x,o);if(s.tx!=null&&Math.abs(p[0]-s.X)>.5)s.wf=p[0]>s.X?1:-1;s.X=p[0];s.Y=p[1]}
 for(const s of sp)if(s.mob){if(mv)moveMob(s,dt,t);if(mv&&t>Ex.grace&&Math.hypot(s.X-G.px,(s.Y-G.py)*1.2)<44){Ex.fightMob(s);return}}
 let fx=G.px,fy=G.py;const q=Ex.spkSp();if(Ex.busy&&q&&!waitMv){fx=(q.X+G.px)/2;fy=(q.Y+G.py)/2;if(Math.hypot(q.X-G.px,q.Y-G.py)>App.w/zoom()*.8){fx=q.X;fy=q.Y}}const c=camTo(fx,fy),k=Math.min(1,dt*.0075);cam[0]+=(c[0]-cam[0])*k;cam[1]+=(c[1]-cam[1])*k;
 if(mv&&t-swimT>4000){swimT=t;const n=sp.length;if((td.mobs||[]).length)Ex.build()}}
function nearest(){let best=null,bd=86;for(const s of Ex.sp){if(!s.act||s.X==null)continue;const d=Math.hypot(s.X-G.px,(s.Y-G.py)*1.15)-(s.q?34:0)-(s.prop=='vein'?14:0);if(d<bd){bd=d;best=s}}return best}
const scr=(X,Y)=>{const z=zoom();return[(X-cam[0])*z,(Y-cam[1])*z-lift*z]};
let lift=0;
function tap(sx,sy){const z=zoom(),X=sx/z+cam[0],Y=sy/z+cam[1]+lift;let hit=null,bd=64;for(const s of Ex.sp){if(!s.act||s.X==null)continue;const h=s.prop?Spr.propH(s.prop,s.s||1)*.5:60,d=Math.min(Math.hypot(s.X-X,s.Y-Y),Math.hypot(s.X-X,s.Y-h*.6-Y)*.85);if(d<bd){bd=d;hit=s}}/* 2026-12-05 使用者：不能點地面移動（手機點按鈕會誤觸走路）。只有點到身邊的人或物才互動，其餘不動 */ptar=null;path=null;if(hit&&Math.hypot(hit.X-G.px,hit.Y-G.py)<70)Ex.pickup(hit)}
/* ── 繪製 ── */
const SC=.6;
function shadow(x,X,Y,w){x.fillStyle='rgba(0,0,0,.36)';x.beginPath();x.ellipse(X,Y,w,w*.34,0,0,7);x.fill()}
function yangDraw(x,t,pz,yk){const X=G.px,Y=G.py,vd=pz=='walk'&&(dir=='u'||dir=='d')&&Spr.has(Look.key()+(dir=='u'?'_up1':'_down1')),f=vd?1:dir=='l'?-1:dir=='r'?1:Ex.faceV;if(vd)pz=dir=='u'?'walku':'walkd';if(Ex.speedMul&&Ex.speedMul()>1){horse(x,X,Y,t,f,vx||vy);Look.drawMap(x,X,Y-16,'idle',t,f,1);return}shadow(x,X,Y+2,20);Look.drawMap(x,X,Y+5,pz,t,f,yk)}
/* 馬（佔位圖）：簡單的身體、頭、四腳 */
function horse(x,X,Y,t,f,mv){shadow(x,X,Y+4,34);const k=mv?Math.sin(t*.02):0;x.save();x.translate(X,Y);x.scale(f<0?-1:1,1);x.strokeStyle='#3a2416';x.lineWidth=6;x.lineCap='round';for(const[a,b]of[[-20,1],[-12,-1],[14,1],[22,-1]]){x.beginPath();x.moveTo(a,-18);x.lineTo(a+k*6*b,2);x.stroke()}x.fillStyle='#7a4e2e';x.beginPath();x.ellipse(0,-26,30,13,0,0,7);x.fill();x.beginPath();x.moveTo(22,-32);x.lineTo(36,-52);x.lineTo(46,-50);x.lineTo(34,-26);x.fill();x.fillStyle='#3a2416';x.beginPath();x.moveTo(26,-38);x.lineTo(34,-54);x.lineTo(30,-36);x.fill();x.beginPath();x.moveTo(-28,-28);x.quadraticCurveTo(-42,-20,-38,-6);x.lineWidth=5;x.stroke();x.restore()}
function draw(x,t,dt){const z=zoom(),Wv=App.w/z,Hv=App.h/z;const lt=$('say').hidden?0:Hv*(App.h>App.w?.13:.1);lift+=(lt-lift)*Math.min(1,dt*.008);x.fillStyle='#0d0a09';x.fillRect(0,0,App.w,App.h);x.save();x.scale(z,z);let sx=-cam[0],sy=-cam[1]-lift;if(Ex.shk>0){sx+=(Math.random()-.5)*Ex.shk;sy+=(Math.random()-.5)*Ex.shk;Ex.shk=Math.max(0,Ex.shk-dt*.04)}x.translate(sx,sy);x.drawImage(gr,0,0);
 if(td.anim!==0&&g){/* 水面微光 */x.save();x.globalAlpha=.16+.06*Math.sin(t*.002);x.strokeStyle='#e8f6ff';x.lineWidth=2;const i0=Math.max(0,cam[0]/TS|0),j0=Math.max(0,cam[1]/TS|0);for(let j=j0;j<Math.min(H,j0+Hv/TS+3);j++)for(let i=i0;i<Math.min(W,i0+Wv/TS+2);i++)if(g.a[j][i]==3&&(i*7+j*13)%4==0){const o=Math.sin(t*.0016+i+j*2)*8;x.beginPath();x.moveTo(i*TS+8+o,j*TS+24);x.quadraticCurveTo(i*TS+22+o,j*TS+18,i*TS+38+o,j*TS+24);x.stroke()}x.restore()}
 const vis=s=>s.X>cam[0]-260&&s.X<cam[0]+Wv+260&&s.Y>cam[1]-120&&s.Y<cam[1]+Hv+340,L=[],lab=[];
 const ink=m.td.dark?'#2a2420':'#1b1a1c';
 for(const s of Ex.sp){if(s.X==null||!vis(s))continue;
  if(s.dig){L.push([s.Y,()=>{Spr.prop(x,'dug',s.X,s.Y,.8);x.globalAlpha=.5+.5*Math.sin(t*.005+s.X);x.fillStyle='#ffe9a8';for(let i=0;i<4;i++){const a=t*.001+i*1.57;x.fillRect(s.X+Math.cos(a)*14,s.Y-10-Math.abs(Math.sin(a*1.3))*16,3,3)}x.globalAlpha=1}]);continue}
  if(s.prop&&s.prop!='none'){const k=s.prop=='vein'&&td.vk?td.vk:s.prop;L.push([/^(gate|mouth|wallgate|paifang|pier)$/.test(s.prop)?s.Y-8:s.Y,()=>{const sc=(s.s||1)*(PS[k]||.72);if(s.X>0&&!/gate|mouth|rubble|herb|paifang|ship|pier|lotus|boat|dug/.test(k))shadow(x,s.X,s.Y-2,Math.min(46,Spr.propH(k,sc)*(/tree|pine|dead/.test(k)?.2:.3)));const behind=G.py<s.Y-4&&G.py>s.Y-Spr.propH(k,sc)&&Math.abs(G.px-s.X)<Spr.propH(k,sc)*.5&&Spr.propH(k,sc)>110;if(behind)x.globalAlpha=.55;x.save();if(s.flip){x.translate(s.X,0);x.scale(-1,1);x.translate(-s.X,0)}if(!Spr.prop(x,k,s.X,s.Y,sc)){const f=Ink.props[FB[k]||k];if(f){x.save();x.translate(s.X,s.Y);x.scale(sc*.75,sc*.75);f(x,ink,t);x.restore()}}x.restore();s._sg=s.sign?signText(x,k,s,sc):0;x.globalAlpha=1;if(s.hid){x.save();x.globalAlpha=.35+.25*Math.sin(t*.003+s.X);Ink.wash(x,s.X,s.Y-24,46,'#b48cff',.6);x.restore()}if(s.stone0||k=='stone'){const on=G.flags['st_'+id];x.save();x.globalAlpha=.5+.3*Math.sin(t*.004);Ink.wash(x,s.X,s.Y-60,on?60:30,on?'#7fd8ff':'#8a98a0',.7);x.restore()}}]);if(s.sign&&!s._sg){const hh=Spr.propH(s.prop,(s.s||1)*(PS[s.prop]||.72));if(/gate|paifang/.test(s.prop))lab.push([s.X,s.Y-hh*(s.prop=='gate'?.5:s.prop=='paifang'?.62:.66),s.sign,'#f3dfae']);else if(Math.hypot(s.X-G.px,(s.Y+24-G.py)*1.2)<104&&!Ex.sp.some(q=>q.act&&(q.exit||q.spot)&&Math.hypot(q.X-s.X,q.Y-s.Y)<60))lab.push([s.X,s.Y-hh*.62,s.sign,'#f3dfae'])}}
  else if(s.mob){L.push([s.Y,()=>{const k=s.en=='vil'?'zei':EN[s.en].look;Ink.wash(x,s.X,s.Y-30,60,'#d8644a',.24);for(let i=Math.min(2,s.n-1);i>0;i--){const ox=s.X-s.wf*(i==1?46:14),oy=s.Y+(i==1?2:-30);shadow(x,ox,oy,14);Spr.actor(x,ox,oy+2,SC*.92,k,s.mvg?'walk':'idle',t+s.ph+i*170,s.wf)}shadow(x,s.X,s.Y+2,18);if(!Spr.actor(x,s.X,s.Y+4,SC,k,s.mvg?'walk':'idle',t+s.ph,s.wf))Ink.actor(x,s.X,s.Y+2,s.look.beast?.8:1,s.look,'walk',t+s.ph,s.wf);if(s.alert&&t-s.alert<700){x.fillStyle='#ff5a3a';x.font='900 30px KaiTi,serif';x.textAlign='center';x.fillText('！',s.X,s.Y-Spr.topH(k,SC)-18)}}]);lab.push([s.X,s.Y-Spr.topH(s.en=='vil'?'zei':EN[s.en].look,SC)-4,s.tag?'★ '+s.tag:EN[s.en].n+' ×'+s.n,'#f0a58a'])}
  else if(s.boss){L.push([s.Y,()=>{const b=s.boss,k=SC*(b.s||1.7);shadow(x,s.X,s.Y+4,44);Ink.wash(x,s.X,s.Y-60,130+Math.sin(t*.003)*14,'#b52a1a',.4);if(!Spr.actor(x,s.X,s.Y+8,k,s.sk,'idle',t,G.px<s.X?-1:1))Ink.actor(x,s.X,s.Y+4,2,s.look,'idle',t,1)}]);lab.push([s.X,s.Y-Spr.topH(s.sk,SC*(s.boss.s||1.7))-8,'【首領】'+s.label,'#ff9a7a'])}
  else if(s.look){const f=s.tx!=null?s.wf||1:s.f||(G.px>s.X?1:-1);L.push([s.Y,()=>{shadow(x,s.X,s.Y+2,18);if(s.bgp){const q=s.ps=='mine'?['m1','m2','m3'][Math.round(s.ph/733)%3]:s.sk;if(!Spr.actor(x,s.X,s.Y+4,SC,q,s.ps,t+s.ph,1))Ink.actor(x,s.X,s.Y+2,.8,s.look,s.ps,t+s.ph,1);return}let pz=s.tx!=null?'walk':s.ps||'idle',k=1;if(s.ps&&!{mine:1,idle:1,walk:1}[s.ps]&&!Spr.isAct(s.ps)&&s.tx==null){k=Math.min(1,(t-(s.pt||0))/(s.ps=='down'?500:420));if(k>=1&&s.ps!='down'&&s.ps!='guard'){s.ps='';pz='idle'}}if(!Spr.actor(x,s.X,s.Y+5,SC,s.sk,pz,t+s.ph,f,{p:k}))Ink.actor(x,s.X,s.Y+2,.82,s.look,pz,t+s.ph,f,{p:k})}]);if(!s.bgp){const th=s.ps=='down'?46:Spr.topH(s.sk,SC)+4;lab.push([s.X,s.Y+4-th,s.label,'#f7edd4',Ex.spk==s.id&&s.id])}}
  else if(s.exit){L.push([s.Y-40,()=>{x.save();x.globalAlpha=.55+.25*Math.sin(t*.004);Ink.wash(x,s.X,s.Y-8,44,'#ffe3a0',.5);x.restore()}]);}
 }
 const mark=(s,c,ch)=>{const Y=s.Y-(s.look?Spr.topH(s.sk,SC)+30:s.prop&&s.prop!='none'?Spr.propH(s.prop,(s.s||1)*.72)+26:64)+Math.sin(t*.004)*5;x.save();x.translate(s.X,Y);Ink.wash(x,0,0,34,c,.6);x.font='900 34px KaiTi,"DFKai-SB",serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='#14110f';x.strokeText(ch,0,0);x.fillStyle=c;x.fillText(ch,0,0);x.restore()};
 if(!Ex.hide){const[pz,yk]=Ex.yangPose(t,vx||vy);L.push([G.py,()=>{yangDraw(x,t,pz,yk)}]);const p=null;if(p){const[ox,oy]={d:[0,-34],u:[0,34],l:[40,4],r:[-40,4]}[dir];const PX=G.px+ox,PY=G.py+oy;L.push([PY,()=>{shadow(x,PX,PY,14);const K=PET[p.t].look,f=dir=='l'?-1:1;if(!Spr.actor(x,PX,PY+3,.5,K,vx||vy?'walk':'idle',t,f))Ink.actor(x,PX,PY+2,.8,LOOK[K],vx||vy?'walk':'idle',t,f)}])}}
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const s of Ex.sp)if(s.X!=null&&vis(s)){if(s.mk){const k=Track.mkStyle(s.mk);mark(s,k[1],k[0])}else if(s.q)mark(s,'#f2c440','！')/* 勘脈亮礦脈 */}
 for(const s of Ex.sp)if(s.vein&&G.vein[s.vein]&&G.vein[s.vein].hp<100&&vis(s))Ex.bar(x,s.X,s.Y-104,G.vein[s.vein].hp/100);
 if(Ex.digging){Ex.bar(x,G.px,G.py-134,Ex.digging.n/Ex.digging.need);Ex.label(x,G.px,G.py-142,Ex.digging.title,'#f3dfae')}
 Ex.sparksDraw(x,dt);
 if(!td.room&&!td.dark){const h=Clock.hourF(),n=h<5||h>=20?.5:h<6.5?.5-(h-5)/1.5*.5:h>=18?(h-18)/2*.5:0;if(n>0){x.fillStyle=`rgba(${h>=17&&h<19.5?'70,32,26':'10,16,42'},${n})`;x.fillRect(cam[0]-40,cam[1]-40,Wv+80,Hv+200)}}
 if(td.dark&&td.room==null){const X=G.px,Y=G.py-40,R=G.flags.dark?120:420,q=x.createRadialGradient(X,Y,R*.25,X,Y,R*1.9);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,`rgba(4,3,2,${G.flags.dark?.95:.66})`);x.fillStyle=q;x.fillRect(cam[0]-40,cam[1]-40,Wv+80,Hv+200)}
 for(const l of lab){Ex.label(x,l[0],l[1],l[2],l[3]);if(l[4])Ex.mark(x,l[0],l[1]-22,t)}
 if(Ex.spk=='yang')Ex.mark(x,G.px,G.py-128,t);
 if(path&&path.length&&!waitMv){const e=path[path.length-1];x.strokeStyle='rgba(255,235,170,.7)';x.lineWidth=2.5;x.beginPath();x.ellipse(e[0],e[1],14+Math.sin(t*.008)*3,7,0,0,7);x.stroke()}
 x.restore();
 if(stick&&stick[2]){x.save();x.globalAlpha=.4;x.fillStyle='#14110f';x.beginPath();x.arc(stick[2],stick[3],58,0,7);x.fill();x.strokeStyle='#e2c27a';x.lineWidth=3;x.stroke();x.globalAlpha=.75;x.fillStyle='#e2c27a';x.beginPath();x.arc(stick[2]+stick[0]*40,stick[3]+stick[1]*40,26,0,7);x.fill();x.restore()}}
const PS={b01:.88,b02:.88,b03:.88,b04:.88,b05:.88,b06:.88,b07:.88,b08:.88,b09:.88,b10:.88,b11:.88,b12:.88,b13:.88,b14:.88,b15:.88,b16:.88,b17:.88,b18:.88,b19:.88,b20:.88,b21:.88,b22:.88,b23:.88,b24:.88,b25:.88,b26:.88,b27:.88,b28:.88,b29:.88,b30:.88,wallgate:.86,yamen:.88,inn:.88,mansion:.88,daogong:.95,paifang:.9,yurt:.9,temple:.88,tea:.86,ship:.95,pier:.9,iron:.88,tent:.72,snowpine:.82,bamboo:.85,bones:.7,grave:.75,stele:.75,reed:.7,lavarock:.75,boat:.85,swordrock:.72,screen:.72,desk:.8,counter:.8,cage:.8,incense:.7,rack:.75,lotus:.8,table:.8,shelf:.8,hay:.72,anvil:.7,vein_r:.74,vein_l:.74,vein_k:.74,vein:.74,mouth:.9,hut:.86,forge:.86,yao:.86,hall:.9,house:.86,gate:.8,cart:.62,torch:.62,rubble:.7,chest:.62,open:.62,bed:.8,board:.6,herb:.7,rock:.8,stall:.8,tree:.82,pine:.84,boulder:.72,crystal:.7,fence:.7,stone:.8,barrel:.62,stump:.7,lamp:.8,dead:.9,bush:.75,well:.8,crate:.7,dug:.8};
/* 店名寫進招牌（使用者 2026-12-09）：橫匾一行、直招牌由上往下；字縮到放得下為止。畫面上的字小於 6 像素就不畫；小於 12 像素（手機上看不清楚）時，走近照舊在房子上方浮出店名 */
function signText(x,k,s,sc){const b=Spr.signBox(k,s.X,s.Y,sc);if(!b)return 0;if(s.flip)b.x=2*s.X-b.x-b.w;const t=String(s.sign).replace(/[（(].*?[）)]/g,'').replace(/・.*/,'')||String(s.sign),n=[...t].length;
 const fs=b.v?Math.min(b.w*.8,b.h*.92/n):Math.min(b.h*.8,b.w*.92/n),px=fs*zoom();if(px<6)return 0;
 x.save();x.font='900 '+fs.toFixed(1)+'px KaiTi,"DFKai-SB",serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#3b2412';
 if(b.v){const y0=b.y+b.h/2-(n-1)*fs*1.02/2;[...t].forEach((c,i)=>x.fillText(c,b.x+b.w/2,y0+i*fs*1.02))}else x.fillText(t,b.x+b.w/2,b.y+b.h/2+fs*.04);
 x.restore();return px>=12?1:0}
const FB={bush:'bamboo',tree:'pine',pine:'pine',boulder:'rock',rock:'rock',crystal:'crystal',stone:'crystal',dead:'dead',stump:'rock',barrel:'crate',lamp:'lantern',fence:'fence',chest:'crate',open:'crate'};
/* ── 區域地圖（九宮格） ── */
const DOORSVG='<svg width="14" height="16" viewBox="0 0 14 16" style="vertical-align:-2px"><path d="M1 15V7a6 6 0 0 1 12 0v8z" fill="#8a5a24"/><path d="M4 15V8a3 3 0 0 1 6 0v7z" fill="#2a1a0c"/></svg>';
function regionMap(b){const R=region();if(!R){const M=MAP[G.map];if(!M||!M.td)return;b.append(Object.assign(document.createElement('h3'),{textContent:M.n}));}
 const list=R?R.r:null;const w=document.createElement('div');w.className='rmap';if(list){const h=document.createElement('h3');h.textContent=list.n;b.append(h);const rows=list.grid.length,cols=list.grid[0].length;w.style.gridTemplateColumns=`repeat(${cols},1fr)`;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=list.grid[j][i],d=document.createElement('div');d.className='rc';if(k&&(G.seen||{})[k]){d.append(cell(k))}else d.classList.add('fog');/* 你所在的這格，下緣已經寫「▼往哪裡」：地名不再疊在上面（地名寫在下面的「某某的出口」） */if(k&&!(k==G.map&&edges(k).s))d.append(Object.assign(document.createElement('span'),{textContent:(G.seen||{})[k]?MAP[k].n:'（未去過）'}));w.append(d)}}else{w.style.gridTemplateColumns='1fr';w.classList.add('one');const d=document.createElement('div');d.className='rc';d.append(cell(G.map));w.append(d)}b.append(w);
 const lg=document.createElement('p');lg.className='mut';lg.innerHTML='● 你　<b style="color:#c99a10">！</b> 主線、勢力主線：有事等你　<b style="color:#2f7fb5">！</b> 新的支線、機緣、打工點　<b style="color:#c99a10">？</b> 主線：現在去就能往下走　<b style="color:#2f7fb5">？</b> 支線、機緣、委託：現在去就能推進或交付　<b style="color:#8d8d8d">？</b> 做到一半，現在還交不了　<b style="color:#2f7fb5">┅</b> 藍框：目標在這張圖裡（打怪、鑿礦等）　'+DOORSVG+' 入口　<b style="color:#b98a2e">■</b> 未開寶箱　<b style="color:#b5322a">✹</b> 首領';b.append(lg);
 {const o=edges(G.map),D=[['n','北'],['s','南'],['w','西'],['e','東']].filter(q=>o[q[0]]);if(D.length){const u=document.createElement('p');u.className='mut';u.innerHTML=`<b>${UI.esc(enm(G.map))}</b>的出口：`+D.map(q=>`往${q[1]}→${UI.esc(enm(o[q[0]]))}`).join('　');b.append(u)}}
 /* 追蹤中的任務：寫出目標在哪張地圖、哪個方位 */
 if(typeof Track!='undefined'){const L=Track.all();if(L.length){const u=document.createElement('div');u.className='trk';u.innerHTML='<b>追蹤中</b>'+L.slice(0,8).map(q=>{const t=q.tg[0];const d=t.map==G.map?'就在這張地圖':Track.dir(G.map,t.map,'你這裡').replace(/^在你這裡的/,'在');return`<small><b style="color:${t.wait?'#8d8d8d':q.main?'#c99a10':'#2f7fb5'}">？</b> ${UI.esc(q.name)}　→ ${UI.esc(t.label)}・${UI.esc(Track.nm(t.map))}${d?'（'+UI.esc(d)+'）':''}</small>`}).join('');b.append(u)}}}
function cell(k){prep(k);const c=Ink.cv(240,180),x=c.getContext('2d'),M=MAP[k],t=M.td;x.drawImage(thumb(k),0,0);const gw=(t.W||40),gh=(t.H||30),P=(a,b)=>[a/gw*240,b/gh*180],mk=(a,b,ch,col,s=20)=>{const[p,q]=P(a,b);x.font=`700 ${s}px serif`;x.textAlign='center';x.lineWidth=4;x.strokeStyle='#fff6dc';x.strokeText(ch,p,q+6);x.fillStyle=col;x.fillText(ch,p,q+6)},
  /* 入口：拱門（使用者 2026-12-06：▲ 不像入口） */
  dr=(a,b)=>{const[p,q]=P(a,b),w=9,h=13;x.save();x.lineJoin='round';x.beginPath();x.moveTo(p-w,q+h/2);x.lineTo(p-w,q-h/2+w*.2);x.arc(p,q-h/2+w*.2,w,Math.PI,0);x.lineTo(p+w,q+h/2);x.closePath();x.fillStyle='#fff6dc';x.fill();x.lineWidth=5;x.strokeStyle='#fff6dc';x.stroke();x.fillStyle='#8a5a24';x.fill();x.beginPath();x.moveTo(p-w*.5,q+h/2);x.lineTo(p-w*.5,q-h/2+w*.45);x.arc(p,q-h/2+w*.45,w*.5,Math.PI,0);x.lineTo(p+w*.5,q+h/2);x.closePath();x.fillStyle='#2a1a0c';x.fill();x.restore()};
 (t.doors||[]).forEach(d=>{if(typeof d[5]!='function'||d[5]())dr(d[0],d[1])});(M.spot||[]).forEach(s=>{if(s[1].startsWith('cave')&&Ex.spotOk(s)){const q=beside(s[0],-TS*2.1,M);dr(q[0]/TS,q[1]/TS)}});if(t.stone&&G.flags['st_'+k])mk(t.stone[0],t.stone[1],'◆','#2f7fb5',24);(t.chests||[]).forEach((c,i)=>{if(!(G.chest||{})[k+'c'+i]&&(G.flags['vis_'+k+i]))mk(c[0],c[1],'■','#b98a2e',16)});(t.boss||[]).forEach(b=>{if(Ex.bossOk(b)&&bossUp(b))mk(b.at[0],b.at[1],'✹','#b5322a',24)});
 /* 目標在這張圖、但沒有確切位置（打怪、鑿礦、採藥）：整格框藍色虛線 */
 if(typeof Track!='undefined'&&Track.whole(k)){x.save();x.setLineDash([10,6]);x.lineWidth=5;x.strokeStyle='#2f7fb5';x.strokeRect(4,4,232,172);x.restore()}
 for(const q of Ex.mapMarks(k))mk(q[0],q[1],q[2],q[3],26);if(k==G.map){mk(G.px/TS,G.py/TS,'●','#c02a1a',24);edgeLabels(x,k)}return c}
/* ── 全圖（使用者 2026-12-08 改成拼格子版）：每一張室外地圖照真正的出口拼成一整張，看得出從一個地方走到另一個地方要經過哪幾張圖。
   每一區當成一整塊貼在出口那一邊；位置被別區佔了，就挪到最近的空位，兩頭用路連起來（方向是對的，只是拉開）。
   去過的格子才有縮圖和地名，沒去過的是霧；還沒開放的期數的地方不畫。羅漢城一帶沒有路相連（要坐船），放在右下角外面。
   在室內就標它所在的室外格子。 ── */
const WV={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},WOPP={n:'s',s:'n',e:'w',w:'e'};let WL=null;
/* 拼好的位置只算一次（地圖資料開局後不會變；第一次要算每張圖的出口，約一秒） */
function wlayout(){if(WL)return WL;const E={};for(const k in MAP){if(!MAP[k].td||MAP[k].par)continue;try{E[k]=edges(k)}catch(e){E[k]={}}}
 const regOf={},loc={};for(const R in REG)REG[R].grid.forEach((r,j)=>r.forEach((k,i)=>{if(k&&E[k]&&!regOf[k]){regOf[k]=R;loc[k]=[i,j]}}));
 const tiles=R=>R[0]=='@'?[R.slice(1)]:REG[R].grid.flat().filter(k=>k&&regOf[k]==R),rg=k=>regOf[k]||'@'+k,lc=k=>loc[k]||[0,0];
 const reachF=root=>{const S=new Set([root]),q=[root];while(q.length){const k=q.shift();for(const d in E[k]||{}){const b=E[k][d];if(WV[d]&&E[b]&&!S.has(b)){S.add(b);q.push(b)}}}return S};
 const occ={},pos={};
 function lay(root,off0){if(!E[root])return[];const S=reachF(root),placed={},q=[],got=[];
  const place=(R,off)=>{placed[R]=1;for(const k of tiles(R)){if(!S.has(k))continue;const l=lc(k);pos[k]=[off[0]+l[0],off[1]+l[1]];occ[pos[k]]=k;got.push(k)}q.push(R)};
  const fits=(R,off)=>tiles(R).filter(k=>S.has(k)).every(k=>{const l=lc(k);return!occ[[off[0]+l[0],off[1]+l[1]]]});
  place(rg(root),off0);
  while(q.length){const R=q.shift();for(const k of tiles(R)){if(!pos[k])continue;for(const d of'nsew'){const b=E[k][d];if(!b||!S.has(b))continue;const R2=rg(b);if(placed[R2])continue;
   const l=lc(b);let off=[pos[k][0]+WV[d][0]-l[0],pos[k][1]+WV[d][1]-l[1]];
   /* 位置被佔：找離原本位置最近、而且偏向出口方向的空位 */
   if(!fits(R2,off)){const C=[];for(let dx=-14;dx<=14;dx++)for(let dy=-14;dy<=14;dy++){const along=dx*WV[d][0]+dy*WV[d][1];C.push([Math.abs(dx)+Math.abs(dy)+(along<0?3:0),[off[0]+dx,off[1]+dy]])}C.sort((p,q)=>p[0]-q[0]);for(const[,o]of C)if(fits(R2,o)){off=o;break}}
   place(R2,off)}}}
  return got}
 lay('青山城街',[0,0]);const xs=Object.values(pos).map(p=>p[0]),ys=Object.values(pos).map(p=>p[1]);
 const B=new Set(lay('羅漢城',[Math.max(...xs)+2,Math.max(...ys)-2]));
 return WL={E,regOf,pos,B}}
let wBig=true;
function worldGrid(b){const h=document.createElement('h3');h.textContent='神域全圖';b.append(h);
 const wait=document.createElement('p');wait.className='mut';wait.textContent=WL?'':'正在拼全圖……';b.append(wait);
 setTimeout(()=>{try{wdraw(b)}finally{wait.remove()}},WL?0:30)}
function wdraw(b){const SEEN=G.seen||{};let here=G.map,n=0;while(here&&MAP[here]&&MAP[here].par&&n++<8)here=MAP[here].par;
 const L=wlayout(),E=L.E,pos=L.pos;
 /* 還沒開放的期數：那一期登記的區不畫 */const later=new Set();if(typeof Phase!='undefined'){const c=Phase.cur();for(const p in Phase.R)if(+p>c)for(const r of Phase.R[p])later.add(r)}
 const ok=k=>pos[k]&&!later.has(L.regOf[k]);const vis=new Set();
 for(const r of['青山城街','羅漢城'])if(ok(r)&&!vis.has(r)){vis.add(r);const q=[r];while(q.length){const k=q.shift();for(const d in E[k]){const b=E[k][d];if(ok(b)&&!vis.has(b)){vis.add(b);q.push(b)}}}}
 const ks=[...vis];if(!ks.length)return;const CW=120,CH=90,PAD=34;
 const X=ks.map(k=>pos[k][0]),Y=ks.map(k=>pos[k][1]),x0=Math.min(...X),y0=Math.min(...Y),W=(Math.max(...X)-x0+1)*CW+PAD*2,H=(Math.max(...Y)-y0+1)*CH+PAD*2;
 const P=k=>[PAD+(pos[k][0]-x0)*CW,PAD+(pos[k][1]-y0)*CH],at={};for(const k of ks)at[pos[k]]=k;
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#efe2c4';x.fillRect(0,0,W,H);
 /* 霧：斜紋 */const fp=document.createElement('canvas');fp.width=fp.height=24;{const f=fp.getContext('2d');f.fillStyle='#e6d2a4';f.fillRect(0,0,24,24);f.strokeStyle='#d8bf88';f.lineWidth=8;f.beginPath();for(const o of[-24,0,24]){f.moveTo(o,24);f.lineTo(o+24,0)}f.stroke()}const fog=x.createPattern(fp,'repeat');
 for(const k of ks){const[px,py]=P(k);if(SEEN[k]){try{x.drawImage(cell(k),px+1,py+1,CW-2,CH-2)}catch(e){}}else{x.fillStyle=fog;x.fillRect(px+1,py+1,CW-2,CH-2)}x.strokeStyle='#a88452';x.lineWidth=1;x.strokeRect(px+.5,py+.5,CW-1,CH-1)}
 /* 區的外框 */const RS={};for(const k of ks){const r=L.regOf[k]||k;(RS[r]=RS[r]||[]).push(k)}
 const box=r=>{const Q=RS[r].map(P);return[Math.min(...Q.map(p=>p[0])),Math.min(...Q.map(p=>p[1])),Math.max(...Q.map(p=>p[0]))+CW,Math.max(...Q.map(p=>p[1]))+CH]};
 x.strokeStyle='#5a3a18';x.lineWidth=2;for(const r in RS){const[a,b2,a2,b3]=box(r);x.strokeRect(a+1,b2+1,a2-a-2,b3-b2-2)}
 /* 每格地名（去過的才寫） */x.textAlign='center';x.textBaseline='bottom';x.font='700 13px "Noto Serif TC",serif';
 for(const k of ks){if(!SEEN[k])continue;const[px,py]=P(k),nm=enm(k),w=x.measureText(nm).width+8;x.fillStyle='rgba(255,246,220,.88)';x.fillRect(px+CW/2-w/2,py+CH-19,w,17);x.fillStyle='#3a240e';x.fillText(nm,px+CW/2,py+CH-3)}
 /* 貼在一起的兩格：走得過去畫一個路口，被牆擋住畫粗線（兩格都沒去過就不畫） */
 for(const k of ks)for(const d of'es'){const bk=at[[pos[k][0]+WV[d][0],pos[k][1]+WV[d][1]]];if(!bk||!(SEEN[k]||SEEN[bk]))continue;const pass=E[k][d]==bk||E[bk][WOPP[d]]==k,[px,py]=P(k);
  if(pass){x.fillStyle='#fff6dc';x.strokeStyle='#8a5a24';x.lineWidth=2;const r=d=='e'?[px+CW-7,py+CH*.22,14,16]:[px+CW-26,py+CH-7,16,14];x.fillRect(...r);x.strokeRect(...r)}
  else{x.strokeStyle='#2a1a0c';x.lineWidth=5;x.beginPath();if(d=='e'){x.moveTo(px+CW,py+2);x.lineTo(px+CW,py+CH-2)}else{x.moveTo(px+2,py+CH);x.lineTo(px+CW-2,py+CH)}x.stroke()}}
 /* 拉開的路：相通但貼不在一起，畫在最上層 */const rd=[],sn=new Set();
 for(const k of ks)for(const d in E[k]){const bk=E[k][d];if(!vis.has(bk))continue;const id=[k,bk].sort().join('|');if(sn.has(id))continue;sn.add(id);
  if(pos[k][0]+WV[d][0]==pos[bk][0]&&pos[k][1]+WV[d][1]==pos[bk][1])continue;if(SEEN[k]||SEEN[bk])rd.push([k,bk])}
 x.lineCap='round';for(const[k,bk]of rd){const[a1,b1]=P(k),[a2,b2]=P(bk),p=[a1+CW/2,b1+CH/2],q=[a2+CW/2,b2+CH/2];
  x.strokeStyle='#8a5a24';x.lineWidth=10;x.setLineDash([]);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke();
  x.strokeStyle='#e8cf98';x.lineWidth=5;x.setLineDash([12,8]);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke()}
 x.setLineDash([]);for(const[k,bk]of rd)for(const z of[k,bk]){const[a,b2]=P(z);x.fillStyle='#8a5a24';x.beginPath();x.arc(a+CW/2,b2+CH/2,7,0,7);x.fill()}
 /* 區名：寫在區的上緣（這一區去過才寫） */x.textBaseline='top';x.font='900 18px "Noto Serif TC",serif';
 for(const r in RS){if(RS[r].length<2||!RS[r].some(k=>SEEN[k]))continue;const[a,b2,a2]=box(r),nm=(REG[r]&&REG[r].n)||r,w=x.measureText(nm).width+14;x.fillStyle='#5a3a18';x.fillRect((a+a2)/2-w/2,b2+4,w,25);x.fillStyle='#fff6dc';x.fillText(nm,(a+a2)/2,b2+7)}
 /* 羅漢城一帶：沒有路相連，要坐船 */const BK=ks.filter(k=>L.B.has(k));
 if(BK.length&&BK.some(k=>SEEN[k])){const Q=BK.map(P),a=Math.min(...Q.map(p=>p[0]))-8,b2=Math.min(...Q.map(p=>p[1]))-8,a2=Math.max(...Q.map(p=>p[0]))+CW+8,b3=Math.max(...Q.map(p=>p[1]))+CH+8;
  x.strokeStyle='#2f7fb5';x.lineWidth=3;x.setLineDash([14,8]);x.strokeRect(a,b2,a2-a,b3-b2);x.setLineDash([]);x.font='900 17px "Noto Serif TC",serif';x.fillStyle='#2f7fb5';x.textBaseline='bottom';x.fillText('羅漢城一帶：沒有路相連，要坐船',(a+a2)/2,b2-3)}
 /* 你在這裡：紅框（畫在圖上）＋紅點（看整張時也看得到） */const me=vis.has(here)?P(here):null;if(me){x.strokeStyle='#c02a1a';x.lineWidth=5;x.strokeRect(me[0]+2.5,me[1]+2.5,CW-5,CH-5)}
 const wrap=document.createElement('div');wrap.className='wmapw';const inn=document.createElement('div');inn.className='wsm';inn.append(c);
 if(me){const pin=document.createElement('i');pin.className='wpin';pin.style.left=(me[0]+CW/2)/W*100+'%';pin.style.top=(me[1]+CH/2)/H*100+'%';inn.append(pin)}
 wrap.append(inn);
 const tg=document.createElement('button');tg.className='btn sm';
 const zoom=(big,fx,fy)=>{wBig=big;inn.classList.toggle('big',big);/* 看整張：寬、高都塞得進框（框最高 62vh） */inn.style.width=big?W+'px':Math.min(wrap.clientWidth||W,Math.floor(innerHeight*.62-8)*W/H)+'px';inn.style.margin=big?'':'0 auto';tg.textContent=big?'看整張':'放大';if(big)requestAnimationFrame(()=>{wrap.scrollLeft=W*fx-wrap.clientWidth/2;wrap.scrollTop=H*fy-wrap.clientHeight/2});else wrap.scrollLeft=wrap.scrollTop=0};
 const cx=me?(me[0]+CW/2)/W:.5,cy=me?(me[1]+CH/2)/H:.5;
 tg.onclick=()=>zoom(!wBig,cx,cy);
 /* 看整張時點一下圖：放大到點的地方 */c.onclick=e=>{if(wBig)return;const r=c.getBoundingClientRect();zoom(true,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
 const bar=document.createElement('div');bar.className='row';bar.append(tg);b.append(bar,wrap);zoom(wBig,cx,cy);
 const lg=document.createElement('p');lg.className='mut';lg.innerHTML='<b style="color:#c02a1a">紅點、紅框</b>：你所在的格子（在室內就標所在的室外格子）'+(me?'':'；你現在的位置不在全圖上')+'　斜紋：還沒去過　白色小方塊：兩格之間走得過去　黑粗線：貼在一起但被牆擋住　咖啡色虛線：兩格相通，但沒辦法貼在一起，用路連起來。看整張時點一下圖，就放大到那裡。';b.append(lg)}
/* 地圖四邊通往哪裡（使用者 2026-12-06：小地圖要寫出上下左右往哪個地圖） */
/* 這張圖哪幾邊走得出去：從主路起點往外漫開，碰得到最外一排（北 j=0、南 j=H-1、西 i=0、東 i=W-1）的才算
   （使用者 2026-12-06：地圖四邊只寫走得過去的，牆擋住的不寫） */
const REACH={};
function reach(k){if(REACH[k])return REACH[k];const M=MAP[k];if(!M||!M.td)return REACH[k]={};prep(k);const G2=gen(M,k),a=G2.a,w=G2.w,h=G2.h,ok=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&!BLOCK[a[j][i]];
 let st=null;for(let n=0;n<=40&&!st;n++){const p=at(M.w*(.5+(n%2?-1:1)*Math.ceil(n/2)/80),M),i=Math.floor(p[0]/TS),j=Math.floor(p[1]/TS);if(ok(i,j))st=[i,j]}
 const o={};if(!st)return REACH[k]=o;const seen=new Uint8Array(w*h),q=[st];seen[st[1]*w+st[0]]=1;
 while(q.length){const[i,j]=q.pop();if(j==0)o.n=1;if(j==h-1)o.s=1;if(i==0)o.w=1;if(i==w-1)o.e=1;for(const[x,y]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(ok(x,y)&&!seen[y*w+x]){seen[y*w+x]=1;q.push([x,y])}}
 return REACH[k]=o}
function edges(k){const o={},V={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},L=(typeof TDGEN!='undefined'&&TDGEN.links)||{},OPEN=reach(k);
 for(const d in V){if(!OPEN[d])continue;const b=L[k+':'+d];if(b&&MAP[b[0]])o[d]=b[0]}
 let R=null;for(const r in REG){const g=REG[r].grid;for(let j=0;j<g.length&&!R;j++){const i=g[j].indexOf(k);if(i>=0)R={r:REG[r],i,j}}if(R)break}
 if(R)for(const d in V){if(o[d]||!OPEN[d])continue;const[dx,dy]=V[d],g=R.r.grid,J=R.j+dy,I=R.i+dx;if(J>=0&&J<g.length&&I>=0&&I<g[0].length){if(g[J][I]&&MAP[g[J][I]])o[d]=g[J][I]}else{const q=cross(R,dx,dy);if(q&&q[0]&&MAP[q[0]])o[d]=q[0]}}
 const M=MAP[k];for(const e of(M&&M.exit)||[]){const d=e[0]<(M.w||0)/2?'w':'e';if(!o[d]&&MAP[e[1]])o[d]=e[1]}
 return o}
const enm=k=>(DB.T.map[k]&&DB.T.map[k].name)||(MAP[k]&&MAP[k].n)||k;
function edgeLabels(x,k){const o=edges(k);x.save();x.font='700 17px KaiTi,"DFKai-SB",serif';x.lineWidth=5;x.lineJoin='round';x.strokeStyle='#fff6dc';x.fillStyle='#4a2a10';x.textBaseline='middle';
 const T=(s,p,q)=>{x.strokeText(s,p,q);x.fillText(s,p,q)};x.textAlign='center';
 if(o.n)T('▲ '+enm(o.n).slice(0,8),120,12);if(o.s)T('▼ '+enm(o.s).slice(0,8),120,169);
 const V=(s,p)=>{const L=[...s];const y0=90-(L.length-1)*8.5;L.forEach((ch,i)=>T(ch,p,y0+i*17))};
 if(o.w)V('◀'+enm(o.w).slice(0,6),11);if(o.e)V('▶'+enm(o.e).slice(0,6),229);x.restore()}
let mmT=0;function mini(t){const b=$('mmap');if(!G||t-mmT<200)return;mmT=t;const M=MAP[G.map],R=m?region():null;{const n=M?M.n:'',r=R&&n.indexOf(R.r.n)<0&&(R.r.n+n).length<=9?R.r.n+'　':'';$('mmn').textContent=r+n}const c=$('mmc');c.hidden=!td;if(!td)return;const q=cell(G.map),x=c.getContext('2d');x.clearRect(0,0,240,180);x.drawImage(q,0,0);for(const s of Ex.sp)if(s.mob&&s.X!=null){x.fillStyle='#b5322a';x.beginPath();x.arc(s.X/(W*TS)*240,s.Y/(H*TS)*180,4,0,7);x.fill()}for(const s of Ex.sp)if(s.hid&&s.X!=null){x.fillStyle='#b48cff';x.beginPath();x.arc(s.X/(W*TS)*240,s.Y/(H*TS)*180,4,0,7);x.fill()}}
return{hkey,FOOT,lineOf,PS,prep,cross,reach,edges,mini,audit,flood,rescue,keep,enter,leave,build,place,update,draw,tap,at,inv,beside,moveYang,setStick,nearest,scr,zoom,regionMap,worldGrid,go,region,spawn,loot,TS,open,free,near2,get on(){return!!td},get dir(){return dir},set dir(v){dir=v},get cam(){return cam},get moving(){return!!waitMv},cancel(){path=ptar=null;waitMv=null},mobDead(s){G.mobt[s.mob]=G.clk+180;mobs=mobs.filter(o=>o!==s)},pushMob(s,t){s.give=t+2600;const a=Math.atan2(G.py-s.Y,G.px-s.X),p=near2(G.px+Math.cos(a)*70,G.py+Math.sin(a)*70);G.px=p[0];G.py=p[1]},bossUp,gen,groundOf,get mobs(){return mobs}}
})();
