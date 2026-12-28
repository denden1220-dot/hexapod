// 認識連桿：三、四、五支桿子，各種四連桿，四支長度的限制。只算幾何、產生 SVG，不碰頁面狀態。單位 mm，y 向上
const LESSON=(()=>{const TAU=Math.PI*2,W=240,H=150,VIEW=`-120 -80 ${W} ${H}`,p=(x,y)=>`${x.toFixed(1)} ${(-y).toFixed(1)}`,L=(a,b)=>`M${p(...a)}L${p(...b)}`;
const hit=(A,ra,B,rb)=>{const x=B[0]-A[0],y=B[1]-A[1],d=Math.hypot(x,y);if(d<1e-6||d>ra+rb+1e-6||d<Math.abs(ra-rb)-1e-6)return null;const u=(ra*ra-rb*rb+d*d)/2/d,h=Math.sqrt(Math.max(0,ra*ra-u*u));return[A[0]+(x*u-y*h)/d,A[1]+(y*u+x*h)/d];};
/* 種類：名稱、四支長度（主動桿、連接桿、從動桿、機架）、怎麼動、能不能拿來做腳 */
const TYPE=[
{n:'曲柄搖桿',l:[22,72,52,66],t:'主動桿最短。它轉整圈，從動桿只來回擺。',use:'雨刷、腳踏縫紉機',ok:true,v:'馬達一直轉，另一端來回擺，剛好像腳。就選這一種。'},
{n:'雙曲柄',l:[60,50,55,22],t:'機架最短。主動桿、從動桿都轉整圈。',use:'攪拌機',ok:false,v:'兩支都在轉圈，沒有一支會來回擺，做不成腳。'},
{n:'雙搖桿',l:[62,26,58,66],t:'連接桿最短。兩邊都只能來回擺。',use:'電風扇擺頭',ok:false,v:'主動桿轉不了整圈，馬達會卡住。'},
{n:'平行四連桿',l:[30,84,30,84],t:'對邊一樣長。連接桿永遠和機架平行。',use:'升降檯燈、火車車輪',ok:false,v:'從動桿跟著轉整圈，不會來回擺。'},
{n:'曲柄滑塊',l:[22,78],t:'從動桿換成滑塊。轉圈變成直線來回。',use:'引擎活塞、縫紉機針',ok:false,v:'腳尖只走直線，不會抬起來，還要另外做滑軌。'}];
const pin=q=>`<circle cx="${q[0].toFixed(1)}" cy="${(-q[1]).toFixed(1)}" r="3" class="pv"/>`,fixed=q=>`<g transform="translate(${q[0]} ${-q[1]})"><path class="fx" d="M0 0l-7 11h14z"/><path class="fx" d="M-10 11h20M-8 11l-4 5M-2 11l-4 5M4 11l-4 5M10 11l-4 5"/></g>`;
const NAME={AB:['主動桿','馬達推的那一支。'],BC:['連接桿','把力量傳過去，兩端都會動。'],CD:['從動桿','被帶著動的那一支。之後往下延長就是腳。'],AD:['機架','固定不動的那一支。']};
const bar=(k,c,a,b,hi)=>`<path class="${c}${hi?' hi4':''}" d="${L(a,b)}" data-tip="${NAME[k].join('：')}"/>`,say=(t,x,y,a='middle')=>`<text x="${x.toFixed(1)}" y="${(-y).toFixed(1)}" text-anchor="${a}" class="ht">${t}</text>`;
/* 主動桿能走到哪些角度：回傳 [起點, 長度]，整圈是 TAU，接不起來是 null */
const range=([a,b,c,d])=>{const N=360,ok=Array.from({length:N},(_,i)=>{const B=[a*Math.cos(i*TAU/N),a*Math.sin(i*TAU/N)];/* 兩個接點剛好疊在一起，還是轉得過去 */return Math.hypot(B[0]-d,B[1])<1e-6?Math.abs(b-c)<1e-6:!!hit(B,b,[d,0],c);});if(ok.every(Boolean))return[0,TAU];if(!ok.some(Boolean))return null;let best=[0,0];for(let i=0;i<N;i++)if(ok[i]&&!ok[(i+N-1)%N]){let n=0;while(ok[(i+n)%N])n++;if(n>best[1])best=[i,n];}return[best[0]*TAU/N,(best[1]-1)*TAU/N];};
/* 轉到 th 時四個接點在哪。轉不了整圈的，在能動的範圍來回 */
const solve=(l,th)=>{const r=range(l);if(!r)return null;const[a,b,c,d]=l,full=r[1]===TAU,t=full?th:r[0]+r[1]/2+r[1]/2*.97*Math.sin(th),A=[-d/2,0],D=[d/2,0],B=[A[0]+a*Math.cos(t),a*Math.sin(t)],par=a===c&&b===d;return{A,B,C:par?[B[0]+d,B[1]]:hit(B,b,D,c)||hit([A[0]+a*Math.cos(t+.002),a*Math.sin(t+.002)],b,D,c),D,full};};
/* 四個限制。每一項只說成不成立和為什麼，不說該改成多少 */
const rules=l=>{const[a,b,c,d]=l,s=[...l].sort((x,y)=>x-y),sum=l.reduce((x,y)=>x+y),join=s[3]<sum-s[3],turn=join&&s[0]+s[3]<=s[1]+s[2],i=l.indexOf(s[0]),lone=s[0]<s[1],even=join&&s[0]+s[3]===s[1]+s[2],kind=!join?'':even?'剛好打平：轉得過去，排成一直線時可能反轉':!turn?'雙搖桿（每支都轉不了整圈）':!lone?'兩支一樣短，不只一種動法':['曲柄搖桿','雙搖桿','從動桿轉整圈，主動桿只來回擺','雙曲柄'][i],
g=x=>{const v=(b*b+c*c-x*x)/2/b/c;return Math.acos(Math.max(-1,Math.min(1,v)))*180/Math.PI;},can=turn&&(a===s[0]||d===s[0]),ang=can?Math.min(g(Math.abs(d-a)),180-g(d+a)):null;
return{join,turn,kind,ang,list:[['接得起來',join,`最長 ${s[3]}，另外三支 ${sum-s[3]}`,'最長的一支要比另外三支加起來短，不然頭尾碰不到。'],['有桿子轉得了整圈',join?turn:null,`${s[0]}＋${s[3]} 和 ${s[1]}＋${s[2]}`,'最短加最長，不能超過中間兩支加起來。不然轉到一半會卡住。'],['馬達能一直轉',turn?can:join?false:null,!join?'':kind,'最短的要是主動桿或機架，主動桿才轉得了整圈。'],['推得動',can?ang>=30:null,can?`最小夾角 ${ang.toFixed(0)}°`:'','連接桿和從動桿的夾角叫傳動角。小於 30° 時，力量幾乎都壓在軸上，推不動。']].map(([t,ok,v,tip])=>({t,ok,v,tip}))};};
const arc=(o,r)=>`<circle class="tr" cx="${o[0]}" cy="${-o[1]}" r="${r}"/>`;
/* 四連桿一格畫面。short 把最短的一支標成黃色 */
const four=(L0,th,{short=false,names=true}={})=>{/* 桿子很長時整張縮小，才不會跑出框 */const z=Math.min(1,112/(L0[3]/2+Math.max(L0[0],L0[2])),62/Math.max(L0[0],L0[2])),l=L0.map(v=>v*z),q=solve(l,th);if(!q){/* 接不起來：兩段各自伸直，中間留空 */const[a,b,c,d]=l,A=[-d/2,0],D=[d/2,0],k=Math.min(d,110)/d,B=[A[0]*k+a*.5,a*.86],C=[D[0]*k-c*.5,c*.86];A[0]*=k;D[0]*=k;return bar('AD','fixb',A,D)+fixed(A)+fixed(D)+bar('AB','cr',A,B)+bar('CD','leg fr',D,C)+pin(A)+pin(B)+pin(C)+pin(D)+say('接不起來',0,66);}
const{A,B,C,D}=q;if(!C)return'';const m=Math.min(...l),h=i=>short&&l[i]===m&&l.indexOf(m)===i,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],o=mid(B,C),r=mid(D,C),e=mid(A,B);
return arc(A,l[0])+fixed(A)+fixed(D)+bar('AD','fixb',A,D,h(3))+bar('AB','cr',A,B,h(0))+bar('BC','ln',B,C,h(1))+bar('CD','leg fr',D,C,h(2))+[A,B,C,D].map(pin).join('')+(names?say('主動桿',e[0]-6,e[1]+4,'end')+say('連接桿',o[0],o[1]+8)+say('從動桿',r[0]+8,r[1],'start')+say('機架',0,-24):'');};
/* 曲柄滑塊 */
const slide=(th,names=true)=>{const[a,b]=TYPE[4].l,A=[-62,0],B=[A[0]+a*Math.cos(th),a*Math.sin(th)],C=[B[0]+Math.sqrt(b*b-B[1]*B[1]),0];return arc(A,a)+fixed(A)+`<path class="gnd" d="M-20 -9H62M-20 9H62"/>`+bar('AB','cr',A,B)+bar('BC','ln',B,C)+`<rect class="sld" x="${(C[0]-12).toFixed(1)}" y="-8" width="24" height="16" rx="2" data-tip="滑塊：在軌道裡直線來回。"/>`+[A,B,C].map(pin).join('')+(names?say('主動桿',A[0]-4,a+8)+say('連接桿',(B[0]+C[0])/2,(B[1]+C[1])/2+9)+say('滑塊',C[0],-22):'');};
const type=(i,th,o)=>i===4?slide(th,o?.names):four(TYPE[i].l,th,o);
/* 三、四、五支並排：不會動、只有一種動法、亂動 */
const count=th=>{const at=(x,t,s,g)=>`<g transform="translate(${x} 6)">${g}${say(t,0,-34)}<text x="0" y="46" text-anchor="middle" class="hs">${s}</text></g>`,k=.62,sc=g=>`<g transform="scale(${k})">${g}</g>`,A=[-34,0],D=[34,0];
const t3=L(A,D),T=[0,58],B=[-34+34*Math.cos(1.6+.5*Math.sin(th)),34*Math.sin(1.6+.5*Math.sin(th))],E=[34+36*Math.cos(1.2+.45*Math.sin(th*1.7+1)),36*Math.sin(1.2+.45*Math.sin(th*1.7+1))],C=hit(B,42,E,42)||[(B[0]+E[0])/2,(B[1]+E[1])/2+30];
return at(-78,'三支','不會動',sc(`<path class="fixb" d="${t3}"/><path class="ln" d="${L(A,T)}"/><path class="ln" d="${L(D,T)}"/>`+[A,D,T].map(pin).join('')))+at(0,'四支','只有一種動法',sc(four([20,60,46,60],th,{names:false})))+at(78,'五支','會亂動，管不住',sc(`<path class="fixb" d="${L(A,D)}"/><path class="cr" d="${L(A,B)}"/><path class="ln" d="${L(B,C)}"/><path class="ln" d="${L(C,E)}"/><path class="leg fr" d="${L(D,E)}"/>`+[A,B,C,E,D].map(pin).join('')));};
return{VIEW,W,H,TYPE,NAME,solve,range,rules,four,type,count,fixed};})();
if(typeof module!=='undefined')module.exports=LESSON;
