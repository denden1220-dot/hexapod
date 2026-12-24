// 電路教學。接線、執行、抓錯三種模式。零件模型、舞台和機器人畫面共用 kit.js
const LAB=(()=>{const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let D=DS.blank(),mode='wire',step=1,cmd='S',link=true,speed=180,name='HEX-01',bug=null,asked=0,right=0,bag=[],tagsOn=true,built=false,vis=false,out=null,ang=[0,0],bot={x:0,y:0,h:0},STEPS=[],showInfo=()=>{};
const KEYS=[...document.querySelectorAll('#remote [data-k]')],NS=9,batOf=()=>DS.bat(D)||DS.BATS[0];
let sync=()=>{},draw=()=>{},clock=1e9,replay=()=>{},demoF=false,demoLink=false;
const weak=()=>batOf().v<7;
/* ---------- 模式 ---------- */
for(const m of['wire','run','bug'])$('lm-'+m).onclick=()=>setMode(m);
function setMode(m){mode=m;for(const k of['wire','run','bug'])$('lm-'+k).setAttribute('aria-pressed',k===m);$('l-wire').hidden=m!=='wire';$('l-run').hidden=m!=='run';$('l-bug').hidden=$('l-quiz').hidden=m!=='bug';$('l-remote').hidden=m==='wire';cmd='S';link=true;bot={x:0,y:0,h:0};if(m==='bug')newBug();else bug=null;if(m==='wire')goStep(step);apply();}
/* ---------- 接線 ---------- */
$('lsteps').innerHTML=Array.from({length:NS},(_,i)=>`<button id="ls-${i+1}">${i+1}</button>`).join('');
for(let i=1;i<=NS;i++)$('ls-'+i).onclick=()=>goStep(i);
$('lw-prev').onclick=()=>goStep(step-1);$('lw-next').onclick=()=>step===NS?setMode('run'):goStep(step+1);
function goStep(n){step=Math.max(1,Math.min(NS,n));const s=STEPS[step-1];$('lw-t').textContent=s[0];$('lw-p').textContent=s[1];$('lw-l').replaceChildren(...s[2].map(t=>{const e=document.createElement('li');e.textContent=t;return e;}));INFO.link($('lw-l'));
STEPS.forEach((q,i)=>{const b=$('ls-'+(i+1));b.setAttribute('aria-pressed',i+1===step);b.setAttribute('aria-label',`步驟 ${i+1}：${q[0]}`);});$('lw-prev').hidden=step===1;$('lw-next').textContent=step===NS?'開始遙控':'下一步';replay();}
$('lw-re').onclick=()=>replay();
/* ---------- 遙控與程式 ---------- */
for(const b of KEYS)b.onclick=()=>{cmd=b.dataset.k;apply();};
/* 斷線後程式會停車，重新連上也不會自己再走，要重按 */$('lr-link').onclick=()=>{link=!link;if(!link&&bug?.id!=='lost')cmd='S';apply();};
$('i-spd').oninput=e=>{speed=+e.target.value;apply();};
$('i-name').oninput=e=>{const v=e.target.value.replace(/[^A-Za-z0-9_-]/g,'');if(v!==e.target.value)e.target.value=v;name=v||'HEX-01';apply();};
const src=()=>CIR.code({name,speed});
/* 瀏覽器不給剪貼簿時，用隱藏文字框複製 */const pickCode=()=>{const q=document.createElement('textarea');q.value=CIR.code({name});document.body.append(q);q.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}q.remove();$('lcopied').textContent=ok?'已複製':'這個瀏覽器不能自動複製，請到「電路」頁的「執行」選取程式。';};
$('lcopy').onclick=()=>{if(!navigator.clipboard?.writeText)return pickCode();navigator.clipboard.writeText(CIR.code({name}))/* 「控制」頁看到的和複製的一樣，速度固定 180 */.then(()=>$('lcopied').textContent='已複製',pickCode);};
let shown='';function drawCode(){const t=src(),key=t+out.lines;if(key===shown)return;shown=key;const box=$('lcode');box.replaceChildren(...t.trimEnd().split('\n').map((s,i)=>{const e=document.createElement('div');e.textContent=s||' ';if(out.lines.includes(i))e.className='on';return e;}));}
function apply(){/* 抓錯題固定用標準速度與正常電池，現象才會和題目一致 */out=CIR.run(cmd,{speed:bug?180:speed,bug:bug?bug.id:'',link,weak:!bug&&weak()});for(const b of KEYS)b.setAttribute('aria-pressed',b.dataset.k===cmd);$('lr-link').setAttribute('aria-pressed',!link);$('lr-link').textContent=link?'手機斷線':'重新連線';for(const b of KEYS)b.disabled=!link;
$('o-spd').textContent=`${speed}（${Math.round(speed/255*100)} %）`;
$('act').textContent=!out.esp?'ESP32 沒有電，不動':out.low&&(out.L||out.R)?out.move+'，但是很慢':out.move;
$('pins').replaceChildren(...Object.keys(CIR.PIN).map(k=>{const e=document.createElement('div'),b=document.createElement('b'),v=out.pin[k];e.textContent=k;e.append(document.createElement('br'),`腳 ${CIR.PIN[k]}`);b.textContent=k[0]==='E'?v:v?'高':'低';if(v)e.className='hi';e.append(b);return e;}));if(mode==='run')drawCode();sync();}
/* ---------- 抓錯 ---------- */
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function newBug(id){if(!bag.length)bag=mix(CIR.BUGS);bug=typeof id==='string'?CIR.BUGS.find(b=>b.id===id):bag.pop();let tried=false,done=false;cmd='S';link=true;bot={x:0,y:0,h:0};$('lb-s').textContent=bug.s;$('verdict').textContent=$('lb-why').textContent='';
const cur=bug,list=mix([cur,...mix(CIR.BUGS.filter(b=>b!==cur)).slice(0,3)]);$('opts').replaceChildren(...list.map(o=>{const b=document.createElement('button');b.textContent=o.a;b.onclick=()=>{if(done)return;const ok=o===cur;if(!tried){asked++;if(ok)right++;}tried=true;b.className=ok?'ok':'no';$('verdict').textContent=ok?'答對了':'不是這個，再看一次現象';if(ok){done=true;$('lb-why').textContent=cur.why;}$('score').textContent=`一次答對 ${right}／${asked} 題`;};return b;}));apply();}
$('lb-next').onclick=()=>newBug();
/* 平面接線圖：3D 開不起來時也能用 */
$('lc-dia').onclick=()=>{const on=$('dia').hidden,c=$('v-lab').querySelector('canvas'),m=$('lmsg');$('dia').hidden=!on;$('v-lab').classList.toggle('dia',on);if(c)c.hidden=on;if(m)m.hidden=on;$('ltags').hidden=on;$('lc-dia').setAttribute('aria-pressed',on);for(const k of['home','top','tag'])$('lc-'+k).hidden=on;};
/* ---------- 每個畫面 ---------- */
function frame(dt){if(!vis||!out)return;const go=mode!=='wire',l=go?out.L/255:0,r=go?out.R/255:0;ang[0]+=(l+(demoF?.6:0))*dt*6;ang[1]+=(r+(demoF?.6:0))*dt*6;bot.h+=(l-r)*dt*1.1;const v=(l+r)*dt*32;bot.x+=Math.cos(bot.h)*v;bot.y+=Math.sin(bot.h)*v;const w=(a,m)=>((a+m)%(2*m)+2*m)%(2*m)-m;bot.x=w(bot.x,150);bot.y=w(bot.y,56);$('bot').setAttribute('transform',`translate(${bot.x.toFixed(1)} ${bot.y.toFixed(1)}) rotate(${(bot.h*180/Math.PI).toFixed(1)})`);draw(dt);}
function show(on,d,info){vis=on;if(info)showInfo=info;if(!on)return;D=d;STEPS=CIR.steps(batOf());$('dia').innerHTML=DECK.wiring(batOf().name);if(!built){built=true;try{if(!window.THREE)throw 0;build();$('lmsg').remove();}catch(e){console.error(e);$('lmsg').textContent='這台電腦無法顯示 3D 畫面，右側的步驟、程式和平面接線圖仍可使用。';}}
if(mode==='wire')goStep(step);apply();}
/* ---------- 3D：從機器人後方往前看，左馬達在左、右馬達在右 ---------- */
let scene=null;function build(){const el=$('v-lab'),ST=KIT.stage(el,{home:{a:0,e:.86,d:455,x:0,y:14,z:8},tags:$('ltags'),fit:1.5}),{G,wire,box,world}=KIT,T=KIT.T,S=ST.S,C=Object.fromEntries(CIR.WIRES.map(w=>[w[0],w[2]])),RED='#c8382c',BLK='#2b3032';scene=S;
const parts=[],part=(at,g)=>{g.userData.at=at;S.add(g);parts.push(g);return g;},add=(a,b)=>a.map((v,i)=>v+b[i]);
const drv=KIT.drv();drv.position.set(0,0,-34);part(1,drv);const esp=KIT.esp();esp.position.set(24,0,48);part(1,esp);
/* 馬達平放在桌上，軸朝上，不用另外做支架 */const M=[-1,1].map(s=>{const g=G(),m=KIT.motor(s),k=KIT.crank(15,s*15);m.add(k);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(-s,0,0),new T.Vector3(0,s,0)));m.position.y=9.9;g.add(m);g.position.set(s*100,0,-34);part(1,g);return{g,m,k};});
const dp=k=>world(drv,drv.userData.pin[k]),ep=k=>world(esp,esp.userData.pin[k]),mp=(i,k)=>world(M[i].m,M[i].m.userData.pin[k]);
const plug=p=>box(2.4,9,2.4,KIT.MAT.blk,p[0],p[1]+1,p[2],.3);
const sig=(a,b,c,h)=>{const p=dp(a),q=ep(b);return G(wire([add(p,[0,5,0]),add(p,[0,h,3]),[(p[0]+q[0])/2,h+16,(p[2]+q[2])/2],add(q,[0,h,-4]),add(q,[0,5,0])],c),plug(p),plug(q));};
const pow=(a,b,c,h)=>{const p=dp(a),q=ep(b);return G(wire([add(p,[0,0,-2]),add(p,[0,0,5]),[(p[0]*2+q[0])/3,h,p[2]+16],add(q,[-1,h,-5]),add(q,[0,5,0])],c),plug(q));};
const W={};CIR.WIRES.forEach(([a,b,c],i)=>W[a]=part(i<1?4:i<4?5:6,i<1?pow(a,b,c,20):sig(a,b,c,14+(i%3)*2)));W.wrong=part(5,sig('IN1',14,C.IN1,17));
{const p=dp('GND');W.loose=part(4,G(wire([add(p,[0,0,-2]),add(p,[0,0,6]),add(p,[3,8,18]),add(p,[8,2,30]),add(p,[12,1.2,38])],BLK)));}
/* 馬達線：m 馬達（0 左、1 右），t 端子，k 第幾條 */
const mot=(m,t,k)=>{const o=dp(t),e=mp(m,k?'b':'a'),s=Math.sign(o[0]),same=(s<0)===(m===0),d=m?1:-1,y=1.6+k*2.4;return wire(same?[add(o,[-s*2,0,0]),add(o,[s*7,0,0]),[s*40,5+k*2.4,o[2]+16+k*5],[s*58,y+1,2+k*5],[d*78,y+1,22+k*5],[e[0]-d*5,e[1]*.55,e[2]+9],add(e,[0,0,-1])]:[add(o,[-s*2,0,0]),add(o,[s*7,0,0]),[s*36,34+k*4,-20+k*4],[0,50+k*4,-6+k*5],[d*56,36+k*4,16+k*4],[e[0]-d*4,e[1]+2,e[2]+10],add(e,[0,0,-1])],k?BLK:RED);};
W.mL=part(3,G(mot(0,'OUT1',0),mot(0,'OUT2',1)));W.mR=part(3,G(mot(1,'OUT3',0),mot(1,'OUT4',1)));W.mLx=part(3,G(mot(0,'OUT2',0),mot(0,'OUT1',1)));W.cL=part(3,G(mot(0,'OUT3',0),mot(0,'OUT4',1)));W.cR=part(3,G(mot(1,'OUT1',0),mot(1,'OUT2',1)));
/* 電池盒 */
const batG=part(1,G()),lead=part(7,G());let batK='',bat=null;const battery=()=>{const b=batOf();if(b.id===batK)return;batK=b.id;KIT.dump(batG);KIT.dump(lead);bat=KIT.bat(b);batG.position.set(-72,0,56);batG.add(bat);const n=(k,t,c,z)=>{const p=world(bat,bat.userData.pin[k]),q=dp(t);return wire([add(p,[-1,0,0]),add(p,[7,-1,z]),[q[0]-6+z,3,q[2]+30],add(q,[0,0,7]),add(q,[0,0,-2])],c,1.1);};const y=batG.position.y;batG.position.y=0;lead.add(n('+','12V',RED,-1),n('-','GND',BLK,1));batG.position.y=y;};
/* ESP32 的電池板和短 USB 線 */const cellG=part(1,KIT.b2());cellG.position.set(22,0,90);{const a=[-30,7.8,88],b=[-4,8.2,48];W.usb2=part(9,G(box(12,6,9,KIT.MAT.dark,b[0]-6,b[1],b[2],1),box(14,6,11,KIT.MAT.dark,a[0]-6,a[1],a[2],1),wire([[a[0]-12,a[1],a[2]],[a[0]-24,6,a[2]-3],[-50,3,70],[-34,6,b[2]+2],[b[0]-12,b[1],b[2]]],'#23292a',1.7)));}
/* 手機與 USB 線 */
const pt=new T.CanvasTexture(document.createElement('canvas'));pt.image.width=240;pt.image.height=440;pt.colorSpace=T.SRGBColorSpace;const phone=G();{const b=box(44,82,4,KIT.MAT.blk,0,2,0,5);b.rotation.x=-Math.PI/2;const m=new T.Mesh(new T.PlaneGeometry(40,74),new T.MeshBasicMaterial({map:pt}));m.rotation.x=-Math.PI/2;m.position.y=4.2;phone.add(b,m);phone.position.set(108,0,66);}part(9,phone);let ps='';
const screen=()=>{const ok=mode==='wire'?demoLink:link&&out.esp,c0=mode==='wire'?demoF?'F':'':cmd,k=ok+c0+name;if(k===ps)return;ps=k;const g=pt.image.getContext('2d');g.fillStyle='#f4f6f5';g.fillRect(0,0,240,440);g.textAlign='center';g.fillStyle=ok?'#176b45':'#a93226';g.fillRect(0,0,240,74);g.fillStyle='#fff';g.font='700 26px "Noto Sans TC","Microsoft JhengHei",sans-serif';g.fillText(ok?name:'未連線',120,46);for(const[c,x,y]of[['F',120,150],['L',50,235],['S',120,235],['R',190,235],['B',120,320]]){g.fillStyle=ok&&c===c0?'#14594a':'#dfe6e3';g.beginPath();g.arc(x,y,32,0,7);g.fill();g.fillStyle=ok&&c===c0?'#fff':'#1b2322';g.fillText(c,x,y+9);}pt.needsUpdate=true;};
let usb;{const u=[24-32,8,48];usb=part(8,G(box(12,6,9,KIT.MAT.dark,u[0],u[1],u[2],1),wire([add(u,[-5,0,0]),add(u,[-16,-3,2]),add(u,[-22,-6.4,20]),add(u,[-18,-6.4,46]),add(u,[-26,-6.4,90])],'#e7e9e6',1.6)));usb.userData.only=8;}
/* 標籤：左右馬達、電路板一直看得到，按了有介紹 */
const info=(id)=>()=>showInfo(id),at=(k,y=9)=>()=>add(dp(k),[0,y,0]),ae=(k,y=12)=>()=>add(ep(k),[0,y,0]),bp=()=>[-72,batOf().h+6,56],sw2=()=>[-9,10,106],sw=()=>[-72+batOf().l/2-8,8,56+batOf().w/2+6];
const TAGS=[['mL','左馬達',()=>[-100,36,-40],info('motor')],['mR','右馬達',()=>[100,36,-40],info('motor')],['drv','L298N',()=>[0,34,-52],info('drv')],['esp','ESP32',()=>[40,14,56],info('esp')],['bat','馬達電池',bp,info('bat')],['b2','ESP32 電池',()=>[34,20,92],info('b2')],
[1,'前側方向',()=>[0,2,-92]],[2,'拔掉 ENA 跳帽',at('ENA')],[2,'拔掉 ENB 跳帽',at('ENB')],[2,'5V 致能：留著',()=>add(dp('12V'),[2,10,-14])],[3,'OUT1、OUT2',at('OUT1',7)],[3,'OUT3、OUT4',at('OUT3',7)],[4,'5V：空著',at('5V',4)],[4,'GND 到 GND',ae(13,20)],[5,'13、27、26',ae(14)],[6,'25、33、32',ae(33)],[7,'紅線：12V',at('12V',3)],[7,'黑線：GND',()=>add(dp('GND'),[4,1,14])],[8,'接電腦 USB',()=>[-8,16,54]],[8,'電池開關：關',sw],[8,'電池板開關：關',sw2],[9,'手機',()=>[106,8,40]],[9,'開關：開',sw],[9,'短 USB 線',()=>[-52,8,72]],[9,'電池板：開',sw2]].map(([id,t,p,f],i)=>({id:i,k:id,t,p0:p,info:f}));
/* ---------- 每一步的動畫：依序做，f 從 0 到 1。li 是對應到右邊第幾項 ---------- */
const ez=f=>1-(1-f)**3,drop=p=>f=>{p.visible=f>0;p.position.y=(1-ez(f))*46;},grow=g=>f=>{const c=g.children,w=c.filter(q=>q.geometry.type==='TubeGeometry'),n=w.length;w.forEach((q,i)=>KIT.grow(q,Math.max(0,Math.min(1,f*n-i))));c.filter(q=>!w.includes(q)).forEach((q,i,a)=>q.visible=i<a.length-1?f>0:f>=1);},one=(g,i)=>f=>KIT.grow(g().children[i],f);
const J=drv.userData,home=Object.fromEntries(['ja','jb','j5'].map(k=>[k,J[k].position.clone()])),pull=(k,x)=>f=>{const o=home[k],q=J[k],a=ez(Math.min(1,f*2)),b=ez(Math.max(0,f*2-1));q.visible=true;q.position.set(o.x+(x-o.x)*b,o.y+20*a-(o.y+17.5)*b,o.z+16*b);};
const ACT={1:[[0,drop(esp)],[1,drop(drv)],[2,f=>M.forEach(q=>drop(q.g)(f))],[3,drop(batG)],[4,drop(cellG)]],2:[[0,pull('ja',4)],[0,pull('jb',14)],[2,f=>J.j5.position.y=home.j5.y+(f<1?Math.abs(Math.sin(f*Math.PI*3))*3:0)]],3:[[1,grow(W.mL)],[2,grow(W.mR)]],4:[[0,grow(W.GND)]],5:[[0,grow(W.ENA)],[1,grow(W.IN1)],[2,grow(W.IN2)]],6:[[0,grow(W.IN3)],[1,grow(W.IN4)],[2,grow(W.ENB)]],7:[[0,one(()=>lead,0)],[1,one(()=>lead,1)]],
8:[[0,()=>{bat.userData.sw(false);cellG.userData.sw(false);cellG.userData.led.userData.on(false);}],[1,f=>{usb.visible=f>0;usb.position.x=-40*(1-ez(f));J8(f>=1);}],[2,f=>{if(f>0)J8(f>=1||Math.sin(f*40)>0);}],[3,f=>{if(f>0){usb.position.x=-46*ez(f);usb.visible=f<1;J8(f<.3);}}]],9:[[0,f=>{W.usb2.visible=f>0;W.usb2.position.x=-30*(1-ez(f));}],[1,f=>{const v=f>.5;cellG.userData.sw(v);cellG.userData.led.userData.on(v);J8(v);}],[2,f=>{const v=f>.5;bat.userData.sw(v);J.led.userData.on(v);}],[3,f=>{phone.visible=f>0;phone.position.y=(1-ez(f))*46;demoLink=f>=1;}],[4,f=>demoF=f>0]]},J8=v=>esp.userData.led.userData.on(v),LEN=.9,GAP=.3;
/* 其他步驟都停在做完的樣子，只有這一步依時間播 */const rest=()=>{demoF=demoLink=false;for(const k in home)J[k].position.copy(home[k]);usb.position.x=0;if(W.usb2)W.usb2.position.x=0;for(const n in ACT)if(n!=='8'&&n!=='9'&&n!=='2')for(const[,f]of ACT[n])f(1);};
const play=()=>{const a=mode==='wire'?ACT[step]:null;let on=-1;if(a)a.forEach(([li,f],i)=>{const t=(clock-i*(LEN+GAP))/LEN,v=Math.max(0,Math.min(1,t));f(v);if(t>0)on=li;});if(mode==='wire')[...$('lw-l').children].forEach((e,i)=>e.classList.toggle('now',i===on));if(out)screen();};
replay=()=>{clock=calm?1e9:0;sync();play();};
const word=v=>v>0?'往前轉':v<0?'往後轉':'停';
sync=()=>{battery();rest();const n=mode==='wire'?step:NS,b=bug?bug.id:'';for(const p of parts){const show=p.userData.only?mode==='wire'&&n===p.userData.only:p.userData.at<=n;p.visible=show;p.position.y=0;}
const u=drv.userData;u.ja.visible=n<2||b==='jump';u.jb.visible=n<2;const v=(w,on)=>{w.visible=w.visible&&on;};v(W.GND,b!=='gnd');v(W.loose,b==='gnd');v(W.IN1,b!=='pin');v(W.wrong,b==='pin');v(W.ENA,b!=='jump');v(W.mL,b!=='swap'&&b!=='cross');v(W.mR,b!=='cross');v(W.mLx,b==='swap');v(W.cL,b==='cross');v(W.cR,b==='cross');
const pw=mode!=='wire'||step===9,e=pw&&out&&(mode==='wire'||out.esp)||mode==='wire'&&step===8;const p2=pw&&!(out&&mode!=='wire'&&!out.esp);cellG.userData.sw(p2);cellG.userData.led.userData.on(p2);bat.userData.sw(pw);u.led.userData.on(pw);esp.userData.led.userData.on(e);if(out)screen();
const run=mode!=='wire'&&out;for(const t of TAGS){if(t.k==='mL')t.t='左馬達'+(run?'：'+word(out.L):'');if(t.k==='mR')t.t='右馬達'+(run?'：'+word(out.R):'');if(t.k==='esp')t.t='ESP32'+(run&&!out.esp?'：沒電':'');t.show=tagsOn&&(typeof t.k==='string'?mode!=='wire'||step===1||t.k[0]==='m':mode==='wire'&&t.k===step);}};
$('lc-home').onclick=ST.home;$('lc-top').onclick=()=>ST.go({a:0,e:1.5});$('lc-tag').onclick=()=>{tagsOn=!tagsOn;$('lc-tag').setAttribute('aria-pressed',tagsOn);sync();};
const PUT={esp:()=>esp.visible,drv:()=>drv.visible,mL:()=>M[0].g.visible,mR:()=>M[1].g.visible,bat:()=>batG.visible,b2:()=>cellG.visible,1:()=>M[0].g.visible};
draw=dt=>{clock+=dt;play();/* 零件還沒放上來，先不要出現它的標籤 */M.forEach((m,i)=>m.k.rotation.z=-ang[i]);const see=TAGS.filter(t=>t.show&&(PUT[t.k]||(()=>true))());for(const t of see)t.p=t.p0();ST.render(dt,[0,14,8],see);};
sync();replay();}
return{src,scene:()=>scene,show,frame,setMode,goStep,force:id=>{if(mode!=='bug')setMode('bug');newBug(id);},state:()=>({mode,step,cmd,link,bug:bug&&bug.id,out}),cmd:c=>{cmd=c;apply();}};})();
