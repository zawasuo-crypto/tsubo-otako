// タココの組み立て。元の部品と支点（rig.js 原本）に、棒の出し入れ・左右の持ち替え・後ろ髪の揺れを足したもの
const PARTS='hair body pot upperLeft upperRight foreLeft foreRight handLeft handRight stick'.split(' '),RS=.09
function drawTakoko(c,I,ang,D,sway,sq){// 原点＝棒の支点。Dは支点からたこ焼きまで（画面の単位）
 const cos=Math.cos(ang),sin=Math.sin(ang),off=D/RS-1125.6,cy=126,flip=cos<0?-1:1
 const place=(k,x,y,px,py,sx,sy=sx,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);if(k.startsWith('upper')){c.beginPath();c.rect(-200,-100,400,511);c.clip()}c.drawImage(I[k],-px,-py);c.restore()}
 c.save();c.translate(0,996*RS);c.scale(RS*(1+sq*.5),RS*(1-sq));c.translate(0,-1122)
 const pot=()=>place('pot',0,281,228,0,1.85),q=Math.max(-1,Math.min(1,cos*3.2)),hc=Math.max(-30,Math.min(46,off*.25+20))
 const arms=[-1,1].map(side=>{const k=side<0?'Left':'Right',d=hc+side*(70+82*Math.abs(q))*(q<0?-1:1),x=d*cos,y=cy+d*sin,s=side*123,dx=x-s,dy=y,z=232,R=Math.hypot(dx,dy,z),L=312,ux=dx/R,uy=dy/R,uz=z/R,dot=side*1.05*ux+uy,ex=side*1.05-dot*ux,ey=1-dot*uy,ez=-dot*uz,h=Math.sqrt(Math.max(0,L*L-R*R/4))/Math.hypot(ex,ey,ez);return{s,k,x,y,a:s+dx/2+h*ex,b:dy/2+h*ey,side}})
 place('hair',0,-470,239,0,2.08,2.05,sway);pot()
 for(const {s,k,a,b,side} of arms)place('upper'+k,s,0,side<0?130:92,67,.91,(Math.hypot(a-s,b)+25)/410,Math.atan2(s-a,b))
 place('body',0,-592,214,0,1);c.save();c.beginPath();c.rect(-480,374,960,850);c.clip();pot();c.restore()
 for(const {k,x,y,a,b} of arms)place('fore'+k,a,b,125,56,.83,(Math.hypot(x-a,y-b)+8)/350,Math.atan2(a-x,y-b))
 place('stick',off*cos,cy+off*sin,445,259,.76,.76*flip,ang)
 for(const {k,x,y} of arms)place('hand'+k,x,y,95,88,.78,.78*flip,ang)
 c.restore()
}
