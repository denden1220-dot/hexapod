// 試跑：賽道畫面、鏡頭、自動跑、自己開、設計比較。規則和地形在 track.js
const RACE=(()=>{const $=i=>document.getElementById(i),T=TRACK,MAX=3,TAU=Math.PI*2,COL=['#c2410c','#0f766e','#6d28d9','#2563a8','#a16207','#be185d','#475569'],calm=KIT.calm;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
let D=null,car=null,route='hill',q=T.start(),auto=true,go=false,speed=4,keep=[],on=false,trail=[],hook={},cd=0,seen=0,flown=false;const mmss=v=>`${Math.floor(v/60)} 分 ${String(Math.floor(v%60)).padStart(2,'0')} 秒`,sec=mmss;
/* ---------- 俯視圖：任務頁放完整規格圖，試跑頁的小地圖用同一張底圖 ---------- */
$('spec').innerHTML=PLAN.field(false);$('map').setAttribute('viewBox','-3 -3 366 246');$('map').innerHTML=PLAN.floor().replace(/^<svg[^>]*>|<\/svg>$/g,'')+'<g id="mp-old"></g><path id="mp-now"/><path id="mp-me" d="M11 0L-7 -7V7Z"/>';
const line=a=>a.length>1?'M'+a.map(p=>{const[X,Y]=T.cm(...p);return X.toFixed(1)+' '+(240-Y).toFixed(1);}).join('L'):'';
/* ---------- 3D 賽道 ---------- */
/* 賽道 1 單位＝0.5 公分，放大成 mm；原點移到起跑位置 */let group=null;function build(S){const[x,z]=T.pos(0,0);group=makeGround(KIT.T);group.scale.setScalar(10/FIELD.S);group.position.set(x,1,z);group.visible=false;S.add(group);}
/* ---------- 大字、彩帶 ---------- */
let msgT=0,bits=[];const big=(s,sub='',cls='',t=1.6)=>{const e=$('rbig');e.replaceChildren(s);if(sub)e.append(el('small','',sub));e.className='';void e.offsetWidth;e.className='pop '+cls;msgT=t;};
const boom=()=>{if(calm)return;const c=$('rcon'),w=c.width=c.clientWidth,h=c.height=c.clientHeight;bits=Array.from({length:170},(_,i)=>({x:i%2?w*.05:w*.95,y:h*.9,u:(i%2?1:-1)*(120+Math.random()*w*.75),v:-h*(.7+Math.random()*1.1),r:Math.random()*6,c:['#ffd23f','#e2622a','#58bd9c','#4d8dff','#f3f1e8'][i%5],s:6+Math.random()*8}));};
function fx(dt){if(msgT>0&&(msgT-=dt)<=0)$('rbig').replaceChildren();if(!bits.length)return;const c=$('rcon'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);bits=bits.filter(b=>b.y<c.height+30);for(const b of bits){b.v+=c.height*1.1*dt;b.u*=1-.9*dt;b.x+=b.u*dt;b.y+=b.v*dt;b.r+=dt*7;g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s*.3*Math.abs(Math.sin(b.r*1.7)),b.s,b.s*.6);g.restore();}}
/* ---------- 鏡頭 ---------- */
let mode='chase',fly=-1,P=null,L=null,F=40,hd=0,shake=0,clk=0,cut='';const view=m=>{mode=m;fly=-1;cut='';for(const b of $('rcam').children)b.setAttribute('aria-pressed',b.dataset.v===m);};for(const b of $('rcam').children)b.onclick=()=>view(b.dataset.v);
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),soft=u=>u*u*(3-2*u);
/* 賽道導覽：每一段一個鏡頭，[字, 小字, 秒, 起點位置, 終點位置, 起點看哪裡, 終點看哪裡, 視角] */
const SHOT=[['六足挑戰賽',`爬坡近路 ${T.LEN.hill.toFixed(1)} 公尺，平地遠路 ${T.LEN.flat.toFixed(1)} 公尺`,2.6,[-1700,1500,1500],[-500,900,1000],[720,0,-930],[620,0,-600],50],['分岔口','選近路，還是遠路',1.9,[120,110,150],[330,170,130],[620,40,-200],[800,20,-150],50],['爬坡近路',T.ROUTE.hill[1],2,[120,330,-420],[180,260,-1150],[620,50,-650],[620,30,-1250],46],['平地遠路',T.ROUTE.flat[1],2.3,[1300,560,350],[2500,500,-700],[1700,0,-500],[1800,0,-1250],52],['草皮與碎石',T.parts('hill')[2][1],1.8,[420,230,-1330],[150,140,-1420],[0,0,-1690],[-60,0,-1690],46],['擋板',T.parts('hill')[3][1],2.2,[-720,260,-2050],[-720,110,-1520],[-720,20,-1100],[-720,20,-600],56],['減速條','快到終點了',1.6,[-760,170,330],[-420,70,200],[-250,0,0],[-150,0,0],46],['準備出發','',1.7,[300,1500,900],[-330,190,130],[300,0,-400],[60,40,0],46]];
/* 鏡頭位置照賽道縮成一半；最後一段對著機器人，不縮 */for(const s of SHOT.slice(0,-1))for(let i=3;i<7;i++)s[i]=s[i].map(v=>v/2);SHOT[7][3]=SHOT[7][3].map(v=>v/2);/* 每一段都放慢，眼睛才跟得上 */for(const s of SHOT)s[2]*=1.8;let shotI=-1;
function camera(dt,w){clk+=dt;fx(dt);shake=Math.max(0,shake-dt*1.6);const c=Math.cos(q.h),s=Math.sin(q.h),y0=T.ground(q.x,q.z),at=(f,r,y)=>[q.x+f*c+r*s,y0+y,q.z-f*s+r*c];let p,l,f=40,k=5,id=mode,roll=0;
if(fly>=0){fly+=dt;let t=fly,i=0;while(i<SHOT.length&&t>SHOT[i][2])t-=SHOT[i++][2];if(i>=SHOT.length){fly=-1;$('rbig').replaceChildren();}else{const[a,b,d,p0,p1,l0,l1,v]=SHOT[i],u=soft(t/d);if(i!==shotI){shotI=i;big(a,b,'low',d);}return{p:mix(p0,p1,u),l:mix(l0,l1,u),f:v-6*u,r:0};}}
if(q.end?.ok&&mode!=='free'){const a=calm?.6:clk*.5;p=[q.x+Math.cos(a)*330,130,q.z+Math.sin(a)*330];l=[q.x,60,q.z];id='end';k=3;}
else if(cd>0&&mode!=='free'){const u=1-cd/3.2,a=-q.h+.5+u*2.6;p=[q.x+Math.cos(a)*(520-250*u),70+110*u,q.z+Math.sin(a)*(520-250*u)];l=[q.x,60,q.z];id='cd';k=20;}
else if(car?.err){/* 還不能上場：從高處看整個賽道 */p=[360,1250,875];l=[360,0,-380];id='all';}
else if(mode==='free')return null;
else if(mode==='fpv'){p=w([(D?.T||130)/2+12,54,0]);l=w([(D?.T||130)/2+260,26,0]);f=74;k=30;}
else if(mode==='top'){p=[360,1850,-464];l=[360,0,-465];f=40;}
else if(mode==='tv'){const S=[[-600,300,330],[420,260,330],[750,300,380],[1400,320,-50],[1400,320,-850],[650,300,-1230],[-50,290,-1210],[-690,300,-600]];let b=S[0],m=1e9;for(const v of S){const n=Math.hypot(v[0]-q.x,v[2]-q.z)-(cut==='tv'+S.indexOf(v)?170:0);if(n<m){m=n;b=v;}}id='tv'+S.indexOf(b);p=b;l=at(30,0,45);f=Math.max(12,Math.min(52,2*Math.atan(210/Math.hypot(p[0]-q.x,p[2]-q.z))*180/Math.PI));}
else{hd+=Math.atan2(Math.sin(q.h-hd),Math.cos(q.h-hd))*(1-Math.exp(-dt*2.2));const C1=Math.cos(hd),S1=Math.sin(hd);p=[q.x-C1*370+S1*70,y0+175,q.z+S1*370+C1*70];l=[q.x+C1*130,y0+45,q.z-S1*130];f=go?44:40;}
if(cut!==id||!P){cut=id;P=[...p];L=[...l];F=f;}const u=1-Math.exp(-dt*k);P=mix(P,p,u);L=mix(L,l,u);F+=(f-F)*u;const j=shake*7;return{p:[P[0]+Math.sin(clk*61)*j,P[1]+Math.sin(clk*47)*j,P[2]],l:L,f:F,r:roll};}
/* 私人版不能開子頁，改連公開版 */if(window.claude)$('nav-bt').href='https://denden1220-dot.github.io/hexapod/battle/';
$('rc-fly').onclick=()=>{fly=0;shotI=-1;if(mode==='free')view('chase');fly=0;};
/* ---------- 比較 ---------- */
const calc=()=>{SK.set(DS.eff(D));};
function row(name,r,i,k){const tr=el('tr'),a=el('td'),b=el('td'),h=el('b','',name);h.style.setProperty('--k',COL[i%COL.length]);h.className='mk';a.append(h);
/* 設計沒完成時，缺什麼寫在這裡，畫面上只寫一句 */if(r.err){a.append(el('small','',r.err));}else if(r.ok){const p=r.q.sp;tr.dataset.tip=(T.ROUTE[r.route][0]+'。'+T.parts(r.route).map((x,j)=>`${x[0]} ${Math.round(p[j]-(p[j-1]||0))} 秒`).join('、')+'。');}else a.append(el('small','',r.why));
b.append(el('b','',r.err?'不能上場':r.ok?sec(r.time):'沒跑完'));if(k!=null){const x=el('button','','拿掉');x.setAttribute('aria-label','拿掉 '+name);x.onclick=()=>{keep.splice(k,1);$('rc-say').textContent='';table();};b.append(x);}tr.append(a,b);return tr;}
/* 設計時按「記錄這組」存的 A、B、C，直接算好排進來。同一組、同一條路線只算一次 */const memo=new Map(),recs=()=>DS.SETS.filter(k=>D.sets?.[k]).map(k=>{const s=route+JSON.stringify(D.sets[k]);if(!memo.has(s)){if(memo.size>12)memo.clear();memo.set(s,T.run(D.sets[k],route));calc();}return{name:k+' 組',r:memo.get(s)};});
let mine=null;function table(){if(!mine){mine=T.run(D,route);calc();}$('cmp').replaceChildren(row('目前設計',mine,0),...recs().map((c,k)=>row(c.name,c.r,k+1)),...keep.map((c,k)=>row(c.name,c.r,k+4,k)));
$('mp-old').replaceChildren(...[...recs().map((c,k)=>[c,k+1]),...keep.map((c,k)=>[c,k+4])].map(([c,n])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',c.r.path?line(c.r.path):'');p.style.stroke=COL[n%COL.length];return p;}));
const full=keep.length>=MAX;$('rc-add').disabled=full;}
const add=(name,d)=>{if(keep.length>=MAX)return false;const c=JSON.parse(JSON.stringify(d));keep.push({name,r:T.run(c,route)});calc();table();return true;};
$('rc-add').onclick=()=>{$('rc-file').value='';$('rc-file').click();};
let batch=0;$('rc-file').onchange=async e=>{const my=batch,bad=[];let n=0;for(const f of e.target.files){if(keep.length>=MAX){bad.push('別組最多加 3 份，其餘沒有加入。');break;}if(f.size>200000){bad.push(`${f.name}：太大，不是設計檔。`);continue;}let r;try{r=DS.unpack(await f.text());}catch(x){r={err:'讀不出來。'};}/* 讀檔途中換了設計或清空比較，剩下的不再加入 */if(my!==batch)return;if(r.err)bad.push(`${f.name}：${r.err}`);else{add(f.name.replace(/\.json$/i,''),r.d);n++;if(r.note)bad.push(`${f.name}：${r.note}`);}}$('rc-say').textContent=[n?`加入 ${n} 份，目前的設計沒有改變。`:'',...bad].join(' ');};
/* ---------- 跑一趟 ---------- */
/* 自己開的時候，走哪條路看實際位置，還沒選就寫分岔口 */let way=null;const parts=()=>auto?T.parts(route):T.parts(way||'hill').map((p,i)=>i===1&&!way?['分岔口','']:p),part=()=>parts()[Math.min(4,q.sp.length)];const BLK={bar:'被擋住了，先後退，再繞開。',edge:'碰到賽道邊線了，先轉彎再走。'};let v0=[0,0],vel=0;
function panel(){const end=q.end;if(q.t<v0[0]){v0=[q.t,q.sum];vel=0;}if(q.t-v0[0]>1){vel=(q.sum-v0[1])/(q.t-v0[0]);v0=[q.t,q.sum];}$('r-t').textContent=mmss(q.t);$('r-p').textContent=end?.ok?'終點':part()[0];$('r-v').textContent=(q.t&&!end?(vel/10).toFixed(1):0)+' 公分/秒';
$('rc-go').textContent=end?'再跑一次':go||cd>0?'暫停':q.t?'繼續':'開始';$('rc-go').disabled=!!car.err;for(const b of $('rcam').children)b.disabled=!!car.err;
/* 能開始跑時，「開始」是這一頁的主要按鈕，否則是右下角那顆 */if(on)$('go-next').classList.toggle('next',!!car.err||!auto);if(on)$('pad').hidden=auto||!!car.err;$('rc-ctl').hidden=$('rplay').hidden=$('rcam').hidden=!!car.err;const s=car.err?'設計還沒完成。':end?(end.ok?`完成，${sec(q.t)}。`:end.why):BLK[q.blk]||(!q.t&&car.f.sgn<0?'這組尺寸會倒著走，左右馬達的正負兩條線都要對調。':'');const e=$('say');e.hidden=!s;if(e.textContent!==s)e.textContent=s;e.className=car.err||q.blk||end&&!end.ok?'bad':'';
$('mp-now').setAttribute('d',line(trail));$('mp-me').setAttribute('transform',`translate(${T.cm(q.x,q.z).map((v,i)=>(i?240-v:v).toFixed(1)).join(' ')}) rotate(${(-q.h*180/Math.PI).toFixed(1)})`);}
const reset=()=>{q=T.start(route);way=null;trail=[];go=false;cd=0;seen=0;hd=0;bits=[];cut='';msgT=0;$('rbig').replaceChildren();const c=$('rcon');c.getContext('2d').clearRect(0,0,c.width,c.height);hook.cmd?.('S');if(car)panel();};
const drv=a=>{auto=a;$('rm-auto').setAttribute('aria-pressed',a);$('rm-me').setAttribute('aria-pressed',!a);$('pad').hidden=a;$('rc-go').hidden=!a;$('rt').hidden=!a;reset();speed=4;pace();};
const pace=()=>{for(const c of $('rc-x').children)c.setAttribute('aria-pressed',+c.dataset.v===speed);};
/* 自動跑走哪條路。換路線時，目前設計重算；記下來的成績保留當時的路線 */for(const b of $('rt').children)b.onclick=()=>{route=b.dataset.v;for(const c of $('rt').children)c.setAttribute('aria-pressed',c===b);mine=null;reset();if(on)table();};
$('rm-auto').onclick=()=>drv(true);$('rm-me').onclick=()=>drv(false);$('rc-re').onclick=()=>{fly=-1;reset();};$('rc-go').onclick=()=>{fly=-1;if(q.end)reset();if(cd>0){cd=0;$('rbig').replaceChildren();}else if(go)go=false;else if(!q.t&&!calm)cd=3.2;else go=true;panel();};
for(const b of $('rc-x').children)b.onclick=()=>{speed=+b.dataset.v;pace();};
/* 自己開：按了方向就出發 */
function drive(k){if(!on||auto||car.err||q.end)return;fly=-1;if(!go&&!q.t&&k!=='S')big('GO','','',.8);go=true;q.cmd=k;panel();}
/* 過關、被擋住、跑完，跳大字 */function news(was){if(q.end){if(q.end.ok){big('完成',mmss(q.t),'',4);boom();}else big('停下來了',q.end.why,'low warn',4);return;}
if(q.blk&&!was){shake=calm?0:1;const[a,b]=BLK[q.blk].slice(0,-1).split('，');big(a,b+(q.blk==='bar'?'，再繞開':''),'low warn',1.6);}const n=q.sp.length;if(n>seen){seen=n;big(parts()[n-1][0]+' 通過',mmss(q.sp[n-1]),'low',1.5);}}
function tick(dt){if(!on||!car||car.err)return null;if(cd>0){const a=Math.ceil(cd-.2);cd-=dt;const b=Math.ceil(cd-.2);if(cd<=0){cd=0;go=true;big('GO','','',.8);panel();}else if(b!==a||!msgT)b>0&&big(String(b),'','',1);}
else if(go&&!q.end){const n=Math.max(1,Math.ceil(dt*speed/.05)),h=dt*speed/n,was=q.blk;for(let i=0;i<n&&!q.end;i++){if(!auto&&!q.t&&q.cmd==='S')break;T.step(car,q,h,auto);const[X,Y]=T.cm(q.x,q.z);if(q.sp.length<2){if(X>215)way='flat';else if(Math.abs(X-170)<27&&Y>70&&Y<170)way='hill';}}const l=trail[trail.length-1];if(!l||Math.hypot(q.x-l[0],q.z-l[1])>8)trail.push([q.x,q.z]);if(q.end)go=false;hook.cmd?.(q.cmd);news(was);panel();}
const F=SK.pts(car.p,car.p,q.l,q.r);return{F:F.slice(0,6),sup:SK.M.support(T.onGround(q,F)),q};}
function show(v,d,h){on=v;if(h)hook=h;if(group)group.visible=v;if(!v){fly=-1;return;}D=d;car=T.car(D);mine=null;calc();reset();table();view(mode);/* 第一次進來先飛一圈看賽道 */if(!flown&&!car.err&&!calm){flown=true;fly=0;shotI=-1;}}
view('chase');
return{manual:()=>!auto&&!car?.err,build,shown:v=>{if(group)group.visible=v||on;},clear:()=>{batch++;keep=[];$('rc-say').textContent='';$('mp-old').replaceChildren();},show,tick,drive,reset,view,camera,state:()=>({q,car,go,auto,keep,mine,mode,fly,cd}),add,ground:(x,z)=>on?T.ground(x,z):0,place:p=>T.place(q,p)};})();
