// 試跑：賽道畫面、鏡頭、自動跑、自己開、設計比較。規則和地形在 track.js
const RACE=(()=>{const $=i=>document.getElementById(i),T=TRACK,C=T.C,MAX=6,TAU=Math.PI*2,COL=['#c2410c','#0f766e','#6d28d9','#2563a8','#a16207','#be185d'],calm=KIT.calm;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
let D=null,car=null,q=T.start(),auto=true,go=false,speed=4,keep=[],on=false,trail=[],hook={},cd=0,seen=0,flown=false;const sec=v=>v.toFixed(0)+' 秒';
/* ---------- 俯視圖：任務頁的規格圖和試跑頁的小地圖共用 ---------- */
const loop=d=>{const r=C.R+d;return`M0 ${d}H${C.str}A${r} ${r} 0 0 0 ${C.str} ${-2*C.R-d}H0A${r} ${r} 0 0 0 0 ${d}Z`;};
const plan=(z,more='')=>{const h=C.half,W=2*h,t=(x,y,s,a='middle')=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}">${s}</text>`,arr=(x,y,d)=>`<path class="arr" d="M${x-45*d} ${y}H${x+45*d}M${x+15*d} ${y-28}L${x+45*d} ${y}L${x+15*d} ${y+28}"/>`,mid=(T.RX[1]+T.RX[2])/2;
return`<path d="${loop(0)}" class="lane" stroke-width="${W}"/><path d="${loop(h)}${loop(-h)}" class="edge"/><rect x="${C.sill.x-8}" y="${-h}" width="${C.sill.w+16}" height="${W}" class="obs"/><rect x="${T.RX[0]}" y="${-h}" width="${T.RX[3]-T.RX[0]}" height="${W}" class="obs"/><path d="M${T.RX[1]} ${-h}v${W}M${T.RX[2]} ${-h}v${W}" class="edge"/><path d="M0 ${-h}v${W}" class="line"/>${C.cones.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="36" class="cone"/>`).join('')}<path class="arr" stroke-dasharray="30 22" d="M1200 -800C1080 -800 980 -635 850 -635S480 -965 350 -965S120 -800 0 -800"/>${arr(180,0,1)}${arr(-120,-800,-1)}${t(-20,h+z+14,'起點、終點')}${t(C.sill.x+10,h+z+14,'門檻')}${t(mid,z*.35,'斜坡')}${t(600,-690,'繞樁')}${more}`;};
const BOX=[-700,-1090,2600,1470];$('map').setAttribute('viewBox',BOX.join(' '));$('map').innerHTML=plan(92)+'<g id="mp-old"></g><path id="mp-now"/><path id="mp-me" d="M95 0L-65 -62V62Z"/>';
$('spec').setAttribute('viewBox','-720 -1130 2800 1610');$('spec').innerHTML=plan(56,`<path class="dim" d="M-650 370V430M1850 370V430M-650 400H1850M1910 250H1970M1910 -1050H1970M1940 250V-1050"/>`+[[600,456,'250 公分'],[2010,-385,'130 公分'],[-400,-385,'路寬 50 公分'],[700,130,'上坡 20'],[850,195,'平台 10'],[1000,130,'下坡 20'],[850,-890,'先走左邊'],[350,-660,'再走右邊'],[600,-385,'逆時針跑一圈，約 4.9 公尺']].map(([x,y,s])=>`<text x="${x}" y="${y}" font-size="46" text-anchor="middle"${x>2000?` transform="rotate(90 ${x} ${y})"`:''}>${s}</text>`).join(''));
const line=a=>a.length>1?'M'+a.map(p=>p.map(v=>v.toFixed(0)).join(' ')).join('L'):'';
/* ---------- 3D 賽道 ---------- */
let group=null;function build(S){const t=KIT.T,mat=(c,r=.8)=>new t.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.5}),wood=mat('#d8b67c'),white=mat('#f3f1e8'),red=mat('#c8382c'),org=mat('#e2622a',.55),H=C.half*2,box=(l,h,w,m,x,y,z,ry=0)=>{const b=KIT.mesh(new t.BoxGeometry(l,h,w),m);b.position.set(x,y,z);b.rotation.y=ry;group.add(b);return b;};group=KIT.G();group.visible=false;
const flat=(d0,d1,m,y)=>{const pts=d=>Array.from({length:240},(_,i)=>{const p=T.pos(i/240*T.LEN,d);return new t.Vector2(p[0],-p[1]);}),s=new t.Shape(pts(d1));s.holes.push(new t.Path(pts(d0)));const g=KIT.mesh(new t.ShapeGeometry(s),m);g.rotation.x=-Math.PI/2;g.position.y=y;g.castShadow=false;group.add(g);};
flat(-C.half,C.half,mat('#46545c',.9),.4);for(const d of[-C.half,C.half])flat(d-5,d+5,white,.7);
/* 彎道的紅白路緣 */for(const[a,b]of[[C.str,T.SB],[T.SB+C.str,T.LEN]])for(const d of[-C.half-14,C.half+14]){const n=Math.round((b-a)*(1+d/C.R)/62);for(let i=0;i<n;i++){const s=a+(b-a)*(i+.5)/n,p=T.pos(s,d);box((b-a)*(1+d/C.R)/n-1,6,22,i%2?white:red,p[0],3,p[1],T.dirAt(s));}}
/* 起點：黑白格線和拱門 */for(let i=0;i<20;i++)for(let j=0;j<2;j++)box(25,.6,25,(i+j)%2?white:KIT.MAT.blk,-12+j*25,.8,-C.half+12.5+i*25).castShadow=false;
for(const z of[-C.half-22,C.half+22])box(22,300,22,red,0,150,z);{const b=KIT.label(500,70,0,0,0,'#c8382c',g=>{g('START ／ FINISH',250,37,40,0,'#fff',900);}),c=b.clone();b.rotation.set(0,-Math.PI/2,0);b.position.set(-13,290,0);c.rotation.set(0,Math.PI/2,0);c.position.set(13,290,0);group.add(b,c);box(24,74,546,red,0,290,0);}
box(C.sill.w,C.sill.h,H-14,mat('#f2c230'),C.sill.x+C.sill.w/2,C.sill.h/2+.4,0);
const s=new t.Shape();s.moveTo(T.RX[0],0);s.lineTo(T.RX[1],C.ramp.h);s.lineTo(T.RX[2],C.ramp.h);s.lineTo(T.RX[3],0);const r=KIT.mesh(new t.ExtrudeGeometry(s,{depth:H-20,bevelEnabled:false}),wood);r.position.z=-C.half+10;group.add(r);
C.cones.forEach(([x,z],i)=>{for(let k=0;k<5;k++){const c=KIT.mesh(new t.CylinderGeometry(15,15,36,32),k%2?white:org);c.position.set(x,24+k*36,z);group.add(c);}box(70,6,70,KIT.MAT.blk,x,3,z);const a=KIT.label(110,70,x,204,z,'#1b2322',g=>g(i?'右 →':'← 左',55,36,34,0,'#ffd23f',900)),b=a.clone();a.rotation.set(0,Math.PI/2,0);a.position.set(x+4,226,z);b.rotation.set(0,-Math.PI/2,0);b.position.set(x-4,226,z);group.add(a);box(6,74,114,KIT.MAT.blk,x,226,z);});S.add(group);}
/* ---------- 大字、彩帶 ---------- */
let msgT=0,bits=[];const big=(s,sub='',cls='',t=1.6)=>{const e=$('rbig');e.replaceChildren(s);if(sub)e.append(el('small','',sub));e.className='';void e.offsetWidth;e.className='pop '+cls;msgT=t;};
const boom=()=>{if(calm)return;const c=$('rcon'),w=c.width=c.clientWidth,h=c.height=c.clientHeight;bits=Array.from({length:170},(_,i)=>({x:i%2?w*.05:w*.95,y:h*.9,u:(i%2?1:-1)*(120+Math.random()*w*.75),v:-h*(.7+Math.random()*1.1),r:Math.random()*6,c:['#ffd23f','#e2622a','#58bd9c','#4d8dff','#f3f1e8'][i%5],s:6+Math.random()*8}));};
function fx(dt){if(msgT>0&&(msgT-=dt)<=0)$('rbig').replaceChildren();if(!bits.length)return;const c=$('rcon'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);bits=bits.filter(b=>b.y<c.height+30);for(const b of bits){b.v+=c.height*1.1*dt;b.u*=1-.9*dt;b.x+=b.u*dt;b.y+=b.v*dt;b.r+=dt*7;g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle=b.c;g.fillRect(-b.s/2,-b.s*.3*Math.abs(Math.sin(b.r*1.7)),b.s,b.s*.6);g.restore();}}
/* ---------- 鏡頭 ---------- */
let mode='chase',fly=-1,P=null,L=null,F=40,hd=0,shake=0,clk=0,cut='';const view=m=>{mode=m;fly=-1;cut='';for(const b of $('rcam').children)b.setAttribute('aria-pressed',b.dataset.v===m);};for(const b of $('rcam').children)b.onclick=()=>view(b.dataset.v);
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),soft=u=>u*u*(3-2*u),g3=(s,d,y)=>{const p=T.pos(s,d);return[p[0],y,p[1]];};
/* 賽道導覽：每一段一個鏡頭，[字, 小字, 秒, 起點位置, 終點位置, 起點看哪裡, 終點看哪裡, 視角] */
const SHOT=[['環形賽道','一圈 4.9 公尺',2.2,[-900,120,420],[-420,150,60],[300,140,-100],[200,160,0],52],['門檻',T.PARTS[1][1],1.9,[120,26,190],[250,20,60],[360,10,0],[360,6,-40],46],['斜坡',T.PARTS[2][1],1.9,[430,60,430],[1000,130,420],[800,30,0],[880,30,0],44],['繞樁',T.PARTS[4][1],2.4,[1500,110,-800],[560,70,-800],[850,100,-800],[200,80,-800],58],['準備出發','',1.7,[600,1500,900],[-330,190,130],[600,0,-400],[60,40,0],46]];
const flyT=SHOT.reduce((s,q)=>s+q[2],0);let shotI=-1;
function camera(dt,w){clk+=dt;fx(dt);shake=Math.max(0,shake-dt*1.6);const c=Math.cos(q.h),s=Math.sin(q.h),y0=T.ground(q.x,q.z),at=(f,r,y)=>[q.x+f*c+r*s,y0+y,q.z-f*s+r*c];let p,l,f=40,k=5,id=mode,roll=0;
if(fly>=0){fly+=dt;let t=fly,i=0;while(i<SHOT.length&&t>SHOT[i][2])t-=SHOT[i++][2];if(i>=SHOT.length){fly=-1;$('rbig').replaceChildren();}else{const[a,b,d,p0,p1,l0,l1,v]=SHOT[i],u=soft(t/d);if(i!==shotI){shotI=i;big(a,b,'low',d);}return{p:mix(p0,p1,u),l:mix(l0,l1,u),f:v-6*u,r:(1-u)*.07*(i%2?1:-1)};}}
if(q.end?.ok&&mode!=='free'){const a=calm?.6:clk*.5;p=[q.x+Math.cos(a)*330,130,q.z+Math.sin(a)*330];l=[q.x,60,q.z];id='end';k=3;}
else if(cd>0&&mode!=='free'){const u=1-cd/3.2,a=-q.h+.5+u*2.6;p=[q.x+Math.cos(a)*(520-250*u),70+110*u,q.z+Math.sin(a)*(520-250*u)];l=[q.x,60,q.z];id='cd';k=20;}
else if(mode==='free')return null;
else if(mode==='fpv'){p=w([(D?.T||130)/2+12,54,0]);l=w([(D?.T||130)/2+260,26,0]);f=74;k=30;}
else if(mode==='top'){p=[600,2900,-399];l=[600,0,-400];f=33;}
else if(mode==='tv'){const S=[[350,330,430],[1150,300,430],[1980,360,-420],[600,330,-1230],[-780,380,-380]];let b=S[0],m=1e9;for(const v of S){const n=Math.hypot(v[0]-q.x,v[2]-q.z)-(cut==='tv'+S.indexOf(v)?170:0);if(n<m){m=n;b=v;}}id='tv'+S.indexOf(b);p=b;l=at(30,0,45);f=Math.max(17,Math.min(44,2*Math.atan(210/Math.hypot(p[0]-q.x,p[2]-q.z))*180/Math.PI));}
else{hd+=Math.atan2(Math.sin(q.h-hd),Math.cos(q.h-hd))*(1-Math.exp(-dt*2.2));const C1=Math.cos(hd),S1=Math.sin(hd);p=[q.x-C1*370+S1*70,y0+175,q.z+S1*370+C1*70];l=[q.x+C1*130,y0+45,q.z-S1*130];f=go?44:40;roll=Math.max(-.05,Math.min(.05,(q.h-hd)*.1));}
if(cut!==id||!P){cut=id;P=[...p];L=[...l];F=f;}const u=1-Math.exp(-dt*k);P=mix(P,p,u);L=mix(L,l,u);F+=(f-F)*u;const j=shake*7;return{p:[P[0]+Math.sin(clk*61)*j,P[1]+Math.sin(clk*47)*j,P[2]],l:L,f:F,r:roll};}
$('rc-fly').onclick=()=>{fly=0;shotI=-1;if(mode==='free')view('chase');fly=0;};
/* ---------- 比較 ---------- */
const calc=()=>{SK.set(DS.eff(D));};
function row(name,r,i,k){const tr=el('tr'),a=el('td'),b=el('td'),h=el('b','',name);h.style.setProperty('--k',COL[i%COL.length]);h.className='dot';a.append(h);
if(r.err)a.append(el('small','',r.err));else if(r.ok){const p=r.q.sp;a.append(el('small','',T.PARTS.map((x,j)=>`${x[0]} ${Math.round(p[j]-(p[j-1]||0))}`).join('、')));}else a.append(el('small','',r.why));
b.append(el('b','',r.err?'不能上場':r.ok?sec(r.time):`停在 ${Math.max(0,Math.round(r.q.s/10))} 公分`));if(k!=null){const x=el('button','','拿掉');x.setAttribute('aria-label','拿掉 '+name);x.onclick=()=>{keep.splice(k,1);$('rc-say').textContent='';table();};b.append(x);}tr.append(a,b);return tr;}
let mine=null;function table(){if(!mine){mine=T.run(D);calc();}$('cmp').replaceChildren(row('目前設計',mine,0),...keep.map((c,k)=>row(c.name,c.r,k+1,k)));
$('mp-old').replaceChildren(...keep.map((c,k)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',c.r.path?line(c.r.path):'');p.style.stroke=COL[(k+1)%COL.length];return p;}));
const full=keep.length>=MAX-1;$('rc-snap').disabled=$('rc-add').disabled=full;if(full)$('rc-say').textContent='最多比較 6 組，先拿掉一組。';}
const add=(name,d)=>{if(keep.length>=MAX-1)return false;const c=JSON.parse(JSON.stringify(d));keep.push({name,r:T.run(c)});calc();table();return true;};
$('rc-snap').onclick=()=>{let n=keep.length+1;while(keep.some(c=>c.name==='第 '+n+' 組'))n++;$('rc-say').textContent='';add('第 '+n+' 組',D);};
$('rc-add').onclick=()=>{$('rc-file').value='';$('rc-file').click();};
$('rc-file').onchange=async e=>{const bad=[];let n=0;for(const f of e.target.files){if(keep.length>=MAX-1){bad.push('最多比較 6 組，其餘沒有加入。');break;}if(f.size>200000){bad.push(`${f.name}：太大，不是設計檔。`);continue;}let r;try{r=DS.unpack(await f.text());}catch(x){r={err:'讀不出來。'};}if(r.err)bad.push(`${f.name}：${r.err}`);else{add(f.name.replace(/\.json$/i,''),r.d);n++;if(r.note)bad.push(`${f.name}：${r.note}`);}}$('rc-say').textContent=[n?`加入 ${n} 份，目前的設計沒有改變。`:'',...bad].join(' ');};
/* ---------- 跑一趟 ---------- */
const part=()=>T.PARTS.find(p=>q.s<p[3])||T.PARTS[T.PARTS.length-1];let v0=[0,0],vel=0;
function panel(){const end=q.end;if(q.t<v0[0]){v0=[q.t,q.sum];vel=0;}if(q.t-v0[0]>1){vel=(q.sum-v0[1])/(q.t-v0[0]);v0=[q.t,q.sum];}$('r-t').textContent=q.t.toFixed(1)+' 秒';$('r-p').textContent=end?.ok?'終點':part()[0];$('r-v').textContent=(q.t&&!end?vel.toFixed(0):0)+' mm/秒';
$('rc-go').textContent=end?'再跑一次':go||cd>0?'暫停':q.t?'繼續':'開始';$('rc-go').disabled=!!car.err;
const s=car.err?car.err+'。':end?(end.ok?`完成，${sec(T.score(q))}。`:end.why):q.blk?'被樁擋住了，先後退，再繞開。':'';const e=$('say');e.hidden=!s;if(e.textContent!==s)e.textContent=s;e.className=car.err||q.blk||end&&!end.ok?'bad':'';
$('mp-now').setAttribute('d',line(trail));$('mp-me').setAttribute('transform',`translate(${q.x.toFixed(0)} ${q.z.toFixed(0)}) rotate(${(-q.h*180/Math.PI).toFixed(1)})`);}
const reset=()=>{q=T.start();trail=[];go=false;cd=0;seen=0;hd=0;bits=[];cut='';msgT=0;$('rbig').replaceChildren();const c=$('rcon');c.getContext('2d').clearRect(0,0,c.width,c.height);hook.cmd?.('S');if(car)panel();};
const drv=a=>{auto=a;$('rm-auto').setAttribute('aria-pressed',a);$('rm-me').setAttribute('aria-pressed',!a);$('pad').hidden=a;$('rc-key').hidden=a;$('rc-go').hidden=!a;reset();speed=a?4:1;pace();};
const pace=()=>{for(const c of $('rc-x').children)c.setAttribute('aria-pressed',+c.dataset.v===speed);};
$('rm-auto').onclick=()=>drv(true);$('rm-me').onclick=()=>drv(false);$('rc-re').onclick=()=>{fly=-1;reset();};$('rc-go').onclick=()=>{fly=-1;if(q.end)reset();if(cd>0){cd=0;$('rbig').replaceChildren();}else if(go)go=false;else if(!q.t&&!calm)cd=3.2;else go=true;panel();};
for(const b of $('rc-x').children)b.onclick=()=>{speed=+b.dataset.v;pace();};
/* 自己開：按了方向就出發 */
function drive(k){if(!on||auto||car.err||q.end)return;fly=-1;if(!go&&!q.t&&k!=='S')big('GO','','',.8);go=true;q.cmd=k;panel();}
let sides='';/* 過關、走錯邊、被擋住、跑完，跳大字 */function news(was){if(q.end){if(q.end.ok){big('完成',T.score(q).toFixed(1)+' 秒','',4);boom();}else big('停下來了',q.end.why,'low warn',4);return;}
if(q.blk&&!was){shake=calm?0:1;big('被樁擋住','先後退，再繞開','low warn',1.6);}const n=q.sp.filter(v=>v!=null).length;if(n>seen){seen=n;big(T.PARTS[n-1][0]+' 通過',q.sp[n-1].toFixed(1)+' 秒','low',1.5);}
const s=q.side.join();if(s!==sides){sides=s;const i=q.side.findIndex((v,i)=>v&&v!==[-1,1][i]);if(i>=0&&!auto)big(i?'這根要走右邊':'這根要走左邊','退回去重繞一次','low warn',2.4);}}
function tick(dt){if(!on||!car||car.err)return null;if(cd>0){const a=Math.ceil(cd-.2);cd-=dt;const b=Math.ceil(cd-.2);if(cd<=0){cd=0;go=true;big('GO','','',.8);panel();}else if(b!==a||!msgT)b>0&&big(String(b),'','',1);}
else if(go&&!q.end){const n=Math.max(1,Math.ceil(dt*speed/.02)),h=dt*speed/n,was=q.blk;for(let i=0;i<n&&!q.end;i++){if(auto)T.pilot(car,q);else if(!q.t&&q.cmd==='S')break;T.step(car,q,h,auto);}const l=trail[trail.length-1];if(!l||Math.hypot(q.x-l[0],q.z-l[1])>8)trail.push([q.x,q.z]);if(q.end)go=false;hook.cmd?.(q.cmd);news(was);panel();}
const F=SK.feet(car.p,car.p,q.l,q.r);return{F,sup:SK.M.support(T.onGround(q,F)),q};}
function show(v,d,h){on=v;if(h)hook=h;if(group)group.visible=v;if(!v){fly=-1;return;}D=d;car=T.car(D);mine=null;calc();reset();table();view(mode);/* 第一次進來先飛一圈看賽道 */if(!flown&&!car.err&&!calm){flown=true;fly=0;shotI=-1;}}
view('chase');
return{manual:()=>!auto,build,clear:()=>{keep=[];$('rc-say').textContent='';$('mp-old').replaceChildren();},show,tick,drive,reset,view,camera,state:()=>({q,car,go,auto,keep,mine,mode,fly,cd}),add,ground:(x,z)=>on?T.ground(x,z):0,place:p=>T.place(q,p)};})();
