// 六足競賽賽道 180 × 120 公分。程式裡 1 單位＝0.5 公分（S＝每公分幾單位），原點左下角，x 向右、y 向上，逆時針行進
// 三隊對戰用加寬版：圖形不變，1 公分只算 1.35 單位，等於場地放大成 267 × 178 公分、車道 40 公分，機器人才有空間超車
const WIDE=1.35;/* 碎石 g、草皮 gt 都在上方直線，每圈必經，數字是 x 的範圍 */
const TRACKS=[{name:'標準賽道',note:'8° 坡，三道擋板',deg:8,h:8.4,/* 坡面一面 30 公分，比機器人長，整台才會真的在坡上；平台縮成 5 公分才放得進兩條橫道中間 */top:10,bars:true,side:true,g:[70,104],gt:[112,146]},
{name:'山路賽道',note:'16° 陡坡，碎石區加長',deg:16,h:12,bars:true,side:false,g:[64,106],gt:[112,150],far:[[170,27],[205,27],[240,30],[285,27],[325,36],[333,68],[300,88],[264,100],[252,120],[264,140],[300,152],[333,172],[325,204],[285,213],[240,210],[205,213],[170,213]]},
{name:'曲流賽道',note:'5° 緩坡，沒有擋板，彎道最多',deg:5,h:3.7,bars:false,side:false,g:[76,96],gt:[104,150],far:[[170,27],[205,27],[232,48],[262,48],[290,27],[325,36],[333,72],[304,96],[304,144],[333,168],[325,204],[290,213],[262,192],[232,192],[205,213],[170,213]]},
/* 遊戲賽道：坡度、碎石、加速帶都放大，和實體不同。grade＝爬坡時把坡度打幾折計算，boost＝加速帶放在哪一段的幾成處 */
{name:'火山賽道',note:'高 12 公分的 26° 大坡，三條加速帶',fun:true,deg:26,h:24,grade:.5,bars:true,side:true,g:[70,104],gt:[112,146],boost:[['far',.16],['far',.5],['far',.86]],col:{out:'#4a1f1b',hill:'#c8623a',far:'#f7d9c4'}},
{name:'冰原賽道',note:'14° 坡，沒有擋板，彎道最多，五條加速帶',fun:true,deg:14,h:12.5,grade:.8,bars:false,side:false,g:[76,96],gt:[104,150],boost:[['far',.12],['far',.4],['far',.64],['far',.9],['left',.5]],col:{out:'#1c4f73',hill:'#8fc6e0',far:'#dff3ff'},far:[[170,27],[205,27],[232,48],[262,48],[290,27],[325,36],[333,72],[304,96],[304,144],[333,168],[325,204],[290,213],[262,192],[232,192],[205,213],[170,213]]},
{name:'亂石谷',note:'32° 陡坡，碎石區最長，兩條加速帶',fun:true,deg:32,h:27,grade:.5,bars:true,side:true,g:[62,116],gt:[122,150],boost:[['far',.3],['far',.75]],col:{out:'#4b4232',hill:'#b08a55',far:'#efe6d2'},far:[[170,27],[205,27],[240,30],[285,27],[325,36],[333,68],[300,88],[264,100],[252,120],[264,140],[300,152],[333,172],[325,204],[285,213],[240,210],[205,213],[170,213]]}];
/* 網頁用共用的全域物件，node 測試用 require */const DSG=()=>DS,SKG=()=>SK;
const makeField=(def,S=2)=>{const DS=typeof window!=='undefined'||typeof require==='undefined'?DSG():require('../design.js'),SK=typeof window!=='undefined'||typeof require==='undefined'?SKG():require('../stick.js'),{M,feet}=SK,D0=DS.FULL,P=DS.P(D0),W=360,H=240,LANE=54,GH=.6*S,DEG=def.deg;
const HILL={x:170,w:LANE,h:def.h,top:def.top||30,yc:120};HILL.run=HILL.h/Math.tan(DEG*Math.PI/180);HILL.y0=HILL.yc-HILL.top/2-HILL.run;HILL.y1=HILL.yc+HILL.top/2+HILL.run;
// 中心線控制點；ctl 為曲線通過的點
const FAR_=def.far||[[170,27],[205,27],[236,44],[268,27],[308,27],[333,52],[330,82],[284,103],[284,137],[330,158],[333,188],[308,213],[268,213],[236,196],[205,213],[170,213]];
const TOP_=[[170,213],[146,211],[122,194],[98,190],[74,205],[36,205]],BOT_=[[36,35],[62,27],[110,27],[170,27]];
const cat=(p,n=30)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)]);}}o.push(p[p.length-1]);return o;};
const LINE={far:cat(FAR_),hill:[[170,27],[170,213]],top:cat(TOP_),left:[[36,205],[36,35]],bot:cat(BOT_)},WID={far:LANE,hill:LANE,top:LANE,left:72,bot:LANE};
const seg=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-t*u,y-a[1]-t*v);};
const dist=(p,x,y)=>{let m=1e9;for(let i=1;i<p.length;i++)m=Math.min(m,seg(x,y,p[i-1],p[i]));return m;};
const inLane=(x,y)=>Object.keys(LINE).some(k=>dist(LINE[k],x,y)<=WID[k]/2);
// 擋板、減速條、碎石
const BAR=def.bars?[[4,170.5,30,173.5],[42,118.5,68,121.5],[4,66.5,30,69.5]]:[],[G0,G1]=def.g,BUMP=[72,82,92],STARTX=112;
const GRAVEL=[{line:LINE.top.filter(q=>q[0]<=G1&&q[0]>=G0),w:LANE,full:true},...(def.side?[{line:[[271,104],[271,136]],w:16,full:false}]:[])];
/* 草皮：短草地墊，只在上方直線 */const GRASS=def.gt?[{line:LINE.top.filter(q=>q[0]<=def.gt[1]&&q[0]>=def.gt[0]),w:LANE}]:[],onGrass=(x,y)=>GRASS.some(g=>x>=def.gt[0]&&x<=def.gt[1]&&dist(g.line,x,y)<g.w/2);
const SX0=HILL.x-HILL.w/2,SX1=HILL.x+HILL.w/2,SIDE=[[SX0-.9,HILL.y0,SX0,HILL.y1],[SX1,HILL.y0,SX1+.9,HILL.y1]];
const onGravel=(x,y)=>GRAVEL.some(g=>dist(g.line,x,y)<g.w/2&&(!g.full||x<=G1&&x>=G0));
const height=(x,y)=>{if(onGravel(x,y))return GH;if(Math.abs(x-HILL.x)>HILL.w/2+.1)return 0;const d=Math.min(y-HILL.y0,HILL.y1-y);return Math.max(0,Math.min(HILL.h,d*HILL.h/HILL.run));};
// 自動駕駛路線：把曲線化簡成折線
const rdp=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p[p.length-1];let k=0,m=0;for(let i=1;i<p.length-1;i++){const d=seg(p[i][0],p[i][1],a,b);if(d>m){m=d;k=i;}}return m<=e?[a,b]:[...rdp(p.slice(0,k+1),e).slice(0,-1),...rdp(p.slice(k),e)];};
const far=rdp(LINE.far.map(q=>def.side&&q[1]>98&&q[1]<142&&q[0]<300?[q[0]+4,q[1]]:q),2.5),TAIL=[...rdp(LINE.top,2.5).slice(1,-1),...(def.bars?[[51,205],[51,149],[21,143],[21,97],[51,91],[51,38]]:[[36,205],[36,40]]),[62,27]];
const R={flat:[...far.slice(1),...TAIL],hill:[[170,27],[170,213],...TAIL]};
const len=r=>R[r].reduce((s,a,i,p)=>{const b=p[(i+1)%p.length];return s+Math.hypot(b[0]-a[0],b[1]-a[1]);},0);
/* 加速帶：[x, y, 方向] */
const BOOST=(def.boost||[]).map(([k,u])=>{const p=LINE[k],i=Math.min(p.length-2,Math.floor((p.length-1)*u)),f=p.length===2?u:0,a=p[i],b=p[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])];}),onBoost=(x,y)=>BOOST.some(([a,b,h])=>{const u=x-a,v=y-b;return Math.abs(u*Math.cos(h)+v*Math.sin(h))<9&&Math.abs(v*Math.cos(h)-u*Math.sin(h))<LANE/2;});
const cfg={UP:.6,SLOW:.5}; // 假設：示範用的基本款，上坡剩六成步幅，碎石和草皮剩五成
const box=(b,x,y,r)=>{const u=Math.max(b[0],Math.min(b[2],x)),v=Math.max(b[1],Math.min(b[3],y));return Math.hypot(x-u,y-v)<r;};
/* 一圈的檢查點，px 是上一步的 x：先從下往上爬過坡、或走到平地最右邊，再從右往左過上方直線，再經過左直道中段，最後到左下角 */
const gate=(c,px)=>{if(c.cp===0){if(Math.abs(c.x-HILL.x)<HILL.w/2){if(c.y>70&&c.y<100)c.low=1;if(c.low&&c.y>140&&c.y<170)c.via=1;}if(c.x>300)c.via=1;if(c.via&&px>=SX0&&c.x<SX0&&c.y>165){c.cp=1;c.via=c.mid=c.low=0;}}if(c.cp===1){if(c.x<80&&c.y>95&&c.y<145)c.mid=1;if(c.mid&&c.y<60&&c.x<70){c.cp=2;c.mid=0;}}};
class Bot{constructor(wait=0,slot=0){this.wait=wait;this.slot=slot;this.reset();}
reset(){this.x=STARTX-4-this.slot*0;this.y=27;this.h=0;this.tL=0;this.tR=Math.PI;this.t=-this.wait;this.laps=[];this.mark=0;this.cp=0;this.via=0;this.mid=0;this.low=0;this.out=0;this.isOut=false;this.hit=false;this.i=0;this.r=null;this.turning=false;this.cmd='S';this.pit=0;this.z=0;SK.set(D0);this.f=feet(P,P,0,Math.PI);this.sup=M.support(this.f);}
get on(){return this.t>=0;}
auto(r){if(this.r!==r){this.r=r;this.i=0;}const p=R[r],A=v=>v[0]<80&&v[1]>30;let q=p[this.i],a=p[(this.i+p.length-1)%p.length],dx=q[0]-this.x,dy=q[1]-this.y,l=Math.hypot(q[0]-a[0],q[1]-a[1]);
if(((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l<S||Math.hypot(dx,dy)<1.5*S){this.i=(this.i+1)%p.length;q=p[this.i];dx=q[0]-this.x;dy=q[1]-this.y;}
/* 對戰時可以靠左或靠右走，才超得了車；擋板那一段只能走中間。off 沒設定就走原本的路線 */if(this.off){a=p[(this.i+p.length-1)%p.length];const L=Math.hypot(q[0]-a[0],q[1]-a[1])||1,ux=(q[0]-a[0])/L,uy=(q[1]-a[1])/L,o=A(q)||A(a)?0:this.off,s=Math.min(L,(this.x-a[0])*ux+(this.y-a[1])*uy+34);dx=a[0]+ux*s-uy*o-this.x;dy=a[1]+uy*s+ux*o-this.y;}
let e=Math.atan2(dy,dx)-this.h;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)>.18)this.turning=true;if(Math.abs(e)<.04)this.turning=false;this.cmd=this.turning?(e>0?'L':'R'):'F';}
step(dt,others=[]){this.t+=dt;if(this.t<0)return;const px=this.x;SK.set(D0);const D={F:[1,1],B:[-1,-1],L:[-1,1],R:[1,-1],S:[0,0]}[this.cmd],c=Math.cos(this.h),s=Math.sin(this.h);
const zf=height(this.x+5*S*c,this.y+5*S*s),zb=height(this.x-5*S*c,this.y-5*S*s),dir=D[0]+D[1]<0?-1:1,g=onGravel(this.x,this.y)?0:Math.atan2(zf-zb,10*S);this.pit=g;this.z=(zf+zb)/2;
const climb=Math.max(0,Math.sin(g)*dir),use=.29+3.7*climb*(66/6.283)/.5/2/80,w=55*(1-use)*6.283/60,k=climb>.02?1-(1-cfg.UP)*Math.min(1,climb/Math.sin(DEG*Math.PI/180)):onGravel(this.x,this.y)||onGrass(this.x,this.y)?cfg.SLOW:1;
const n=Math.max(1,Math.ceil(w*dt/.03));this.hit=false;for(let j=0;j<n;j++){if(!D[0]&&!D[1])break;this.tL-=D[0]*w*dt/n;this.tR-=D[1]*w*dt/n;const f1=feet(P,P,this.tL,this.tR),sp=M.support(this.f);if(sp){const m=M.move(this.f,f1,sp),C=Math.cos(this.h),N=Math.sin(this.h),mx=m.x*k/10*S,mz=m.z*k/10*S,nx=this.x+mx*C+mz*N,ny=this.y+mx*N-mz*C;
if(this.free(nx,ny,others)){this.x=nx;this.y=ny;}else this.hit=true;this.h+=m.o;}this.f=f1;}this.sup=M.support(this.f)||this.sup;
const o=!inLane(this.x,this.y);if(o&&!this.isOut)this.out++;this.isOut=o;
gate(this,px);if(this.cp===2&&this.y<55&&this.x>=STARTX){this.laps.push(this.t-this.mark);this.mark=this.t;this.cp=0;}}
free(x,y,os){const r=this.rad||6.2*S;if(x<r||y<r||x>W-r||y>H-r)return false;if(BAR.some(b=>box(b,x,y,r))||SIDE.some(b=>box(b,x,y,r)&&!box(b,this.x,this.y,r)))return false;
/* rb：機器人之間的碰撞範圍，可以比機身小，三隊並排才不會互卡 */return!os.some(o=>{if(!o||!o.on)return false;const d=Math.hypot(x-o.x,y-o.y);return d<(this.rb||r)+(o.rb||o.rad||6.2*S)+.6*S&&d<Math.hypot(this.x-o.x,this.y-o.y);});}}
return{def,P,D0,S,GH,W,H,LANE,DEG,HILL,LINE,WID,BAR,BUMP,GRAVEL,GRASS,onGravel,onGrass,BOOST,onBoost,SIDE,STARTX,R,height,len,inLane,gate,Bot,cfg,CTL:{far:FAR_,top:TOP_,bot:BOT_}};};
const FIELD=makeField(TRACKS[0]);const setTrack=(i,wide)=>Object.assign(FIELD,makeField(TRACKS[i],wide?WIDE:2));
if(typeof module!=='undefined')module.exports={FIELD,TRACKS,setTrack,makeField,WIDE};
