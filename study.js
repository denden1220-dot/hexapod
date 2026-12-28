// 設計分析：腳尖路線、支撐範圍、重心、傾斜，以及一次只改一項的三組比較。只算數字，不畫畫面
const STUDY=(()=>{const req=typeof DS==='undefined',D0=req?require('./design.js'):DS,S0=req?require('./stick.js'):SK,T0=req?require('./track.js'):TRACK,TAU=Math.PI*2,N=120,/* 離地不到 1.5 mm 算踩地，和步態圖同一個標準 */ON=1.5,DEG=180/Math.PI;
/* 凸包：把踩地的點圍起來，[x,z] */
const hull=q=>{const p=[...q].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(p.length<3)return p;const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=l=>{const h=[];for(const v of l){while(h.length>1&&cr(h[h.length-2],h[h.length-1],v)<=0)h.pop();h.push(v);}h.pop();return h;};return[...half(p),...half(p.reverse())];};
/* 點到支撐範圍邊緣的距離。在裡面是正的，跑到外面是負的 */
const inside=(h,[x,z])=>{if(!h.length)return-99;let m=1e9,out=h.length<3;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v,k=l?Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/l)):0;m=Math.min(m,Math.hypot(x-a[0]-k*u,z-a[1]-k*v));if(u*(z-a[1])-v*(x-a[0])<0)out=true;}return out?-m:m;};
/* 走一圈，每 3 度一格。走不動的設計回傳 null。呼叫後 SK 停在這份設計 */
function walk(d){S0.set(d);if(!D0.ready(d)||D0.why(d))return null;const p=D0.P(d),cg=D0.cg(d),fr=[];for(let i=0;i<N;i++){const t=-i*TAU/N,l=S0.side(p,t),r=S0.side(p,t+Math.PI),f=S0.pts(p,p,t,t+Math.PI),s=f&&S0.M.support(f);if(!s)return null;
const h=(x,z,y)=>y-(s.k0+s.k1*x+s.k2*z),foot=f.slice(0,6).map(q=>[q[0],q[1],h(...q)]),on=foot.map(q=>q[2]<ON),area=hull(foot.filter((_,j)=>on[j]));
fr.push({l,r,k:[s.k0,s.k1,s.k2],foot,on,area,/* 機身的角在撐，腳撐不住 */drop:s.ids.some((k,j)=>k>5&&s.w[j]>1e-6),edge:inside(area,[cg.x,cg.z]),out:inside(area,[cg.x,cg.z])<-1,/* 正的是前側抬高、右側抬高 */pitch:-Math.atan(s.k1)*DEG,roll:-Math.atan(s.k2)*DEG,high:-s.k0+D0.legS(d).w/2});}
const legs=[0,1,2,3,4,5].map(j=>{const x=fr.map(q=>q.foot[j][0]);return{go:Math.max(...x)-Math.min(...x),up:Math.max(...fr.map(q=>q.foot[j][2])),on:fr.filter(q=>q.on[j]).length/N};}),v=k=>fr.map(q=>q[k]);
return{d,p,cg,fr,legs,edge:v('edge').reduce((a,b)=>a+b)/N,/* 有沒有哪一刻重心跑到外面，機身會倒 */out:fr.some(q=>q.out),drop:v('drop').filter(Boolean).length/N,bob:Math.max(...v('high'))-Math.min(...v('high'))};}
/* 比較表的每一列：[代號, 名稱, 單位, 小數位] */
const ROWS=[['step','轉一圈前進','mm',0],['spd','速度','mm/秒',0],['time','爬坡路線跑一圈','秒',0],['lift','抬腳最低的那隻','mm',0],['tilt','最大傾斜','°',1],['edge','重心離邊緣平均','mm',0],['sf','腳的安全係數','',1],['use','馬達負荷','%',0],['wood','冰棒棍','支',0],['mass','整台重量','g',0]];
function sum(d){const why=D0.ready(d)?D0.why(d):'尺寸還沒填完',w=why?null:walk(d),n=d.n||1;if(!w)return{d,err:why||'腳撐不住'};const c=S0.cycle(w.p,w.p,n,0),gap=S0.gap(w.p),s=D0.stub(d)?null:D0.sticks(d);if(!c)return{d,err:'連桿會卡死，轉不了一圈'};const use=Math.min(1,c.use);
return{d,w,/* 走不動的原因照樣說，數字仍然列出來 */warn:gap<0?'腳會互相撞到':c.sf<1?'腳會斷':c.use>=1?'馬達推不動':c.belly>S0.DRAG?'機身會拖地':c.x<0?'會倒著走':D0.short(d)?'機體太短':D0.layout(d).msg.length?'零件擺不下':'',step:Math.abs(c.x),spd:Math.abs(c.x)*55*S0.vf()*(1-use)/60,lift:T0.liftOf(w.p),tilt:c.tilt,edge:w.edge,sf:c.sf,use:c.use*100,wood:s&&s.A+s.B,mass:S0.mass(n,0),time:undefined};}
/* 可以拿來比的項目：連桿、機架、層數，以及已經放到底板上的零件的位置 */
const NM={drv:'L298N',esp:'ESP32',bat:'馬達電池',b2:'ESP32 電池',bb:'迷你麵包板'};
const items=d=>[...D0.LINKS,'n','T','W'].filter(k=>d[k]!=null).map(k=>{const f=D0.FIELD[k];return{k,name:k==='n'?'腳黏幾層':f.name,min:f.min,max:f.max,step:f.step,unit:k==='n'?'層':'mm'};}).concat(D0.hasBody(d)?D0.onDeck(d).filter(i=>d.pos[i]).flatMap(i=>{const[a,b]=D0.lim(d);return[[0,'前後位置',a],[1,'左右位置',b]].map(([j,t,m])=>({k:i+'.'+j,name:NM[i]+t,min:-m,max:m,step:5,unit:'mm'}));}):[]);
const get=(d,k)=>{const[i,j]=k.split('.');return j==null?d[k]:d.pos[i][j];},/* 換掉一項，其他都不動 */put=(d,k,v)=>{const q=JSON.parse(JSON.stringify(d)),[i,j]=k.split('.');if(j==null){q[k]=v;/* 機架改小時，和「結構」頁一樣把超出去的零件拉回底板上 */if((k==='T'||k==='W')&&D0.hasBody(q)){const[a,b]=D0.lim(q),c=(x,m)=>Math.max(-m,Math.min(m,x));for(const i in q.pos)if(q.pos[i]){q.pos[i][0]=c(q.pos[i][0],a);q.pos[i][1]=c(q.pos[i][1],b);}}}else q.pos[i][j]=v;return q;};
const show=(it,v)=>it.k.includes('.')?v?`${it.k.endsWith('0')?v>0?'前':'後':v>0?'右':'左'} ${Math.abs(v)} mm`:'正中間':`${v} ${it.unit}`;
/* 兩份設計差在哪幾項 */const diff=(a,b)=>items(a).filter(q=>get(a,q.k)!==get(b,q.k)).map(q=>q.k);
const val=(r,s)=>{const v=s[r[0]];return s.err||v==null||!Number.isFinite(v)?'—':v.toFixed(r[3]).replace(/^-(0(\.0+)?)$/,'$1')+(r[2]&&r[2]!=='°'?' ':'')+r[2];},/* 和 A 差多少，只說多少，不說好壞 */
delta=(r,a,s)=>{const u=a[r[0]],v=s[r[0]];if(a.err||s.err||u==null||v==null||!Number.isFinite(u)||!Number.isFinite(v))return'';const x=+v.toFixed(r[3])-+u.toFixed(r[3]);return Math.abs(x)<1e-9?'一樣':(x>0?'多 ':'少 ')+Math.abs(x).toFixed(r[3]);};
return{N,ON,ROWS,hull,inside,walk,sum,items,get,put,show,diff,val,delta};})();
if(typeof module!=='undefined')module.exports=STUDY;
