// 物理：壺（重い）とたこ焼き（軽い）を、腕の力でつなぐ。上がy＋。動く小物（灯籠・舵輪）とも押し合う
const POT=[[0,44,38],[-20,17,17],[20,17,17]],HEAD=13.5,SH=90/*肩の高さ*/,DMIN=52,DMAX=116
const PH={g:900,mH:.22,F:4300,sp:1250,dt:1/240,it:12}
function newBody(x,y){return{x,y,vx:0,vy:0,hx:x+80,hy:y+SH+20,hvx:0,hvy:0,tx:80,ty:20,cx:80,cy:20,ground:0,hit:0,hhit:0,ghost:0,far:0,m:new Float64Array(MOVERS.length*2)}}
const clone=b=>({...b,m:b.m.slice()})
function clampT(b){const l=Math.hypot(b.tx,b.ty)||1,m=l<DMIN?DMIN:l>DMAX?DMAX:l;b.tx*=m/l;b.ty*=m/l}
function near(E,x,y,r,out){// 円と形（辺の集まり）。めり込みと向き
 let best=1e9,nx=0,ny=0,ins=false
 for(const [a,b] of E){const ax=a[0],ay=a[1],bx=b[0],by=b[1],ex=bx-ax,ey=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey||1))),dx=x-ax-ex*t,dy=y-ay-ey*t,d=dx*dx+dy*dy
  if(d<best){best=d;nx=dx;ny=dy}if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)ins=!ins}
 const d=Math.sqrt(best);if(!ins&&d>r)return false;const s=(ins?-1:1)/(d||1);out[0]=nx*s;out[1]=ny*s;out[2]=ins?r+d:r-d;return true}
function rows(R,x,y,r){const a=Math.floor((y-r)/ROW),b=Math.floor((y+r)/ROW),m=Math.floor(y/ROW),S=(R[m]||[]).slice();for(let k=a;k<=b;k++)if(k!==m)for(const e of R[k]||[]){const p=e[0],q=e[1];if((p[0]>x+r&&q[0]>x+r)||(p[0]<x-r&&q[0]<x-r))continue;if(Math.floor(Math.min(p[1],q[1])/ROW)<=m&&Math.floor(Math.max(p[1],q[1])/ROW)>=m)continue;S.push(e)}return S}
function touch(L,m,x,y,r,out){
 if(L.mv>=0){const dx=x-L.px,dy=y-L.py;if(dx*dx+dy*dy>(L.rad+r)*(L.rad+r))return false;const a=m[L.mv*2],c=Math.cos(a),s=Math.sin(a),u=c*dx+s*dy,v=c*dy-s*dx;if(u<L.x0-r||u>L.x1+r||v<L.y0-r||v>L.y1+r||!near(L.E,u,v,r,out))return false;const n=out[0];out[0]=c*n-s*out[1];out[1]=s*n+c*out[1];return true}
 if(x<L.x0-r||x>L.x1+r||y<L.y0-r||y>L.y1+r)return false;return near(L.rows?rows(L.rows,x,y,r):L.E,x,y,r,out)}
const _h=[0,0,0],_o=[0,0,0]
function hits(m,x,y,r){for(const L of SOLID)if(touch(L,m,x,y,r,_h))return true;return false}
// すべりやすさ [壺, 棒]
function grip(L,x,y){if(L.art==='octopot')return[.22,.62];if(!L.rock)return[.5,1.6];if(L.main){if(y>2440&&x<1420&&y<2905)return[.3,.95];if(y>975&&y<1512&&x<1420)return[.4,2.2]}return[.55,1.7]}
function step(b){
 const {g,mH,F,sp,dt,it}=PH,m=b.m
 for(const L of MOVERS){const i=L.mv*2;m[i+1]-=L.k*Math.sin(m[i])*dt;m[i+1]*=1-L.c*dt}
 let ex=b.tx-b.cx,ey=b.ty-b.cy,l=Math.hypot(ex,ey),q=sp*dt,ux=0,uy=0;if(l>q){ex*=q/l;ey*=q/l}b.cx+=ex;b.cy+=ey
 l=Math.hypot(b.cx,b.cy)||1;if(l<DMIN){b.cx*=DMIN/l;b.cy*=DMIN/l}
 // 棒の先が何かの向こうで引っかかったら、すり抜けて手元へ戻す
 const fd=Math.hypot(b.x+b.cx-b.hx,b.y+SH+b.cy-b.hy),dive=b.vy<-330;b.far=fd>55&&!dive?b.far+dt:Math.max(0,b.far-dt*3);if(!b.ghost&&(b.far>.3||fd>(dive?170:105))){b.ghost=1;b.far=0}
 if(b.ghost){let q=1,l=Math.hypot(b.cx,b.cy),gx,gy;do{gx=b.x+b.cx*q;gy=b.y+SH+b.cy*q;q-=9/l}while(q*l>40&&hits(m,gx,gy,HEAD+.5));const e=Math.min(1,dt*70);b.hx+=(gx-b.hx)*e;b.hy+=(gy-b.hy)*e;b.hvx=b.vx;b.hvy=b.vy;if(Math.hypot(gx-b.hx,gy-b.hy)<26&&!hits(m,b.hx,b.hy,HEAD-1)&&Math.hypot(b.x+b.cx-b.hx,b.y+SH+b.cy-b.hy)<40)b.ghost=0}
 b.vy-=g*dt;if(!b.ghost)b.hvy-=g*dt*.25
 const C=[],put=(x,y,r,head,L)=>{const [nx,ny,d]=_o,c={nx,ny,d:d-.6,head,L,p:0,q:0,mu:.2,iI:0,a:0,t:0,i:0,mat:null};if(L){c.mu=grip(L,x,y)[head?1:0];c.mat=L.art||'rock';if(L.mv>=0){const rx=x-nx*r-L.px,ry=y-ny*r-L.py;c.rx=rx;c.ry=ry;c.iI=L.iI;c.i=L.mv*2+1;c.a=rx*ny-ry*nx;c.t=rx*nx+ry*ny}}C.push(c)}
 const add=(x,y,r,head)=>{for(const L of SOLID)if(touch(L,m,x,y,r+.6,_o))put(x,y,r,head,L)
  if(x-r<LEFT+.6){_o[0]=1;_o[1]=0;_o[2]=LEFT-(x-r)+.6;put(x,y,r,head)}if(x+r>RIGHT-.6){_o[0]=-1;_o[1]=0;_o[2]=x+r-RIGHT+.6;put(x,y,r,head)}}
 for(const [ox,oy,r] of POT)add(b.x+ox,b.y+oy,r,false);if(!b.ghost)add(b.hx,b.hy,HEAD,true)
 const mu=mH/(1+mH),be=.22/dt,wx=(b.x+b.cx-b.hx)*be,wy=(b.y+SH+b.cy-b.hy)*be,M=(b.ghost?0:dive?F*1.75:F)*dt;/* 落ちている時は踏ん張りがきく */let px=0,py=0
 for(let k=0;k<it;k++){
  let ix=(wx-(b.hvx-b.vx))*mu,iy=(wy-(b.hvy-b.vy))*mu,qx=px+ix,qy=py+iy;const q=Math.hypot(qx,qy);if(q>M){qx*=M/(q||1);qy*=M/(q||1)}ix=qx-px;iy=qy-py;px=qx;py=qy
  b.hvx+=ix/mH;b.hvy+=iy/mH;b.vx-=ix;b.vy-=iy
  for(const c of C){const im=c.head?1/mH:1,w=c.iI?m[c.i]:0,vx=(c.head?b.hvx:b.vx)+(w?w*c.ry:0),vy=(c.head?b.hvy:b.vy)-(w?w*c.rx:0),vn=vx*c.nx+vy*c.ny,bias=Math.min(120,Math.max(0,c.d-.4)*.18/dt),kn=im+c.a*c.a*c.iI,kt=im+c.t*c.t*c.iI
   let j=(bias-vn)/kn;const p=Math.max(0,c.p+j);j=p-c.p;c.p=p;let ax=c.nx*j,ay=c.ny*j;const tx=-c.ny,ty=c.nx
   // 接線の向き (-ny,nx)、回転への腕は r×t = rx*nx+ry*ny
   const vt=(vx+ax*im)*tx+(vy+ay*im)*ty;let f=-vt/kt;const z=Math.max(-c.mu*c.p,Math.min(c.mu*c.p,c.q+f));f=z-c.q;c.q=z;ax+=tx*f;ay+=ty*f
   if(c.head){b.hvx+=ax*im;b.hvy+=ay*im}else{b.vx+=ax*im;b.vy+=ay*im}if(c.iI)m[c.i]-=(c.a*j+c.t*f)*c.iI}}
 b.ground=0;b.hit=b.hhit=0;for(const c of C){if(c.head){b.hhit=Math.max(b.hhit,c.p/dt);b.mat=c.mat}else{b.hit=Math.max(b.hit,c.p/dt);if(c.ny>.6)b.ground=1}}
 for(const L of MOVERS){const i=L.mv*2;m[i+1]=Math.max(-7,Math.min(7,m[i+1]));m[i]+=m[i+1]*dt;if(L.k&&Math.abs(m[i])>.9){m[i]=.9*Math.sign(m[i]);m[i+1]*=-.2}}
 const v=Math.hypot(b.vx,b.vy);if(v>1500){b.vx*=1500/v;b.vy*=1500/v}if(b.vy<-880)b.vy=-880
 // 岩の中へは決して入れない。入りそうなら、その分だけ手前で止める
 const ok=(x,y)=>!POT.some(([ox,oy,r])=>hits(m,x+ox,y+oy,r*.72));let nx=b.x+b.vx*dt,ny=b.y+b.vy*dt
 if(!ok(nx,ny)&&ok(b.x,b.y)){if(ok(nx,b.y)){ny=b.y;b.vy=0}else if(ok(b.x,ny)){nx=b.x;b.vx=0}else{nx=b.x;ny=b.y;b.vx*=-.1;b.vy*=-.1}}b.x=nx;b.y=ny
 if(b.ghost)return;nx=b.hx+b.hvx*dt;ny=b.hy+b.hvy*dt;if(hits(m,nx,ny,HEAD*.5)){if(hits(m,b.hx,b.hy,HEAD*.5))b.ghost=1;else{nx=b.hx;ny=b.hy;b.hvx*=.2;b.hvy*=.2}}b.hx=nx;b.hy=ny
}
