// 參賽設計：讀模擬頁匯出的設計檔，算上場檢查與性能，產生會走的機器人
const DESIGN=(()=>{const req=typeof DS==='undefined',DS_=req?require('../design.js'):DS,SK_=req?require('../stick.js'):SK,F=req?require('./field.js').FIELD:FIELD,{M,feet,pts,cycle,gap}=SK_;
/* 摩擦、碎石與打滑的係數是假設值。[名稱, 摩擦, 重量 g] */
const FOOT={wood:['木頭直接著地',.35,0],band:['纏橡皮筋',.6,3],pad:['貼止滑墊',.8,6]},PLAN={hill:'每圈爬坡',flat:'每圈平地',mix:'爬不上就改平地'};
const use=q=>SK_.set(q.d.design),TQ=80,RPM=55;
/* 上場資料：設計一律重新檢查，其他欄位只收認得的 */
const clean=o=>{if(!o||typeof o!=='object')throw new Error('這不是六足設計檔。');const u=DS_.unpack(JSON.stringify({app:'hexapod',design:o.design}));if(u.err)throw new Error(u.err);/* 測試紀錄用不到，不留在共用電腦 */u.d.log=[];u.d.done=[];u.d.meas={};return{design:u.d,note:u.note,team:String(o.team??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,10)||'未命名',foot:Object.hasOwn(FOOT,o.foot)?o.foot:'wood',plan:Object.hasOwn(PLAN,o.plan)?o.plan:'mix',sync:o.sync===true};};
/* 讀設計檔。檔案裡沒有隊名，用檔名當隊名 */
const parse=(t,name='')=>{const u=DS_.unpack(String(t));if(u.err)throw new Error(u.err);return{...clean({design:u.d,team:name}),note:u.note};};
const NM={esp:'ESP32',drv:'L298N',bat:'馬達電池',b2:'ESP32 電池',bb:'麵包板'};
const perf=e=>{const d=e.design,bad=[],warn=[],no=(...b)=>({d:e,ok:false,bad:b,warn}),miss=DS_.missing(d);if(miss.length)return no('還沒決定：'+miss.join('、'));const lay=DS_.layout(d);if(lay.bad.size||lay.edge)return no(lay.msg[0].replace(/。$/,''));if(lay.wait.length)return no('還沒放到底板上：'+lay.wait.map(i=>NM[i]).join('、'));if(DS_.why(d))return no(DS_.why(d));
SK_.set(d);const p=DS_.P(d),n=d.n,[,mu,fm]=FOOT[e.foot],load=fm+(e.sync?8:0),c=cycle(p,p,n,load);if(!c)return no('連桿會卡死，轉不了一圈');if(c.belly>SK_.DRAG)return no('腳撐不住，機身會拖地');const m=SK_.mass(n,load),fy=Array.from({length:360},(_,i)=>SK_.side(p,i*Math.PI/180).fm[1]),lift=Math.max(...fy)-Math.min(...fy),g=gap(p),step=Math.abs(c.x),vf=SK_.vf();if(g<0)bad.push('腳會互相撞到');if(c.sf<1)bad.push('腳會斷');if(step<15)bad.push('幾乎走不動');
const u0=c.use*(.7+.6*mu);if(u0>=.95)bad.push('馬達推不動');const slope=deg=>{const r=deg*Math.PI/180,k=Math.tan(r)/(.75*mu),u=u0+m/1000*9.81*Math.sin(r)*(step/6.283)/.5/2/TQ/vf;return k>=1||u>=.95?0:1-.6*k*k;};let max=0;for(let a=1;a<=35;a++)if(slope(a)>0)max=a;
/* 有的連桿組合馬達正轉會倒著走，把馬達線對調就好 */
return{d:e,p,n,ok:!bad.length,bad,warn,m,use:u0,rpm:RPM*vf,tqMax:TQ*vf,sgn:c.x<0?-1:1,step,tilt:c.tilt,sf:c.sf,lift,v:step/10*RPM*vf*(1-u0)/60,max,slope,rock:Math.max(.3,Math.min(.95,.7*lift/16)),rad:(d.W/2+20)/10*F.S};};
/* 依設計行走的機器人 */
const makeBot=()=>class extends F.Bot{constructor(f,wait,seed=1){super(wait);this.q=f;this.rad=f.rad;this.sd=seed*7919%2147483647||1;this.rst();}
rnd(){return(this.sd=this.sd*16807%2147483647)/2147483647;}
rst(){this.reset();use(this.q);this.f=pts(this.q.p,this.q.p,0,Math.PI);this.sup=M.support(this.f);this.stop=0;this.stall=0;this.ban=0;this.fail=null;this.fails=0;this.form=1;this.prev='S';this.home=0;this.bt=0;this.tt=0;this.th=0;this.nudge=0;}
/* 左右腳剛好對到轉不動的相位時，只動一側把腳錯開，像駕駛會做的修正 */
drive(){if(this.nudge>0)return;const p=this.q.d.plan,n=this.laps.length;if(this.nl!==n){this.nl=n;this.force=null;this.form=.97+this.rnd()*.06;}this.auto(this.force||(p==='flat'?'flat':p==='mix'&&this.ban?'flat':'hill'));this.unstick(6,this.turning);}
unstick(t,on){if(!on){this.tt=this.t;this.th=this.h;return false;}if(this.t-this.tt<=t)return false;const slow=Math.abs(this.h-this.th)<.12;this.tt=this.t;this.th=this.h;if(slow){this.nudge=.5;this.cmd=this.cmd==='L'?'NL':'NR';}return slow;}
/* 玩家操控。賽道邊線像圍牆，玩家和電腦都一樣，不能抄捷徑 */
play(c){if(this.nudge>0){if(c!=='S')return;this.nudge=0;}const same=c===this.cmd&&(c==='L'||c==='R');if(!same)this.unstick(5,false);else if(this.unstick(5,true))return;this.cmd=c;}
go(dt,others){const px=this.x;this.t+=dt;if(this.t<0)return;if(this.nudge>0)this.nudge-=dt;if(this.stop>0){this.stop-=dt;return;}const Q=this.q,p=Q.p;use(Q);if(Q.d.sync&&this.cmd==='F'&&this.prev!=='F')this.home=.8;this.prev=this.cmd;if(this.home>0){this.home-=dt;if(this.home<=0){this.tR=this.tL+Math.PI;this.f=pts(p,p,this.tL,this.tR);this.sup=M.support(this.f)||this.sup;}return;}
const D={F:[1,1],B:[-1,-1],L:[-1,1],R:[1,-1],NL:[0,1],NR:[1,0],S:[0,0]}[this.cmd],c=Math.cos(this.h),s=Math.sin(this.h),onH=Math.abs(this.x-170)<20&&this.y>F.HILL.y0-4&&this.y<F.HILL.y1,zf=F.height(this.x+5*F.S*c,this.y+5*F.S*s),zb=F.height(this.x-5*F.S*c,this.y-5*F.S*s),g=onH?Math.atan2(zf-zb,10*F.S):0;const Z=this.zip||0;let k=this.form*(Z||1),u=Q.use;if(Z){if(F.onBoost(this.x,this.y))this.bt=1.6;else if(this.bt>0)this.bt-=dt;if(this.bt>0&&this.cmd==='F')k*=ZIP.boost;}
const gd=(this.cmd==='B'?-g:g)*(Z?F.def.grade||1:1);if(gd>.02){const deg=Math.min(F.DEG*(Z?F.def.grade||1:1),gd*57.3);k*=Q.slope(deg);u+=Q.m/1000*9.81*Math.sin(gd)*(Q.step/6.283)/.5/2/Q.tqMax;}else if(F.height(this.x,this.y)===F.GH)k*=Z?Q.rock*ZIP.slow:Q.rock;
if(onH&&k<.02&&(D[0]||D[1])){this.stall+=dt;if(this.stall>6){this.stall=0;this.fail=this.human?'爬不上去':'爬坡失敗，改走平地';this.fails++;this.ban=1;this.force='flat';this.r=null;this.via=this.low=0;this.x=170;this.y=27;this.h=0;this.stop=5;this.turning=false;return;}}else if(!onH||D[0]||D[1])this.stall=0;
const w=Q.rpm*(Z?ZIP.rpm:1)*Math.max(.05,1-u)*6.283/60,n=Math.max(1,Math.ceil(w*dt/.03));this.hit=false;for(let j=0;j<n;j++){if(!D[0]&&!D[1])break;this.tL-=Q.sgn*D[0]*w*dt/n;this.tR-=Q.sgn*D[1]*w*dt/n;const f1=pts(p,p,this.tL,this.tR),sp=M.support(this.f);if(sp&&f1){const m=M.move(this.f,f1,sp),C=Math.cos(this.h),S=Math.sin(this.h),mx=m.x*k/10*F.S,mz=m.z*k/10*F.S,nx=this.x+mx*C+mz*S,ny=this.y+mx*S-mz*C;if(this.free(nx,ny,others)&&(F.inLane(nx,ny)||!F.inLane(this.x,this.y))){this.x=nx;this.y=ny;}else this.hit=true;this.h+=m.o*(Z?ZIP.turn:1);}this.f=f1;}this.sup=M.support(this.f)||this.sup;
F.gate(this,px);if(this.cp===2&&this.y<55&&this.x>=F.STARTX){this.laps.push(this.t-this.mark);this.mark=this.t;this.cp=0;}}};
/* 遊戲感：腳步加快、步伐放大，設計之間的差距也放大。只用在對戰，和實體不同 */
const ZIP={rpm:2.5,step:2.1,turn:1.25,boost:2.6,slow:.55},zip=f=>ZIP.step*Math.max(.85,Math.min(1.15,Math.pow(f.v/1.9,.15))),stars=f=>[f.v/.75,f.max/6].map(v=>Math.max(1,Math.min(5,Math.round(v))));
/* 沒有交設計時的示範隊 */
const demo=(team,x={},o={})=>({design:{...DS_.FULL,...x},team,foot:'wood',plan:'mix',sync:false,...o}),DEF=[demo('示範一隊'),demo('示範二隊',{},{foot:'pad',sync:true}),demo('示範三隊',{},{foot:'band',plan:'flat'})];
const lap=(f,plan)=>{const B=makeBot(),b=new B({...f,d:{...f.d,plan}},0,3);while(b.laps.length<1&&b.t<1500){b.drive();b.go(.06,[]);if(b.fails)return{t:null,fail:true};}return{t:b.laps[0]??null};};
return{FOOT,PLAN,DEF,zip,stars,use,clean,parse,perf,makeBot,lap};})();
if(typeof module!=='undefined')module.exports=DESIGN;
