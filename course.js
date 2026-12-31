/* 通識、控制實驗、成果三組文件頁。頁面用程式組出來，放進 #p-basic、#p-exp、#p-end。
   實驗的「驗證」打勾存在設計檔的 done 裡（gate.l1@1 到 gate.l6@1），和過關檢核同一欄。 */
const COURSE=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const ul=a=>{const u=el('ul');for(const x of a)u.append(el('li','',x));return u;};
const sec=(h,...n)=>{const s=el('section');if(h)s.append(el('h2','',h));s.append(...n);return s;};
const art=(id,...n)=>{const a=el('article');a.id='d-'+id;a.hidden=true;a.append(...n);return a;};
const grid=(...n)=>{const d=el('div','two');d.append(...n);return d;};
const code=UI.code,btn=UI.btn;
const table=(head,rows)=>{const t=el('table','ltb'),h=el('tr');for(const x of head)h.append(el('th','',x));t.append(h);for(const r of rows){const q=el('tr');r.forEach((x,i)=>q.append(el(i?'td':'th','',x)));t.append(q);}return t;};
const H={done:()=>[],mark:()=>{},go:()=>{}};
const KEYS=['l1','l2','l3','l4','l5','l6'];
/* 教材改過的實驗換版本：LAB03 換成單馬達程式，舊的勾要重新驗收 */const VER={l3:2},key=i=>`gate.${KEYS[i]}@${VER[KEYS[i]]||1}`;

/* ---------- 通識 ---------- */
const BASIC=[...BASICS.P,
['pins','認識電路板',()=>art('pins',BOARD.view((a,b)=>H.go(a,b)))],
['wires','麵包板與導線',CODING.wires],
['lang','Arduino 程式入門',CODING.lang],
['quick','每堂快速檢查',()=>art('quick',UI.sld('開始之前，四項打勾',UI.quick()),UI.sld('30 秒測試：上傳閃燈程式',(()=>{const g=el('div','two');for(const[t,x]of[['板上小燈','0.5 秒亮、0.5 秒暗。有些板子沒有小燈，看監控窗就好。'],['監控窗','輪流印出 ON、OFF。都對，代表軟體、板子和線都正常。']]){const c=el('div','bcard pad');c.append(el('h3','',t),el('p','',x));g.append(c);}return g;})(),(()=>{const r=el('div','row');r.append(btn('到 LAB01 複製程式',()=>H.go('exp','e1')),btn('看這一節領什麼',()=>H.need(0)));return r;})()))],
['feed','供電方式整理',BASICS.feed],
['aim','設計方向',AIM.page]
];

/* ---------- 控制實驗 ---------- */
let CTX={log(){},code(){},sim(){}};
let tick=null;const live=[];
const loop=()=>{for(const f of live)f();};
const run=f=>{live.push(f);if(!tick)tick=setInterval(loop,100);};
const vis=e=>e.isConnected&&e.offsetParent!==null;
const range=(min,max,v,on)=>{const r=el('input');r.type='range';r.min=min;r.max=max;r.value=v;r.oninput=()=>on(+r.value);return r;};
const lbl=(t,...n)=>{const l=el('label','lw');l.append(el('span','',t),...n);return l;};

function wBlink(){const cx=CTX,w=el('div','wg'),led=el('div','led'),say=el('p','','');let ms=500,on=false,t=0;
 const r=range(100,1500,500,v=>{ms=v;say.textContent=`亮 ${ms} 毫秒、暗 ${ms} 毫秒，一秒閃 ${(1000/(2*ms)).toFixed(1)} 次。delay(${ms});`;cx.code(c=>c.replace(/delay\(\d+\)/g,`delay(${ms})`));});r.step=100;r.oninput();
 run(()=>{if(!vis(w))return;t+=100;if(t>=ms){t=0;on=!on;led.classList.toggle('on',on);cx.sim({led:on?1:0});cx.log(on?'ON':'OFF');}});
 w.append(lbl('delay 幾毫秒',r),led,say);return w;}

function wPwm(){const cx=CTX,w=el('div','wg'),led=el('div','led'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),say=el('p','','');svg.setAttribute('viewBox','0 0 300 70');svg.setAttribute('role','img');svg.setAttribute('aria-label','PWM 波形，高的部分占整個週期的比例就是占空比');
 const draw=d=>{const p=d/255,u=75;let o='M0 60';for(let i=0;i<4;i++){const x=i*u;o+=`L${x} 10L${x+u*p} 10L${x+u*p} 60L${x+u} 60`;}svg.innerHTML=`<path d="${o}" fill="none" stroke="currentColor" stroke-width="3"/>`;cx.sim({led:p});led.style.opacity=.12+.88*p;led.classList.add('on');say.textContent=`ledcWrite(LED, ${d});　占空比 ${Math.round(p*100)}%，平均電壓約 ${(3.3*p).toFixed(1)} V`;};
 const r=range(0,255,128,v=>{draw(v);cx.log(String(v));});draw(128);w.append(lbl('亮度 duty（0 到 255）',r),svg,led,say,el('p','lsub','滑桿只是示範，上傳後亮度會自己變。'));return w;}

function wMotor(){const cx=CTX,w=el('div','wg'),m=el('div','mot'),say=el('p',''),a=el('p','lsub');let p=0,q=0;
 const draw=()=>{const d=CIR.own.l,n=(p-q)*d;m.style.animationDuration=n?(2.4-1.9*Math.abs(n)/255)+'s':'0s';m.style.animationDirection=n<0?'reverse':'normal';m.classList.toggle('stop',!n);
  say.textContent=n>0?`往前轉，速度 ${Math.round(n/2.55)}%`:n<0?`往後轉，速度 ${Math.round(-n/2.55)}%`:(p||q)?'兩腳一樣大：煞車，不會轉':'兩腳都是 0：停止';a.textContent=`IN1 = ${p}、IN2 = ${q}`;cx.sim(d>0?{a:p,b:q}:{a:q,b:p});};UI.onOwn(draw);/* 馬達是反的（L_DIR −1）時，IN2 那支才是往前 */
 const lg=()=>cx.log(`${p===q?'STOP':(p-q)*CIR.own.l>0?'FORWARD':'BACK'} IN1=${p} IN2=${q}`),r1=range(0,255,0,v=>{p=v;draw();lg();}),r2=range(0,255,0,v=>{q=v;draw();lg();});draw();
 w.append(lbl('IN1 的 PWM',r1),lbl('IN2 的 PWM',r2),m,say,a,el('p','lsub','寫程式時：一支送 PWM，另一支給 0。'));return w;}

function wFn(){const cx=CTX,w=el('div','wg'),say=el('p','lsub','點一列，看這個函式送出什麼、機器人怎麼動。');
 const rows=[['forward','前進','F'],['backward','後退','B'],['turnLeft','左轉','L'],['turnRight','右轉','R'],['stopMotor','停止','S']],t=el('table','ltb');
 const h=el('tr');for(const x of['函式','IN1','IN2','IN3','IN4','結果'])h.append(el('th','',x));t.append(h);
 for(const[fn,,c]of rows){let o=CIR.run(c,{speed:CIR.own.speed});const q=el('tr','pick'),kk=['IN1','IN2','IN3','IN4'],/* 設成 −1 的那一側，兩支腳對調，和右邊的程式一樣 */pin=k=>o.pin[k==='IN1'||k==='IN2'?CIR.own.l<0?{IN1:'IN2',IN2:'IN1'}[k]:k:CIR.own.r<0?{IN3:'IN4',IN4:'IN3'}[k]:k];q.tabIndex=0;q.append(el('th','',fn+'()'));for(const k of kk)q.append(el('td','',pin(k)));UI.onOwn(()=>{o=CIR.run(c,{speed:CIR.own.speed});kk.forEach((k,i)=>q.children[i+1].textContent=pin(k));if(q.classList.contains('on'))cx.sim({a:o.pin.IN1,b:o.pin.IN2,c:o.pin.IN3,d:o.pin.IN4});});q.append(el('td','',o.move));const hit=()=>{for(const y of t.querySelectorAll('tr.pick'))y.classList.toggle('on',y===q);say.textContent=`${fn}()：${o.move}`;cx.sim({a:o.pin.IN1,b:o.pin.IN2,c:o.pin.IN3,d:o.pin.IN4});cx.log({F:'FORWARD',B:'BACKWARD',L:'LEFT',R:'RIGHT',S:'STOP'}[c]);};q.onclick=hit;q.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit();}};t.append(q);}
 w.append(t,say);return w;}

function wPrompt(){const w=el('div','wg'),sel=el('select'),box=el('textarea'),btn=el('button','','複製提示詞');sel.setAttribute('aria-label','想做的功能');btn.type='button';box.readOnly=true;box.rows=10;
 const OPT=['手機遙控頁多一個速度滑桿','手機遙控頁換成自己設計的外觀','前進時亮一顆 LED，後退時亮另一顆','夾爪的伺服馬達用手機滑桿控制 0 到 180 度（加分）','我自己想的功能（寫在這裡再改）'];
 for(const o of OPT)sel.append(new Option(o,o));
 const make=()=>box.value=CIR.ask(sel.value);
 sel.onchange=make;make();
 btn.onclick=()=>UI.copy(box.value,btn);
 w.append(lbl('想做的功能',sel),box,el('p','lsub','貼程式給 AI 前，先把 Wi-Fi 密碼換成假的；不要貼姓名、座號。'),btn);return w;}

function wServo(){const w=el('div','wg'),say=el('p',''),bar=el('div','claw');
 const draw=d=>{const us=Math.round(500+d/180*1900);bar.style.setProperty('--a',d);say.textContent=`${d} 度：脈衝 ${(us/1000).toFixed(2)} 毫秒，每 20 毫秒一次；servoAngle(${d});`;SIM.set('grip',{deg:d});};
 const r=range(0,180,90,draw);draw(90);w.append(lbl('角度',r),bar,say);return w;}

function figLed(){const w=el('div','figled');w.innerHTML=`<svg viewBox="0 30 420 140" role="img" aria-label="接線圖：2 號腳經 220 歐姆電阻接 LED 長腳，LED 短腳接 GND">
<rect x="10" y="60" width="130" height="100" rx="8" fill="#2f4f8f"/><text x="75" y="112" fill="#fff" font-size="15" text-anchor="middle" font-weight="700">ESP32</text><text x="75" y="134" fill="#cfe0ff" font-size="12" text-anchor="middle">主控板</text>
<circle cx="140" cy="85" r="5" fill="#d99a1b"/><circle cx="140" cy="135" r="5" fill="#2b3032"/>
<path d="M140 85H210" stroke="#d99a1b" stroke-width="4" fill="none"/><rect x="210" y="76" width="56" height="18" rx="4" fill="#d8b878" stroke="#7a5a1a" stroke-width="2"/>
<path d="M266 85H318" stroke="#d99a1b" stroke-width="4" fill="none"/><circle cx="340" cy="85" r="22" fill="#e04a3c" stroke="#8a1d12" stroke-width="3"/><path d="M318 85h-0" /><path d="M340 107V135H140" stroke="#2b3032" stroke-width="4" fill="none"/>
<g font-size="13" fill="currentColor"><text x="140" y="52" text-anchor="middle">2 號腳</text><text x="238" y="62" text-anchor="middle">220 Ω 電阻</text><text x="352" y="52" text-anchor="middle">LED</text><text x="296" y="74" text-anchor="middle">長腳 ＋</text><text x="372" y="126" text-anchor="middle">短腳 －</text><text x="240" y="158" text-anchor="middle">GND（短腳回這裡）</text></g></svg>`;return w;}
function figMotor(two){const w=el('div','figled');const right=two?`<rect x="330" y="150" width="70" height="34" rx="8" fill="#b9bfc4" stroke="#555" stroke-width="2"/><text x="365" y="172" text-anchor="middle" font-size="13" fill="#222">右馬達</text><path d="M246 118H290V167H330M246 134H300V177H330" stroke="#8353b0" stroke-width="3" fill="none"/>`:'';
w.innerHTML=`<svg viewBox="0 0 420 230" role="img" aria-label="接線圖：主控板的 27、26${two?'、33、32':''} 號腳接馬達驅動模組的 IN 腳，馬達接 OUT 端子"><rect x="8" y="50" width="100" height="120" rx="8" fill="#2f4f8f"/><text x="58" y="112" fill="#fff" font-size="15" text-anchor="middle" font-weight="700">ESP32</text>
<rect x="150" y="40" width="96" height="140" rx="8" fill="#a8312b"/><text x="198" y="62" fill="#fff" font-size="13" text-anchor="middle" font-weight="700">L298N</text><text x="198" y="170" fill="#ffe9a8" font-size="12" text-anchor="middle">跳帽留著</text>
<path d="M108 80H150" stroke="#3c9a55" stroke-width="3"/><path d="M108 96H150" stroke="#3576bd" stroke-width="3"/>${two?'<path d="M108 112H150" stroke="#8353b0" stroke-width="3"/><path d="M108 128H150" stroke="#1e97a0" stroke-width="3"/>':''}<path d="M108 150H150" stroke="#2b3032" stroke-width="3"/>
<g font-size="12" fill="#fff"><text x="154" y="84">IN1</text><text x="154" y="100">IN2</text>${two?'<text x="154" y="116">IN3</text><text x="154" y="132">IN4</text>':''}</g>
<g font-size="12" fill="currentColor"><text x="112" y="76" font-size="11">27</text><text x="112" y="92" font-size="11">26</text>${two?'<text x="112" y="108" font-size="11">33</text><text x="112" y="124" font-size="11">32</text>':''}<text x="112" y="146" font-size="11">GND</text></g>
<rect x="330" y="56" width="70" height="34" rx="8" fill="#b9bfc4" stroke="#555" stroke-width="2"/><text x="365" y="78" text-anchor="middle" font-size="13" fill="#222">左馬達</text><path d="M246 70H290V66H330M246 86H300V80H330" stroke="#3576bd" stroke-width="3" fill="none"/>${right}
<text x="290" y="60" font-size="11" fill="currentColor" text-anchor="middle">OUT1、OUT2</text>${two?'<text x="290" y="205" font-size="11" fill="currentColor" text-anchor="middle">OUT3、OUT4</text>':''}</svg>`;return w;}
/* LAB05 的 B 段：按鍵送指令，看兩顆馬達。手機斷線超過 0.8 秒，程式會自己停 */
function wRemote(){const w=el('div','wg'),say=el('p','','');say.setAttribute('role','status');let k='S',off=0;const N={F:'前進',L:'左轉',S:'停止',R:'右轉',B:'後退'},pad=el('div','rpad'),bs={};
const draw=()=>{SIM.set('e5',{b:1,k,off});for(const q in bs)bs[q].setAttribute('aria-pressed',!off&&q===k);cut.setAttribute('aria-pressed',!!off);cut.textContent=off?'手機重新連線':'關掉手機 Wi-Fi';};
for(const q in N){const b=btn(N[q],()=>{if(off)return;k=q;say.textContent=q==='S'?'收到 S，四支控制腳都是 0，馬達停止。':`收到 ${q}：${CIR.run(q).move}。`;draw();});b.dataset.k=q;bs[q]=b;pad.append(b);}
const cut=btn('',()=>{off=off?0:1;k='S';say.textContent=off?'超過 0.8 秒沒有收到指令，程式自動停止。':'重新連線後不會自己走，要再按一次。';draw();});w.append(pad,cut,say);w.start=draw;say.textContent='按鍵試試看。真的手機上，畫面和這裡相同。';draw();return w;}

/* 每個實驗：sub 副標、why 三張重點卡、wire 接線、news 這次新學的指令、task 動手改、ok 驗收標準、bug 常見錯誤 */
const OFF='先關電源、拔掉 USB。';
const EXP=[
{id:'e1',name:'LAB01 閃爍',sub:'LED 一亮一暗',news:['pinMode','digitalWrite','delay','Serial.println'],way:1,
 why:[['HIGH','輸出 3.3 V，燈亮。'],['LOW','輸出 0 V，燈滅。'],['delay','停著等。1000 是 1 秒。']],
 wire:[OFF,'電阻兩腳插不同直排。','LED 長腳和電阻同一直排，短腳插另一排。','2 號腳接電阻，GND 接短腳。','檢查一次，再插 USB。'],prog:()=>CIR.led(),
 ok:['LED 亮 0.5 秒、暗 0.5 秒。','監控窗輪流印出 ON、OFF。'],
 task:['照做：上傳，看 LED 和監控窗一起變。','預測再改：亮 0.2 秒、暗 1 秒，一分鐘閃幾次？','自己寫：4 號腳再接一顆 LED，兩顆輪流閃。'],
 bug:[['上傳失敗','換一條能傳資料的 USB 線'],['沒有連接埠','安裝 CH340 或 CP210x 驅動'],['LED 不亮','長腳、短腳對調；看監控窗有沒有字']],wg:wBlink,fname:'閃燈',need:0},
{id:'e2',name:'LAB02 呼吸燈',sub:'用 PWM 漸亮、漸暗',news:['ledcAttach','ledcWrite','for'],
 why:[['PWM','每秒開關 5000 次，眼睛看不出在閃。'],['占空比','開的時間占幾成。開越久越亮。'],['for 迴圈','亮度從 0 加到 255，每次加 1。']],
 wire:[OFF,'接線和 LAB01 相同。'],prog:()=>CIR.pwm(),
 ok:['LED 慢慢變亮，再慢慢變暗。','監控窗的數字先增加，再減少。'],
 task:['照做：上傳，對照亮度和數字。','預測再改：最亮改成 127。先猜，再拉滑桿確認。','自己寫：兩顆 LED，一顆變亮、一顆變暗。'],
 bug:[['找不到 ledcAttach','ESP32 套件更新到 3.x'],['ledcSetup 不能用','那是 2.x 的舊寫法'],['LED 沒變化','34 到 39 號腳只能輸入，換一支腳']],wg:wPwm,fname:'呼吸燈',need:0},
{id:'e3',name:'LAB03 單顆馬達',sub:'方向與速度',news:['leftMotor','Serial.printf'],own:'ls',
 why:[['為什麼要驅動模組','主控板的電流太小，推不動馬達。'],['方向','IN1 送 PWM 往前，IN2 送 PWM 往後。'],['速度','數字越大越快，兩支都是 0 就停。']],
 wire:[OFF,'GND 對 GND，IN1 接 27，IN2 接 26。','左馬達接 OUT1、OUT2，馬達固定好。','插 USB，先上傳程式。','開電源供應器：7.4 V、限流 1 A。','做完先關電源，再拔 USB。'],prog:()=>CIR.one(),
 ok:['前進 2 秒、停、後退 2 秒、停。','說得出前進時哪支腳在送 PWM。'],
 task:['照做：方向和監控窗相反，就把 L_DIR 改成 -1。','預測再改：還轉得動的最小 SPEED 是多少？','自己寫：慢慢加速，再慢慢停下。'],
 bug:[['馬達不動','查跳帽、GND 共地、電源輸出'],['只往一邊轉','IN1 或 IN2 插錯腳'],['抖動不轉','SPEED 太小'],['電流頂到 1 A','馬上關電源，查短路'],['右馬達不動','正常，這次只用左馬達'],['上傳時抽動','先關馬達電源再上傳']],wg:wMotor,fname:'馬達',need:1},
{id:'e4',name:'LAB04 雙馬達',sub:'把動作寫成函式',news:['forward','backward','turnLeft','turnRight','stopMotor'],own:'lrs',
 why:[['函式','一組指令取一個名字，叫名字就會做。'],['轉彎','兩顆馬達轉相反方向，就會原地轉。'],['走多久','由 loop 裡的 delay 決定。']],
 wire:[OFF,'保留 LAB03 的線。','右馬達接 OUT3、OUT4，IN3 接 33，IN4 接 32。','插 USB，先上傳程式。','開電源供應器：7.4 V、限流 1 A。','做完先關電源，再拔 USB。'],prog:()=>CIR.fns(),
 ok:['依序前進、右轉、左轉、後退、停止。','說得出每個動作，四支腳各是多少。'],
 task:['照做：對照表格，五個動作都對。','預測再改：先在紙上畫路線，再改 loop 的順序。','自己寫：完成 turnBack()，原地迴轉。'],stub:'void turnBack() {\n  // 1. 兩顆馬達怎麼轉？\n\n  // 2. 轉多久？先猜，再實測\n\n  // 3. 轉完要做什麼？\n\n}',
 bug:[['左右相反','左、右馬達接反了，兩顆互換'],['直走會偏','左、右用不同的 SPEED'],['停不下來','忘了叫 stopMotor()']],wg:wFn,fname:'前後左右',need:1},
{id:'e5',name:'LAB05 手機遙控',sub:'用手機網頁控制',fname:'遙控',need:1,faces:[
 {tab:'A 段',head:'先連教室 Wi-Fi（可略過）',news:['WiFi.begin','WiFi.localIP','web.on'],
  why:[['IP 位址','裝置在網路上的門牌，例如 192.168.1.23。'],['同一個網路','手機和主控板要連同一個 Wi-Fi。'],['連不上教室網路','直接做 B 段，不影響驗收。']],
  wire:['只接電腦的 USB，馬達不接。','程式填教室 Wi-Fi 的名稱、密碼。','上傳，看監控窗印出的網址。','手機打開那個網址。'],prog:()=>CIR.sta(),
  bug:[['沒印出 IP','鮑率選 115200，按 EN 重開'],['一直連不上','只能連 2.4 GHz；要登入的校園網路不行'],['手機打不開','不同網路，或學校擋裝置互連，改做 B']],
  mon:'範例（你的 IP 會不一樣）\n連線中......\n手機瀏覽器輸入 http://192.168.1.23'},
 {tab:'B 段',head:'機器人自己開 Wi-Fi',news:['WiFi.softAP','drive','stopIfLost'],own:'lrs',name:1,
  why:[['大家都是 192.168.4.1','每台機器人都是自己的小網路，互不干擾。先連對 Wi-Fi 名稱就好。'],['CHANNEL','同一間教室分開用 1、6、11，比較不會卡。'],['斷線就停','0.8 秒沒收到指令，馬達自己停。']],
  wire:['接線和 LAB04 相同，機器人架高。','改 NAME、PASS、CHANNEL，再上傳。','手機連上自己組的 Wi-Fi。','瀏覽器打開 192.168.4.1。','最後才開馬達電源。'],prog:()=>CIR.wifi({name:$('i-name').value||'HEX-01'}),
  ok:['五個動作都正確。','關掉手機 Wi-Fi，馬達自己停。'],
  task:['照做：照「手機連線」頁，一步一步連上。','預測再改：改 Wi-Fi 名稱，手機哪裡會變？','量測：關掉手機 Wi-Fi 到馬達停，測 3 次平均。'],
  bug:[['顯示沒有網路','正常，選「繼續使用」'],['連到別組','每組的 NAME 要不同'],['網頁打不開','關掉行動數據，再輸入一次'],['按了不動','查馬達電源、跳帽']],wg:wRemote,go:['到「手機連線」',()=>H.go('prog','ph')]}]},
{id:'e6',name:'LAB06 AI 輔助',sub:'請 AI 幫忙改程式',fname:'AI改程式',need:1,
 why:[['先說清楚','硬體、腳位、想要的結果、不能改的地方。'],['先定成功','例如：前進時燈亮，其他時候燈滅。'],['自己看懂','看不懂的行，請它逐行說明。']],prog:null,
 steps:['寫下要改什麼、怎樣算成功。','複製提示詞，後面貼上程式。','找出 AI 改了哪幾行。','編譯。有紅字，整段貼回去問。','機器人架高，照順序開機。','五個動作和斷線停車再測一次。'],
 ok:['至少一項新功能，真的能用。','說得出 AI 改了哪三行。','五個動作、斷線停車都還正常。'],
 task:['前進時亮燈：LED 接 18 號腳。','換遙控頁的外觀。','加一個組合動作，例如前進再迴轉。','自己想一個。想做夾爪，看「進階」。'],
 bug:[['給了 ledcSetup','告訴它用的是 esp32 套件 3.x'],['改了腳位','提示詞寫明「不能改腳位」'],['編譯失敗','貼完整紅字，不要只說失敗'],['貼程式之前','Wi-Fi 密碼換成假的，不貼姓名座號']],wg:wPrompt}];

/* 一個實驗是一疊投影片：重點、接線、程式、動手改、驗收。立體接線只有一個舞台，看哪一張就搬到哪一張 */
const sld=UI.sld,cards=l=>{const g=el('div',l.length===4?'c4':'c3');g.append(...l.map(([t,x])=>{const c=el('div','bcard pad');c.append(el('h3','',t),el('p','',x));return c;}));return g;},flow=l=>{const o=el('ol','flow');o.append(...l.map(t=>el('li','',t)));return o;},slot=(b,...n)=>{const w=el('div','labbox'),q=el('div','simslot');if(b!=null)q.dataset.b=b;w.append(q,...n);return w;},bugs=l=>BASICS.table(['現象','怎麼辦'],l,'cmds');
function face(x,f,k){const id=x.id,one=!x.faces,T=(t,...n)=>sld((one?'':f.tab+'　')+t,...n),S=[],has=SIM.has(id);
 const base=()=>f.prog?CIR.mine(f.prog()):'';let ch=t=>t;const pre=f.prog?code(base(),f.news||[]):null,fresh=()=>pre?.put(ch(base()));
 const mon=el('pre','labmon');mon.setAttribute('aria-label','序列埠監控窗');const lines=[];
 CTX={sim:o=>SIM.set(id,o),log:t=>{lines.push(t);if(lines.length>5)lines.shift();mon.textContent=lines.join('\n');mon.scrollTop=mon.scrollHeight;},code:fn=>{ch=fn;fresh();}};
 const wg=f.wg?f.wg():null;if(f.mon)mon.textContent=f.mon;
 S.push(T(f.head||x.sub,...(x.tools?[x.tools]:[]),cards(f.why)));
 if(f.way)S.push(T('LED 長腳接正，短腳接負',(()=>{const g=el('div','pw2');g.append(UI.ledWay(),el('div','col'));g.lastChild.append(el('p','big2','長腳插電阻那一排，短腳接 GND。'),el('p','','插反不會亮，也不會壞。轉半圈再插。'));return g;})()));
 if(f.wire){const g=el('div','labx wire'),r=el('div','labr');r.append(flow(f.wire));if(id!=='e1'&&id!=='e2'&&k!==0||id==='e3'||id==='e4'){const q=el('div','row');q.append(btn('看「馬達接線」',()=>H.go('lab','wire')));if(f.go)q.append(btn(...f.go));r.append(q);}
  g.append(slot(one?null:k,...(id==='e1'||id==='e2'?[figLed()]:id==='e3'?[figMotor(false)]:id==='e4'||k?[figMotor(true)]:[el('p','lsub nosim','這台電腦不能顯示立體圖，照右邊的步驟做。')])),r);S.push(T('接線',g));}
 if(pre){const g=el('div','labx prog'),l=el('div','labl'),r=el('div','labr'),cp=btn('複製程式',b=>UI.copy(pre.src,b),'next');cp.classList.add('cpy');l.append(pre);r.append(cp);if(has)r.append(slot(one?null:k));if(wg)r.append(wg);if(f.wg!==wRemote&&f.wg!==wFn){const m=el('div','facem');m.append(el('b','labmh',f.mon?'監控窗（範例）':'監控窗'),mon);r.append(m);}
  if(f.own){l.append(UI.own(f.own));UI.onOwn(fresh);}if(f.name)$('i-name').addEventListener('input',fresh);g.append(l,r);S.push(T('程式',g));}
 if(f.steps){const g=el('div','labx');const r=el('div','labr');r.append(flow(f.steps));g.append(r,wg);S.push(T('六個步驟',g));}
 if(!f.task)S.push(T('出錯了',bugs(f.bug)));
 else{const g=el('div','pt2'),l=el('div','col'),r=el('div','col'),t=el(id==='e6'?'ul':'ol','tasks');t.append(...f.task.map(t=>{const m=t.match(/^(照做|預測再改|自己寫|量測)：(.*)$/),li=el('li');if(m)li.append(el('b','',m[1]),m[2]);else li.append(t);return li;}));l.append(t);
  if(f.stub){const p=code(f.stub);l.append(p,btn('複製骨架',b=>UI.copy(f.stub,b)));}r.append(el('h3','','出錯了'),bugs(f.bug));g.append(l,r);S.push(T(id==='e6'?'選一項做':'動手改',g));}
 return{S,ok:f.ok,start:()=>wg?.start?.()};}
function expArt(x,i){const a=art(x.id);a.classList.add('lab');const tools=el('div','row');tools.append(btn('快速檢查',()=>window.popup('每堂快速檢查',UI.quick())),btn('這一節領什麼',()=>H.need(x.need)));x.tools=tools;
 const F=(x.faces||[x]).map((f,k)=>{const r=face(x,f,k);x.tools=null;return r;});for(const f of F)a.append(...f.S);
 const bar=el('div','okbar'),l=el('label','okrow'),c=el('input');c.type='checkbox';c.dataset.k=key(i);c.onchange=()=>{H.mark(key(i),c.checked);api.sync();};l.append(c,el('span','','我們做到了'));bar.append(l,el('small','redo no',''),el('small','','學生自評，老師會抽查。'));
 const g=el('div','c3 okc');g.append(...F[F.length-1].ok.map(t=>{const d=el('div','bcard pad');d.append(el('p','',t));return d;}));
 a.append(sld('驗收：這幾項都做到',g,cards([['影片','3 到 5 秒，檔名：'+x.fname+'＋班級座號。'],['程式',x.id==='e6'?'改好的程式存成 txt，一起交。':'存成 txt，檔名相同，一起交。']]),bar));
 /* 換到 LAB05 的哪一段，立體接線跟著換 */if(x.faces)F[1].start();return a;}

/* ---------- 成果 ---------- */
/* 評分只有這一份：活動說明和成果驗收都從這裡讀 */const SCORE=[['遙控五個動作','60','基本功能：前進、後退、左轉、右轉、停止，每項都要做到。'],['跑完賽道一圈','20','在老師公布的時間內跑完一圈。'],['造型與延伸功能','最多 20','外觀、LED、蜂鳴器、夾爪、AI 自主功能。'],['競賽前三名','另外加分','由老師決定。']];
const score=()=>{const u=el('ul','score');for(const[n,v,t]of SCORE){const l=el('li');l.append(el('span','',n),el('b','',v));l.dataset.tip=t;u.append(l);}return u;};
const chk=(l)=>{const u=el('ul','chk'),n=el('b','lsub');const up=()=>n.textContent=`${u.querySelectorAll('input:checked').length}／${l.length}`;for(const t of l){const li=el('li'),lb=el('label'),c=el('input');c.type='checkbox';c.onchange=up;lb.append(c,el('span','',t));li.append(lb);u.append(li);}up();return[u,n,()=>{for(const c of u.querySelectorAll('input'))c.checked=false;up();}];};
const ACTS=[['F','前進','兩側都往前轉，機器人直走'],['B','後退','兩側都往後轉'],['L','左轉','左側往後、右側往前'],['R','右轉','左側往前、右側往後'],['S','停止','按下後立刻停住']];
const END=[
['final','設計定案與匯出',()=>{const ta=(id,t,ph)=>{const l=el('label','fta'),x=el('textarea');x.id=id;x.rows=3;x.maxLength=150;x.placeholder=ph;l.append(el('span','',t),x);return l;},row=(...n)=>{const r=el('div','row');r.append(...n);return r;};
 return art('final',sld('1　選一組方案',(()=>{const d=el('div','cards');d.id='fn-set';return d;})(),row(btn('再比一次三組',()=>H.go('ana','trio')))),
 sld('2　說明理由',(()=>{const g=el('div','pt2');g.append(ta('fn-why','為什麼選它？引用一個數據。','例：A 組走 1 公尺比 B 組快 4 秒。'),ta('fn-lose','放棄了什麼？','例：抬腳比 C 組少 6 mm，過減速條較吃力。'));return g;})(),(()=>{const b=btn('記到改良紀錄',()=>H.finLog()),m=el('small');b.id='fn-log';m.id='fn-say';m.setAttribute('role','status');return row(b,m);})()),
 sld('3　健檢通過，匯出設計檔',(()=>{const u=el('ul','stl');u.id='fn-ck';return u;})(),(()=>{const b=btn('匯出設計',()=>$('export').click(),'next');b.id='fn-out';return row(b,btn('去「設計健檢」',()=>H.go('check')));})(),el('small','','之後改了尺寸，要重新定案、重新匯出。')));}],
['func','基本功能驗收',()=>art('func',
 sld('測試前：先不通電，再架高通電',(()=>{const g=el('div','pt2');for(const[t,l]of[['不通電',['接線和對照表一致。','螺絲、螺帽沒有鬆。','手轉曲柄一圈，不卡。','電池正負極正確。']],['架高通電',['腳不碰桌面。',...CIR.POWER.on.slice(1),'關掉手機連線，馬達自己停。']]]){const c=el('div','bcard pad'),[u,n]=chk(l);c.append(el('h3','',t),u,n);g.append(c);}return g;})(),el('small','no',CIR.POWER.stop)),
 sld('放到地上，每個動作連續做對 2 次',(()=>{const u=el('ul','chk big');u.id='fc';for(const[k,n,s]of ACTS){const li=el('li'),l=el('label'),c=el('input'),t=el('span');c.type='checkbox';c.dataset.f=k;c.onchange=()=>H.func(k,c.checked);t.append(el('b','',n),el('small','',s));l.append(c,t);li.append(l);u.append(li);}return u;})(),(()=>{const p=el('p');p.id='fc-s';p.setAttribute('role','status');return p;})(),el('p','',`收工：${CIR.POWER.off.join('')}`)))],
['race','賽道實測',()=>art('race',
 sld('同一條路線，跑 3 次',cards([['先驗收','五個動作都通過，再上賽道。'],['計時','從起點開始。碰到擋板算一次碰撞。'],['條件相同','同一台、充飽電，中間不改設計。'],['比模擬慢','正常。差在地面打滑、馬達快慢。']]),(()=>{const r=el('div','row');r.append(btn('看「賽道模擬」',()=>H.go('track')));return r;})()),
 sld('三次紀錄',(()=>{const t=el('table','ltb rin'),h=el('tr');t.id='rc3';for(const x of['','時間（秒）','碰撞（次）','跑完一圈'])h.append(el('th','',x));t.append(h);for(let i=1;i<=3;i++){const r=el('tr');r.append(el('th','',`第 ${i} 次`));for(const n of['時間','碰撞']){const d=el('td'),x=el('input');x.type='number';x.min=0;x.max=9999;x.step=n==='時間'?'any':1;x.inputMode='decimal';x.setAttribute('aria-label',`第 ${i} 次${n}`);d.append(x);r.append(d);}const d=el('td'),l=el('label','okrow'),c=el('input');c.type='checkbox';l.append(c,'完成');d.append(l);r.append(d);t.append(r);}return t;})(),(()=>{const r=el('div','row'),b=btn('記到改良紀錄',()=>H.raceLog(),'next'),m=el('small','','這張表不會自己存，要按這個鈕。');b.id='rc3-log';m.id='rc3-say';m.setAttribute('role','status');r.append(b,m);return r;})()))],
['show','成果競賽',()=>art('show',sld('比賽規則',cards([['用自己的機器人','手機遙控，先通過基本功能驗收。'],['繞一圈回終點','時間限制由老師公布。'],['卡住了','聽老師的指示處理。']]),(()=>{const l=el('a','btn next','打開對戰平台');l.href='battle/index.html';l.target='_blank';l.rel='noopener';if(window.claude)l.href='https://denden1220-dot.github.io/hexapod/battle/';const r=el('div','row');r.append(l,el('small','','計時、排名，也能用設計檔模擬比賽。'));return r;})()),
 sld('評分標準',BASICS.table(['項目','分數','看什麼'],SCORE.map(q=>[q[0],q[1],q[2]]),'cmds')))],
['hand','繳交作品',()=>art('hand',sld('拍影片和照片：這四項都要有',...(()=>{const[u,n]=chk(['班級和組別。','手機的遙控畫面。','五個動作：前進、後退、左轉、右轉、停止。','背景乾淨，機器人完整入鏡。']);return[u,n];})(),el('small','','期限和雲端網址由老師公布。')))],
['peer','互評與心得',()=>{const x=el('textarea'),n=el('small','','0 字'),r=el('div','row');x.rows=6;x.maxLength=400;x.placeholder='這次最難的是什麼？你們怎麼解決？';x.setAttribute('aria-label','心得');n.setAttribute('role','status');x.oninput=()=>{const k=x.value.replace(/\s/g,'').length;n.textContent=k>=50?`${k} 字，已達標`:`${k} 字，還差 ${50-k} 字`;n.className=k>=50?'good':'';};r.append(btn('複製心得',b=>UI.copy(x.value,b),'next'),n);const p=el('div','row');p.append(btn('列印互評表',()=>window.print()),el('small','','配分由老師公布，填完交給老師。'));
 return art('peer',sld('寫心得，50 字以上',x,r,el('small','','不會存檔，寫完要複製。不要寫姓名、座號。')),sld('組內互評',table(['組員','機電','設計','製作','紀錄','合計'],[1,2,3,4].map(()=>['','','','','',''])),p));}],
['back','收拾歸還',()=>art('back',sld('還器材、整理、離場',(()=>{const g=el('div','c3');for(const[t,l]of[['一定要還',['18650 充電電池，共 3 顆。','借用的工具、電源供應器。','筆電、平板歸位充電。']],['可以帶走',['主控板、驅動模組、馬達。','機身、杜邦線。','電池盒照老師的規定。']]]){const c=el('div','bcard pad');c.append(el('h3','',t),ul(l));g.append(c);}const c=el('div','bcard pad'),[u,n]=chk(['作品都已上傳。','互評、心得、設計檔都交了。','桌面乾淨，電源都關了。']);c.append(el('h3','','離場確認'),u,n);g.append(c);return g;})()))],
['grip','夾爪',()=>art('grip',
 sld('夾爪：夾起牛奶罐，再退回來',cards([['選做','五個動作都能遙控，再來做。'],['伺服馬達','給角度，就轉到那裡停住。'],['另外供電','馬達電池經降壓模組變成 5 V。']])),
 sld('接線：先量到 5 V，再接伺服馬達',(()=>{const g=el('div','labx wire'),r=el('div','labr');r.append(flow(['全部斷電，拔 USB。伺服馬達先不接。','降壓模組：紅線 IN＋，黑線 IN－。','開馬達電池，電表量 OUT 要約 5 V。','不是約 5 V 就換一顆模組。','關掉電池。','紅線接 OUT＋，棕線接 OUT－，訊號線接 13。','OUT－ 再接主控板的 GND。']),el('small','no','不接 3V3，會重新開機。不直接接 7.4 V，會燒壞。'));g.append(slot(null,el('p','lsub nosim','這台電腦不能顯示立體圖，照右邊的步驟做。')),r);return g;})()),
 sld('測試程式',(()=>{const g=el('div','labx prog'),l=el('div','labl'),r=el('div','labr');l.append(code(CIR.servo(),['servoAngle','map','constrain']));r.append(btn('複製程式',b=>UI.copy(CIR.servo(),b),'next cpy'),slot(null),wServo());g.append(l,r);return g;})()),
 sld('安裝與除錯',(()=>{const g=el('div','pt2'),l=el('div','col'),r=el('div','col');l.append(el('h3','','安裝'),ul(['螺絲由下往上鎖，軸靠外側。','會動的地方用防鬆螺帽，留一點鬆。','先用膠帶固定，試好再黏。']));r.append(el('h3','','出錯了'),bugs([['只有大角度能動','電不夠，查電池和接線'],['一直抖','GND 沒有共地'],['兩端嗡嗡叫','0、180 改成 15、165'],['主控板重開機','伺服馬達改接降壓模組']]));g.append(l,r);return g;})()))]
];

function $(i){return document.getElementById(i);}
function build(){
 const Q={basic:$('p-basic'),exp:$('p-exp'),end:$('p-end')};
 for(const x of BASIC)Q.basic.append(x[2]());
 EXP.forEach((x,i)=>Q.exp.append(expArt(x,i)));
 for(const x of END)Q.end.append(x[2]());
 $('p-safe').append(BASICS.need());$('p-safe').append(SAFETY.rule());$('score').replaceWith(score());
}
const names=a=>a.map(x=>[x[0],x[1]]);
const api={BASIC:names(BASIC),EXP:EXP.map(x=>[x.id,x.name]),END:names(END),KEYS,key,SCORE,ACTS,
 bind:h=>{Object.assign(H,h);BASICS.bind(h);},
 /* 重畫打勾：設計檔換了或回到這一頁時呼叫 */
 sync(){const d=H.done();for(const c of document.querySelectorAll('#p-exp .okrow input')){const id=c.dataset.k.split('@')[0]+'@';c.checked=d.includes(c.dataset.k);c.closest('.okbar').querySelector('.redo').textContent=!c.checked&&d.some(k=>k.startsWith(id))?'教材改過，要重新驗收。':'';}},
 all:()=>KEYS.every((k,i)=>H.done().includes(key(i))),
};
build();
return api;})();
