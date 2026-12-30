// 効果音。曲はなし。すべてその場で合成する
function makeSound(A,out){
 const N=A.createBuffer(1,A.sampleRate*2,A.sampleRate),nd=N.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1
 const master=A.createGain(),lim=A.createDynamicsCompressor();master.gain.value=.78;lim.threshold.value=-9;lim.ratio.value=8;master.connect(lim);lim.connect(out)
 const env=(t,v,d,a=.002)=>{const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(master);return g}
 const noise=(t,v,d,type,f,q=.8,f2,a)=>{const s=A.createBufferSource(),b=A.createBiquadFilter();s.buffer=N;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;s.connect(b);b.connect(env(t,v,d,a));s.start(t,Math.random()*1.5);s.stop(t+d+.1)}
 const tone=(t,v,d,f,f2)=>{const o=A.createOscillator();o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);o.connect(env(t,v,d));o.start(t);o.stop(t+d+.1)}
 const loop=(type,f,q)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=N;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b);b.connect(g);g.connect(master);s.start(0);return{b,g}}
 const wind=loop('bandpass',420,.7),slide=loop('bandpass',900,.6),last={};const wait=(k,t,s)=>{if(t-(last[k]??-9)<s)return true;last[k]=t}
 const r=()=>.92+Math.random()*.16
 return{
  // たこ焼きが当たる。素材で変わる
  tap(t,m,v){if(wait('tap',t,.09))return;v*=1.5;const p=r();noise(t,.16*v,.05,'lowpass',900*p)
   if(m==='bell'&&!wait('bell',t,2.2)){for(const [f,g,d] of [[98,.3,2.8],[196,.16,2.1],[263,.1,1.7],[417,.06,1.1]])tone(t,g*(.5+v*.5),d,f)}
   else if(m==='grill'||m==='bollard')for(const [f,g] of [[340,.13],[565,.08],[905,.045]])tone(t,g*v,.13,f*p)
   else if(m==='shrine'||m==='pine'||m==='wheel'){tone(t,.26*v,.075,310*p,220);noise(t,.14*v,.045,'bandpass',760*p,3)}
   else if(m==='snow'){noise(t,.26*v,.11,'bandpass',1500*p,.6,700);tone(t,.16*v,.06,150*p,90)}
   else{tone(t,.3*v,.07,190*p,105);noise(t,.2*v,.055,'bandpass',1250*p,1.1)}},
  // 壺が着地する。焼き物の「ゴトッ」
  land(t,v,snow){if(wait('land',t,.12))return;const p=r();tone(t,.5*v,.13,118*p,62);for(const [f,g,d] of [[262,.2,.12],[431,.11,.09],[718,.06,.06]])tone(t,g*v,d,f*p);noise(t,(snow?.3:.2)*v,snow?.16:.08,'lowpass',snow?1500:800)},
  // 高い所から落ちきった時
  crash(t){last.land=t;tone(t,.9,.55,82,34);noise(t,.55,.34,'lowpass',620,.7,160);for(const [f,g,d] of [[247,.24,.2],[402,.14,.15],[655,.08,.1]])tone(t+.004,g,d,f);for(let i=0;i<9;i++){const q=t+.16+i*.075+Math.random()*.06;noise(q,.13*(1-i/11),.04,'bandpass',900+Math.random()*1300,1.6)}},
  swing(t,v){if(wait('swing',t,1.1))return;noise(t,.05*v,.17,'bandpass',420,1.1,980,.06)},
  top(t){for(const [d,g] of [[0,.7],[.34,.7],[.6,.45],[.76,.5],[.92,1]]){tone(t+d,.75*g,.42,104,56);noise(t+d,.24*g,.07,'lowpass',700)}},
  flow(t,fall,rub){wind.g.gain.setTargetAtTime(Math.min(.34,Math.max(0,(fall-380)/1500)),t,.09);wind.b.frequency.setTargetAtTime(300+fall*.55,t,.1);slide.g.gain.setTargetAtTime(Math.min(.11,Math.max(0,(rub-35)/2600)),t,.03);slide.b.frequency.setTargetAtTime(520+rub*1.1,t,.05)}
 }}
