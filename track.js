// 賽道：地形、行走規則、自動駕駛。單位 mm、秒。只做計算，不碰畫面
const TRACK=(()=>{const DS0=typeof DS!=='undefined'?DS:require('./design.js'),SK0=typeof SK!=='undefined'?SK:require('./stick.js'),TAU=Math.PI*2;
/* 環形賽道，逆時針繞一圈：兩條直線加兩個半圓。s 是沿中心線走了多遠，d 是偏右多少。
   第一條直線放門檻 sill 和斜坡 ramp，第二條直線放兩根樁 cones */
const C={str:1200,R:400,half:250,sill:{x:350,w:20,h:4},ramp:{x:600,up:200,flat:100,down:200,h:35},cones:[[850,-800],[350,-800]],rod:20,max:900},ARC=Math.PI*C.R,LEN=2*C.str+2*ARC,SB=C.str+ARC;
const SLOPE=Math.atan(C.ramp.h/C.ramp.up),RX=[C.ramp.x,C.ramp.x+C.ramp.up,C.ramp.x+C.ramp.up+C.ramp.flat,C.ramp.x+C.ramp.up+C.ramp.flat+C.ramp.down],CS=C.cones.map(([x])=>SB+C.str-x),SIDE=[-1,1];
const PARTS=[['起跑','平地直線',0,C.sill.x-60],['門檻',`高 ${C.sill.h} mm，每隻腳都要抬得比它高`,C.sill.x-60,C.ramp.x-60],['斜坡',`高 ${C.ramp.h/10} 公分，約 ${Math.round(SLOPE*180/Math.PI)}°，馬達要出力`,C.ramp.x-60,RX[3]],['第一彎','左轉半圈',RX[3],SB],['繞樁','先走左邊，再走右邊。撞到會卡住',SB,SB+C.str],['最後一彎','左轉半圈，回到終點線',SB+C.str,LEN]];
/* 世界座標和沿線座標互換 */
const pos=(s,d=0)=>{s=(s%LEN+LEN)%LEN;const r=C.R+d;if(s<C.str)return[s,d];if(s<SB){const t=(s-C.str)/C.R;return[C.str+Math.sin(t)*r,-C.R+Math.cos(t)*r];}if(s<SB+C.str)return[C.str-(s-SB),-2*C.R-d];const t=(s-SB-C.str)/C.R;return[-Math.sin(t)*r,-C.R-Math.cos(t)*r];};
const dirAt=s=>{s=(s%LEN+LEN)%LEN;return s<C.str?0:s<SB?(s-C.str)/C.R:s<SB+C.str?Math.PI:Math.PI+(s-SB-C.str)/C.R;};
const along=(x,z)=>{if(x>=0&&x<=C.str)return z>-C.R?[x,z]:[SB+C.str-x,-z-2*C.R];const l=x>C.str,X=l?x-C.str:-x,Z=l?z+C.R:-z-C.R;return[(l?C.str:SB+C.str)+C.R*Math.atan2(X,Z),Math.hypot(X,Z)-C.R];};
const ground=(x,z=0)=>z<-C.R?0:x>=C.sill.x&&x<=C.sill.x+C.sill.w?C.sill.h:x<=RX[0]||x>=RX[3]?0:x<RX[1]?(x-RX[0])/C.ramp.up*C.ramp.h:x<=RX[2]?C.ramp.h:(RX[3]-x)/C.ramp.down*C.ramp.h;
/* 腳在世界座標的位置：機身轉 h，前方是 (cos h, -sin h) */
const place=(q,f)=>{const c=Math.cos(q.h),s=Math.sin(q.h);return[q.x+f[0]*c+f[1]*s,q.z-f[0]*s+f[1]*c];};
/* 扣掉腳下地面的高度，再找三個支撐點，斜坡和平地就用同一套規則 */
const onGround=(q,f)=>f.map(p=>[p[0],p[1],p[2]-ground(...place(q,p))]);
/* 每隻腳一圈裡離地最高的高度，取最低的那隻。ph 是左右曲柄錯開多少，pr 是右側尺寸 */
function liftOf(p,ph=Math.PI,pr=p){const o=[0,0,0,0,0,0];for(let i=0;i<180;i++){const t=-i*TAU/180,f=SK0.feet(p,pr,t,t+ph),s=f&&SK0.M.support(f);if(!s)return NaN;f.forEach((q,j)=>o[j]=Math.max(o[j],q[2]-(s.k0+s.k1*q[0]+s.k2*q[1])));}return Math.min(...o);}
/* 一份設計上場前的檢查與性能。呼叫後 SK 會停在這份設計 */
function car(d){const miss=DS0.missing(d);if(miss.length)return{err:'還沒決定：'+miss.join('、')};const lay=DS0.layout(d);if(lay.bad.size)return{err:lay.msg[0].replace(/。$/,'')};if(lay.wait.length)return{err:'還沒放到底板上：'+lay.wait.map(i=>({esp:'ESP32',drv:'L298N',bat:'電池盒'})[i]).join('、')};SK0.set(d);const p=DS0.P(d),n=d.n||1,ok=DS0.cond(d).every(c=>c.ok),cy=ok?SK0.cycle(p,p,n,0):null;
if(!cy)return{err:'連桿卡死，不能上場'};if(SK0.gap(p)<0)return{err:'中腳會撞到前後腳，不能上場'};if(cy.sf<1)return{err:'腳會斷，不能上場'};if(cy.use>=1)return{err:'馬達推不動，不能上場'};
const lift=liftOf(p);
/* 上坡多出的力：每前進一步要把機身抬高，曲柄出力不平均取 1.6 倍 */
const R=DS0.legS(d).w/2,b=DS0.bat(d),belly=cy.low+R+Math.min(-11,b&&d.at==='under'?25-b.w:-11),climb=cy.W*Math.sin(SLOPE)*Math.abs(cy.x)/TAU*1.6/.5/2/(80*SK0.vf());
/* 自動駕駛用的表：直走一圈時機身左右擺多少（wob），從第 i 格開始原地轉半圈會轉多少（tab） */
const M=SK0.M,go=(l,a,b,n)=>{let h=0,r=l+Math.PI,o=[0],f0=SK0.feet(p,p,l,r);for(let i=0;i<n;i++){const s=M.support(f0);if(!s){o.push(h);continue;}l-=a*Math.PI/K;r-=b*Math.PI/K;const f1=SK0.feet(p,p,l,r);h+=M.move(f0,f1,s).o;o.push(h);f0=f1;}return o;},K=36,w0=go(0,1,1,2*K),drift=w0[2*K],wob=w0.slice(0,2*K).map((v,i)=>v-drift*i/(2*K)),mean=wob.reduce((a,b)=>a+b)/wob.length;
const tab={L:[],R:[]};for(let i=0;i<2*K;i+=2){const l=-i*Math.PI/K;tab.L.push(go(l,-1,1,K)[K]);tab.R.push(go(l,1,-1,K)[K]);}
return{wob:wob.map(v=>v-mean),tab,K,d,p,n,cy,lift,belly,use:cy.use,climb,vf:SK0.vf(),hx:d.T/2,hz:d.W/2+20};}
const start=()=>({x:0,z:0,h:0,l:0,r:Math.PI,s:0,d:0,t:0,cmd:'S',hits:0,blk:false,side:[null,null],sp:[],sum:0,end:null,left:0,look:null,back:0,best:0,bt:0});
const DRV={F:[1,1],B:[-1,-1],L:[-1,1],R:[1,-1],S:[0,0]};
/* 看機器人實際往哪邊走，不看前側朝哪邊：倒退上坡也算上坡，停止和原地轉彎不算 */
const uphill=(c,q)=>{const v=(q.cmd==='F'?1:q.cmd==='B'?-1:0)*Math.sign(c.cy.x)*Math.cos(q.h);return!(q.z<-C.R)&&(q.x>RX[0]-20&&q.x<RX[1]&&v>.3||q.x>RX[2]&&q.x<RX[3]+20&&v<-.3);};
/* 機身的長方形離最近的樁多遠 */
const near=(c,x,z,h)=>{const u=Math.cos(h),v=Math.sin(h);return Math.min(...C.cones.map(([a,b])=>{const dx=a-x,dz=b-z,fx=dx*u-dz*v,fz=dx*v+dz*u;return Math.hypot(Math.max(0,Math.abs(fx)-c.hx),Math.max(0,Math.abs(fz)-c.hz));}));};
/* 走一小段。q 會被改動；結束時 q.end 有原因 */
function step(c,q,dt,auto){if(q.end)return;q.t+=dt;if(q.t>C.max)return stop(q,`超過 ${C.max/60} 分鐘。`,0);const[a,b]=DRV[q.cmd],use=c.use+(uphill(c,q)?c.climb:0);if(use>=1)return stop(q,'斜坡爬不上去，馬達推不動。',0);const w=55*c.vf*(1-use)*TAU/60;if(!a&&!b)return;
let A=w*dt;if(q.left>0){A=Math.min(A,q.left);q.left-=A;if(q.left<1e-9){q.left=0;q.look=null;}}const k=Math.max(1,Math.ceil(A/.04)),h=A/k;let f0=SK0.feet(c.p,c.p,q.l,q.r),blk=false;
for(let i=0;i<k;i++){const s=SK0.M.support(onGround(q,f0));if(!s)return stop(q,'站不穩，翻倒了。',0);q.l-=a*h;q.r-=b*h;const f1=SK0.feet(c.p,c.p,q.l,q.r),m=SK0.M.move(f0,f1,s),C0=Math.cos(q.h),S0=Math.sin(q.h);let dx=m.x*C0+m.z*S0,dz=-m.x*S0+m.z*C0,o=m.o;
/* 樁是固定的：會更靠近就推不過去，腳在原地打滑；可以退、可以往外轉 */const n0=near(c,q.x,q.z,q.h);if(n0<C.rod+40){const hit=(X,Z,H)=>{const n=near(c,X,Z,H);return n<C.rod&&n<n0;};if(hit(q.x+dx,q.z+dz,q.h+o)){blk=true;if(hit(q.x+dx,q.z+dz,q.h)){dx=dz=0;}if(hit(q.x+dx,q.z+dz,q.h+o))o=0;}}
q.x+=dx;q.z+=dz;q.h+=o;q.sum+=Math.hypot(dx,dz);f0=f1;}
if(blk&&!q.blk)q.hits++;q.blk=blk;
const front=Math.max(...f0.map(p=>{const g=place(q,p);return g[1]>-C.R?g[0]:-1e9;})),need=C.sill.h+1;
if(q.z>-C.R&&front>=C.sill.x&&q.x<C.sill.x+C.sill.w&&(c.lift<need||c.belly<need))return stop(q,c.lift<need?`腳最少只抬 ${c.lift.toFixed(0)} mm，被門檻卡住。`:'底部太低，被門檻卡住。',0);
/* 沿線走了多遠：跨過終點線時接著累加 */const[s1,d1]=along(q.x,q.z);let ds=s1-((q.s%LEN)+LEN)%LEN;if(ds>LEN/2)ds-=LEN;if(ds<-LEN/2)ds+=LEN;const s0=q.s;q.s+=ds;q.d=d1;
if(Math.abs(d1)>C.half)return stop(q,'走出賽道了。',0);if(q.s<-200)return stop(q,'往後走，離開起點了。',0);
/* 經過樁的那一刻在哪一邊。走錯可以退回去重繞，以最後一次往前經過為準 */CS.forEach((x,i)=>{if(s0<x&&q.s>=x)q.side[i]=d1<0?-1:1;else if(s0>=x&&q.s<x)q.side[i]=null;});
if(q.s>q.best+20){q.best=q.s;q.bt=q.t;}else if(auto&&q.t-q.bt>45)return stop(q,q.hits&&Math.abs(q.s-SB-C.str/2)<C.str/2?'被樁擋住，繞不過去。':q.s>RX[0]-60&&q.s<RX[3]?'在斜坡上一直打滑，上不去。':'一直原地打轉，前進不了。',0);
PARTS.forEach((p,i)=>{if(q.sp[i]==null&&q.s>=p[3])q.sp[i]=q.t;});
if(q.s>=LEN){const m=missed(q);return stop(q,m?'沒有照順序繞樁。':'完成',m?0:1);}}
/* 第一根樁走左邊，第二根走右邊 */
const missed=q=>q.side.some((v,i)=>v!==SIDE[i]);
const stop=(q,why,ok)=>{q.end={ok:!!ok,why};q.cmd='S';};
const score=q=>q.t;
/* 自動駕駛：每走四分之一圈看一次方向。原地轉一次就是整數個半圈，轉完左右腳剛好又錯開半圈；轉了會更準才轉 */
const ease=(a,b,t)=>a+(b-a)*(1-Math.cos(Math.PI*Math.max(0,Math.min(1,t))))/2,lane=(s,c)=>{/* 機體越大，繞得越開 */const[p,q]=CS,O=c?Math.min(210,Math.max(165,Math.hypot(c.hx,c.hz)+75)):165;return s<p?ease(0,-O,(s-SB+100)/(p-SB+60)):s<q?ease(-O,O,(s-p)/(q-p)):ease(O,0,(s-q)/330);};
const off=q=>{const d=((q.r-q.l-Math.PI)%TAU+TAU)%TAU;return Math.min(d,TAU-d);};
function pilot(c,q){if(q.end)return'S';const K=c.K,fw=c.cy.x>=0?'F':'B';/* 被樁擋住：先退兩圈，再重新找路 */if(q.blk&&!q.back){q.back=1;q.left=4*Math.PI;q.look=null;return q.cmd=fw==='F'?'B':'F';}if(q.left>0)return q.cmd;q.back=0;const idx=l=>((Math.round(-l*K/Math.PI)%(2*K))+2*K)%(2*K);if(q.look!=null&&Math.abs(q.l-q.look)<Math.PI/2)return q.cmd='F';q.look=q.l;
const s=q.s+(q.s<RX[3]-150?420:200),[x,z]=pos(s,lane(s,c)),w=c.wob[idx(q.l)],e0=Math.atan2(-(z-q.z),x-q.x)-(q.h-w),e=Math.atan2(Math.sin(e0),Math.cos(e0));let best=[Math.abs(e)-.13,'F',0];
for(const k of['L','R']){let l=q.l,h=0;for(let n=1;n<=9;n++){h+=c.tab[k][Math.round(idx(l)/2)%K];l+=(k==='L'?1:-1)*Math.PI;const r=Math.abs(e-h+c.wob[idx(l)]-w)+n*.004;if(r<best[0])best=[r,k,n];}}
q.left=best[2]*Math.PI;return q.cmd=best[1];}
/* 直接算完整趟，用來比較不同設計 */
function run(d,dt=.02){const c=car(d);if(c.err)return{err:c.err};const q=start(),path=[];let n=0;while(!q.end){pilot(c,q);step(c,q,dt,1);if(n++%10===0)path.push([q.x,q.z]);}return{car:c,q,path,ok:q.end.ok,why:q.end.why,time:score(q)};}
return{liftOf,C,LEN,SB,CS,RX,SLOPE,PARTS,pos,dirAt,along,ground,place,onGround,near,car,start,step,pilot,run,score,off,lane,uphill,DRV};})();
if(typeof module!=='undefined')module.exports=TRACK;
