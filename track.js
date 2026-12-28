// 試跑的計算：賽道、行走規則、自動駕駛都和對戰平台共用（battle/field.js、battle/entry.js）
// 這裡只換單位：畫面用 mm、秒，原點在起跑位置，x 向前、z 向右
const TRACK=(()=>{const req=typeof DS==='undefined',DS0=req?require('./design.js'):DS,SK0=req?require('./stick.js'):SK,F=req?require('./battle/field.js').FIELD:FIELD,G=req?require('./battle/entry.js'):DESIGN,TAU=Math.PI*2;
const X0=F.STARTX-4,Y0=27,MAX=1200;
const K=10/F.S,pos=(X,Y)=>[(X-X0)*K,(Y0-Y)*K],cm=(x,z)=>[x/K+X0,Y0-z/K],ground=(x,z=0)=>F.height(...cm(x,z))*K;
/* 腳在世界座標的位置：機身轉 h，前方是 (cos h, -sin h) */
const place=(q,f)=>{const c=Math.cos(q.h),s=Math.sin(q.h);return[q.x+f[0]*c+f[1]*s,q.z-f[0]*s+f[1]*c];};
/* 扣掉腳下地面的高度，再找三個支撐點，斜坡和平地就用同一套規則 */
const onGround=(q,f)=>f.map(p=>[p[0],p[1],p[2]-ground(...place(q,p))]);
/* 每隻腳一圈裡離地最高的高度，取最低的那隻。ph 是左右曲柄錯開多少，pr 是右側尺寸 */
function liftOf(p,ph=Math.PI,pr=p){const o=[0,0,0,0,0,0];for(let i=0;i<180;i++){const t=-i*TAU/180,f=SK0.pts(p,pr,t,t+ph),s=f&&SK0.M.support(f);if(!s)return NaN;o.forEach((_,j)=>{const q=f[j];o[j]=Math.max(o[j],q[2]-(s.k0+s.k1*q[0]+s.k2*q[1]));});}return Math.min(...o);}
const ROUTE={hill:['爬坡近路',`${F.DEG}° 斜坡，馬達要出力`],flat:['平地遠路','彎道多，比較長']};
/* 一圈分五段：[名稱, 說明] */
const parts=r=>[['起跑','走到分岔口'],ROUTE[r],['草皮與碎石','腳抬不高會勾到，變慢'],['擋板','左彎右繞，撞到會卡住'],['減速條','最後直線，回到終點']];
const LEN={hill:F.len('hill')/100/F.S,flat:F.len('flat')/100/F.S};
/* 過了第幾段 */
const DONE=[(X,Y)=>X>150&&Y<60,(X,Y)=>Y>200&&X<180,(X,Y)=>X<62&&Y>178,(X,Y)=>Y<58&&X<70];
/* 一份設計上場前的檢查與性能。呼叫後 SK 會停在這份設計 */
function car(d){const f=G.perf({design:d,team:'',foot:'wood',plan:'mix',sync:false});return f.ok?{f,d,p:f.p,n:f.n}:{err:f.bad.join('；')};}
const Base=G.makeBot();class Bot extends Base{rnd(){return .5;}}
const start=(route='hill')=>({x:0,z:0,h:0,l:0,r:Math.PI,t:0,cmd:'S',route,hits:0,blk:'',sp:[],sum:0,end:null,bot:null,at:0,ax:0,az:0,hitT:0,hitC:''});
const stop=(q,why,ok)=>{q.end={ok:!!ok,why};q.cmd='S';q.blk='';};
/* 走一小段。q 會被改動；結束時 q.end 有原因 */
function step(c,q,dt,auto){if(q.end)return;const b=q.bot||(q.bot=new Bot({...c.f,d:{...c.f.d,plan:q.route}},0));b.human=!auto;q.t+=dt;if(q.t>MAX)return stop(q,`超過 ${MAX/60} 分鐘。`);
if(auto){b.drive();q.cmd=b.cmd.slice(-1);}else b.play(q.cmd);b.go(dt,[]);if(b.fail)return stop(q,'斜坡爬不上去。');
const[x,z]=pos(b.x,b.y),was=q.blk;q.sum+=Math.hypot(x-q.x,z-q.z);Object.assign(q,{x,z,h:b.h,l:b.tL,r:b.tR});
/* 被什麼擋住：擋板、護欄，或是賽道邊線 */const s=b.cmd==='B'?-4:4;/* 機身會前後晃，擋住後 1 秒內都算還卡著 */if(b.hit){q.blk=auto||F.inLane(b.x+s*Math.cos(b.h),b.y+s*Math.sin(b.h))?'bar':'edge';q.hitT=q.t;q.hitC=q.cmd;}else if(q.t-q.hitT>1||q.cmd!==q.hitC)q.blk='';if(q.blk&&!was)q.hits++;
if(q.sp.length<4&&DONE[q.sp.length](b.x,b.y))q.sp.push(q.t);
if(auto&&q.t-q.at>60){if(Math.hypot(x-q.ax,z-q.az)<60&&q.at)return stop(q,'一直在原地打轉，前進不了。');q.at=q.t;q.ax=x;q.az=z;}
if(b.laps.length){while(q.sp.length<5)q.sp.push(q.t);stop(q,'完成',1);}}
/* 直接算完整趟，用來比較不同設計 */
function run(d,route='hill',dt=.05){const c=car(d);if(c.err)return{err:c.err};const q=start(route),path=[];let n=0;while(!q.end){step(c,q,dt,1);if(n++%20===0)path.push([q.x,q.z]);}return{car:c,q,path,ok:q.end.ok,why:q.end.why,time:q.t,route};}
return{liftOf,parts,ROUTE,LEN,MAX,pos,cm,ground,place,onGround,car,start,step,run};})();
if(typeof module!=='undefined')module.exports=TRACK;
