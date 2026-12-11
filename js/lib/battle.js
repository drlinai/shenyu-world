'use strict';
/* ═══ 戰棋邏輯（無畫面，可供模擬） ═══ 從 shenyu-next 複製後修改：玩家單位 cid='me'；傷害改照設計書 11.3（攻擊×倍率−防禦×0.5）。 */
const D4=[[1,0],[0,1],[-1,0],[0,-1]],mhd=(a,b,c,d)=>Math.abs(a-c)+Math.abs(b-d);
const a0=function(){const y=this.units.find(u=>u.cid=='me');return !y||!y.dead};
class Battle{
 constructor(cfg){this.cfg=cfg;this.W=cfg.W||10;this.H=cfg.H||8;this.rnd=cfg.rnd||Math.random;this.time=0;this.over=null;this.turns=0;this.units=[];this.tiles=this.gen(cfg.seed||1,cfg.theme);let id=0;
  const al=cfg.allies,en=cfg.enemies;const L=this.spots(0,al.length),R=this.spots(1,en.length,cfg.ring);
  al.forEach((u,i)=>this.put(u,L[i],0,id++));en.forEach((u,i)=>this.put(u,R[i],1,id++));this.nid=id;if(cfg.first)for(const u of this.units)if(u.side==0)u.t=1/* 先手（精神察覺埋伏） */;if(cfg.ring)this.units.forEach(u=>this.faceNear(u))}
 put(u,[x,y],side,id){Object.assign(u,{id,x,y,side,f:side?[-1,0]:[1,0],st:u.st0?JSON.parse(JSON.stringify(u.st0)):{},cd:{},t:1000/u.spd*(.75+this.rnd()*.35),dead:false,acted:0,pend:null});this.units.push(u)}
 faceNear(u){const e=this.foes(u)[0];if(e)u.f=this.dir(u.x,u.y,e.x,e.y)}
 gen(seed,theme){const r=Ink0.rng(seed*7+13),W=this.W,H=this.H;for(let tries=0;tries<40;tries++){const g=Array.from({length:H},()=>Array(W).fill(0));const n=Math.round(W*H*.075);for(let i=0;i<n;i++){const x=2+(r()*(W-4)|0),y=(r()*H|0);g[y][x]=1}const m=Math.round(W*H*.07);for(let i=0;i<m;i++){const x=1+(r()*(W-2)|0),y=(r()*H|0);if(!g[y][x])g[y][x]=2}
   const q=[[0,0]],seen=new Set(['0,0']);g[0][0]=0;while(q.length){const[a,b]=q.shift();for(const[dx,dy]of D4){const x=a+dx,y=b+dy;if(x<0||y<0||x>=W||y>=H||g[y][x]==1||seen.has(x+','+y))continue;seen.add(x+','+y);q.push([x,y])}}
   let free=0;for(const R of g)for(const c of R)if(c!=1)free++;if(seen.size==free)return g}return Array.from({length:H},()=>Array(W).fill(0))}
 spots(side,n,ring){const c=[],W=this.W,H=this.H;if(ring&&side==0){const cx=W>>1,cy=H>>1;for(let d=0;d<5;d++)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(mhd(x,y,cx,cy)==d&&this.tiles[y][x]!=1&&c.length<n)c.push([x,y]);return c}
  if(ring&&side==1){const e=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if((x==0||y==0||x==W-1||y==H-1)&&this.tiles[y][x]!=1)e.push([x,y]);for(let i=0;i<n;i++)c.push(e[Math.floor((i+.5)*e.length/n)]);return c}
  /* 隔列散開站位 */
  const mid=(H-1)>>1,ok=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&this.tiles[y][x]!=1&&!c.some(q=>q[0]==x&&q[1]==y);for(let k=0;c.length<n&&k<6;k++){const x0=side?W-2-k*2:1+k*2,off=k%2;for(let d=0;d<H&&c.length<n;d++){const y=mid+off+(d%2?-1:1)*Math.ceil(d/2)*2;for(const x of[x0,x0+(side?1:-1)])if(ok(x,y)){c.push([x,y]);break}if(c.length>=(k+1)*5)break}}
  if(c.length<n)for(let y=0;y<H;y++)for(let k=0;k<4;k++){const x=side?W-1-k:k;if(c.length<n&&this.tiles[y][x]!=1&&!c.some(q=>q[0]==x&&q[1]==y))c.push([x,y])}return c}
 at(x,y){return this.units.find(u=>!u.dead&&u.x==x&&u.y==y)}
 foes(u){return this.units.filter(q=>!q.dead&&q.side!=u.side)} friends(u){return this.units.filter(q=>!q.dead&&q.side==u.side)}
 in(x,y){return x>=0&&y>=0&&x<this.W&&y<this.H}
 dir(ax,ay,bx,by){const dx=bx-ax,dy=by-ay;return Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx)||1,0]:[0,Math.sign(dy)]}
 eff(u,k){const b=u.st;let v=u[k];if(k=='atk'||k=='int'){if(b.might)v*=1.25;if(b.weak)v*=.78}if(k=='def'){if(b.guard)v*=1.4;if(b.armor)v*=.7}if(k=='def'&&b.jgb)v*=10;if(k=='atk'&&b.kuang)v*=1.2;if(k=='spd'){if(b.taxu)v*=2;if(b.haste)v*=1.3;if(b.slow)v*=.75}if(b.fear&&(k=='atk'||k=='def'||k=='spd'||k=='eva'))v*=.75;if(k=='crit'&&b.focus)v+=30;if(k=='eva'&&b.evade)v+=45;if(k=='mov'){if(b.taxu)v+=3;if(b.haste)v+=2;if(b.slow)v=Math.max(1,v-1)}return v}
 order(n=8){const a=this.units.filter(u=>!u.dead).map(u=>({u,t:u.t}));const o=[];for(let i=0;i<n&&a.length;i++){a.sort((p,q)=>p.t-q.t);o.push(a[0].u);a[0].t+=1000/this.eff(a[0].u,'spd')}return o}
 next(){const a=this.units.filter(u=>!u.dead).sort((p,q)=>p.t-q.t);const u=a[0];this.time=u.t;this.turns++;return u}
 reach(u,extra=0){const M=this.eff(u,'mov')+extra,o=new Map([[u.x+','+u.y,{x:u.x,y:u.y,c:0,p:null}]]),q=[[u.x,u.y,0]];while(q.length){q.sort((a,b)=>a[2]-b[2]);const[a,b,c]=q.shift();for(const[dx,dy]of D4){const x=a+dx,y=b+dy;if(!this.in(x,y)||this.tiles[y][x]==1)continue;const k=x+','+y,w=this.at(x,y);if(w&&w.side!=u.side)continue;const cc=c+(this.tiles[y][x]==2?2:1);if(cc>M||(o.has(k)&&o.get(k).c<=cc))continue;o.set(k,{x,y,c:cc,p:a+','+b});q.push([x,y,cc])}}
  for(const[k,v]of o){const w=this.at(v.x,v.y);if(w&&w!==u)v.block=1}return o}
 path(reach,k){const p=[];let c=reach.get(k);while(c&&c.p){p.unshift([c.x,c.y]);c=reach.get(c.p)}return p}
 /* 使用者 2026-12-06：範圍招倍率照舊（×1），我方的單體招 ×1.5 */
 pw(u,s){const k=SK[s];let v=k.pw*(1+.12*((u.rank[s]||1)-1));if(u.side==0&&k.sh=='single'&&!k.kind&&k.pw>0)v*=1.5;return v}
 mpc(u,s){return Qi.cost(u,s)}
 /* 為何不能放 */
 why(u,s){return SK[s].knife&&u.kn!=null&&u.kn<=0?'身上沒有飛刀':u.cd[s]>0?'還要緩 '+u.cd[s]+' 回合':u.mp<this.mpc(u,s)?'氣血不足（需要 '+this.mpc(u,s)+'）':'效果還在'}
 can(u,s){const k=SK[s];/* 飛刀術要身上有飛刀（不用裝備；使用者 2026-12-09 D5） */if(k.knife&&u.kn!=null&&u.kn<=0)return false;return u.mp>=this.mpc(u,s)&&!(u.cd[s]>0)&&!(/^q_/.test(s)&&k.free&&u.st[k.eff[0][0]])&&!(k.kind=='summon'&&(!u.sum||this.friends(u).length>=6||(u.sumN||0)>=2))}
 // 可指定的格子
 cells(u,s,x=u.x,y=u.y){const k=SK[s];if(k.sh=='self'||k.rg[1]==0)return[[x,y]];const o=[];if(k.sh=='line'||k.sh=='cone'||k.sh=='arc'){for(const[dx,dy]of D4){const n=k.sh=='line'?k.n2:1;for(let i=1;i<=n;i++){const a=x+dx*i,b=y+dy*i;if(!this.in(a,b)||this.tiles[b][a]==1)break;o.push([a,b])}}return o}
  for(let b=0;b<this.H;b++)for(let a=0;a<this.W;a++){const d=mhd(x,y,a,b);if(d<k.rg[0]||d>k.rg[1]||this.tiles[b][a]==1)continue;if(k.rg[1]>1&&d>1&&!k.kind&&k.t!='暗'&&!k.dash&&!this.los(x,y,a,b))continue;o.push([a,b])}return o}
 los(x0,y0,x1,y1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=1;i<n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);if(this.tiles[y][x]==1)return false}return true}
 area(u,s,cx,cy,x=u.x,y=u.y){const k=SK[s],o=[];const add=(a,b)=>{if(this.in(a,b)&&this.tiles[b][a]!=1)o.push([a,b])};
  if(k.sh=='single'){add(cx,cy);return o}
  if(k.sh=='line'){const[dx,dy]=this.dir(x,y,cx,cy);for(let i=1;i<=k.n2;i++){const a=x+dx*i,b=y+dy*i;if(!this.in(a,b)||this.tiles[b][a]==1)break;o.push([a,b])}return o}
  if(k.sh=='cone'){const[dx,dy]=this.dir(x,y,cx,cy);for(let i=1;i<=k.n2;i++)for(let j=-(i-1)||0;j<=i-1;j++)add(x+dx*i+(dx?0:j),y+dy*i+(dy?0:j));if(k.n2>=2)for(const j of[-1,1])add(x+dx+(dx?0:j),y+dy+(dy?0:j));return o}
  /* 橫斬：身前一格加左右兩格；周身：自己四周一圈八格（使用者 2026-12-06 參考大俠立志傳等的招式範圍） */
  if(k.sh=='arc'){const[dx,dy]=this.dir(x,y,cx,cy);for(const j of[-1,0,1])add(x+dx+(dx?0:j),y+dy+(dy?0:j));return o}
  if(k.sh=='ring'){for(let b=y-k.n2;b<=y+k.n2;b++)for(let a=x-k.n2;a<=x+k.n2;a++)if(a!=x||b!=y)add(a,b);return o}
  if(k.sh=='cross'){for(const[dx,dy]of D4)for(let i=1;i<=k.n2;i++)add(x+dx*i,y+dy*i);return o}
  const[ox,oy]=k.sh=='self'?[x,y]:[cx,cy];for(let b=oy-k.n2;b<=oy+k.n2;b++)for(let a=ox-k.n2;a<=ox+k.n2;a++)if(mhd(a,b,ox,oy)<=k.n2)add(a,b);return o}
 isAlly(k){return k.kind=='buff'||k.kind=='heal'}
 targets(u,s,cx,cy,x=u.x,y=u.y){const k=SK[s];let ar=this.area(u,s,cx,cy,x,y);const o=[];for(const[a,b]of ar){const t=(a==x&&b==y)?u:(this.at(a,b)===u?null:this.at(a,b));if(!t)continue;if(this.isAlly(k)?t.side==u.side:t.side!=u.side)o.push(t)}return o}
 sideMod(x,y,t){const[vx,vy]=this.dir(x,y,t.x,t.y),d=vx*t.f[0]+vy*t.f[1];return d>0?1.3:d==0?1.12:1}
 est(u,s,t,x=u.x,y=u.y){const k=SK[s];/* 飛刀術的攻擊照飛刀上的數字（換掉武器那一份，見 Units.player 的 atkK） */const raw=this.pw(u,s)*((k.knife&&u.atkK?this.eff(u,'atk')*u.atkK/u.atk:this.eff(u,'atk'))*k.sa+this.eff(u,'int')*k.si);let def=u.st.qing?0:this.eff(t,'def')*(1-(k.pierce||0)-(k.knife&&u.kpierce||0));let d=Math.max(1,raw-def*.5);let m=this.sideMod(x,y,t);const n=this.friends(u).filter(q=>q!==u&&mhd(q.x,q.y,t.x,t.y)==1).length;m*=1+Math.min(.2,n*.08);if(t.rock&&k.vsRock)m*=k.vsRock;if(t.boss&&k.vsBoss)m*=k.vsBoss;if(t.st.bleed&&k.vsBleed)m*=k.vsBleed;if(t.st.mark)m*=1.15;if(t.gd)m*=.65;if(this.tiles[t.y][t.x]==2)m*=.94;if(u.st.taxu&&k.t=='腿')m*=1.3;return d*m}
 hitC(u,t){return Math.max(.35,Math.min(1,(u.hit-this.eff(t,'eva'))/100))}
 addSt(t,k,n,v,ev){if(k=='burn'&&t.st.imm)return;/* 精神抵抗昏迷、恐懼、被挑釁（使用者 2026-12-07）：機率＝精神÷(精神＋150)，最多 50%；沒擋住的持續回合也短一點（精神 300 減半） */if(k=='stun'||k=='fear'||k=='taunt'){const m=t.int||0;if(m>0&&this.rnd()<Math.min(.5,m/(m+150))){ev.push({k:'txt',u:t,s:'精神抵抗',c:'#7a5a9a'});return}n=Math.max(1,Math.round(n*(1-Math.min(.5,m/300))))}if(k=='mpup'){t.mp=Math.min(t.mmp,t.mp+v);ev.push({k:'txt',u:t,s:'+'+v+' 內力',c:'#3a8aa0'});return}if(k=='stun'){if(t.st.stun||t.stunIm>0)return;if(t.boss&&this.rnd()<.55){ev.push({k:'txt',u:t,s:'抵抗',c:'#888'});return}t.stunIm=3}
  const o=t.st[k];if(k=='shield'){const val=Math.round(t.max*(v||.2));t.st.shield={n,v:Math.max(val,o?o.v:0)}}else t.st[k]={n:Math.max(n,o?o.n:0),v:v||0};ev.push({k:'st',u:t,s:k})}
 hurt(t,d,ev,o={}){d=Math.max(1,Math.round(d));let sh=0;if(t.st.shield){sh=Math.min(d,t.st.shield.v);t.st.shield.v-=sh;d-=sh;if(t.st.shield.v<=0)delete t.st.shield}t.hp-=d;ev.push(Object.assign({k:'dmg',u:t,d,sh},o));
  /* 寒淵套 6 件「不死」：受到致命傷害時留 1 點生命並回 30%（每場一次） */if(t.hp<=0&&!t.dead&&t.gx&&t.gx.undying&&!t.gxU){t.gxU=1;t.hp=1;ev.push({k:'txt',u:t,s:'不死',c:'#2f5f9e'});this.cure(t,t.max*.3,ev)}if(t.hp<=0&&!t.dead){t.hp=0;t.dead=true;ev.push({k:'die',u:t})}return d}
 move(u,x,y){if(u.x!=x||u.y!=y){u.f=this.dir(u.x,u.y,x,y);u.x=x;u.y=y}}
 begin(u){const ev=[];u.gd=0;u.gxC=0;if(u.gx&&u.gx.regen&&!u.dead&&u.hp<u.max)this.cure(u,u.max*u.gx.regen,ev);if(u.stunIm>0)u.stunIm--;for(const s in u.cd)if(u.cd[s]>0)u.cd[s]--;if(u.qi){if(u.st.jgb||u.st.qing){if(u.st.jgb)this.spend(u,u.mmp*.05,ev);if(u.st.qing)this.spend(u,500,ev)}else u.mp=Math.min(u.mmp,u.mp+Math.max(1,Math.round(u.mmp*.03)))}
  for(const[k,p,c]of[['poison',.05,'#5a8a3a'],['bleed',.04,'#b5322a'],['burn',.045,'#d8622a']])if(u.st[k]&&!u.dead)this.hurt(u,u.boss?u.max*p*.3:u.max*p,ev,{c,dot:1});
  if(u.st.regen&&!u.dead)this.cure(u,u.max*.07,ev);
  const st=!!u.st.stun;for(const k in u.st){if(k=='shield'){if(--u.st[k].n<=0)delete u.st[k];continue}if(--u.st[k].n<0||(k=='stun'))delete u.st[k]}
  this.check();return{ev,stun:st}}
 /* 扣氣血；見底則護體、青龍勁散去 */
 spend(u,v,ev){u.mp=Math.max(0,u.mp-Math.round(v));if(u.mp>0)return;let x=0;for(const q of['jgb','qing'])if(u.st[q]){delete u.st[q];x=1}if(x)ev.push({k:'txt',u,s:'氣血耗盡',c:'#e2705a'})}
 cure(t,v,ev){v=Math.min(t.max-t.hp,Math.round(v));t.hp+=v;ev.push({k:'heal',u:t,d:v})}
 end(u,wait){u.t+=1000/this.eff(u,'spd')*(wait?.8:1);this.check()}
 guard(u){u.gd=1;let g=0;if(u.qi){g=Math.min(u.mmp-u.mp,Math.max(2,Math.round(u.mmp*.2)));u.mp+=g}return[...(g?[{k:'txt',u,s:'氣血 +'+g,c:'#e8a08a'}]:[]),{k:'st',u,s:'guard'},{k:'txt',u,s:'調息',c:'#4d7a62'}]}
 /* 裝備詞綴與套裝（使用者 2026-12-11）：對首領傷害、血戰、減傷 */
 gxMod(u,t,d){if(u.gx){if(t.boss&&u.gx.bossd)d*=1+u.gx.bossd;if(u.gx.rage&&u.hp<u.max*.5)d*=1.3}if(t.gx&&t.gx.dr)d*=1-t.gx.dr;return d}
 /* 打中之後：吸血、靈性、追擊（嘯林 6）、反震（地脈 6） */
 gxHit(u,t,s,dd,cr,ev){if(u.gx){if(u.gx.ls&&!u.dead)this.cure(u,dd*u.gx.ls,ev);
   if(!t.dead)for(const q of u.gx.sp||[])if(this.rnd()<.15)this.addSt(t,q,q=='stun'?1:3,0,ev);
   if(cr&&u.gx.chase&&!u.gxC&&!t.dead&&!u.dead){u.gxC=1;ev.push({k:'txt',u,s:'追擊',c:'#3d7a2e'});const d2=this.gxMod(u,t,this.est(u,s,t)*(.93+this.rnd()*.14)),d3=this.hurt(t,d2,ev,{});if(u.gx.ls)this.cure(u,d3*u.gx.ls,ev)}}
  if(t.gx&&t.gx.thorn&&!u.dead&&mhd(u.x,u.y,t.x,t.y)<=1){ev.push({k:'txt',u:t,s:'反震',c:'#7a5a2a'});this.hurt(u,dd*.2,ev,{});if(!u.dead)this.addSt(u,'poison',2,0,ev)}}
 // 蓄力招式：先宣告
 use(u,s,cx,cy){const k=SK[s];u.mp-=this.mpc(u,s);if(k.knife&&u.onKnife)u.onKnife();if(k.cd)u.cd[s]=k.cd+1;if(cx!=u.x||cy!=u.y)u.f=this.dir(u.x,u.y,cx,cy);if(k.tele&&u.side==1){u.pend={s,cells:this.area(u,s,cx,cy),cx,cy};return[{k:'tele',u,s,cells:u.pend.cells}]}return this.fire(u,s,cx,cy)}
 firePend(u){const p=u.pend;u.pend=null;return this.fire(u,p.s,p.cx,p.cy,p.cells)}
 fire(u,s,cx,cy,fixed){const k=SK[s],ev=[];let tg=fixed?this.units.filter(t=>!t.dead&&t.side!=u.side&&fixed.some(c=>c[0]==t.x&&c[1]==t.y)):this.targets(u,s,cx,cy);const ar=fixed||this.area(u,s,cx,cy);
  if(k.sh=='single'&&!this.isAlly(k))tg=tg.slice(0,1);
  if(k.dash&&tg[0]){const t=tg[0];let best=null;for(const[dx,dy]of D4){const x=t.x+dx,y=t.y+dy;if(!this.in(x,y)||this.tiles[y][x]==1||(this.at(x,y)&&this.at(x,y)!==u))continue;const d=mhd(x,y,u.x,u.y);if(!best||d<best[2])best=[x,y,d]}if(best&&best[2]>0){ev.push({k:'dash',u,from:[u.x,u.y],to:[best[0],best[1]]});u.x=best[0];u.y=best[1]}u.f=this.dir(u.x,u.y,t.x,t.y)}
  ev.push({k:'cast',u,s,cx,cy,cells:ar,tg});
  if(k.kind=='summon'){u.sumN=(u.sumN||0)+1;for(let i=0;i<2;i++){let best=null;for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++)if(this.tiles[y][x]!=1&&!this.at(x,y)){const d=mhd(x,y,u.x,u.y);if(!best||d<best[2])best=[x,y,d]}if(best){const n=Units.enemy(u.sum);this.put(n,best,u.side,this.nid++);n.t=this.time+1000/n.spd;n.add=1;ev.push({k:'sum',u:n})}}return ev}
  for(const t of tg){if(t.dead)continue;
   if(k.kind=='heal'){this.cure(t,this.pw(u,s)*(this.eff(u,'int')*k.si+20),ev);if(k.cleanse)for(const q in t.st)if(!ST[q][2])delete t.st[q]}
   else if(k.kind=='buff'){if(k.cleanse)for(const q in t.st)if(!ST[q][2])delete t.st[q]}
   else if(k.pw>0){if(this.rnd()>this.hitC(u,t)){ev.push({k:'miss',u:t});continue}let d=this.est(u,s,t)*(.93+this.rnd()*.14),cr=this.rnd()*100<this.eff(u,'crit');if(cr)d*=1.55;if(t.st.imm&&k.hot){this.spend(t,t.mmp*.05,ev);ev.push({k:'txt',u:t,s:'火焰免疫',c:'#ffb04a'});continue}if(t.st.jgb){const q=t.st.jgb;delete t.st.jgb;const d0=this.est(u,s,t);t.st.jgb=q;this.spend(t,Math.max(0,d0-this.est(u,s,t))/t.max*t.mmp*.5,ev)}const back=this.sideMod(u.x,u.y,t)>1.2;d=this.gxMod(u,t,d);const dd=this.hurt(t,d,ev,{cr,back});if(k.drain)this.cure(u,dd*k.drain,ev);this.gxHit(u,t,s,dd,cr,ev);
    if(!t.dead&&k.push&&!(t.boss&&t.max>400)){const[dx,dy]=this.dir(u.x,u.y,t.x,t.y);for(let i=0;i<k.push;i++){const x=t.x+dx,y=t.y+dy;if(!this.in(x,y)||this.tiles[y][x]==1||this.at(x,y)){this.hurt(t,d*.22,ev,{wall:1});break}ev.push({k:'push',u:t,from:[t.x,t.y],to:[x,y]});t.x=x;t.y=y}}
    if(!t.dead&&k.pull&&!(t.boss&&t.max>400)){const[dx,dy]=this.dir(t.x,t.y,u.x,u.y);for(let i=0;i<k.pull&&mhd(t.x,t.y,u.x,u.y)>1;i++){const x=t.x+dx,y=t.y+dy;if(!this.in(x,y)||this.tiles[y][x]==1||this.at(x,y))break;ev.push({k:'push',u:t,from:[t.x,t.y],to:[x,y]});t.x=x;t.y=y}}
    if(!t.dead&&t.pend&&cr&&!t.boss){t.pend=null;ev.push({k:'txt',u:t,s:'打斷',c:'#b5322a'})}}
   else if(k.kind=='debuff'&&this.rnd()>this.hitC(u,t)){ev.push({k:'miss',u:t});continue}
   if(!t.dead)for(const[q,p,n,v]of k.eff)if(this.rnd()<p+(this.isAlly(k)?0:.03*((u.rank[s]||1)-1)))this.addSt(t,q,n,v,ev)}
  if(k.selfEff)for(const[q,p,n,v]of k.selfEff)this.addSt(u,q,n,v,ev);
  // 首領狂化
  for(const t of tg)if(t.boss&&!t.dead&&!t.rage&&t.hp<t.max*.4){t.rage=1;this.addSt(t,'might',5,0,ev);this.addSt(t,'haste',3,0,ev);ev.push({k:'rage',u:t})}
  this.check();return ev}
 item(u,id,t){const i=IT[id],ev=[{k:'cast',u,s:'basic',item:i,cells:[[t.x,t.y]],tg:[t],cx:t.x,cy:t.y}];if(i.revive){t.dead=false;t.hp=Math.round(t.max*i.revive);t.st={};t.t=this.time+1000/t.spd;if(this.at(t.x,t.y)!==t){for(const[dx,dy]of[[0,0],...D4,[1,1],[-1,-1],[2,0],[-2,0]]){const x=t.x+dx,y=t.y+dy;if(this.in(x,y)&&this.tiles[y][x]!=1&&!this.units.some(q=>q!==t&&!q.dead&&q.x==x&&q.y==y)){t.x=x;t.y=y;break}}}ev.push({k:'heal',u:t,d:t.hp})}
  if(i.hp)this.cure(t,i.hp,ev);if(i.mp){t.mp=Math.min(t.mmp,t.mp+i.mp);ev.push({k:'txt',u:t,s:'+'+i.mp+' 內力',c:'#3a8aa0'})}if(i.cleanse)for(const q in t.st)if(!ST[q][2])delete t.st[q];if(i.eff)this.addSt(t,i.eff[0],i.eff[1],0,ev);return ev}
 check(){if(this.over)return;const a=this.units.some(u=>!u.dead&&u.side==0),e=this.units.some(u=>!u.dead&&u.side==1);if(!a0.call(this)){this.over='lose';return}const vip=this.cfg.vip&&this.units.some(u=>u.vip&&u.dead);if(!a||vip)this.over='lose';else if(!e)this.over='win';else if(this.cfg.boss&&!this.units.some(u=>u.boss&&!u.dead))this.over='win';else if(this.cfg.survive&&this.time>=this.cfg.survive*10)this.over='win'}
 // ── AI ──
 /* 自動時先運功：附近有敵、氣血夠就開 */
 pre(u){if(!u.qi)return[];const f=this.foes(u),near=Math.min(99,...f.map(q=>mhd(q.x,q.y,u.x,u.y))),big=f.some(q=>q.boss)||f.length>2,o=[];let mp=u.mp;if(near>7)return o;const ok=(s,r)=>u.sk.includes(s)&&this.can(u,s)&&mp-this.mpc(u,s)>=u.mmp*r&&(mp-=this.mpc(u,s),o.push(s));ok('q_kuang',.3);if(big)ok('yungong',.3);if(f.some(q=>q.sk.includes('e_fire'))&&near<=5)ok('q_imm',.3);if(big&&u.hp<u.max*.6&&near<=5)ok('q_jgb',.35);if(big)ok('q_taxu',.5);if(f.some(q=>q.boss))ok('q_qing',.5);return o}
 ai(u){const R=this.reach(u),sks=u.sk.filter(s=>this.can(u,s));let best=null;const foes=this.foes(u);let tl=[...R.entries()].filter(([k,v])=>!v.block);if(u.vip&&!u.sk.length)tl=tl.slice(0,1);
  const tnt=u.st.taunt&&foes.find(f=>f.sk.includes('taunt'));const ranged=u.sk.some(s=>SK[s].rg[0]>=2);const wz=new Set();for(const f of foes)if(f.pend)for(const c of f.pend.cells)wz.add(c[0]+','+c[1]);
  for(const[key,c]of tl){const near=Math.min(...foes.map(f=>mhd(c.x,c.y,f.x,f.y)));const base=(ranged?Math.min(near,4)*2.2:0)-(c.c*.15)+(this.tiles[c.y][c.x]==2?.6:0)-(wz.has(key)?60:0);
   for(const s of sks){const k=SK[s];const done=new Set();for(const[cx,cy]of this.cells(u,s,c.x,c.y)){if(k.sh=='line'||k.sh=='cone'||k.sh=='arc'){const d=this.dir(c.x,c.y,cx,cy).join();if(done.has(d))continue;done.add(d)}const ox=u.x,oy=u.y;u.x=c.x;u.y=c.y;const tg=this.targets(u,s,cx,cy);let v=0;
     if(k.kind=='summon')v=tl.length&&this.friends(u).length<4?34:0;
     else if(k.kind=='heal'){for(const t of tg){const mis=t.max-t.hp;if(t.hp<t.max*.6)v+=Math.min(mis,this.pw(u,s)*(this.eff(u,'int')*k.si+20))/t.max*85}}
     else if(k.kind=='buff'){if(near<=6)for(const t of tg){for(const[q]of k.eff)if(q!='mpup'&&!t.st[q])v+=q=='shield'||q=='guard'?(t.hp<t.max*.75?15:6):10;if(k.eff.some(e=>e[0]=='mpup')&&t!==u&&t.mp<t.mmp*.3)v+=16}if(k.free)v=0}
     else{for(const t of tg){if(k.pw>0){const e=this.est(u,s,t,c.x,c.y)*this.hitC(u,t);v+=Math.min(1,e/t.hp)*46+Math.min(e,t.hp)/t.max*40+(e>=t.hp?30:0)+(t.cid=='me'?2:0)+(t.vip?8:0);if(tnt)v*=t===tnt?1.6:.35}for(const[q,p]of k.eff)if(!t.st[q])v+=p*6;}if(k.tele)v*=.95;if(u.qi)v-=this.mpc(u,s)/u.mmp*24}
     u.x=ox;u.y=oy;if(v<=0.5)continue;v+=base+this.rnd()*2;if(!best||v>best.v)best={v,key,x:c.x,y:c.y,s,cx,cy}}}}
  if(best){best.path=this.path(R,best.key);return best}
  // 接近最近敵人
  const tgt=tnt||foes.slice().sort((a,b)=>mhd(u.x,u.y,a.x,a.y)-mhd(u.x,u.y,b.x,b.y))[0];if(!tgt)return{path:[]};const dm=this.dist(tgt.x,tgt.y);let bk=null;for(const[k,c]of tl){const d=(dm[c.y][c.x]??99)+(wz.has(k)?20:0);if(!bk||d<bk.d)bk={d,k}}return{path:bk?this.path(R,bk.k):[],x:bk&&R.get(bk.k).x,y:bk&&R.get(bk.k).y}}
 dist(tx,ty){const d=Array.from({length:this.H},()=>Array(this.W).fill(99));d[ty][tx]=0;const q=[[tx,ty]];while(q.length){const[a,b]=q.shift();for(const[dx,dy]of D4){const x=a+dx,y=b+dy;if(this.in(x,y)&&this.tiles[y][x]!=1&&d[y][x]>d[b][a]+1){d[y][x]=d[b][a]+1;q.push([x,y])}}}return d}
 // 模擬整場
 sim(max=260){let n=0;while(!this.over&&n++<max){const u=this.next();const b=this.begin(u);if(this.over)break;if(u.dead){continue}if(b.stun){u.pend=null;this.end(u);continue}if(u.pend){this.firePend(u);this.end(u);continue}for(const s of this.pre(u))this.use(u,s,u.x,u.y);const a=this.ai(u);if(a.path.length){const l=a.path[a.path.length-1];this.move(u,l[0],l[1])}if(a.s){this.use(u,a.s,a.cx,a.cy)}else this.guard(u);if(!u.dead)this.end(u)}return{win:this.over=='win',n,hp:this.units.filter(u=>u.side==0).reduce((a,u)=>a+Math.max(0,u.hp)/u.max,0)/Math.max(1,this.units.filter(u=>u.side==0).length)}}
}
const Ink0={rng:s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* 招式範圍的說明文字（出招提示、武學面板用） */
Battle.rangeText=k=>{if(!k||k.kind=='buff'&&k.sh=='self')return'自身';const far=k.rg&&k.rg[1]>1&&k.sh!='line'?(k.dash?`${k.rg[1]} 格內・`:`遠程 ${k.rg[1]} 格・`):'';let t;
 switch(k.sh){case'line':t=`直線 ${k.n2} 格（貫穿）`;break;case'arc':t='橫斬（身前三格）';break;case'cone':t='扇形（前方一片）';break;case'cross':t=`十字（四方各 ${k.n2} 格）`;break;
  case'ring':t='周身（四周一圈八格）';break;case'self':t=k.kind?'自身周圍':'周身（上下左右）';break;case'diamond':t=k.rg&&k.rg[1]>0?`落點範圍（目標和周圍 ${k.n2} 格）`:'自身周圍';break;default:t='單體'}
 const ex=[k.dash?'衝刺到目標面前':'',k.push?'擊退':'',k.pull?'拉到身前':'',k.tele?'蓄勢一回合':''].filter(Boolean);return far+t+(ex.length?'・'+ex.join('・'):'')};
/* 普通攻擊（依武器換招，id 是 basic 或 b_ 開頭） */
Battle.basic=s=>s=='basic'||/^b_/.test(s||'');
/* 大棋盤：遠程射程與直線長度各加一（所有招式資料載入後，由 main.js 呼叫一次） */
Battle.widen=()=>{for(const k in SK){const q=SK[k];if(q._w)continue;q._w=1;if(q.rg[1]>=2)q.rg=[q.rg[0],q.rg[1]+1];if(q.sh=='line')q.n2++}};
