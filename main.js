const $=s=>document.getElementById(s),cv=$('view'),X=cv.getContext('2d'),I={},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=x=>x*x*(3-2*x)
let W,H,S,cam={x:0,y:0},me,T=0,sq=0,sqv=0,sway=0,swv=0,shake=0,done=0,played=0,saveT=0,head=0,peak=0,grab=null,auto=null
const NAMES=[...PARTS,'start','goal',...[0,1,2,3].flatMap(i=>['sky'+i,'rock'+i]),...[0,1,2,3,4,5,6,7].map(i=>'edge'+i),...new Set([...OBJ,...MOV].map(o=>o[0]))]
const meters=y=>Math.max(0,Math.round(y/TOP*2400))
function fresh(){me=newBody(200,3);me.tx=70;me.ty=40;done=0;played=0;cam.x=me.x;cam.y=me.y}
function load(){try{const s=JSON.parse(localStorage.takokoMap3||'0');if(s&&isFinite(s.x)&&isFinite(s.y)){me=newBody(s.x,s.y+1);played=s.t||0;cam.x=me.x;cam.y=me.y;return}}catch(e){}fresh()}
function save(){try{localStorage.takokoMap3=JSON.stringify({x:me.x,y:me.y,t:played})}catch(e){}}
function size(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;X.setTransform(d,0,0,d,0,0);S=Math.min(H/690,W/430)}
// 指を動かした分だけ、たこ焼きが動く
let SND=null,AC=null
let tried=0,mute=false,sil=null;try{mute=localStorage.takokoSound==='off'}catch(e){}
// iPhoneの消音スイッチが入っていても鳴らす。新しい機種は設定で、古い機種は無音の曲を流しておく方法で
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)
function session(){try{if(navigator.audioSession)navigator.audioSession.type=mute?'auto':'playback';else if(IOS){if(!sil){const n=8000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<4;i++)b[o+i]=t.charCodeAt(i)};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);sil=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));sil.loop=true;sil.setAttribute('playsinline','')}
 if(mute||document.hidden)sil.pause();else if(sil.paused)sil.play().catch(()=>{})}}catch(e){}}
function wake(){if(mute)return;try{session();if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();SND=makeSound(AC,AC.destination)}if(AC.state!=='running')AC.resume()?.catch?.(()=>{})}catch(e){}}
// 指を離した時に音を起こす。端末に止められたまま戻らなければ、音の出口を作り直す
function revive(){if(mute)return;if(AC&&AC.state==='running'){tried=0;session();return}const n=performance.now();if(AC&&tried&&n-tried>500){tried=0;const o=AC;AC=SND=null;try{o.close()}catch(e){}}else if(!tried)tried=n;wake()}
addEventListener('pointerdown',wake,{passive:true});for(const k of ['pointerup','touchend','click'])addEventListener(k,revive,{passive:true})
const label=()=>$('snd').textContent=mute?'音オフ':'音オン';label()
// 音のボタン。オンにした時は、壺の「ゴトッ」を鳴らして知らせる
$('snd').onclick=()=>{mute=!mute;try{localStorage.takokoSound=mute?'off':'on'}catch(e){}label();if(mute){session();AC&&AC.suspend()}else{wake();const go=(n=0)=>{if(mute)return;if(AC&&AC.state==='running')SND.land(AC.currentTime+.03,1);else if(n<20)setTimeout(go,50,n+1)};go()}}
document.addEventListener('visibilitychange',()=>{if(!AC||mute)return;if(document.hidden){AC.suspend();session()}else wake()})
cv.onpointerdown=e=>{grab=[e.clientX,e.clientY,e.pointerId];try{cv.setPointerCapture(e.pointerId)}catch(q){}$('hint').classList.add('off')}
cv.onpointermove=e=>{if(!grab){if(e.pointerType==='mouse'&&!e.buttons)return;grab=[e.clientX,e.clientY,e.pointerId]}if(e.pointerId!==grab[2])return;const g=1.15/S;me.tx+=(e.clientX-grab[0])*g;me.ty-=(e.clientY-grab[1])*g;grab[0]=e.clientX;grab[1]=e.clientY;clampT(me)}
cv.onpointerup=cv.onpointercancel=e=>{if(grab&&e.pointerId===grab[2])grab=null}
addEventListener('blur',()=>grab=null)
$('again').onclick=()=>{$('ask').classList.add('on')};$('no').onclick=()=>$('ask').classList.remove('on');$('yes').onclick=$('retry').onclick=()=>{$('ask').classList.remove('on');$('top').classList.remove('on');grab=null;fresh();save()}
// 進む方向へカメラを寄せる
function LOOK(x,y){return y<560?50:y<985?(x>620?-74:-10):y<1540?(x>1330?0:64):y<2060?-64:y<2470?64:-34}
function tick(){
 T+=1/60;if(auto){const a=auto.shift();if(a){me.tx=a[0];me.ty=a[1]}}
 const g0=me.ground,v0=me.vy,hh=head;let hv=Math.hypot(me.hvx-me.vx,me.hvy-me.vy),hx0=Math.hypot(me.hvx,me.hvy);for(let i=0;i<4;i++){step(me);if(me.hhit>0)head=5}
 if(!isFinite(me.x+me.y+me.hx+me.hy+me.vx+me.vy+me.hvx+me.hvy)){load()}
 head=Math.max(0,head-1);const at=SND?AC.currentTime:0,snow=me.y>ZY[2]
 if(SND){if(head&&!hh&&hx0>55)SND.tap(at,me.mat==='rock'&&snow?'snow':me.mat,cl(hx0/900,.25,1));if(!head&&hv>1150)SND.swing(at,cl(hv/1300,.5,1))
  if(me.ground&&!g0){if(peak<-760)SND.crash(at);else if(v0<-90)SND.land(at,cl(-v0/650,.2,1),snow)}SND.flow(at,-me.vy,me.ground?Math.abs(me.vx):0)}
 peak=me.ground?0:Math.min(peak*.98,me.vy)
 if(!done)played+=1/60
 if(me.ground&&!g0&&v0<-160){sqv+=cl(-v0/2600,0,.32)*14;if(v0<-520)shake=cl(-v0/1500,0,.7)}
 sqv+=(-sq*420-sqv*22)/60;sq=cl(sq+sqv/60,-.12,.16);swv+=((-me.vx*.00034-sway)*90-swv*9)/60;sway=cl(sway+swv/60,-.22,.22);shake*=.86
 cam.x+=(me.x+LOOK(me.x,me.y)+cl(me.vx*.1,-50,50)-cam.x)*.07;const look=me.y+70+cl(me.vy*.09,-120,30);cam.y+=(look-cam.y)*(me.vy<-500?.24:.1)
 if(!done&&me.ground&&me.x>GX+20&&me.y>TOP-12){done=1;SND&&SND.top(AC.currentTime+.1);const s=Math.floor(played);$('time').textContent=Math.floor(s/60)+'分'+s%60+'秒';setTimeout(()=>{if(done){$('top').classList.add('on');$('hint').classList.add('off')}},900)}
 if((saveT+=1)>90&&me.ground&&Math.hypot(me.vx,me.vy)<30){saveT=0;save()}
}
// 山肌は区画ごとに一度だけ描いて、使い回す
const CH=400,CS=1.5,cache=new Map,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const pathOf=(c,P)=>{c.moveTo(P[0][0],-P[0][1]);for(let i=1;i<P.length;i++)c.lineTo(P[i][0],-P[i][1]);c.closePath()}
const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const seen=new Map;function solid(i,j){const k=i+','+j;if(seen.has(k))return seen.get(k);const x0=i*CH-60,x1=x0+CH+120,y1=-j*CH+60,y0=y1-CH-120;let v=false
 for(const P of [...ROCKS,...BACKS]){if(v||inP(P,(x0+x1)/2,(y0+y1)/2)){v=true;break}for(let a=0,b=P.length-1;a<P.length;b=a++){const p=P[b],q=P[a];if(Math.max(p[0],q[0])>x0&&Math.min(p[0],q[0])<x1&&Math.max(p[1],q[1])>y0&&Math.min(p[1],q[1])<y1){v=true;break}}}seen.set(k,v);return v}
const HAZE=['#58809f','#4c7a7c','#96628a','#3d4f8c']
const EDGES=[];{let n=0;RAW.forEach((P,pi)=>{for(let i=0;i<P.length;i++){const [ax,ay]=P[i],[bx,by]=P[(i+1)%P.length],l=Math.hypot(bx-ax,by-ay),a=Math.atan2(by-ay,bx-ax);if(Math.abs(a)>.78||l<30||ay<-100)continue;const F=432*.44,st=F-24,c=Math.max(1,Math.ceil((l+10-24)/st)),sp=c>1?(l+10-F)/(c-1):0;for(let k=0;k<c;k++){const d=-4+k*sp,w=Math.min(432,(l+10)/.44);EDGES.push({x:ax+Math.cos(a)*d,y:ay+Math.sin(a)*d,a,w,u:c>1?0:(n*97)%(433-w|0||1),k:'edge'+(zoneAt(ay+10)*2+(n++%2))})}}})}
function chunk(i,j){// 左上 (i*CH, j*CH) 下向き
 const key=i+','+j;let m=cache.get(key);if(m){cache.delete(key);cache.set(key,m);return m}
 const x0=i*CH,y0=j*CH,px=Math.ceil(CH*CS)+2,view=c=>c.setTransform(CS,0,0,CS,-x0*CS,-y0*CS),raw=c=>c.setTransform(1,0,0,1,0,0),layer=()=>{const v=mk(px,px),c=v.getContext('2d');view(c);return[v,c]}
 const TS=640,tex=(c,z)=>{for(let a=Math.floor(x0/TS);a*TS<x0+CH+2;a++)for(let b=Math.floor(y0/TS);b*TS<y0+CH+2;b++)c.drawImage(I['rock'+z],a*TS,b*TS,TS+.6,TS+.6)}
 const lo=zoneAt(-(y0+CH)-90),hi=zoneAt(-y0+90),fade=(z,put)=>{const [w,g]=layer(),[o2,g2]=layer();for(let x=x0-10;x<x0+CH+20;x+=8){const o=-ZY[z-1]+Math.sin(x*.021)*26+Math.sin(x*.057+2)*15+Math.sin(x*.13)*8,G=g.createLinearGradient(0,o-55,0,o+55);G.addColorStop(0,'#000');G.addColorStop(1,'#0000');g.fillStyle=G;g.fillRect(x,y0-2,8.6,CH+6)}put(g2);raw(g2);g2.globalCompositeOperation='destination-in';g2.drawImage(w,0,0);return o2}
 const [T,t]=layer(),[Z,h]=layer();tex(t,lo);h.fillStyle=HAZE[lo];h.fillRect(x0,y0,CH+4,CH+4);for(let z=lo+1;z<=hi;z++){raw(t);t.drawImage(fade(z,g=>tex(g,z)),0,0);view(t);raw(h);h.drawImage(fade(z,g=>{g.fillStyle=HAZE[z];g.fillRect(x0-10,y0-4,CH+30,CH+10)}),0,0);view(h)}
 let c;[m,c]=layer()
 // 奥の岩：かすませる
 {const [b,g]=layer();raw(g);g.drawImage(T,0,0);g.globalAlpha=.6;g.drawImage(Z,0,0);g.globalAlpha=1;view(g);g.globalCompositeOperation='destination-in';g.beginPath();for(const P of BACKS)pathOf(g,P);g.fill();raw(c);c.drawImage(b,0,0)}
 // 手前の岩：奥ほど暗く、ふちは明るく
 const near=ROCKS.filter(P=>P.some(p=>p[0]>x0-450&&p[0]<x0+CH+450&&-p[1]>y0-450&&-p[1]<y0+CH+450)||inP(P,x0+CH/2,-y0-CH/2)),L=c=>{c.beginPath();for(const P of near)pathOf(c,P)}
 const [D,q]=layer();q.fillStyle='#1c1238';q.fillRect(x0-2,y0-2,CH+8,CH+8);q.globalCompositeOperation='destination-out';q.lineJoin='round';L(q);for(let w=560;w>40;w-=52){q.lineWidth=w;q.strokeStyle='rgba(0,0,0,.16)';q.stroke()}
 const [f,g]=layer();raw(g);g.drawImage(T,0,0);g.globalAlpha=.68;g.drawImage(D,0,0);view(g);g.lineJoin='round';L(g);for(const [w,o] of [[26,.12],[14,.16],[7,.24]]){g.lineWidth=w;g.globalAlpha=o;g.strokeStyle='#fff0cc';g.stroke()}g.globalAlpha=1
 g.globalCompositeOperation='destination-in';L(g);g.fill();raw(c);c.shadowColor='#1a0f2e99';c.shadowBlur=16;c.drawImage(f,0,0);c.shadowBlur=0;c.shadowColor='#0000';view(c);L(c);c.lineWidth=2.4;c.strokeStyle='#20122edd';c.stroke()
 for(const e of EDGES){if(e.x+240<x0||e.x-40>x0+CH||Math.abs(-e.y-y0-CH/2)>CH/2+190)continue;const m=I[e.k];c.save();c.translate(e.x,-e.y);c.rotate(-e.a);c.scale(.44,.44);c.drawImage(m,e.u,0,e.w,m.height,0,-EDGE[e.k],e.w,m.height);c.restore()}
 cache.set(key,m);if(cache.size>90)cache.delete(cache.keys().next().value);return m}
// 綱。上の端は、かすんで消える
function rope(x,y,X1,Y1,fadeTop){const l=Math.hypot(X1-x,Y1-y),a=Math.atan2(Y1-y,X1-x);X.save();X.translate(x,y);X.rotate(a);const g=X.createLinearGradient(0,0,l,0);g.addColorStop(0,fadeTop?'#4a2c1a00':'#4a2c1a');g.addColorStop(fadeTop?.6:.01,'#4a2c1a');X.lineCap='round';X.strokeStyle=g;X.lineWidth=7.5;X.beginPath();X.moveTo(0,0);X.lineTo(l,0);X.stroke();X.strokeStyle='#d9a869';X.lineWidth=2.6;for(let d=fadeTop?l*.25:3;d<l-3;d+=6.5){X.globalAlpha=fadeTop?cl((d/l-.2)*2.4,0,1):1;X.beginPath();X.moveTo(d,2.4);X.lineTo(d+4.6,-2.4);X.stroke()}X.restore();X.globalAlpha=1}
function draw(){
 const alt=cam.y-70,bg=(n,o)=>{const m=I['sky'+n],s=Math.max(W/m.width,H/m.height)*1.12;X.globalAlpha=o;X.drawImage(m,(W-m.width*s)*cl([.42,.3,.8,.84][n]+cam.x*.00002,0,1),(H-m.height*s)*cl(.92-alt/3300,0,1),m.width*s,m.height*s);X.globalAlpha=1}
 let base=0;ZY.forEach((y,n)=>{if(alt>y+130)base=n+1});bg(base,1);if(base<3){const k=cl((alt-ZY[base]+130)/260,0,1);if(k>0)bg(base+1,sm(k))}
 X.save();X.translate(W/2+(Math.random()-.5)*shake*14,H*.6+(Math.random()-.5)*shake*14);X.scale(S,S);X.translate(-cam.x,cam.y)
 const hy=H/S,hx=W/S,near=(x,y,w,h)=>x+w>cam.x-hx/2-20&&x<cam.x+hx/2+20&&y+h>cam.y-hy*.46&&y<cam.y+hy*.66
 const a0=Math.floor((cam.x-hx/2-10)/CH),a1=Math.floor((cam.x+hx/2+10)/CH),b0=Math.floor((-cam.y-hy*.62)/CH),b1=Math.floor((-cam.y+hy*.42)/CH)
 for(let i=a0;i<=a1;i++)for(let j=b0;j<=b1;j++){if(!solid(i,j))continue;X.drawImage(chunk(i,j),i*CH,j*CH,Math.ceil(CH*CS+2)/CS,Math.ceil(CH*CS+2)/CS)}
 if(near(-40,-10,220,230))X.drawImage(I.start,-60,-196,206,206)
 if(near(GX-10,TOP,280,300))X.drawImage(I.goal,GX+4,-TOP-256,262,262)
 for(const l of SOLID)if(l.art&&!(l.mv>=0)&&near(l.x-l.w/2,l.y0,l.w,l.h))X.drawImage(I[l.art],l.x-l.w/2,-l.iy,l.w,l.h)
 for(const l of MOVERS)if(near(l.px-l.rad,l.py-l.rad,l.rad*2,l.rad*2)){const a=me.m[l.mv*2];if(l.kind==='wheel'){rope(l.px-70,-l.py-425,l.px,-l.py);rope(l.px+70,-l.py-430,l.px,-l.py)}X.save();X.translate(l.px,-l.py);X.rotate(-a);if(l.kind==='rope')rope(0,l.py>1200?-24:0,0,l.len+5,l.py>1200);X.drawImage(I[l.art],-l.w/2,-l.top,l.w,l.h);X.restore()}
 const dx=me.hx-me.x,dy=me.hy-me.y-SH;X.save();X.translate(me.x,-(me.y+SH)+0);drawTakoko(X,I,Math.atan2(-dy,dx),cl(Math.hypot(dx,dy),DMIN-6,DMAX+10),sway,sq);X.restore();X.restore()
 if(alt>2250){X.fillStyle='#fff';X.globalAlpha=cl((alt-2250)/400,0,.8);for(let j=1;j<54;j++){X.beginPath();X.arc((j*83.17+Math.sin(j+T)*10)%W,(j*73.9+T*(12+j%17)+cam.y*S*.5)%H,1+j%3*.55,0,7);X.fill()}X.globalAlpha=1}
 $('m').textContent=meters(me.y)+'m';$('area').textContent=ZONES[zoneAt(me.y)]
}
const ALL=[];for(let j=1;j>=-8;j--)for(let i=-1;i<=4;i++)ALL.push([i,j])
Promise.all(NAMES.map(k=>new Promise((ok,no)=>{const m=I[k]=new Image;m.onload=()=>(m.decode?m.decode().catch(()=>{}):Promise.resolve()).then(ok);m.onerror=()=>no(k);m.src='img/'+k+'.webp'}))).then(async()=>{
 size();addEventListener('resize',size);addEventListener('pagehide',()=>me.ground&&save());load();if(document.fonts)document.fonts.load('40px "Reggae One"','登頂').catch(()=>{});
 const todo=ALL.filter(([i,j])=>solid(i,j)),n=todo.length;while(todo.length){const c=todo.shift();chunk(...c);if(todo.length%2===0){$('load').textContent='山をつくっています '+Math.round((n-todo.length)/n*100)+'%';await new Promise(r=>setTimeout(r))}}
 $('load').remove();window.ready=1
 let last=performance.now(),acc=0;const loop=n=>{requestAnimationFrame(loop);if(window.HAND)return;acc+=Math.min(.1,(n-last)/1000);last=n;while(acc>=1/60){tick();acc-=1/60}draw()};requestAnimationFrame(loop)
}).catch(k=>{console.error(k);const l=$('load');if(l)l.textContent='読み込めませんでした。開き直してみてください'})
