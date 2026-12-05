'use strict';
/* 從 shenyu-next 複製；修改：figure 支援 sp.face（臉型 0～3）與 sp.hc（髮色）。 */
const INK='#1b1a1c',CIN='#b5322a',GOLD='#c4952f',INDIGO='#31506a',JADE='#4d7a62';
const Ink=(()=>{
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out=t=>1-Math.pow(1-t,3);
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const mix=(a,b,t)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16);const f=s=>Math.round(lerp(p>>s&255,q>>s&255,t));return'#'+((1<<24)+(f(16)<<16)+(f(8)<<8)+f(0)).toString(16).slice(1)};
function pnoise(seed,per){const r=rng(seed),a=Array.from({length:per},r);return x=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return lerp(a[((i%per)+per)%per],a[(((i+1)%per)+per)%per],s)}}
function ridge(seed,W,base){const ns=[1,2,4,8].map((k,i)=>pnoise(seed+i*7,base*k));return x=>{let v=0,a=.55;ns.forEach((n,i)=>{v+=n(x/W*base*(1<<i))*a;a*=.5});return v}}
let paperC;
function paper(){if(paperC)return paperC;const c=cv(512,512),x=c.getContext('2d'),r=rng(3);const im=x.createImageData(512,512);for(let i=0;i<im.data.length;i+=4){const v=r()*16-8;im.data[i]=im.data[i+1]=im.data[i+2]=v>0?255:40;im.data[i+3]=Math.abs(v)*1.7}x.putImageData(im,0,0);for(let i=0;i<260;i++){x.strokeStyle=`rgba(${r()<.5?'90,70,40':'255,250,235'},${.04+r()*.07})`;x.lineWidth=.5+r();x.beginPath();let a=r()*512,b=r()*512;x.moveTo(a,b);x.quadraticCurveTo(a+r()*40-20,b+r()*40-20,a+r()*70-35,b+r()*70-35);x.stroke()}return paperC=c}
function grain(x,w,h,a=1){x.save();x.globalAlpha*=a;x.fillStyle=x.createPattern(paper(),'repeat');x.fillRect(0,0,w,h);x.restore()}
// 毛筆：沿點列畫粗細變化的筆劃
function brush(x,pts,w,col,a=1,dry=0,seed=1){const r=rng(seed);x.save();x.fillStyle=col;x.globalAlpha*=a;const L=[],R=[];for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)];let dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1;const t=i/(pts.length-1||1),ww=w*Math.pow(Math.sin(Math.PI*(.08+t*.9)),.7)*(p[2]||1)*(1+(r()-.5)*.25);L.push([p[0]-dy/l*ww/2,p[1]+dx/l*ww/2]);R.unshift([p[0]+dy/l*ww/2,p[1]-dx/l*ww/2])}x.beginPath();[...L,...R].forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();if(dry){x.globalCompositeOperation='destination-out';for(let k=0;k<dry;k++){const i=Math.floor(pts.length*(.35+r()*.6)),p=pts[Math.min(i,pts.length-1)];x.fillRect(p[0]-w/2+r()*w,p[1]-w/2+r()*w,1+r()*w*.5,.6)}}x.restore()}
const curve=(a,b,c,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]});
function blot(x,cx,cy,r,col,a,seed=1,n=18){const g=rng(seed);x.save();x.fillStyle=col;x.globalAlpha*=a;x.beginPath();for(let i=0;i<=n;i++){const an=i/n*6.283,rr=r*(.75+g()*.4);x[i?'lineTo':'moveTo'](cx+Math.cos(an)*rr,cy+Math.sin(an)*rr)}x.fill();x.restore()}
function wash(x,cx,cy,r,col,a){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.6,rgba(col,a*.5));g.addColorStop(1,rgba(col,0));x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}

/* ── 主題 ── */
const T={
 dawn:{sky:['#f3ead6','#e6d3b4'],ink:'#2a2c31',mist:'#f5ecd9',sun:['#c8563f',.72,.24,52]},
 day:{sky:['#e9e6d8','#f4ecd8'],ink:'#26302f',mist:'#f6f0df',sun:['#d9a24a',.7,.2,40]},
 dusk:{sky:['#e2b78a','#f1dcb8'],ink:'#3a2522',mist:'#f3dcb9',sun:['#b5322a',.7,.34,74]},
 night:{sky:['#1d2733','#4a5a66'],ink:'#0d1218',mist:'#5c6c76',sun:['#efe9d2',.72,.2,44],dark:1},
 mine:{sky:['#1f1916','#4a372a'],ink:'#0f0b09',mist:'#6a4c34',cave:1,dark:1,ore:'#d8813a'},
 deep:{sky:['#17110f','#3d231c'],ink:'#090605',mist:'#5c2c20',cave:1,dark:1,ore:'#d8482c'},
 spider:{sky:['#161a17','#36423a'],ink:'#080b09',mist:'#4c5a4e',cave:1,dark:1,ore:'#7fae82',web:1},
 water:{sky:['#0f2430','#2f5f6e'],ink:'#06131b',mist:'#4b8794',cave:1,dark:1,ore:'#7fd6dd'},
 snow:{sky:['#c9d3d8','#eef1ee'],ink:'#33424c',mist:'#f4f7f5',sun:['#f2f2ea',.7,.22,46]},
 fire:{sky:['#2a100c','#7a2c18'],ink:'#130605',mist:'#a84a24',cave:1,dark:1,ore:'#ffa040'},
 void:{sky:['#0c0d14','#252a46'],ink:'#05060a',mist:'#3d4674',cave:1,dark:1,ore:'#b9a8ff'}
};
const LW=2048,LH=760;
function pine(x,px,py,s,ink,a,r){brush(x,[[px,py],[px+s*.04,py-s*.5],[px-s*.02,py-s]],s*.07,ink,a);for(let i=0;i<7;i++){const yy=py-s*(.35+i*.1),w=s*(.42-i*.045);for(const d of[-1,1]){if(r()<.15)continue;brush(x,curve([px,yy],[px+d*w*.5,yy-s*.05],[px+d*w*(.8+r()*.3),yy+s*.05]),s*.09,ink,a*.85,0,r()*999)}}}
function bamboo(x,px,py,s,ink,a,r){const b=(r()-.5)*s*.3;brush(x,curve([px,py],[px+b*.2,py-s*.6],[px+b,py-s]),s*.025,ink,a);for(let i=0;i<9;i++){const t=.4+r()*.6,bx=px+b*t*t,by=py-s*t,d=r()<.5?-1:1;brush(x,curve([bx,by],[bx+d*s*.06,by],[bx+d*s*(.1+r()*.06),by+s*.06]),s*.028,ink,a)}}
function deadtree(x,px,py,s,ink,a,r){const f=(bx,by,an,l,w,d)=>{const ex=bx+Math.cos(an)*l,ey=by+Math.sin(an)*l;brush(x,curve([bx,by],[(bx+ex)/2+(r()-.5)*l*.3,(by+ey)/2],[ex,ey],8),w,ink,a);if(d)for(let i=0;i<2+(r()<.4);i++)f(ex,ey,an+(r()-.5)*1.6,l*.68,w*.6,d-1)};f(px,py,-1.57+(r()-.5)*.3,s*.36,s*.08,4)}
function willow(x,px,py,s,ink,a,r){brush(x,curve([px,py],[px-s*.1,py-s*.4],[px+s*.06,py-s*.8]),s*.09,ink,a);for(let i=0;i<26;i++){const an=-2.9+r()*2.7,l=s*(.15+r()*.3),bx=px+s*.06+Math.cos(an)*l,by=py-s*.8+Math.sin(an)*l*.6;brush(x,curve([bx,by],[bx+(r()-.5)*s*.15,by+s*.2],[bx+(r()-.5)*s*.2,by+s*(.3+r()*.3)]),s*.012,ink,a*.8)}}
function roof(x,px,py,w,h,ink,a,tiers=1){x.save();x.globalAlpha*=a;x.fillStyle=ink;for(let k=0;k<tiers;k++){const ww=w*(1-k*.22),y=py-k*h*.95;x.fillRect(px-ww*.36,y-h*.55,ww*.72,h*.56);x.beginPath();x.moveTo(px-ww*.58,y-h*.5);x.quadraticCurveTo(px-ww*.34,y-h*.6,px-ww*.22,y-h);x.lineTo(px+ww*.22,y-h);x.quadraticCurveTo(px+ww*.34,y-h*.6,px+ww*.58,y-h*.5);x.quadraticCurveTo(px+ww*.6,y-h*.62,px+ww*.62,y-h*.64);x.lineTo(px+ww*.5,y-h*.42);x.lineTo(px-ww*.5,y-h*.42);x.lineTo(px-ww*.62,y-h*.64);x.closePath();x.fill();}x.restore()}
function scene(themeName,deco,seed){
 const th=T[themeName],r=rng(seed),L=[];
 const mk=f=>{const c=cv(LW,LH);f(c.getContext('2d'));return c};
 if(!th.cave){
  [[.12,.2,5,.34,210],[.26,.34,6,.46,190],[.44,.55,8,.6,150]].forEach(([par,al,b,by,amp],i)=>L.push({par,c:mk(x=>{
   const f=ridge(seed+i*31,LW,b),y=X=>LH*by-(f(X)-.3)*amp*1.6;
   x.beginPath();x.moveTo(0,LH);for(let X=0;X<=LW;X+=4)x.lineTo(X,y(X));x.lineTo(LW,LH);x.closePath();
   const g=x.createLinearGradient(0,LH*(by-.3),0,LH*(by+.34));g.addColorStop(0,rgba(th.ink,al*1.25));g.addColorStop(.45,rgba(th.ink,al*.7));g.addColorStop(1,rgba(th.ink,0));x.fillStyle=g;x.fill();
   x.save();x.clip();for(let k=0;k<240;k++){const X=r()*LW,Y=y(X)+r()*r()*130,l=14+r()*46,d=y(X+6)>y(X)?1:-1;brush(x,[[X,Y],[X+d*l*.35,Y+l*.5],[X+d*l*.5,Y+l]],2+r()*5,th.ink,al*(.1+r()*.22),0,k)}x.restore();
   for(let X=0;X<LW;X+=3){x.fillStyle=rgba(th.ink,al*(.3+r()*.5));x.fillRect(X,y(X)-1,3.5,1.2+r()*2.4)}
   if(i==2)for(let k=0;k<26;k++){const X=r()*LW;if(deco!='snowfield')pine(x,X,y(X)+8,18+r()*26,th.ink,al*.8,r)}
   if(i==1&&(deco=='city'||deco=='temple'))for(let k=0;k<3;k++){const X=200+r()*1600;roof(x,X,y(X)+12,46,26,th.ink,al,3+(r()*3|0))}
  })}));
  L.push({par:.68,c:mk(x=>{const gy=LH*.79;
   if(deco=='city'||deco=='town')for(let X=40;X<LW;X+=110+r()*110){const w=110+r()*90;roof(x,X,gy,w,64+r()*50,th.ink,.34+r()*.14,1+(r()<.35))}
   else for(let k=0;k<30;k++){const X=r()*LW,s=110+r()*170,a=.3+r()*.22;(deco=='forest'?pine:deco=='bamboo'?bamboo:deco=='snowfield'?(r()<.5?deadtree:pine):deco=='lake'?willow:deco=='temple'?(r()<.5?bamboo:pine):deadtree)(x,X,gy+10,deco=='bamboo'?s*1.6:s,th.ink,a,r)}
   const g=x.createLinearGradient(0,gy-150,0,gy+20);g.addColorStop(0,rgba(th.mist,0));g.addColorStop(1,rgba(th.mist,.62));x.fillStyle=g;x.fillRect(0,gy-150,LW,180)})});
 }else{
  [[.15,.3,.5],[.35,.5,.75],[.62,.85,1]].forEach(([par,al,d],i)=>L.push({par,c:mk(x=>{
   const f=ridge(seed+i*13,LW,7+i*2),g2=ridge(seed+i*17+5,LW,9);
   x.fillStyle=rgba(th.ink,al);x.beginPath();x.moveTo(0,-5);for(let X=0;X<=LW;X+=5)x.lineTo(X,50+i*8+Math.pow(f(X),3)*(300-i*70));x.lineTo(LW,-5);x.fill();
   x.beginPath();x.moveTo(0,LH);for(let X=0;X<=LW;X+=5)x.lineTo(X,LH*(.74+i*.015)-Math.pow(g2(X),3)*(190-i*40));x.lineTo(LW,LH);x.fill();
   for(let k=0;k<26-i*6;k++){const X=r()*LW,l=60+r()*190;x.beginPath();const w=8+r()*22;x.moveTo(X-w,20);x.quadraticCurveTo(X-w*.3,l*.6,X,40+l);x.quadraticCurveTo(X+w*.3,l*.6,X+w,20);x.fill()}
   for(let k=0;k<90;k++){const X=r()*LW,Y=r()*LH;brush(x,[[X,Y],[X+r()*20-10,Y+20+r()*40]],2+r()*5,th.ink,.1*al)}
   for(let k=0;k<14+i*5;k++){const X=r()*LW,Y=r()<.5?70+r()*110:LH*.7+r()*60;wash(x,X,Y,26+r()*30,th.ore,.16+.1*i);for(let j=0;j<3;j++){x.fillStyle=rgba(th.ore,.8);const a=X+r()*24-12,b=Y+r()*20-10,s=2+r()*5;x.beginPath();x.moveTo(a,b-s*1.6);x.lineTo(a+s,b);x.lineTo(a,b+s);x.lineTo(a-s,b);x.fill()}}
   if(i==2&&deco=='beams')for(let X=120;X<LW;X+=400){brush(x,[[X,LH*.82],[X+4,LH*.4],[X,90]],26,th.ink,1);brush(x,[[X+190,LH*.82],[X+186,LH*.4],[X+190,90]],26,th.ink,1);brush(x,[[X-30,110],[X+95,100],[X+220,112]],30,th.ink,1)}
   if(th.web&&i>0)for(let k=0;k<7;k++){const X=r()*LW,Y=60+r()*140;x.strokeStyle='rgba(220,230,215,.2)';x.lineWidth=1;for(let j=0;j<9;j++){const a=j/9*3.14;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*120,Y+Math.sin(a)*120);x.stroke()}for(let q=25;q<120;q+=22){x.beginPath();for(let j=0;j<9;j++){const a=j/9*3.14;x[j?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.stroke()}}
  })}));
 }
 const ground=mk(x=>{const f=ridge(seed+91,LW,16),gy=LH*.79;x.beginPath();x.moveTo(0,LH);for(let X=0;X<=LW;X+=4)x.lineTo(X,gy-(f(X)-.5)*14);x.lineTo(LW,LH);const g=x.createLinearGradient(0,gy-10,0,LH);const gc=deco=='snowfield'?'#8fa0a8':th.ink;g.addColorStop(0,rgba(gc,th.dark?.95:.82));g.addColorStop(1,rgba(gc,th.dark?1:.95));x.fillStyle=g;x.fill();
  for(let k=0;k<320;k++){const X=r()*LW,Y=gy+r()*r()*160;brush(x,[[X,Y],[X+10+r()*50,Y+r()*4-2]],1+r()*4,th.mist,.05+r()*.1,0,k)}
  if(!th.cave)for(let k=0;k<260;k++){const X=r()*LW,Y=gy-(f(X)-.5)*14;brush(x,curve([X,Y+3],[X+r()*6-3,Y-8],[X+r()*18-9,Y-8-r()*16]),1.6,gc,.75)}});
 const fg=mk(x=>{for(let k=0;k<15;k++){const X=r()*LW;if(th.cave){blot(x,X,LH+8,34+r()*50,th.ink,.9,k,11)}else if(deco=='city'||deco=='town'){if(r()<.4)blot(x,X,LH+10,36+r()*30,th.ink,.6,k)}else for(let j=0;j<12;j++)brush(x,curve([X+r()*40,LH+5],[X+r()*60-10,LH-50],[X+r()*120-50,LH-60-r()*90]),5,th.ink,.75)}});
 return{th,L,ground,fg,seed,deco};
}
function drawSky(x,w,h,th,t){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);x.fillStyle=g;x.fillRect(0,0,w,h);if(th.sun){const[c,sx,sy,r]=th.sun;wash(x,w*sx,h*sy,r*3.6,c,.22);x.fillStyle=rgba(c,.8);x.beginPath();x.arc(w*sx,h*sy,r,0,7);x.fill();x.fillStyle=rgba(c,.25);x.beginPath();x.arc(w*sx+2,h*sy-1,r*1.06,0,7);x.fill()}}
function drawScene(x,sc,camX,w,h,t){
 drawSky(x,w,h,sc.th,t);const off=h-LH;
 const tile=(c,par,dy=0)=>{let sx=-((camX*par)%LW);if(sx>0)sx-=LW;for(;sx<w;sx+=LW)x.drawImage(c,Math.round(sx),off+dy)};
 if(sc.th.cave&&off>0){x.fillStyle=sc.th.ink;x.fillRect(0,0,w,off+10)}
 sc.L.forEach((l,i)=>{tile(l.c,l.par);const my=h*(.5+.07*i),k=Math.sin(t*.00012*(i+1)+i*2);x.save();x.globalAlpha=sc.th.cave?.16:.34;const mg=x.createLinearGradient(0,my-70,0,my+80);mg.addColorStop(0,rgba(sc.th.mist,0));mg.addColorStop(.5,rgba(sc.th.mist,.85));mg.addColorStop(1,rgba(sc.th.mist,0));x.fillStyle=mg;x.beginPath();x.ellipse(w*(.5+k*.3),my+10,w*.75,70,0,0,7);x.fill();x.restore()});
 tile(sc.ground,1)
}
function drawFg(x,sc,camX,w,h){let sx=-((camX*1.25)%LW);if(sx>0)sx-=LW;x.globalAlpha=.85;for(;sx<w;sx+=LW)x.drawImage(sc.fg,Math.round(sx),h-LH);x.globalAlpha=1;
 const g=x.createRadialGradient(w/2,h*.5,Math.min(w,h)*.45,w/2,h*.5,Math.max(w,h)*.8);g.addColorStop(0,'rgba(20,14,8,0)');g.addColorStop(1,sc.th.dark?'rgba(0,0,0,.6)':'rgba(60,40,20,.34)');x.fillStyle=g;x.fillRect(0,0,w,h);grain(x,w,h,sc.th.dark?.4:1)}

/* ── 人物剪影 ── */
const P0={lean:0,cr:0,lf:[.16,-.1],lb:[-.18,-.05],af:[.25,.5],ab:[-.2,.35],wa:.4,dx:0,dy:0};
const lp=(a,b,t)=>{const o={};for(const k in P0)o[k]=Array.isArray(P0[k])?a[k].map((v,i)=>lerp(v,b[k][i],t)):lerp(a[k],b[k],t);return o};
const mkp=o=>Object.assign({},P0,o);
const K={
 guard:mkp({cr:8,lean:.1,lf:[.5,-.6],lb:[-.5,-.2],af:[1,1.5],ab:[.5,1.6],wa:1}),
 punch0:mkp({cr:8,lean:-.15,lf:[.4,-.5],lb:[-.5,-.3],af:[-.7,1.9],ab:[.9,1.2],dx:-6}),
 punch1:mkp({cr:10,lean:.4,lf:[.9,-.6],lb:[-.8,-.05],af:[1.6,.05],ab:[-.6,1.3],dx:20}),
 kick0:mkp({cr:4,lean:-.1,lf:[.9,-1.6],lb:[-.1,-.1],af:[-.4,1],ab:[.7,1]}),
 kick1:mkp({cr:0,lean:-.45,lf:[1.65,-.05],lb:[-.15,-.1],af:[-.8,.6],ab:[.6,1],dx:14,dy:-5}),
 slash0:mkp({cr:4,lean:-.2,lf:[.3,-.3],lb:[-.4,-.2],af:[2.9,.5],ab:[2.3,.8],wa:3.6,dx:-5}),
 slash1:mkp({cr:12,lean:.45,lf:[.95,-.7],lb:[-.8,-.1],af:[.9,.2],ab:[.3,.8],wa:.9,dx:18}),
 cast0:mkp({cr:4,lf:[.25,-.2],lb:[-.25,-.1],af:[.6,2],ab:[.4,2.1],wa:2.6}),
 cast1:mkp({cr:2,lean:.12,lf:[.4,-.3],lb:[-.4,-.1],af:[1.7,.25],ab:[1.5,.4],wa:1.6,dx:5}),
 hit:mkp({cr:6,lean:-.5,lf:[.5,-.4],lb:[-.2,-.5],af:[1,.6],ab:[.6,.9],dx:-12}),
 down:mkp({cr:34,lean:-1.35,lf:[1.2,-.4],lb:[1,-.2],af:[-1.2,.2],ab:[-1.5,.1],wa:1.6,dx:-8})
};
function pose(name,p,t){
 if(name=='idle'){const b=Math.sin(t*.0022);return mkp({cr:1+b*1.2,af:[.2+b*.04,.45],ab:[-.16-b*.03,.35]})}
 if(name=='walk'){const s=Math.sin(t*.011),c=Math.cos(t*.011);return mkp({lean:.1,cr:2-Math.abs(c)*3,lf:[s*.62,-Math.max(0,-c)*.8-.1],lb:[-s*.62,-Math.max(0,c)*.8-.1],af:[-s*.5+.1,.5],ab:[s*.5,.5]})}
 if(name=='ready'){const b=Math.sin(t*.003);return lp(P0,K.guard,.62+b*.05)}
 if(name=='punch'||name=='kick'||name=='slash'||name=='cast'){const a=K[name+'0'],b=K[name+'1'];return p<.4?lp(K.guard,a,ease(p/.4)):p<.55?lp(a,b,out((p-.4)/.15)):p<.75?b:lp(b,K.guard,(p-.75)/.25)}
 if(name=='mine'){const q=(t*.0016)%1;return q<.6?lp(K.slash1,K.slash0,ease(q/.6)):lp(K.slash0,K.slash1,out((q-.6)/.4))}
 if(name=='hit')return lp(K.guard,K.hit,Math.sin(Math.PI*p));
 if(name=='down')return lp(K.hit,K.down,out(p));
 return K[name]||P0}
function limb(x,a,b,w1,w2){const d=Math.atan2(b[1]-a[1],b[0]-a[0]);x.beginPath();x.arc(a[0],a[1],w1/2,d+1.57,d-1.57);x.arc(b[0],b[1],w2/2,d-1.57,d+1.57);x.closePath();x.fill()}
const pt=(o,an,l)=>[o[0]+Math.sin(an)*l,o[1]+Math.cos(an)*l];
function weapon(x,type,h,an,acc,front){const e=(l,o=0)=>[h[0]+Math.sin(an+o)*l,h[1]+Math.cos(an+o)*l];x.save();x.lineCap='round';const ln=(a,b,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()};
 switch(type){
 case'sword':ln(e(-9),e(2),3,INK);ln(e(2),e(46),3,'#5d6468');ln(e(4),e(46),1,'#d9dcd6');ln(e(3,.0),e(3,1.5),3,acc);break;
 case'blade':{ln(e(-11),e(2),3.6,INK);const a=e(2),b=e(44);x.fillStyle='#4c5256';x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...e(26,.2),...b);x.quadraticCurveTo(...e(30,-.02),...e(3,-1.2));x.fill();x.strokeStyle='#dfe1da';x.lineWidth=1;x.beginPath();x.moveTo(...a);x.quadraticCurveTo(...e(26,.2),...b);x.stroke();ln(e(-11),e(-18,.4),2,acc);break}
 case'pick':{ln(e(-14),e(34),3.6,'#4a3626');const c=e(34);x.strokeStyle='#6b6f73';x.lineWidth=4.5;x.beginPath();x.moveTo(c[0]+Math.sin(an+1.57)*17,c[1]+Math.cos(an+1.57)*17+4);x.quadraticCurveTo(...e(41),c[0]-Math.sin(an+1.57)*17,c[1]-Math.cos(an+1.57)*17+4);x.stroke();break}
 case'hammer':ln(e(-12),e(34),4,'#4a3626');{const c=e(37);x.translate(...c);x.rotate(-an);x.fillStyle='#3b3d40';x.fillRect(-14,-8,28,16);x.fillStyle=acc;x.fillRect(-14,-2,28,3)}break;
 case'staff':ln(e(-38),e(44),3.6,'#3a2c20');ln(e(36),e(44),4.6,acc);ln(e(-38),e(-30),4.6,acc);break;
 case'spear':ln(e(-40),e(44),3,'#3a2c20');x.fillStyle='#8a9094';x.beginPath();x.moveTo(...e(60));x.lineTo(...e(44,.09));x.lineTo(...e(44,-.09));x.fill();ln(e(42),e(38,.16),4,acc);break;
 case'fan':x.fillStyle=rgba(acc,.85);x.beginPath();x.moveTo(...h);x.arc(h[0],h[1],20,1.57-an-.8,1.57-an+.8);x.fill();break;
 case'bow':x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.arc(h[0]-6,h[1],26,-1.2,1.2);x.stroke();ln([h[0]+3,h[1]-24],[h[0]+3,h[1]+24],.7,'#aaa');break;
 case'needle':for(let i=-1;i<2;i++)ln(e(2),e(14,i*.3),1,'#cfd3d0');break;
 }x.restore()}
function figure(x,X,Y,s,sp,pz,t,face=1,o={}){
 const J=typeof pz=='string'?pose(pz,o.p||0,t):pz,B=sp.bulk||1;
 const robe=o.flash?'#f7f1e2':(sp.robe||'#2b2a2e'),dk=o.flash?'#f7f1e2':mix(robe,'#0c0b0c',.5),acc=o.flash?'#fff':(sp.acc||CIN);
 x.save();x.translate(X+J.dx*s*face,Y+J.dy*s);x.scale(s*face*(sp.h||1),s*(sp.h||1));if(o.alpha!=null)x.globalAlpha*=o.alpha;
 const wind=Math.sin(t*.0019+(sp.ph||0)),mv=(pz=='walk'?1:0);
 const hip=[0,-47+J.cr],ch=[hip[0]+Math.sin(J.lean)*25,hip[1]-Math.cos(J.lean)*25],hd=[ch[0]+Math.sin(J.lean*.7)*15+1.5,ch[1]-Math.cos(J.lean*.7)*15];
 const leg=(a,c)=>{const k=pt(hip,a[0],23),f=pt(k,a[0]+a[1],24);x.fillStyle=c;limb(x,hip,k,11*B,8*B);limb(x,k,f,8.5*B,5);limb(x,f,[f[0]+7,f[1]+1],5,3.4);return k};
 const arm=(a,c,w)=>{const sh=[ch[0],ch[1]+3],e=pt(sh,a[0],16),h=pt(e,a[0]+a[1],16);x.fillStyle=c;limb(x,sh,e,9*B,8*B);x.beginPath();const dn=[e[0]-3,e[1]+7+wind];x.moveTo(...e);x.lineTo(e[0]+1,e[1]-5);x.lineTo(...h);x.quadraticCurveTo((h[0]+dn[0])/2,(h[1]+dn[1])/2+6,...dn);x.fill();limb(x,e,h,7.5*B,w);x.fillStyle='#c9a98a';if(!o.flash){x.beginPath();x.arc(h[0],h[1],2.8,0,7);x.fill()}return h};
 // 披風/長髮在背後
 if(sp.cape){x.fillStyle=rgba(acc,.82);x.beginPath();x.moveTo(ch[0]-2,ch[1]-4);x.bezierCurveTo(ch[0]-16-mv*12,ch[1]+18,hip[0]-20-wind*5-mv*18,hip[1]+12,hip[0]-24-wind*7-mv*20,hip[1]+36);x.quadraticCurveTo(hip[0]-10,hip[1]+28,hip[0]-2,hip[1]+30);x.lineTo(ch[0]+5,ch[1]);x.fill()}
 if(sp.hair=='long'){x.fillStyle=dk;x.beginPath();x.moveTo(hd[0]-2,hd[1]-7);x.bezierCurveTo(hd[0]-12,hd[1],hd[0]-13-mv*8,hd[1]+20,hd[0]-12-wind*4-mv*14,hd[1]+42);x.quadraticCurveTo(hd[0]-4,hd[1]+22,hd[0]+2,hd[1]+4);x.fill()}
 const hb=arm(J.ab,dk,4);leg(J.lb,dk);leg(J.lf,mix(robe,'#0c0b0c',.3));
 // 下襬
 const ll=sp.skirt?40:27,sw=(J.lf[0]-J.lb[0])*9;const g=x.createLinearGradient(0,ch[1],0,hip[1]+ll);g.addColorStop(0,robe);g.addColorStop(1,dk);x.fillStyle=g;
 x.beginPath();x.moveTo(ch[0]-9*B,ch[1]-3);x.quadraticCurveTo(ch[0],ch[1]-8,ch[0]+8*B,ch[1]-2);x.quadraticCurveTo(ch[0]+9*B,hip[1]-10,hip[0]+8*B,hip[1]-3);x.bezierCurveTo(hip[0]+12*B,hip[1]+12,hip[0]+13*B+sw*.6,hip[1]+ll-8,hip[0]+12*B+sw*.8+wind*2,hip[1]+ll);x.lineTo(hip[0]+5,hip[1]+ll-5+wind);x.lineTo(hip[0]-2,hip[1]+ll+1);x.lineTo(hip[0]-8,hip[1]+ll-4);x.lineTo(hip[0]-13*B-sw*.5-mv*8-wind*3,hip[1]+ll-1);x.bezierCurveTo(hip[0]-12*B-mv*3,hip[1]+12,hip[0]-9*B,hip[1]+4,hip[0]-8*B,hip[1]-3);x.quadraticCurveTo(ch[0]-10*B,hip[1]-12,ch[0]-9*B,ch[1]-3);x.fill();
 if(!o.flash){x.strokeStyle=rgba('#efe6d2',.2);x.lineWidth=1;x.beginPath();x.moveTo(ch[0]+5,ch[1]-3);x.lineTo(ch[0]-2,ch[1]+10);x.lineTo(hip[0]-1,hip[1]-4);x.stroke();x.beginPath();x.moveTo(hip[0]+3,hip[1]+2);x.lineTo(hip[0]+5+sw*.4,hip[1]+ll-6);x.stroke()}
 // 腰帶
 x.fillStyle=acc;x.save();x.translate(...hip);x.rotate(J.lean*.4);x.fillRect(-8.5*B,-5,17*B,4.6);x.beginPath();x.moveTo(-6,-2);x.quadraticCurveTo(-14-mv*10,6,-12-wind*4-mv*14,20);x.lineTo(-8,18);x.quadraticCurveTo(-8,6,-3,-1);x.fill();x.restore();
 // 頭
 x.fillStyle=o.flash?'#fff':'#c9a98a';{const F=sp.face!=null?[[7.2,7.4],[7.4,7.8],[6.2,8],[6.2,8.8]][sp.face]:[6.6,7.8];x.beginPath();x.ellipse(hd[0]+1,hd[1],F[0],F[1],J.lean*.5,0,7);x.fill()}limb(x,[hd[0],hd[1]+5],[ch[0],ch[1]],5,7);
 x.fillStyle=o.flash?'#fff':(sp.hc||'#16151a');const H=sp.hair||'topknot';
 if(H!='bald'){x.beginPath();x.ellipse(hd[0]-1.6,hd[1]-2,7.6,8,J.lean*.5,1.9,5.9);x.quadraticCurveTo(hd[0]+3,hd[1]-5,hd[0]-3,hd[1]+6);x.fill()}
 if(H=='topknot'||H=='long'&&sp.f){x.beginPath();x.arc(hd[0]-2.5,hd[1]-10.5,3.4,0,7);x.fill();if(sp.f){x.strokeStyle=acc;x.lineWidth=1.4;x.beginPath();x.moveTo(hd[0]-8,hd[1]-9);x.lineTo(hd[0]+4,hd[1]-13);x.stroke()}}
 if(H=='pony'){x.beginPath();x.moveTo(hd[0]-4,hd[1]-8);x.bezierCurveTo(hd[0]-16-mv*6,hd[1]-9,hd[0]-15-wind*3-mv*8,hd[1]+8,hd[0]-18-wind*4-mv*10,hd[1]+18);x.quadraticCurveTo(hd[0]-10,hd[1]+4,hd[0]-3,hd[1]-3);x.fill()}
 if(H=='hat'){x.beginPath();x.moveTo(hd[0]-18,hd[1]-2);x.quadraticCurveTo(hd[0]-3,hd[1]-8,hd[0],hd[1]-16);x.quadraticCurveTo(hd[0]+6,hd[1]-8,hd[0]+19,hd[1]-2);x.quadraticCurveTo(hd[0],hd[1]-5,hd[0]-18,hd[1]-2);x.fill()}
 if(H=='cap'){x.fillStyle=o.flash?'#fff':mix(robe,'#000000',.5);x.fillRect(hd[0]-8,hd[1]-12,15,8);x.fillRect(hd[0]-10,hd[1]-5,19,2.4);x.fillStyle=acc;x.fillRect(hd[0]+3,hd[1]-10,3,4)}
 if(H=='band'){x.fillStyle=acc;x.fillRect(hd[0]-8,hd[1]-6,15,3);limb(x,[hd[0]-8,hd[1]-5],[hd[0]-17-wind*3,hd[1]+3+wind*2],3,1)}
 if(H=='mask'){x.fillStyle=o.flash?'#fff':'#111';x.fillRect(hd[0]-6,hd[1],14,8)}
 if(H=='crown'){x.fillStyle=GOLD;x.beginPath();x.moveTo(hd[0]-6,hd[1]-7);x.lineTo(hd[0]-5,hd[1]-15);x.lineTo(hd[0]-1,hd[1]-10);x.lineTo(hd[0]+3,hd[1]-15);x.lineTo(hd[0]+4,hd[1]-7);x.fill()}
 if(sp.beard){x.beginPath();x.moveTo(hd[0]+1,hd[1]+4);x.quadraticCurveTo(hd[0]+9,hd[1]+9,hd[0]+6+wind,hd[1]+17);x.quadraticCurveTo(hd[0]+2,hd[1]+12,hd[0]-2,hd[1]+7);x.fill()}
 if(!o.flash&&!o.noeye){x.strokeStyle=sp.evil?'#d8372a':'#191719';x.lineWidth=1.5;x.beginPath();x.moveTo(hd[0]+3,hd[1]-.5);x.lineTo(hd[0]+6.4,hd[1]-1.2);x.stroke()}
 if(sp.weapon&&sp.weapon!='none'&&sp.back&&(pz=='idle'||pz=='walk')){weapon(x,sp.weapon,[ch[0]-4,ch[1]+16],-2.6,acc);arm(J.af,robe,4)}
 else{const sh=[ch[0],ch[1]+3],e=pt(sh,J.af[0],16),h=pt(e,J.af[0]+J.af[1],16);if(sp.weapon&&sp.weapon!='none')weapon(x,sp.weapon,h,J.wa+J.af[0]*.35,acc);arm(J.af,robe,4)}
 x.restore();
}
/* ── 妖獸 ── */
const eye=(x,a,b,r,c='#ff4a2e')=>{wash(x,a,b,r*4,c,.5);x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const beasts={
 rat(x,t,a,c){const b=Math.sin(t*.006)*2;brush(x,curve([-34,-12],[-60,-30],[-66,-4+b]),6,c);x.fillStyle=c;x.beginPath();x.ellipse(-6,-20+b*.4,32,18,-.08,0,7);x.fill();x.beginPath();x.moveTo(14,-34);x.quadraticCurveTo(40,-34,50+a*8,-16);x.quadraticCurveTo(34,-6,14,-8);x.fill();x.beginPath();x.arc(20,-36,8,0,7);x.fill();for(const k of[-22,-8,10,22])limb(x,[k,-10],[k+4,0],6,4);for(let i=0;i<10;i++)brush(x,[[-30+i*6,-32],[-38+i*6,-42]],3,c);eye(x,35,-22,2.4)},
 scorpion(x,t,a,c){const s=Math.sin(t*.006)*2;x.strokeStyle=c;x.lineCap='round';x.lineWidth=5;for(let i=0;i<4;i++){const k=-26+i*15,q=s*(i%2?1:-1);for(const d of[-1,1]){x.beginPath();x.moveTo(k,-18);x.lineTo(k+d*10,-34+q);x.lineTo(k+d*18,0);x.stroke()}}brush(x,curve([-34,-20],[-84,-34],[-72,-84+s]),13,c,1);brush(x,curve([-72,-84+s],[-62,-112+s],[-34+a*40,-92+s+a*30]),9,c,1);x.fillStyle='#b5322a';x.beginPath();x.moveTo(-38+a*40,-100+s+a*30);x.lineTo(-16+a*46,-84+s+a*34);x.lineTo(-38+a*40,-84+s+a*30);x.fill();x.fillStyle=c;for(let i=0;i<5;i++){x.beginPath();x.ellipse(-32+i*15,-20,14,15-Math.abs(i-2)*1.5,0,0,7);x.fill()}for(const d of[0,1]){const ex=56+a*14+d*4,ey=-40+d*22;brush(x,[[26,-20],[42,-34+d*18],[ex,ey]],7,c,1);x.beginPath();x.ellipse(ex+10,ey-3,15,9,-.4+d*.5,0,7);x.fill();x.strokeStyle='#6a5a4a';x.lineWidth=2;x.beginPath();x.moveTo(ex+6,ey-2);x.lineTo(ex+24,ey-6+d*4);x.stroke()}eye(x,32,-28,2.2);eye(x,38,-24,2)},
 bat(x,t,a,c){const f=Math.sin(t*.012)*18;x.fillStyle=c;for(const d of[-1,1]){x.beginPath();x.moveTo(0,-62);x.quadraticCurveTo(d*26,-92-f,d*56,-70-f);x.quadraticCurveTo(d*44,-58,d*40,-46+f*.3);x.quadraticCurveTo(d*28,-58,d*20,-44);x.quadraticCurveTo(d*10,-54,0,-46);x.fill()}x.beginPath();x.ellipse(a*8,-58,10,15,0,0,7);x.fill();eye(x,-3+a*8,-66,1.8);eye(x,5+a*8,-66,1.8)},
 spider(x,t,a,c){const s=Math.sin(t*.005);x.strokeStyle=c;x.lineWidth=5;x.lineCap='round';for(let i=0;i<4;i++)for(const d of[-1,1]){const p=s*3*(i%2?1:-1);x.beginPath();x.moveTo(d*8,-32);x.lineTo(d*(26+i*9),-60+i*8+p);x.lineTo(d*(40+i*10),0+(i-2)*2);x.stroke()}x.fillStyle=c;x.beginPath();x.ellipse(-20,-42,30,24,-.2,0,7);x.fill();for(let i=0;i<8;i++)brush(x,[[-44+i*7,-56],[-50+i*8,-76]],5,c);x.beginPath();x.ellipse(14+a*8,-30,17,13,0,0,7);x.fill();for(let i=0;i<4;i++)eye(x,18+a*8+(i%2)*7,-36+(i>>1)*7,2);limb(x,[26+a*8,-24],[32+a*10,-10],5,2)},
 mantis(x,t,a,c){const s=Math.sin(t*.004)*3;x.strokeStyle=c;x.lineCap='round';x.lineWidth=4;for(const k of[-30,-14,2]){x.beginPath();x.moveTo(k,-34);x.lineTo(k-10,-16);x.lineTo(k-6+s*.3,0);x.stroke()}brush(x,curve([-58,-22],[-30,-48],[6,-40]),24,c,1);brush(x,curve([4,-40],[16,-60],[14,-82+s]),13,c,1);x.fillStyle=c;x.beginPath();x.moveTo(6,-84+s);x.lineTo(28,-90+s);x.lineTo(20,-74+s);x.fill();for(const d of[0,1]){const ex=34+a*22+d*6,ey=-70+s+d*9;brush(x,[[14,-70+s],[24,-52+d*6],[ex,ey]],7,c,1);brush(x,curve([ex,ey],[ex+14,ey+10],[ex-2+a*14,ey+34]),9,d?c:'#d8813a',1)}eye(x,22,-84+s,2.4,'#ffb04a')},
 wolf(x,t,a,c){const b=Math.sin(t*.005)*1.5;brush(x,curve([-32,-38],[-58,-44],[-64,-18]),13,c);x.fillStyle=c;x.beginPath();x.ellipse(-4,-38+b,34,17,-.1,0,7);x.fill();x.beginPath();x.moveTo(16,-56+b);x.lineTo(26,-74+b);x.lineTo(34,-60+b);x.lineTo(58+a*8,-46);x.lineTo(36,-36);x.lineTo(16,-28);x.fill();for(const k of[-28,-18,16,26])limb(x,[k,-30],[k+(k>0?6:-2),0],10,5);for(let i=0;i<9;i++)brush(x,[[-26+i*6,-50],[-34+i*6,-60]],4,c);eye(x,38,-54+b,2.2)},
 snake(x,t,a,c){const p=[];for(let i=0;i<=18;i++){const k=i/18;p.push([-60+k*90+(k>.8?a*10:0),-8-Math.sin(k*7+t*.004)*9*(1-k)-Math.pow(k,3)*56,1.2])}brush(x,p,19,c,1);x.fillStyle=c;x.beginPath();x.ellipse(36+a*12,-66,17,9,.3,0,7);x.fill();brush(x,[[50+a*12,-62],[64+a*14,-58]],2,CIN);eye(x,40+a*12,-69,2.2,'#e7d04a')},
 bear(x,t,a,c){const b=Math.sin(t*.003)*2;x.fillStyle=c;x.beginPath();x.moveTo(-40,0);x.bezierCurveTo(-60,-60,-40,-104,0,-104+b);x.bezierCurveTo(40,-100,52,-50,40,0);x.fill();x.beginPath();x.arc(20+a*8,-108+b,22,0,7);x.fill();x.beginPath();x.arc(8,-127+b,8,0,7);x.arc(32,-127+b,8,0,7);x.fill();x.beginPath();x.ellipse(40+a*8,-102+b,12,9,.2,0,7);x.fill();brush(x,[[26,-76],[50+a*16,-70-a*20],[58+a*26,-50-a*30]],22,c,1);for(let i=0;i<4;i++)brush(x,[[56+a*26+i*3,-50-a*30],[66+a*28+i*2,-38-a*28]],3,'#dfe9ee');for(let i=0;i<16;i++)brush(x,[[-46+i*5,-80+Math.abs(i-8)*4],[-52+i*5,-98+Math.abs(i-8)*5]],6,i%3?c:'#9fc4d4');eye(x,28+a*8,-112+b,2.6,'#8fe0ff')},
 worm(x,t,a,c){const p=[];for(let i=0;i<=14;i++){const k=i/14;p.push([-34+k*54+Math.sin(k*5+t*.004)*6,-k*78+a*10*k,1.2])}brush(x,p,34,c,1);const e=p[13];x.fillStyle='#7a2320';x.beginPath();x.ellipse(e[0]+4,e[1],15,17,.4,0,7);x.fill();for(let i=0;i<10;i++){const q=i/10*6.28;brush(x,[[e[0]+4+Math.cos(q)*15,e[1]+Math.sin(q)*17],[e[0]+4+Math.cos(q)*6,e[1]+Math.sin(q)*7]],4,'#efe6d2')}},
 loach(x,t,a,c){const p=[];for(let i=0;i<=20;i++){const k=i/20;p.push([-90+k*140+a*14*k,-30-Math.sin(k*5+t*.003)*18-k*18,1.1])}brush(x,p,46,c,1);const e=p[19];x.fillStyle=c;x.beginPath();x.ellipse(e[0],e[1],28,22,.1,0,7);x.fill();for(const d of[-1,0,1])brush(x,curve([e[0]+22,e[1]+d*8],[e[0]+46,e[1]+d*16],[e[0]+54,e[1]+d*26+Math.sin(t*.005)*6]),4,c);eye(x,e[0]+10,e[1]-9,3.6,'#7fe6ff')},
 fish(x,t,a,c){const s=Math.sin(t*.006)*4;x.fillStyle=c;x.beginPath();x.moveTo(54+a*12,-52);x.bezierCurveTo(24,-88,-24,-80,-40,-52);x.bezierCurveTo(-24,-26,24,-22,54+a*12,-52);x.fill();for(let i=0;i<4;i++)brush(x,curve([-36,-52],[-62,-60+i*9+s],[-84,-84+i*22+s]),11,i%2?'#e2622a':'#ffb04a',.9);for(let i=0;i<6;i++)brush(x,curve([-20+i*10,-76],[-26+i*10,-92],[-38+i*10,-100-s]),7,'#e2622a',.9);brush(x,curve([44,-46],[64,-34],[60,-14+s]),3,'#ffb04a');eye(x,34+a*8,-60,3.2,'#ffe08a')},
 ape(x,t,a,c){const b=Math.sin(t*.003)*2;x.fillStyle=c;x.beginPath();x.moveTo(-30,0);x.bezierCurveTo(-50,-60,-40,-96,0,-98+b);x.bezierCurveTo(40,-96,46,-56,30,0);x.fill();x.beginPath();x.arc(10,-104+b,19,0,7);x.fill();brush(x,[[-32,-80],[-56,-40],[-50,0]],24,c,1);brush(x,[[30,-80],[56+a*20,-60-a*20],[52+a*36,-8-a*50]],24,c,1);for(let i=0;i<14;i++)brush(x,[[-34+i*5,-92],[-40+i*5,-110]],5,'#c4952f',.8);eye(x,14,-106+b,2.4,'#ffd24a');eye(x,22,-106+b,2.4,'#ffd24a')},
 golem(x,t,a,c){x.fillStyle=c;const R=rng(5);for(const[q,w,e,r]of[[0,-60,34,0],[-34,-50,17,1],[36+a*18,-50-a*10,18,2],[0,-100,18,3],[-16,-14,16,4],[18,-14,16,5]])blot(x,q,w,e,c,1,r+9,9);for(let i=0;i<8;i++){const q=R()*50-25,w=-30-R()*60;x.fillStyle='#d8813a';x.fillRect(q,w,4,4)}eye(x,6,-102,3,'#ffb04a')},
 qilin(x,t,a,c){const s=Math.sin(t*.0025)*3;for(let i=0;i<4;i++)brush(x,curve([-46,-72],[-84,-92+i*10+s],[-96,-110+i*30+s]),11,i%2?'#4fb3c4':c,.9);x.fillStyle=c;x.beginPath();x.ellipse(-4,-66+s*.3,46,25,-.08,0,7);x.fill();for(const k of[-40,-26,20,34])limb(x,[k,-56],[k+(k>0?8:-4)+(k>30?a*12:0),0],15,8);brush(x,[[26,-74],[46,-104],[56+a*8,-118+s]],30,c,1);x.beginPath();x.moveTo(44,-128+s);x.quadraticCurveTo(80,-134+s,88+a*8,-108+s);x.quadraticCurveTo(66,-98+s,44,-104+s);x.fill();for(const d of[0,1])brush(x,curve([56-d*8,-128+s],[50-d*10,-154],[70-d*16,-174+s]),7,'#bfe9ee',1);for(let i=0;i<11;i++)brush(x,curve([48-i*8,-124+i*5+s],[36-i*8,-140+i*6],[22-i*9,-132+i*6+s*1.6]),9,i%2?'#2f8ea4':'#7fd6dd',.85);for(let i=0;i<16;i++){x.strokeStyle='rgba(140,225,235,.5)';x.lineWidth=1.4;x.beginPath();x.arc(-34+(i%8)*10,-72+(i>>3)*13,6,.2,2.9);x.stroke()}eye(x,66+a*6,-118+s,3.4,'#d6fbff')},
 wraith(x,t,a,c){const s=Math.sin(t*.003)*4;x.save();x.globalAlpha*=.85;for(let i=0;i<6;i++)brush(x,curve([-12+i*5,-60],[-30+i*12,-30+s],[-34+i*14,2+s*(i%2?1:-1)]),15,c,.6);x.fillStyle=c;x.beginPath();x.moveTo(-20,-50);x.quadraticCurveTo(-16,-112,6,-112+s);x.quadraticCurveTo(30,-108,24,-50);x.fill();brush(x,[[14,-76],[40+a*18,-70]],9,c);x.restore();eye(x,6,-92+s,2.4,'#b9a8ff');eye(x,15,-92+s,2.4,'#b9a8ff')}
};
function beast(x,X,Y,s,kind,t,face=1,o={}){x.save();x.translate(X,Y);x.scale(s*face,s);if(o.alpha!=null)x.globalAlpha*=o.alpha;if(o.rot)x.rotate(o.rot);beasts[kind](x,t,o.a||0,o.flash?'#f7f1e2':(o.col||'#1d1b1d'));x.restore()}
function actor(x,X,Y,s,look,pz,t,face,o={}){if(look.beast)beast(x,X,Y,s*(look.s||1),look.beast,t,face,{col:look.col,a:(pz=='punch'||pz=='slash'||pz=='cast'||pz=='kick')?Math.sin(Math.PI*Math.min(1,(o.p||0)*1.1)):pz=='hit'?-.4:0,alpha:pz=='down'?1-(o.p||0):o.alpha,flash:o.flash});else figure(x,X,Y,s,look,pz,t,face,o)}

/* ── 半身像 ── */
const pcache={};
function portrait(id,look){if(pcache[id])return pcache[id];const W=360,H=440,c=cv(W,H),x=c.getContext('2d'),r=rng(hash(id)),robe=look.robe||'#2b2a2e',acc=look.acc||CIN;
 wash(x,W*.5,H*.45,190,acc,.28);for(let i=0;i<5;i++)wash(x,W*(.2+r()*.6),H*(.25+r()*.5),60+r()*70,'#1b1a1c',.1);
 if(look.beast){const big={qilin:1.5,loach:1.4,bear:2,ape:2,golem:2}[look.beast]||2.3;beast(x,W*.48,H*.86,big,look.beast,600,1,{col:look.col||'#1d1b1d'});return pcache[id]=c.toDataURL()}
 const sk=look.skin||(look.f?'#ecd6bd':'#dcbd9b'),line='#1f1a1a',B=look.bulk||1,cx=180,cy=168,fw=(look.f?56:62)*(B>1.15?1.1:1),fh=look.f?76:80;
 const st=(pts,w,col=line,a=1)=>brush(x,pts,w,col,a,0,r()*999|0);
 // 後髮
 x.fillStyle='#141317';if(look.hair=='long'||look.f){x.beginPath();x.moveTo(cx-fw-8,cy-50);x.bezierCurveTo(cx-fw-40,cy+40,cx-fw-44,cy+150,cx-fw-30,H);x.lineTo(cx+fw+30,H);x.bezierCurveTo(cx+fw+38,cy+130,cx+fw+32,cy+30,cx+fw+8,cy-50);x.fill()}
 if(look.cape){x.fillStyle=rgba(acc,.85);x.beginPath();x.moveTo(20,H);x.quadraticCurveTo(46,290,cx,262);x.quadraticCurveTo(W-46,290,W-20,H);x.fill()}
 // 肩與衣
 const sh=118*B,g=x.createLinearGradient(0,260,0,H);g.addColorStop(0,robe);g.addColorStop(1,mix(robe,'#0a090a',.65));x.fillStyle=g;x.beginPath();x.moveTo(cx-sh-14,H);x.bezierCurveTo(cx-sh-6,320,cx-sh+30,294,cx-40,272);x.lineTo(cx+40,272);x.bezierCurveTo(cx+sh-30,294,cx+sh+6,320,cx+sh+14,H);x.fill();
 for(let i=0;i<22;i++){const a=cx-sh+r()*sh*2;st(curve([a,330+r()*30],[a+r()*20-10,370],[a+r()*40-20,H]),2+r()*7,'#0c0b0c',.18)}
 x.fillStyle=sk;x.beginPath();x.moveTo(cx-24,220);x.lineTo(cx-27,282);x.quadraticCurveTo(cx,318,cx+27,282);x.lineTo(cx+24,220);x.fill();x.fillStyle='rgba(60,30,20,.28)';x.beginPath();x.moveTo(cx-24,236);x.quadraticCurveTo(cx,268,cx+24,232);x.lineTo(cx+24,252);x.quadraticCurveTo(cx,286,cx-25,256);x.fill();
 st([[cx-46,268],[cx-14,330],[cx+26,400],[cx+40,H]],24,acc);st([[cx+46,268],[cx+18,318],[cx-18,372]],24,mix(acc,'#1a1414',.35));st([[cx-40,270],[cx-8,330],[cx+20,380]],4,'#f3ead6',.8);
 // 臉
 x.fillStyle=sk;x.beginPath();x.moveTo(cx-fw,cy-30);x.bezierCurveTo(cx-fw-2,cy+30,cx-fw*.7,cy+fh*.72,cx-14,cy+fh);x.quadraticCurveTo(cx,cy+fh+5,cx+14,cy+fh);x.bezierCurveTo(cx+fw*.7,cy+fh*.72,cx+fw+2,cy+30,cx+fw,cy-30);x.bezierCurveTo(cx+fw,cy-92,cx-fw,cy-92,cx-fw,cy-30);x.fill();
 const sg=x.createLinearGradient(cx-fw,0,cx+fw,0);sg.addColorStop(0,'rgba(70,35,20,.3)');sg.addColorStop(.35,'rgba(70,35,20,0)');sg.addColorStop(1,'rgba(70,35,20,.1)');x.fillStyle=sg;x.fill();
 x.fillStyle=sk;for(const d of[-1,1]){x.beginPath();x.ellipse(cx+d*(fw+1),cy+6,8,15,d*.15,0,7);x.fill()}
 // 眉眼
 const ey=cy+4;for(const d of[-1,1]){const ex=cx+d*26;st(curve([ex-d*16,ey-20+(look.evil?6:0)],[ex,ey-29],[ex+d*20,ey-(look.evil?32:22)]),look.f?5:9);
  x.fillStyle='#f6efe2';x.beginPath();x.moveTo(ex-15,ey);x.quadraticCurveTo(ex,ey-10,ex+16,ey-2);x.quadraticCurveTo(ex,ey+8,ex-15,ey);x.fill();
  x.fillStyle=look.evil?'#7a1d16':(look.eye||'#2a2019');x.beginPath();x.arc(ex+1,ey-1,6.4,0,7);x.fill();x.fillStyle='#0b0909';x.beginPath();x.arc(ex+1,ey-1,3.2,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+3,ey-3.4,1.7,0,7);x.fill();
  st(curve([ex-d*14,ey+1],[ex,ey-13],[ex+d*19,ey-3]),look.f?5:4.4);if(look.f)st(curve([ex+d*14,ey-5],[ex+d*20,ey-8],[ex+d*24,ey-11]),3)}
 st(curve([cx+3,cy+6],[cx+9,cy+30],[cx-3,cy+34]),2.6,'#6b3f2c',.75);
 if(look.f){x.fillStyle='#a8382f';x.beginPath();x.moveTo(cx-13,cy+54);x.quadraticCurveTo(cx-4,cy+49,cx,cy+52);x.quadraticCurveTo(cx+4,cy+49,cx+13,cy+54);x.quadraticCurveTo(cx,cy+64,cx-13,cy+54);x.fill()}else st(curve([cx-16,cy+55],[cx,cy+(look.evil?51:58)],[cx+16,cy+53]),3.6,'#5c2a20');
 if(look.old)for(const d of[-1,1]){st(curve([cx+d*18,cy+32],[cx+d*26,cy+44],[cx+d*24,cy+60]),2,'#7a5340',.6);st([[cx+d*20,cy-48],[cx+d*4,cy-50]],2,'#7a5340',.5)}
 if(look.scar)st([[cx+18,cy-34],[cx+34,cy+34]],3.4,'#8d2f25',.8);
 // 髮
 x.fillStyle=look.old?'#6d6a66':'#141317';const hairc=x.fillStyle;
 if(look.hair!='bald'){x.beginPath();x.moveTo(cx-fw-5,cy+14);x.bezierCurveTo(cx-fw-18,cy-70,cx-40,cy-118,cx+4,cy-114);x.bezierCurveTo(cx+54,cy-112,cx+fw+16,cy-60,cx+fw+5,cy+14);x.bezierCurveTo(cx+fw-4,cy-30,cx+30,cy-60,cx+10,cy-62);x.bezierCurveTo(cx-24,cy-60,cx-fw+4,cy-34,cx-fw-5,cy+14);x.fill();
  for(let i=0;i<12;i++){const q=cx-fw+i*(fw*2/11);st(curve([cx,cy-106],[q,cy-96],[q+(q<cx?-4:4),cy-44+Math.abs(q-cx)*.5]),5,i%3?hairc:'#3a3638')}
  if(look.f){for(const d of[-1,1])st(curve([cx+d*(fw-4),cy-44],[cx+d*(fw+10),cy+30],[cx+d*(fw-2),cy+104]),13,hairc);st(curve([cx+10,cy-62],[cx-20,cy-48],[cx-34,cy-20]),10,hairc);blot(x,cx-6,cy-124,26,hairc,1,4,24);st([[cx-56,cy-112],[cx+52,cy-136]],5,acc);blot(x,cx+54,cy-136,9,acc,1,2)}
  else if(look.hair=='topknot'||!look.hair){blot(x,cx,cy-126,22,hairc,1,4,24);x.fillStyle=acc;x.fillRect(cx-17,cy-114,34,8)}
  else if(look.hair=='pony'){st(curve([cx+10,cy-110],[cx+96,cy-120],[cx+92,cy+60]),28,hairc);st([[cx,cy-116],[cx+30,cy-114]],12,acc)}
  else if(look.hair=='short')for(let i=0;i<9;i++)st([[cx-50+i*12,cy-92],[cx-52+i*13,cy-108],[cx-60+i*15,cy-118-(i%3)*5]],22,hairc);}
 else{x.fillStyle='rgba(40,30,30,.12)';x.beginPath();x.ellipse(cx,cy-60,fw-8,30,0,3.14,6.28);x.fill();for(let i=0;i<6;i++){x.fillStyle='rgba(60,40,30,.5)';x.beginPath();x.arc(cx-10+(i%2)*20,cy-74+(i>>1)*11,2.4,0,7);x.fill()}}
 if(look.hair=='hat'){x.fillStyle='#2a241c';x.beginPath();x.moveTo(cx-150,cy-30);x.quadraticCurveTo(cx-30,cy-70,cx,cy-150);x.quadraticCurveTo(cx+30,cy-70,cx+150,cy-30);x.quadraticCurveTo(cx,cy-62,cx-150,cy-30);x.fill();for(let i=0;i<16;i++)st([[cx,cy-146],[cx-140+i*18,cy-36]],1.6,'#6d5a3c',.6)}
 if(look.hair=='cap'){x.fillStyle=mix(robe,'#050505',.45);x.fillRect(cx-68,cy-112,136,60);x.fillRect(cx-86,cy-58,172,14);x.fillStyle=acc;x.fillRect(cx-11,cy-100,22,30)}
 if(look.hair=='band'){x.fillStyle=acc;x.beginPath();x.moveTo(cx-fw-6,cy-46);x.quadraticCurveTo(cx,cy-70,cx+fw+6,cy-46);x.lineTo(cx+fw+6,cy-28);x.quadraticCurveTo(cx,cy-52,cx-fw-6,cy-28);x.fill();st(curve([cx+fw,cy-38],[cx+fw+40,cy-30],[cx+fw+34,cy+30]),12,acc)}
 if(look.hair=='mask'){x.fillStyle='#141317';x.beginPath();x.moveTo(cx-fw-4,cy+22);x.quadraticCurveTo(cx,cy+34,cx+fw+4,cy+22);x.quadraticCurveTo(cx+fw-10,cy+fh,cx,cy+fh+18);x.quadraticCurveTo(cx-fw+10,cy+fh,cx-fw-4,cy+22);x.fill()}
 if(look.hair=='crown'){x.fillStyle=GOLD;x.beginPath();x.moveTo(cx-46,cy-96);x.lineTo(cx-38,cy-150);x.lineTo(cx-14,cy-122);x.lineTo(cx,cy-162);x.lineTo(cx+14,cy-122);x.lineTo(cx+38,cy-150);x.lineTo(cx+46,cy-96);x.fill()}
 if(look.beard)for(let i=0;i<15;i++){const q=cx-38+i*5.4;st(curve([q,cy+50+Math.abs(q-cx)*-.4],[q+(q-cx)*.1,cy+84],[cx+(q-cx)*.4,cy+104+r()*(look.old?46:20)]),8,look.old?'#8c8882':'#1b191a',.9)}
 // 邊緣墨點
 for(let i=0;i<10;i++)blot(x,r()*W,H-20-r()*40,2+r()*6,'#1b1a1c',.4,i);
 x.globalCompositeOperation='destination-in';const mg=x.createLinearGradient(0,H*.8,0,H);mg.addColorStop(0,'#000');mg.addColorStop(1,'rgba(0,0,0,.0)');x.fillStyle=mg;x.fillRect(0,0,W,H);
 return pcache[id]=c.toDataURL()}

/* ── 場景物件 ── */
const props={
 hut(x,i){roof(x,0,0,190,120,i,.95);x.fillStyle='#e8b45c';x.globalAlpha=.75;x.fillRect(-16,-52,12,16);x.fillRect(4,-52,12,16)},
 house(x,i){roof(x,0,0,260,165,i,.95);x.globalAlpha=.8;x.fillStyle='#edc172';for(const k of[-58,34]){x.fillRect(k,-72,26,30);x.fillStyle=i;x.fillRect(k+12,-72,2,30);x.fillRect(k,-58,26,2);x.fillStyle='#edc172'}x.fillStyle='#3b1815';x.fillRect(-16,-64,32,64)},
 hall(x,i){roof(x,0,0,380,160,i,.96,2);x.globalAlpha=.85;for(const k of[-120,-70,56,106]){x.fillStyle=CIN;x.fillRect(k,-88,10,88)}x.fillStyle='#edc172';x.fillRect(-24,-72,48,72);x.fillStyle=i;x.fillRect(-1,-72,2,72)},
 pagoda(x,i){roof(x,0,0,190,92,i,.95,5);brush(x,[[0,-420],[0,-480]],7,i)},
 gate(x,i){x.fillStyle=i;x.fillRect(-110,-190,22,190);x.fillRect(88,-190,22,190);x.beginPath();x.moveTo(-160,-186);x.quadraticCurveTo(-110,-196,-96,-232);x.lineTo(96,-232);x.quadraticCurveTo(110,-196,160,-186);x.lineTo(130,-176);x.lineTo(-130,-176);x.fill();x.fillStyle=CIN;x.fillRect(-52,-172,104,30);},
 mouth(x,i){blot(x,0,-90,170,i,.95,7,20);x.fillStyle='#050403';x.beginPath();x.ellipse(0,-20,78,112,0,3.14,6.28);x.rect(-78,-22,156,24);x.fill();brush(x,[[-84,4],[-82,-80],[-70,-128]],18,'#5a4030');brush(x,[[84,4],[82,-80],[70,-128]],18,'#5a4030');brush(x,[[-92,-124],[0,-132],[92,-124]],22,'#5a4030');wash(x,0,-50,80,'#d8813a',.3)},
 lantern(x,i,t){brush(x,[[0,0],[0,-130]],6,i);brush(x,[[0,-128],[26,-132]],5,i);wash(x,26,-108,80,'#ff9d42',.34);x.fillStyle='#c8412c';x.beginPath();x.ellipse(26,-108,13,17,0,0,7);x.fill()},
 torch(x,i,t){brush(x,[[0,0],[0,-90]],6,i);const f=Math.sin(t*.012)*4;wash(x,0,-104,100+f*3,'#ff9d42',.4);brush(x,curve([0,-86],[10+f,-110],[f,-128]),18,'#ff8a2a',.9);brush(x,curve([0,-88],[4,-102],[f*.5,-112]),9,'#ffe08a',.9)},
 rock(x,i){blot(x,0,-22,46,i,.95,3,11);blot(x,44,-10,26,i,.95,8,9)},
 cart(x,i){x.fillStyle=i;x.beginPath();x.moveTo(-56,-60);x.lineTo(56,-60);x.lineTo(44,-20);x.lineTo(-44,-20);x.fill();for(const k of[-28,28]){x.beginPath();x.arc(k,-10,12,0,7);x.fill()}for(let k=0;k<6;k++)blot(x,-40+k*16,-64,12,'#8a5530',1,k,7)},
 crate(x,i){x.fillStyle=i;x.fillRect(-28,-44,56,44);x.strokeStyle='rgba(230,200,150,.25)';x.strokeRect(-24,-40,48,36);x.beginPath();x.moveTo(-24,-40);x.lineTo(24,-4);x.stroke()},
 forge(x,i,t){x.fillStyle=i;x.fillRect(-60,-70,74,70);x.fillRect(-46,-170,24,110);wash(x,-22,-30,70+Math.sin(t*.01)*8,'#ff7a2a',.6);x.fillStyle='#ff9b3a';x.fillRect(-40,-42,36,24);x.fillStyle=i;x.fillRect(40,-34,12,34);x.fillRect(26,-44,46,12)},
 banner(x,i,t){brush(x,[[0,0],[0,-190]],6,i);const s=Math.sin(t*.002)*6;x.fillStyle='#8c2a22';x.beginPath();x.moveTo(3,-184);x.quadraticCurveTo(26+s,-178,44,-184+s);x.lineTo(40,-80+s);x.lineTo(24,-96);x.lineTo(3,-84);x.fill()},
 stele(x,i){x.fillStyle=i;x.fillRect(-26,-120,52,120);x.beginPath();x.arc(0,-120,26,3.14,6.28);x.fill();x.fillRect(-36,-12,72,12);x.fillStyle='rgba(235,220,190,.3)';for(let k=0;k<3;k++)x.fillRect(-14+k*12,-104,3,76)},
 buddha(x,i){x.fillStyle=i;blot(x,0,-30,86,i,.9,4,30);x.beginPath();x.ellipse(0,-86,50,66,0,0,7);x.fill();x.beginPath();x.arc(0,-168,34,0,7);x.fill();x.strokeStyle=GOLD;x.globalAlpha=.6;x.lineWidth=3;x.beginPath();x.arc(0,-168,58,0,7);x.stroke();wash(x,0,-160,110,GOLD,.2)},
 stage(x,i){x.fillStyle=i;x.fillRect(-220,-40,440,40);x.fillRect(-234,-48,468,12);for(const k of[-210,200]){x.fillRect(k,-190,10,150);x.fillStyle=CIN;x.fillRect(k-3,-190,16,26);x.fillStyle=i}},
 boat(x,i){x.fillStyle=i;x.beginPath();x.moveTo(-110,-26);x.quadraticCurveTo(0,16,110,-30);x.quadraticCurveTo(70,10,0,10);x.quadraticCurveTo(-76,10,-110,-26);x.fill();x.beginPath();x.moveTo(-40,-16);x.quadraticCurveTo(0,-76,44,-16);x.fill()},
 crystal(x,i,t){wash(x,0,-44,90,'#7fd6dd',.34+Math.sin(t*.002)*.08);for(const[a,h,w]of[[-20,64,14],[0,104,18],[22,74,13],[38,40,10]]){x.fillStyle='rgba(120,205,220,.8)';x.beginPath();x.moveTo(a-w,0);x.lineTo(a-w*.5,-h*.8);x.lineTo(a+w*.1,-h);x.lineTo(a+w,0);x.fill();x.fillStyle='rgba(235,255,255,.35)';x.beginPath();x.moveTo(a-w*.5,-h*.8);x.lineTo(a+w*.1,-h);x.lineTo(a,0);x.fill()}},
 pine(x,i){pine(x,0,4,250,i,.95,rng(12))},bamboo(x,i){const r=rng(5);for(let k=0;k<6;k++)bamboo(x,-50+k*20,4,300,i,.9,r)},willow(x,i){willow(x,0,4,280,i,.95,rng(6))},dead(x,i){deadtree(x,0,4,260,i,.95,rng(8))},
 stall(x,i){x.fillStyle=i;x.fillRect(-60,-46,120,46);brush(x,[[-60,0],[-60,-120]],6,i);brush(x,[[60,0],[60,-120]],6,i);x.fillStyle='#7a2d25';x.beginPath();x.moveTo(-82,-108);x.lineTo(-50,-140);x.lineTo(50,-140);x.lineTo(82,-108);x.fill();for(let k=0;k<5;k++)blot(x,-40+k*20,-52,9,k%2?'#b98a2e':'#8a3a2e',1,k,12)},
 board(x,i){x.fillStyle=i;x.fillRect(-50,-110,8,110);x.fillRect(42,-110,8,110);x.fillRect(-60,-116,120,74);x.fillStyle='#e8dcc0';for(const[a,b]of[[-48,-106],[-12,-102],[22,-108]])x.fillRect(a,b,26,36);x.fillStyle=CIN;x.fillRect(-40,-82,8,8)},
 altar(x,i,t){x.fillStyle=i;x.fillRect(-90,-26,180,26);x.fillRect(-64,-52,128,28);wash(x,0,-110,130,'#9d8bff',.35+Math.sin(t*.002)*.1);x.strokeStyle='#c9bcff';x.lineWidth=3;x.beginPath();x.arc(0,-120,46,t*.001,t*.001+5);x.stroke();x.beginPath();x.arc(0,-120,30,-t*.0016,-t*.0016+4.4);x.stroke()},
 bed(x,i){x.fillStyle=i;x.fillRect(-60,-26,120,20);x.fillRect(-60,-46,10,46);x.fillRect(50,-40,10,40);x.fillStyle='#7a6a55';x.fillRect(-48,-38,40,14)},
 cauldron(x,i,t){x.fillStyle=i;x.beginPath();x.ellipse(0,-34,40,32,0,0,7);x.fill();wash(x,0,-74,50,'#8fc79a',.3+Math.sin(t*.003)*.1)},
 chest(x,i){x.fillStyle='#4a2f1c';x.fillRect(-24,-30,48,30);x.fillStyle='#6d4728';x.beginPath();x.moveTo(-26,-28);x.quadraticCurveTo(0,-52,26,-28);x.fill();x.fillStyle=GOLD;x.fillRect(-5,-32,10,12);wash(x,0,-28,60,GOLD,.28)},
 open(x,i){x.globalAlpha=.5;x.fillStyle='#4a2f1c';x.fillRect(-24,-26,48,26)},
 vein(x,i,t){blot(x,0,-30,52,i,.98,5,12);for(let k=0;k<7;k++){const a=-34+k*11,b=-24-((k*37)%34);wash(x,a,b,20,'#ff9b42',.28+.12*Math.sin(t*.003+k));x.fillStyle='#f0a24a';x.beginPath();x.moveTo(a,b-9);x.lineTo(a+6,b);x.lineTo(a,b+6);x.lineTo(a-6,b);x.fill()}},
 vein2(x,i,t){blot(x,0,-30,52,i,.98,5,12);for(let k=0;k<7;k++){const a=-34+k*11,b=-24-((k*37)%34);wash(x,a,b,22,'#7fd6dd',.3+.12*Math.sin(t*.003+k));x.fillStyle='#a6eef2';x.beginPath();x.moveTo(a,b-10);x.lineTo(a+6,b);x.lineTo(a,b+6);x.lineTo(a-6,b);x.fill()}},
 rubble(x,i){blot(x,-20,-12,24,i,.8,4,9);blot(x,16,-8,18,i,.8,6,9)},
 herb(x,i,t){for(let k=0;k<7;k++)brush(x,curve([-12+k*4,0],[-18+k*6,-16],[-26+k*9,-30-(k%3)*8]),4,'#4d7a62');x.fillStyle='#e7c7d4';for(let k=0;k<3;k++){x.beginPath();x.arc(-14+k*14,-40+Math.sin(t*.002+k)*2,4,0,7);x.fill()}}
};
function prop(x,k,X,Y,s,ink,t){x.save();x.translate(X,Y);x.scale(s,s);props[k](x,ink,t);x.restore()}
return{rng,hash,cv,lerp,ease,out,rgba,mix,brush,curve,blot,wash,grain,paper,scene,drawScene,drawSky,drawFg,figure,beast,actor,portrait,prop,props,T,LH,ridge,roof,pine}
})();
