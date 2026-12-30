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
['lang','Arduino 程式入門',()=>art('lang',BASICS.goal('讀懂一支 Arduino 程式的結構，並說明每一行指令的作用。'),
 grid(sec('程式的骨架',el('p','','Arduino 的程式（叫 sketch）一定有兩個函式：'),ul(['void setup()：開機後只做一次，用來設定腳位、開序列埠。','void loop()：做完 setup 後，一直重複做，直到斷電。']),el('p','lsub','void 的意思是這個函式做完不回傳東西。')),
  sec('第一支程式',code(`void setup() {
  pinMode(2, OUTPUT);     // 2 號腳設成輸出
  Serial.begin(115200);   // 打開序列埠，速度 115200
}

void loop() {
  digitalWrite(2, HIGH);  // 2 號腳輸出高電壓，小燈亮
  delay(500);             // 等 500 毫秒
  digitalWrite(2, LOW);   // 2 號腳輸出低電壓，小燈滅
  delay(500);
}`))),
 sec('常用指令',table(['指令','做什麼','例子'],[['pinMode(腳, OUTPUT)','設定這支腳是輸出（INPUT 是輸入）','pinMode(2, OUTPUT);'],['digitalWrite(腳, HIGH／LOW)','輸出高電壓或低電壓','digitalWrite(2, HIGH);'],['delay(毫秒)','等一段時間，程式停在這裡','delay(500);'],['Serial.begin(速度)','打開序列埠，速度要和監控窗一致','Serial.begin(115200);'],['Serial.println(內容)','把文字或數字印到序列埠監控窗','Serial.println("ON");'],['ledcAttach(腳, 頻率, 位元數)','讓一支腳可以輸出 PWM（core 3.x）','ledcAttach(27, 5000, 8);'],['ledcWrite(腳, 數字)','輸出 PWM，數字 0 到 255','ledcWrite(27, 128);'],['for、if','重複做幾次、依條件決定做不做','for (int i = 0; i < 255; i++) { }']])),
 grid(sec('寫法的規定',ul(['每一行指令的最後要加分號 ;','大括號 { } 要成對。','大小寫不一樣就是不同的字：delay 不能寫成 Delay。','// 後面是註解，電腦不會執行，給人看的。','腳位編號是 GPIO 號碼，不是板子上印的順序。'])),
  sec('變數和常數',ul(['int speed = 180;：存一個整數，之後可以改。','const int IN1 = 27;：腳位這種不會變的數字，用 const 當名字，改腳位只要改一處。','名字要看得懂，例如 IN1 比 a 好。']))),
 sec('編譯出錯怎麼看',table(['紅字','通常是','怎麼辦'],[["expected ';' before …",'少了分號','看紅字指的那一行，和它的上一行'],["'xxx' was not declared in this scope",'名字拼錯，或函式、變數還沒宣告','檢查大小寫、拼字'],['ledcAttach 找不到','ESP32 套件太舊','開發板管理員更新到 3.x'],['Failed to connect to ESP32','主控板沒進入燒錄模式或連接埠選錯','檢查連接埠；按住 BOOT 再按上傳']])),
 el('p','lsub','腳位和接線的細節在「認識電路板」，每個實驗都會把用到的指令再用一次。'))],
['quick','每堂快速檢查',()=>art('quick',BASICS.goal('每堂課開始接線或寫程式之前，能自己確認設備正常。'),
 el('p','','依序檢查四項，全部通過再開始。第一次上課完整做一次，之後每堂課開始時確認即可。這一頁的勾選不會存檔。'),UI.quick(),
 sec('30 秒測試',ul(['上傳「LAB01 閃爍」的程式。板上小燈每 0.5 秒亮、暗一次，序列埠監控窗交替印出 ON、OFF。','結果正確，代表軟體、主控板、連接埠和傳輸線都正常。部分主控板沒有板上小燈，只看監控窗即可。']),(()=>{const r=el('div','row');r.append(btn('到 LAB01 複製程式',()=>H.go('exp','e1')),btn('看這一節領什麼',()=>H.need(0)));return r;})()))]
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
 const r=range(0,255,128,v=>{draw(v);cx.log(String(v));});draw(128);w.append(lbl('亮度 duty（0 到 255）',r),svg,led,say,el('p','lsub','拉桿用來示範原理；右邊是要上傳的程式，亮度會自己來回變化。'));return w;}

function wMotor(){const cx=CTX,w=el('div','wg'),m=el('div','mot'),say=el('p',''),a=el('p','lsub');let p=0,q=0;
 const draw=()=>{const d=CIR.own.l,n=(p-q)*d;m.style.animationDuration=n?(2.4-1.9*Math.abs(n)/255)+'s':'0s';m.style.animationDirection=n<0?'reverse':'normal';m.classList.toggle('stop',!n);
  say.textContent=n>0?`往前轉，速度 ${Math.round(n/2.55)}%`:n<0?`往後轉，速度 ${Math.round(-n/2.55)}%`:(p||q)?'兩腳一樣大：煞車，不會轉':'兩腳都是 0：停止';a.textContent=`IN1 = ${p}、IN2 = ${q}`;cx.sim(d>0?{a:p,b:q}:{a:q,b:p});};UI.onOwn(draw);/* 馬達是反的（L_DIR −1）時，IN2 那支才是往前 */
 const lg=()=>cx.log(`${p===q?'STOP':(p-q)*CIR.own.l>0?'FORWARD':'BACK'} IN1=${p} IN2=${q}`),r1=range(0,255,0,v=>{p=v;draw();lg();}),r2=range(0,255,0,v=>{q=v;draw();lg();});draw();
 w.append(lbl('IN1 的 PWM',r1),lbl('IN2 的 PWM',r2),m,say,a,el('p','lsub','兩支都給數字只是觀察用；寫程式時一支送 PWM、另一支給 0。'));return w;}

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

/* 每個實驗：goal 目標、why 說明、wire 接線、news 這次新學的指令、task 三級任務、ok 驗收標準 */
const OFF='先關電源、拔掉 USB，再開始接線。';
const EXP=[
{id:'e1',name:'LAB01 閃爍',goal:'使用數位輸出控制 LED，並用 delay 決定亮、暗的時間。',news:['pinMode','digitalWrite','delay','Serial.println'],
 why:['數位輸出（digital output）只有兩種狀態：高電位（HIGH，約 3.3 V）與低電位（LOW，0 V）。例如：電燈開關只有開和關。','2 號腳輸出 HIGH 時，電流流過 220 Ω 電阻與 LED，LED 發光；輸出 LOW 時熄滅。','delay() 讓程式停在原地等待，單位是毫秒（ms），1000 ms ＝ 1 s。','LED 是有方向的元件：長腳接正極，短腳接負極。一定要串聯電阻限制電流。'],
 wire:[OFF,'在麵包板插 220 Ω 電阻和 LED：電阻兩腳分插兩個直排，LED 長腳和電阻的一腳同一直排，短腳插第三個空直排（不要和電阻另一腳同排）。','主控板 2 號腳接電阻的另一端，LED 短腳接 GND。','檢查一次接線，再插上 USB 線。'],prog:()=>CIR.led(),
 ok:['LED 亮 0.5 秒、暗 0.5 秒。','序列埠監控窗交替印出 ON、OFF。'],
 task:['照做：上傳程式，確認 LED 和監控窗同時變化。','預測再改：改成亮 0.2 秒、暗 1 秒。先算出一分鐘閃幾次，再數數看。','自己寫：再接一顆 LED 到 4 號腳（也要串 220 Ω 電阻），讓兩顆輪流閃。'],
 bug:['上傳失敗：傳輸線只能充電，換一條能傳資料的線。','連接埠沒出現：安裝 CH340 或 CP210x 驅動程式。','LED 不亮：檢查長腳是否和電阻同一直排、短腳是否接 GND，再看監控窗有沒有 ON、OFF。'],wg:wBlink,fname:'閃燈',need:0},
{id:'e2',name:'LAB02 呼吸燈',goal:'說明占空比的意義，並用 for 迴圈讓 LED 漸亮、漸暗。',news:['ledcAttach','ledcWrite','for'],
 why:['脈寬調變（PWM，pulse-width modulation）是快速反覆開關輸出。開的時間占整個週期的比例，稱為占空比（duty cycle）。','占空比越大，平均電壓越高，LED 越亮。例如：占空比 50 % 時，平均電壓約 3.3 V × 0.5 ≒ 1.7 V。','頻率 5000 Hz 代表每秒開關 5000 次，人眼看不出閃爍。','for 迴圈讓變數 duty 從 0 加到 255，每次加 1，就能產生漸亮的效果。'],
 wire:[OFF,'接線和 LAB01 相同。'],prog:()=>CIR.pwm(),
 ok:['LED 逐漸變亮，再逐漸變暗，持續重複。','監控窗的數字從 0 增加到 224，再減少到 0，每隔 32 印一次。'],
 task:['照做：上傳程式，對照亮度和監控窗的數字。','預測再改：把最亮改成一半（127）。先畫出你預測的波形，再用左邊的拉桿確認。','自己寫：兩顆 LED（2、4 號腳，都要串 220 Ω 電阻）一亮一暗，輪流呼吸。'],
 bug:['找不到 ledcAttach：ESP32 套件太舊，更新到 3.x 版。','網路上的 ledcSetup、ledcAttachPin 是 2.x 版的寫法，3.x 版不能使用。','LED 沒有變化：使用了 34 到 39 號腳，這幾支只能輸入。'],wg:wPwm,fname:'呼吸燈',need:0},
{id:'e3',name:'LAB03 單顆馬達',goal:'用兩支控制腳決定一顆馬達的方向與速度。',news:['leftMotor','Serial.printf'],own:'ls',
 why:['主控板的腳位只能提供很小的電流，推不動馬達。馬達驅動模組（L298N）依照控制訊號，把電源的電流送給馬達。','IN1 送 PWM、IN2 維持 0，馬達往一個方向轉；兩者對調，轉向相反。','兩支腳都是 0 時馬達停止。PWM 的數字越大，轉速越快。','ENA、ENB 的跳帽保持插著，馬達才會啟用。'],
 wire:[OFF,'照「馬達接線」接好左馬達：GND 對 GND、IN1 接 27、IN2 接 26，馬達接 OUT1、OUT2。','馬達固定在桌上，軸不能碰到線或手。','先插 USB、上傳程式，再開電源供應器：7.4 V，限流 1 A。','做完先關電源供應器，再拔 USB。'],prog:()=>CIR.one(),
 ok:['開機停 3 秒後，馬達前進 2 秒、停 1 秒、後退 2 秒、停 1 秒，持續重複。','能說出前進時是哪一支腳在送 PWM。'],
 task:['照做：確認方向。和監控窗印的方向相反，就把 L_DIR 改成 -1，或先關電源再對調馬達的兩條線，選一種。','預測再改：先猜「還轉得動的最小 SPEED」是多少，再逐次調小，記錄猜測值與實測值。','自己寫：讓馬達慢慢加速，再慢慢停下（提示：LAB02 的 for 迴圈）。'],
 bug:['馬達不動：跳帽被拔掉、GND 沒有共地，或電源供應器沒有開輸出。','只往一個方向轉：IN1 或 IN2 插錯腳位。','抖動但是不轉：SPEED 太小。','電流頂到限流：立刻關電源，檢查有沒有短路。','接了右馬達卻不會動：這是正常的，本實驗的程式固定不讓右馬達轉。','上傳或重開機時馬達抽動一下：先關馬達電源再上傳。'],wg:wMotor,fname:'馬達',need:1},
{id:'e4',name:'LAB04 雙馬達',goal:'把動作寫成函式，組合出前進、後退、左轉、右轉、停止。',news:['forward','backward','turnLeft','turnRight','stopMotor'],own:'lrs',
 why:['函式（function）是把一組指令取一個名字，需要時呼叫名字即可。例如：forward() 代表「兩顆馬達都往前轉」。','函式只決定馬達怎麼轉，轉多久由 loop() 裡的 delay() 決定。','轉彎的原理是左右馬達轉向相反：左轉時左馬達往後、右馬達往前。'],
 wire:[OFF,'保留 LAB03 的接線，再加右馬達：接 OUT3、OUT4，IN3 接 33、IN4 接 32。','還不裝電池，使用電源供應器 7.4 V、限流 1 A。','先插 USB、上傳程式，再開電源供應器。做完先關電源供應器，再拔 USB。'],prog:()=>CIR.fns(),
 ok:['依序做出前進、右轉、左轉、後退、停止，每個動作之間先停一下。','能說出五個動作中，四支控制腳各是多少。'],
 task:['照做：對照左邊的表格，確認五個動作都正確。LAB03 改過 L_DIR 的，這裡要改成一樣。','預測再改：在紙上畫一條路線（例如直走、右轉、直走），再修改 loop() 裡的順序與 delay()，看看和畫的是否相同。','自己寫：完成下面的 turnBack()，讓機器人原地迴轉；再把速度改成函式的參數。'],stub:'void turnBack() {\n  // 1. 兩顆馬達要怎麼轉，才會在原地迴轉？\n\n  // 2. 要轉多久？先猜一個數字，再實測修改\n\n  // 3. 迴轉之後要做什麼？\n\n}',
 bug:['左右相反：左、右馬達接到對方的端子，兩顆馬達的線互換。','直走會偏：兩顆馬達的轉速不同，把 SPEED 拆成左、右兩個數字分別調整。','一直轉不停：忘了呼叫 stopMotor()。'],wg:wFn,fname:'前後左右',need:1},
{id:'e5',name:'LAB05 手機遙控',goal:'說明手機與主控板如何透過 Wi-Fi 傳送指令，並完成五個動作的遙控。',fname:'遙控',need:1,faces:[
 {tab:'A　網路連線測試',note:'目的：認識 IP 位址，用手機打開主控板提供的網頁。不接馬達。教室的 Wi-Fi 不能使用時可以略過 A，直接做 B，不影響驗收。',news:['WiFi.begin','WiFi.localIP','web.on'],
  why:['IP 位址是裝置在網路上的編號，例如 192.168.1.23。手機要知道主控板的 IP，才能打開它的網頁。','主控板連上教室的 2.4 GHz 無線網路後，會在監控窗印出自己的 IP。','手機和主控板必須連到同一個網路。'],
  wire:['主控板只接電腦的 USB，馬達不接。'],prog:()=>CIR.sta(),
  ok:['監控窗印出網址，手機輸入後看到「手機連到主控板了」。'],
  task:['照做：把 Wi-Fi 名稱和密碼換成教室的，上傳後查看監控窗。','預測再改：把網頁上的「手機連到主控板了」換成你們的組名，先說出要改哪一行。'],
  bug:['查不到 IP：監控窗右下角選 115200，按主控板的 EN 鍵重新開機。','一直連不上：ESP32 只能連 2.4 GHz；需要網頁登入的校園網路也連不上。','手機打不開：手機和主控板不在同一個網路，或學校網路不允許裝置互連，改做 B。','Wi-Fi 名稱和密碼只寫在自己的程式裡，不存進設計檔，也不要貼到公開的地方。'],
  mon:'範例（你的 IP 會不一樣）\n連線中......\n手機瀏覽器輸入 http://192.168.1.23'},
 {tab:'B　手機網頁遙控',note:'目的：手機連上機器人自己的 Wi-Fi，打開 192.168.4.1，控制五個動作。',news:['WiFi.softAP','drive','stopIfLost'],own:'lrs',name:1,
  why:['主控板自己建立一個 Wi-Fi，手機直接連上，不需要教室的網路。','網頁每 0.15 秒送出一次目前按的鍵，主控板收到後改變四支控制腳的輸出。','超過 0.8 秒沒有收到指令，程式就自動停止。這是避免機器人失控的保護。'],
  wire:[OFF,'接線和 LAB04 相同。機器人架高，還沒裝機身就把馬達固定在桌上。',...CIR.POWER.on.slice(1).map((x,i)=>`開機 ${i+1}：${x}`),...CIR.POWER.off.map((x,i)=>`關機 ${i+1}：${x}`),CIR.POWER.stop],prog:()=>CIR.wifi({name:$('i-name').value||'HEX-01'}),
  ok:['前進、後退、左轉、右轉、停止都正確。','關掉手機的 Wi-Fi，馬達會自己停止。'],
  task:['照做：照「手機連線」頁一步一步完成連線。','預測再改：把機器人的 Wi-Fi 名稱改成組別代號，先說出手機的哪個畫面會跟著改變。','量測：記錄「關掉手機 Wi-Fi 到馬達停止」的秒數，測 3 次，算出平均。'],
  bug:['手機顯示「沒有網路」：這是正常的，選擇繼續使用。','連到別組的機器人：每組的名稱要不一樣。','網頁打不開：關掉行動數據，再輸入一次 192.168.4.1。','按了不動：確認馬達電源已開、跳帽都在。'],wg:wRemote,go:['照步驟連線：到「手機連線」頁',()=>H.go('prog','ph')]}]},
{id:'e6',name:'LAB06 AI 輔助',goal:'清楚說明需求，看懂 AI 修改的程式，並自己驗證結果。',fname:'AI改程式',need:1,
 why:['生成式 AI 可以協助修改程式，但是它看不到你的接線。提問時要說清楚硬體、腳位、想要的結果，以及不能改動的部分。','先寫下「怎樣算成功」，再提問。例如：前進時 LED 亮，其他動作時 LED 滅。','AI 修改後要自己看懂。看不懂的地方，請它逐行說明。'],
 wire:['接線不變。新增零件時，先關電源、拔 USB。'],prog:null,
 steps:['寫下要改什麼，以及怎樣算成功。','複製左邊的提示詞，後面貼上自己的程式。','比較前後，找出改了哪幾行。','編譯。有紅字就把整段貼回去問。','機器人架高，照開機順序測試。','重新測試原本的五個動作和斷線停車。'],
 ok:['至少完成一項功能，實際可以使用。','說得出 AI 改了哪三行，以及怎麼確認它改對了。','五個基本動作和斷線停車重新測試通過。'],
 task:['前進時亮燈：LED 接 18 號腳。','修改遙控頁的外觀或按鈕。','增加一個組合動作，例如前進再迴轉。','自己提案。想做夾爪的，到「夾爪」頁。'],
 bug:['AI 給了舊寫法（ledcSetup）：說明使用的是 esp32 套件 3.x 版。','AI 改了腳位：在提示詞強調不能改動腳位。','編譯失敗：把完整的紅字貼回去，不要只寫「失敗了」。','貼程式之前，先把 Wi-Fi 密碼換成假的；不要貼姓名、座號。'],wg:wPrompt}];

/* 一個實驗一頁：左邊是立體接線、即時結果、監控窗；右邊是程式；下面是分頁；最底是固定的驗收列 */
const TABS=['說明','接線','任務','常見錯誤'];let labNo=0;
function face(x,f,i){const id=x.id,one=!!x.faces;
 const base=()=>f.prog?CIR.mine(f.prog()):'';let ch=t=>t;const pre=f.prog?code(base(),f.news||[]):null,fresh=()=>pre?.put(ch(base()));
 const mon=el('pre','labmon');mon.setAttribute('aria-label','序列埠監控窗');const lines=[];
 CTX={sim:o=>SIM.set(id,o),log:t=>{lines.push(t);if(lines.length>7)lines.shift();mon.textContent=lines.join('\n');mon.scrollTop=mon.scrollHeight;},code:fn=>{ch=fn;fresh();}};
 const wg=f.wg?f.wg():null,mh=el('div','labmh');if(f.mon)mon.textContent=f.mon;mh.append(el('b','','序列埠監控窗'),el('span','lsub',f.mon?'範例':'115200 鮑率，和真的主控板印出的字相同'));
 const L=[];if(!one&&(id==='e1'||id==='e2'))L.push(figLed());else if(id==='e3')L.push(figMotor(false));else if(id==='e4'||f.wg===wRemote)L.push(figMotor(true));if(wg)L.push(wg);
 const right=el('div','labr');if(pre){const ph=el('div','labph'),cp=btn('複製程式',b=>UI.copy(pre.src,b));ph.append(el('h3','','程式'),cp);right.append(ph,pre,el('p','lsub','底色標記的是這次新學的指令。'));if(f.own)right.append(UI.own(f.own));if(f.own)UI.onOwn(fresh);if(f.name)$('i-name').addEventListener('input',fresh);}
 if(f.steps){const o=el('ol','flow');o.append(...f.steps.map(t=>el('li','',t)));right.append(sec('步驟',o));}
 if(f.go){const r=el('div','row');r.append(btn(...f.go));right.append(r);}
 const bar=el('div','labtabs'),panes=[],no=++labNo;bar.setAttribute('role','tablist');bar.setAttribute('aria-label','實驗內容');
 const task=el('ol','tasks');task.append(...f.task.map((t,k)=>{const m=t.match(/^(照做|預測再改|自己寫|量測)：(.*)$/),li=el('li');if(m)li.append(el('b','',m[1]),m[2]);else li.append(t);return li;}));
 const own=[el('h3','','驗收標準'),ul(f.ok)];
 const B=[grid(sec('說明',ul(f.why)),sec('驗收標準',ul(f.ok))),grid(sec('接線',ul(f.wire)),...(id==='e1'||id==='e2'?[]:[(()=>{const s=sec('不確定時'),r=el('div','row');r.append(btn('看「馬達接線」',()=>H.go('lab','wire')),btn('看「認識電路板」',()=>H.go('basic','pins')));s.append(r);return s;})()])),grid(sec(id==='e6'?'選一項完成':'任務',id==='e6'?ul(f.task):task),f.stub?sec('空的函式骨架',(()=>{const w=el('div'),p=code(f.stub);w.append(p,btn('複製骨架',b=>UI.copy(f.stub,b)));return w;})()):sec('',...own)),sec('常見錯誤',ul(f.bug))];
 const show=(k,foc)=>{[...bar.children].forEach((b,j)=>{b.classList.toggle('on',j===k);b.setAttribute('aria-selected',j===k);b.tabIndex=j===k?0:-1;if(foc&&j===k)b.focus();});panes.forEach((p,j)=>p.hidden=j!==k);};
 TABS.forEach((t,k)=>{const b=btn(t,()=>show(k),'labtab'),p=el('div','labpane');b.setAttribute('role','tab');b.id=`lt${no}-${k}`;b.setAttribute('aria-controls',p.id=`lp${no}-${k}`);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();show((k+d+4)%4,1);}};bar.append(b);p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.append(B[k]);panes.push(p);});show(0);
 const low=el('div','lablow');low.append(bar,...panes);
 return{L,mon:id==='e6'||f.wg===wRemote?[]:[mh,mon],right,low,start:()=>wg?.start?.(),reset:()=>show(0)};}
function expArt(x,i){const a=art(x.id),lead=el('div','lablead'),tools=el('div','row');a.classList.add('lab');
 tools.append(btn('每堂快速檢查',()=>window.popup('每堂快速檢查',UI.quick())),btn('這一節領什麼',()=>H.need(x.need)));lead.append(el('h2','',x.name),tools);a.append(lead,BASICS.goal(x.goal));
 const box=el('div','labbox');if(SIM.has(x.id))box.append(el('div','simslot'));const left=el('div','labl'),right=el('div'),low=el('div'),g=el('div','labx');left.append(box);g.append(left,right);
 const F=(x.faces||[x]).map(f=>face(x,f,i));let note=null;
 F.forEach(f=>{const l=el('div','facel');l.append(...f.L);f.l=l;box.append(l);const m=el('div','facem');m.append(...f.mon);f.m=m;left.append(m);right.append(f.right);low.append(f.low);});
 const pick=k=>{F.forEach((f,j)=>{for(const e of[f.l,f.m,f.right,f.low])e.hidden=j!==k;});if(note){note.textContent=x.faces[k].note;SIM.set('e5',{b:k});if(k)F[k].start();}};
 if(x.faces){note=el('p','');const s=BASICS.seg('LAB05 的兩段',x.faces.map(f=>f.tab),pick);a.append(s,note);box.append(el('p','lsub nosim','這台電腦不能顯示立體圖。照下方「接線」分頁操作，程式看右邊。'));s.pick(0);}else{pick(0);if(!box.querySelector('.simslot')&&!x.wg)box.append(el('p','lsub nosim','看右邊的程式和結果。'));}
 const bar=el('div','okbar'),l=el('label','okrow'),c=el('input');c.type='checkbox';c.dataset.k=key(i);c.onchange=()=>{H.mark(key(i),c.checked);api.sync();};l.append(c,el('span','','我做到了，程式和影片都交了（學生自評，老師會抽查）'));bar.append(l,el('small','redo no',''),el('small','',`影片 3 到 5 秒，檔名：${x.fname}＋班級座號；程式存成 txt 一起交。`));
 a.append(g,low,bar);return a;}

/* ---------- 成果 ---------- */
/* 評分只有這一份：活動說明和成果驗收都從這裡讀 */const SCORE=[['遙控五個動作','60','基本功能：前進、後退、左轉、右轉、停止，每項都要做到。'],['跑完賽道一圈','20','在老師公布的時間內跑完一圈。'],['造型與延伸功能','最多 20','外觀、LED、蜂鳴器、夾爪、AI 自主功能。'],['競賽前三名','另外加分','由老師決定。']];
const score=()=>{const u=el('ul','score');for(const[n,v,t]of SCORE){const l=el('li');l.append(el('span','',n),el('b','',v));l.dataset.tip=t;u.append(l);}return u;};
const chk=(l)=>{const u=el('ul','chk'),n=el('b','lsub');const up=()=>n.textContent=`${u.querySelectorAll('input:checked').length}／${l.length}`;for(const t of l){const li=el('li'),lb=el('label'),c=el('input');c.type='checkbox';c.onchange=up;lb.append(c,el('span','',t));li.append(lb);u.append(li);}up();return[u,n,()=>{for(const c of u.querySelectorAll('input'))c.checked=false;up();}];};
const ACTS=[['F','前進','兩側都往前轉，機器人直走'],['B','後退','兩側都往後轉'],['L','左轉','左側往後、右側往前'],['R','右轉','左側往前、右側往後'],['S','停止','按下後立刻停住']];
const END=[
['final','設計定案與匯出',()=>art('final',BASICS.goal('從比較過的方案中選出一組，用數據說明理由，並匯出設計檔。'),
 (()=>{const g=el('div','pt2'),s1=el('section'),s2=el('section');s1.append(el('h2','','1　選擇方案'),el('p','lsub','沒有標準答案。依照你們最重視的條件選擇：速度、穩定、爬坡能力或好製作。'),(()=>{const d=el('div','cards');d.id='fn-set';return d;})(),(()=>{const r=el('div','row');r.append(btn('再看一次「三組方案比較」',()=>H.go('ana','trio')));return r;})());
 const ta=(id,t,ph)=>{const l=el('label','fta'),x=el('textarea');x.id=id;x.rows=3;x.maxLength=150;x.placeholder=ph;l.append(el('span','',t),x);return l;};s2.append(el('h2','','2　說明理由'),ta('fn-why','為什麼選這一組？引用一個數據。','例：A 組走 1 公尺比 B 組快 4 秒，而且安全係數都大於 3。'),ta('fn-lose','放棄了什麼？','例：抬腳高度比 C 組少 6 mm，過減速條比較吃力。'),(()=>{const r=el('div','row'),b=btn('記到改良紀錄',()=>H.finLog());b.id='fn-log';const m=el('small');m.id='fn-say';m.setAttribute('role','status');r.append(b,m);return r;})());g.append(s1,s2);return g;})(),
 (()=>{const s=sec('3　健檢，然後匯出'),u=el('ul','stl'),r=el('div','row'),b=btn('匯出設計',()=>$('export').click(),'next');u.id='fn-ck';b.id='fn-out';r.append(b,btn('去「設計健檢」',()=>H.go('check')));s.append(u,r,el('p','lsub','健檢全部通過並匯出，才算定案。匯出後如果又改了尺寸，要重新定案，製作也要照新的零件表。'));return s;})())],
['func','基本功能驗收',()=>art('func',BASICS.goal('依照安全順序，驗證五個基本動作都正確。'),
 grid(sec('測試前：不通電',...(()=>{const[u,n]=chk(['接線和「馬達接線」的對照表一致。','螺絲、螺帽沒有鬆脫。','用手轉曲柄一圈，沒有卡住。','電池的正負極方向正確。']);return[u,n];})()),sec('測試前：架高通電',...(()=>{const[u,n]=chk(['機器人架高，腳不碰桌面。',...CIR.POWER.on.slice(1),'關掉手機 Wi-Fi 或藍牙，馬達會自己停止。']);return[u,n,el('p','lsub',CIR.POWER.stop)];})())),
 sec('五個基本動作',el('p','','放到地面上測試。每個動作連續做對 2 次，才可以打勾。學生自評，老師驗收。'),(()=>{const u=el('ul','chk big');u.id='fc';for(const[k,n,s]of ACTS){const li=el('li'),l=el('label'),c=el('input'),t=el('span');c.type='checkbox';c.dataset.f=k;c.onchange=()=>H.func(k,c.checked);t.append(el('b','',n),el('small','',s));l.append(c,t);li.append(l);u.append(li);}return u;})(),(()=>{const p=el('p');p.id='fc-s';p.setAttribute('role','status');return p;})()),
 sec('收工時',ul(CIR.POWER.off)))],
['race','賽道實測',()=>art('race',BASICS.goal('在實際賽道上測試 3 次，記錄時間、碰撞次數與是否完成。'),
 grid(sec('怎麼測',ul(['先完成「基本功能驗收」，再上賽道。','從起點出發，碼表計時；碰到擋板或離開路線都算一次碰撞。','同一台、同一條路線跑 3 次，中間不修改設計。','電池電壓會影響速度，三次都用充飽的電池。'])),sec('和模擬比較',el('p','','「賽道模擬」的時間是模型計算，假設地面不打滑、兩顆馬達一樣快。實測通常比較慢，差異就是分析的重點。'),(()=>{const r=el('div','row');r.append(btn('看「賽道模擬」',()=>H.go('track')));return r;})())),
 sec('三次紀錄',(()=>{const t=el('table','ltb rin'),h=el('tr');t.id='rc3';for(const x of['','時間（秒）','碰撞（次）','跑完一圈'])h.append(el('th','',x));t.append(h);for(let i=1;i<=3;i++){const r=el('tr');r.append(el('th','',`第 ${i} 次`));for(const n of['時間','碰撞']){const d=el('td'),x=el('input');x.type='number';x.min=0;x.max=9999;x.step=n==='時間'?'any':1;x.inputMode='decimal';x.setAttribute('aria-label',`第 ${i} 次${n}`);d.append(x);r.append(d);}const d=el('td'),l=el('label','okrow'),c=el('input');c.type='checkbox';l.append(c,'完成');d.append(l);r.append(d);t.append(r);}return t;})(),(()=>{const r=el('div','row'),b=btn('記到改良紀錄',()=>H.raceLog()),m=el('small');b.id='rc3-log';m.id='rc3-say';m.setAttribute('role','status');r.append(b,m);return r;})(),el('p','lsub','這張表不會存檔，按「記到改良紀錄」才會跟著設計檔保存。')))],
['show','成果驗收與競賽',()=>art('show',BASICS.goal('知道評分標準與競賽規則，完成成果驗收。'),sec('評分標準',table(['項目','分數','看什麼'],SCORE.map(q=>[q[0],q[1],q[2]]))),
 grid(sec('競賽規則',ul(['各組使用自己製作的機器人，手機遙控。','從起點出發，繞完一圈回到終點。時間限制由老師公布。','比賽中機器人卡住時，照老師的指示處理。','競賽開始前先完成「基本功能驗收」。'])),sec('觀看比賽',el('p','','對戰平台可以用各組的設計檔模擬比賽，也可以用於實體賽計時。'),(()=>{const l=el('a','btn','打開對戰平台');l.href='battle/index.html';l.target='_blank';l.rel='noopener';if(window.claude)l.href='https://denden1220-dot.github.io/hexapod/battle/';const r=el('div','row');r.append(l);return r;})())))],
['hand','繳交與拍攝',()=>art('hand',BASICS.goal('依規定繳交程式、影片與照片。'),
 grid(sec('每次上課',ul(['程式存成 txt，檔名：功能＋班級座號，例如「前後左右00000」。','錄 3 到 5 秒的動作影片，檔名規則相同。','下課前上傳到老師公布的雲端資料夾。'])),
  sec('期末影片與照片：拍攝前自檢',...(()=>{const[u,n]=chk(['拍得到班級和組別。','拍得到手機的遙控畫面。','五個動作都有：前進、後退、左轉、右轉、停止。','背景乾淨，機器人完整入鏡，多拍幾張。']);return[u,n];})())),
 el('p','lsub','期限和雲端網址由老師公布。'))],
['grip','夾爪',()=>art('grip',BASICS.goal('用獨立的 5 V 電源驅動伺服馬達，並用角度控制夾爪開合。'),el('p','lsub','選做。沒有做不影響過關；先確定機器人能遙控五個動作，再裝夾爪。目標是遙控前進，夾住牛奶罐後退回。'),
 (()=>{const g=el('div','labx');g.append((()=>{const b=el('div','labbox');b.append(el('div','simslot'),wServo());return b;})(),(()=>{const r=el('div','labr'),ph=el('div','labph'),p=code(CIR.servo(),['servoAngle','map','constrain']);ph.append(el('h3','','測試程式'),btn('複製程式',b=>UI.copy(CIR.servo(),b)));r.append(ph,p);return r;})());return g;})(),
 grid(sec('供電與接線順序',(()=>{const o=el('ol','flow');o.append(...['全部斷電：關馬達電池、關主控板、拔 USB。伺服馬達先不要接。','降壓模組的輸入接馬達電池：紅線到 IN＋，黑線到 IN－。','打開馬達電池，用電表量降壓模組的輸出（OUT＋、OUT－）。','確認約 5 V。本專題使用固定輸出 5 V 的模組，只需要量，不需要調整；量到的不是約 5 V 就不要接，換一顆模組。','關掉馬達電池。','接伺服馬達：紅線到 OUT＋，棕線到 OUT－，訊號線（橘或黃）到主控板 13 號腳；OUT－ 再接主控板的 GND，完成共地。','對照一次，再依序開主控板、馬達電池。'].map(t=>el('li','',t)));return o;})(),el('p','','伺服馬達不可以接主控板的 3V3：電流不足，主控板會重新開機。電池的 7.4 V 也不可以直接接，會燒毀伺服馬達。')),
  sec('安裝',ul(['螺絲由下往上鎖，伺服馬達的軸靠外側。','齒輪軸使用一般螺帽；其他會活動的地方使用防鬆螺帽，鎖到微鬆。','兩側先用膠帶固定，確定能走也能夾，再用瞬間膠黏住。']),el('h2','','常見錯誤'),ul(['角度大可以、角度小不行：降壓模組輸出不足，檢查電池電量與接線。','伺服馬達一直抖動：GND 沒有共地。','轉到兩端時嗡嗡叫：角度已經到底，把程式的 0、180 改成 15、165。','主控板重新開機：伺服馬達的電源要接降壓模組，不要從主控板取電。']))))],
['peer','互評與心得',()=>{const a=art('peer',BASICS.goal('依據事實評價組員的貢獻，並反思自己的學習。')),t=table(['組員','機電','設計','製作','紀錄','合計'],[1,2,3,4].map(n=>['','','','','','']));
 a.append(sec('組內互評表',el('p','lsub','配分由老師公布。空白列印，填完交給老師，不存進設計檔。'),t),
 sec('心得',el('p','','寫 50 個字以上：這次最難的是什麼？你們怎麼解決？'),(()=>{const x=el('textarea');x.rows=4;x.maxLength=400;x.setAttribute('aria-label','心得');const n=el('small','','0 字');n.setAttribute('role','status');x.oninput=()=>{const k=x.value.replace(/\s/g,'').length;n.textContent=k>=50?`${k} 字，已達標`:`${k} 字，還差 ${50-k} 字`;n.className=k>=50?'good':'';};const d=el('div','col'),r=el('div','row');r.append(btn('複製心得',b=>UI.copy(x.value,b)),btn('列印互評表',()=>window.print()));d.append(x,n,r,el('p','lsub','重新整理網頁就會消失，寫完請自己複製或列印。不要在這裡輸入姓名、座號。'));return d;})()));return a;}],
['back','回收與清點',()=>art('back',BASICS.goal('完成歸還、清點與場地整理。'),
 grid(sec('一定要還',ul(['18650 充電電池，共 3 顆。','借用的工具與電源供應器。','筆電、平板照號碼歸位充電。'])),sec('可以帶走',ul(['主控板、馬達驅動模組、馬達。','機身與杜邦線。','電池盒與電池板照老師的規定處理。']))),
 sec('離場確認',...(()=>{const[u,n]=chk(['作品照片、影片和程式都已上傳。','互評表和心得已經繳交，設計檔已經匯出。','桌面、地面清理乾淨，電源都關閉。']);return[u,n];})()))]
];

function $(i){return document.getElementById(i);}
function build(){
 const Q={basic:$('p-basic'),exp:$('p-exp'),end:$('p-end')};
 for(const x of BASIC)Q.basic.append(x[2]());
 EXP.forEach((x,i)=>Q.exp.append(expArt(x,i)));
 for(const x of END)Q.end.append(x[2]());
 $('p-safe').append(BASICS.need());$('d-mat').append(BASICS.trade());$('d-tool').append(BASICS.safety());$('score').replaceWith(score());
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
