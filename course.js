/* 通識、控制實驗、成果三組文件頁。頁面用程式組出來，放進 #p-basic、#p-exp、#p-end。
   實驗的「驗證」打勾存在設計檔的 done 裡（gate.l1@1 到 gate.l6@1），和過關檢核同一欄。 */
const COURSE=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const ul=a=>{const u=el('ul');for(const x of a)u.append(el('li','',x));return u;};
const sec=(h,...n)=>{const s=el('section');if(h)s.append(el('h2','',h));s.append(...n);return s;};
const art=(id,...n)=>{const a=el('article');a.id='d-'+id;a.hidden=true;a.append(...n);return a;};
const grid=(...n)=>{const d=el('div','two');d.append(...n);return d;};
const code=t=>{const p=el('pre','lcode2',t);p.tabIndex=0;p.setAttribute('aria-label','程式');return p;};
const table=(head,rows)=>{const t=el('table','ltb'),h=el('tr');for(const x of head)h.append(el('th','',x));t.append(h);for(const r of rows){const q=el('tr');r.forEach((x,i)=>q.append(el(i?'td':'th','',x)));t.append(q);}return t;};
const H={done:()=>[],mark:()=>{},go:()=>{}};
const KEYS=['l1','l2','l3','l4','l5','l6'];
const key=i=>'gate.'+KEYS[i]+'@1';

/* ---------- 通識 ---------- */
const BASIC=[
['robot','機器人通識',()=>art('robot',
 grid(sec('機器人是什麼',ul(['代替人做危險、粗重、重複的工作。','由程式控制，半自動或全自動完成。','「Robota」是捷克文的「工人」，後來才叫 Robot。'])),
  sec('四大類型',table(['類型','特色','例子'],[['工業機器人','高精度、重複性高','機械手臂、自動化產線'],['服務型機器人','和人互動','送餐、掃地、導覽'],['娛樂與教育機器人','結構簡單、好操作','這次的仿生六足'],['其他機器人','仿生、探勘、醫療、救災','四足機器狗、探測車']]))),
 sec('為什麼要跨領域',ul(['控制：讓它照指令動。','機械：骨架和連桿，讓它能動。','電機電子：電池、馬達、線路。','資訊與 AI：程式、無線、影像辨識。','仿生還要看生物怎麼走路。']),el('p','lsub','學習單一：寫出三種機器人和它們代替人做的事。'))
)],
['parts','五要素',()=>art('parts',
 sec('一台機器人的五個部分',table(['要素','做什麼','這次的六足'],[['控制器','大腦，算和下指令','ESP32 主控板'],['致動器','把訊號變成動作','TT 減速馬達'],['驅動力','動作需要的能量','18650 電池'],['機構','把動作傳出去、改方向','曲柄、連桿、腳'],['感測器','感覺外面的世界','基本款沒有；磁簧開關是選用']])),
 grid(sec('機件和機構',ul(['機件：一個零件，例如曲柄、螺絲。','機構：好幾個機件組成、彼此會動。','結構：不會動，撐住重量。'])),sec('想一想',ul(['沒有感測器，機器人怎麼知道走到哪？','換成更大的電池，哪個要素會被影響？']),el('p','lsub','學習單三：每桌一人找一項，查一個例子。')))
)],
['board','控制板比較',()=>art('board',
 sec('常見的學習用控制板',table(['','Arduino','ESP32','樹莓派'],[['程式','Scratch、C/C++、Python','C/C++、Python 等','多種語言'],['作業系統','沒有','沒有','有'],['網路','要另外加模組','內建 Wi-Fi 和藍牙','Ethernet，部分有 Wi-Fi'],['性能','控制感測器、驅動元件','比 Arduino 強，適合無線','像小電腦，可處理影像'],['適合','智慧小車、機械手臂','遙控、物聯網','影像辨識、伺服器']])),
 grid(sec('為什麼選 ESP32',ul(['內建 Wi-Fi，手機可以直接遙控。','用 Arduino IDE 就能寫。','腳位夠多，也能接加分功能。'])),sec('微控制器在做什麼',ul(['腳位輸出高電壓（1）或低電壓（0）。','也可以讀進電子訊號。','PWM 能輸出不同大小的平均電壓，下一頁實驗會用到。']),el('p','lsub','學習單四：自己查一款控制板，填進同一張表。')))
)],
['power','電池與電壓',()=>art('power',
 sec('這台機器人的電',table(['項目','電壓','說明'],[['一顆 18650','約 3.7 V（充飽 4.2 V）','低於 3.2 V 就要充電'],['兩顆串聯','約 7.4 V（充飽 8.4 V）','給馬達驅動模組，再送到馬達'],['單節電池板','5 V','USB 供電給主控板'],['TT 馬達','約 3 到 6 V','常見額定；要看自己的馬達型號'],['驅動模組','會吃掉約 2 V','7.4 V 進去，馬達約得 5 V']])),
 grid(sec('測試時用幾伏',ul(['馬達直接接電源供應器：5 V，限流 1 A。','經過馬達驅動模組：7.4 V，限流 1 A。','走路時：兩顆 18650 的電池盒。'])),sec('為什麼馬達和主控板分開供電',ul(['馬達一啟動，電壓會突然往下掉。','主控板共用電池會重開機。','兩邊只有 GND 要接在一起。'])))
)],
['pins','主控板腳位',()=>art('pins',
 sec('這次用到的腳',table(['腳','用途'],[['27、26','左馬達 IN1、IN2'],['33、32','右馬達 IN3、IN4'],['2','主控板上的小燈（LAB01、02）'],['13','夾爪 servo（加分選做）'],['18、19','加分的 LED、蜂鳴器'],['21、22','左右腳自動對位開關（選配）']])),
 sec('不要亂接的腳',table(['腳','為什麼'],[['34 到 39','只能輸入，不能輸出 PWM'],['0、2、12、15','開機模式腳，亂接會開不了機（2 號腳的小燈只當輸出用）'],['1、3','USB 上傳用，會干擾燒錄']])),
 sec('板子上的燈和鍵',ul(['PWR：電源燈。','EN：重新開機。BOOT：燒錄鍵。','D2：2 號腳的小燈。']))
)],
['class','每節取料與收拾',()=>art('class',
 grid(sec('上課開始',ul(['拿平板或筆電，插電、連網。','材料盒按組別從班級櫃拿。','工具盒按組別從推車拿。','清點零件，缺的馬上說。'])),
  sec('下課前',ul(['程式存成 txt，傳到雲端。','電機影片 3 到 5 秒，傳到雲端。','材料盒放回班級櫃，工具盒放回推車。','電源供應器關掉，筆電按號碼收好，平板按號碼充電。','零件裝夾鏈袋，工具還老師。']))),
 sec('LAB 的零件',table(['品項','數量'],[['ESP32 主控板','1'],['傳輸線（要能傳資料）','1'],['LED','3'],['麵包板','1'],['杜邦線 母對公','4'],['杜邦線 公對公','2']])),
 el('p','lsub','杜邦線用前用電表蜂鳴檔測通，盡量不要撕開排線。細節照班上的收納方式調整。'))]
];

/* ---------- 控制實驗 ---------- */
const STEPS=['原理','接線','程式','修改任務','驗證','常見錯誤'];
let tick=null;const live=[];
const loop=()=>{for(const f of live)f();};
const run=f=>{live.push(f);if(!tick)tick=setInterval(loop,100);};
const vis=e=>e.isConnected&&e.offsetParent!==null;
const range=(min,max,v,on)=>{const r=el('input');r.type='range';r.min=min;r.max=max;r.value=v;r.oninput=()=>on(+r.value);return r;};
const lbl=(t,...n)=>{const l=el('label','lw');l.append(el('span','',t),...n);return l;};

function wBlink(){const w=el('div','wg'),led=el('div','led'),say=el('p','','');let ms=500,on=false,t=0;
 const r=range(100,1500,500,v=>{ms=v;say.textContent=`亮 ${ms} 毫秒、暗 ${ms} 毫秒，一秒閃 ${(1000/(2*ms)).toFixed(1)} 次。delay(${ms});`;});r.oninput();
 run(()=>{if(!vis(w))return;t+=100;if(t>=ms){t=0;on=!on;led.classList.toggle('on',on);}});
 w.append(lbl('delay 幾毫秒',r),led,say);return w;}

function wPwm(){const w=el('div','wg'),led=el('div','led'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),say=el('p','','');svg.setAttribute('viewBox','0 0 300 70');svg.setAttribute('role','img');svg.setAttribute('aria-label','PWM 波形，高的部分占整個週期的比例就是占空比');
 const draw=d=>{const p=d/255,u=75;let o='M0 60';for(let i=0;i<4;i++){const x=i*u;o+=`L${x} 10L${x+u*p} 10L${x+u*p} 60L${x+u} 60`;}svg.innerHTML=`<path d="${o}" fill="none" stroke="currentColor" stroke-width="3"/>`;led.style.opacity=.12+.88*p;led.classList.add('on');say.textContent=`ledcWrite(LED, ${d});　占空比 ${Math.round(p*100)}%，平均電壓約 ${(3.3*p).toFixed(1)} V`;};
 const r=range(0,255,128,draw);draw(128);w.append(lbl('亮度 duty（0 到 255）',r),svg,led,say);return w;}

function wMotor(){const w=el('div','wg'),m=el('div','mot'),say=el('p',''),a=el('p','lsub');let p=0,q=0;
 const draw=()=>{const n=p-q;m.style.animationDuration=n?(2.4-1.9*Math.abs(n)/255)+'s':'0s';m.style.animationDirection=n<0?'reverse':'normal';m.classList.toggle('stop',!n);
  say.textContent=n>0?`往前轉，速度 ${Math.round(n/2.55)}%`:n<0?`往後轉，速度 ${Math.round(-n/2.55)}%`:(p||q)?'兩腳一樣大：煞車，不會轉':'兩腳都是 0：停止';a.textContent=`IN1 = ${p}、IN2 = ${q}`;};
 const r1=range(0,255,0,v=>{p=v;draw();}),r2=range(0,255,0,v=>{q=v;draw();});draw();
 w.append(lbl('IN1 的 PWM',r1),lbl('IN2 的 PWM',r2),m,say,a);return w;}

function wFn(){const w=el('div','wg'),say=el('p','lsub','按按看，每個函式四個腳位各送出多少。');
 const rows=[['forward','前進','F'],['backward','後退','B'],['turnLeft','左轉','L'],['turnRight','右轉','R'],['stopMotor','停止','S']],t=el('table','ltb');
 const h=el('tr');for(const x of['函式','IN1','IN2','IN3','IN4','結果'])h.append(el('th','',x));t.append(h);
 for(const[fn,,c]of rows){const o=CIR.run(c,{speed:180}),q=el('tr');q.append(el('th','',fn+'()'));for(const k of['IN1','IN2','IN3','IN4'])q.append(el('td','',o.pin[k]));q.append(el('td','',o.move));t.append(q);}
 w.append(t,say);return w;}

function wPrompt(){const w=el('div','wg'),sel=el('select'),box=el('textarea'),btn=el('button','','複製提示詞');sel.setAttribute('aria-label','想做的功能');btn.type='button';box.readOnly=true;box.rows=10;
 const OPT=['手機遙控頁多一個速度滑桿','手機遙控頁換成自己設計的外觀','前進時亮一顆 LED，後退時亮另一顆','夾爪 servo 用手機滑桿控制 0 到 180 度（加分）','我自己想的功能（寫在這裡再改）'];
 for(const o of OPT)sel.append(new Option(o,o));
 const make=()=>box.value=`我用 ESP32（WROOM-32）、Arduino IDE 和 ESP32 core 3.x，用 L298N 控制兩顆 TT 馬達。
接線：左馬達 IN1=GPIO27、IN2=GPIO26，右馬達 IN3=GPIO33、IN4=GPIO32。ENA、ENB 的跳帽不拔，速度用 ledcAttach／ledcWrite 在 IN 腳上送 PWM。
GPIO13 留給夾爪 servo，GPIO18、19 給 LED 和蜂鳴器，請不要動這些腳位。
我想做的功能：${sel.value}
請只改需要改的地方，保留原本的腳位，並用簡單的話說明改了哪幾行。
如果編譯出錯，我會把完整的紅字貼回來給你。
下面是我們組現在的程式：
（把程式貼在這裡）`;
 sel.onchange=make;make();
 btn.onclick=async()=>{try{await navigator.clipboard.writeText(box.value);btn.textContent='已複製';}catch{box.select();btn.textContent='請按 Ctrl+C 複製';}setTimeout(()=>btn.textContent='複製提示詞',2000);};
 w.append(lbl('想做的功能',sel),box,btn);return w;}

function wServo(){const w=el('div','wg'),say=el('p',''),bar=el('div','claw');
 const draw=d=>{const us=Math.round(500+d/180*1900);bar.style.setProperty('--a',d);say.textContent=`${d} 度：脈衝 ${(us/1000).toFixed(2)} 毫秒，每 20 毫秒一次；servoAngle(${d});`;};
 const r=range(0,180,90,draw);draw(90);w.append(lbl('角度',r),bar,say);return w;}

const SETUP=['打開 Arduino IDE。','工具→開發板→ESP32→ESP32 Dev Module。若選單沒有，選 ESP32-WROOM-DA Module。','工具→連接埠，選新出現的 COM。','按上傳。右下角出現「上傳完畢」才算成功。'];
const EXP=[
['e1','LAB01 閃爍',['ESP32 的腳位可以輸出高電壓（HIGH）或低電壓（LOW）。','2 號腳接著主控板上的小燈，HIGH 就亮、LOW 就滅。','delay 的數字決定亮多久、暗多久，單位是毫秒。'],
 ['主控板用傳輸線接電腦，不用其他線。','板上沒有 2 號小燈的：LED 長腳經 220 Ω 接 2 號腳，短腳接 GND。'],
 ()=>CIR.led(),['改成快閃：亮、暗各 0.1 秒。','改成亮 0.2 秒、暗 1 秒。','再接一顆 LED 到 4 號腳，兩顆輪流閃。'],
 ['錄 3 到 5 秒影片，看得到燈在閃。','檔名：閃燈＋班級座號。'],
 ['上傳失敗：傳輸線只能充電，換一條。','連接埠沒出現：裝 CH340 或 CP210x 驅動。','燈不亮：板子可能沒有小燈，看 Serial Monitor 有沒有 ON、OFF。'],wBlink],
['e2','LAB02 呼吸燈',['PWM：很快地開、關，開的時間占整個週期的比例叫占空比。','占空比越大，平均電壓越高，燈越亮。','頻率 5000 Hz 就是每秒開關 5000 次，眼睛看不出在閃。'],
 ['和 LAB01 相同。'],()=>CIR.pwm(),['把漸亮、漸暗的速度改快、改慢。','最亮只到 50%。','兩顆 LED（2、4 號腳）輪流呼吸，用 for 迴圈。'],
 ['錄 3 到 5 秒影片，看得到漸亮漸暗。','檔名：呼吸燈＋班級座號。'],
 ['ledcAttach 找不到：ESP32 套件太舊，更新到 3.x。','舊教學的 ledcSetup、ledcAttachPin 是 2.x 寫法，3.x 不能用；問 AI 時要說明是 core 3.x。','燈沒有變化：用了 34 到 39 號腳，它們不能輸出。'],wPwm],
['e3','LAB03 單顆馬達',['馬達驅動模組把小電流的訊號放大，才推得動馬達。','IN1、IN2 兩腳：一腳送 PWM、另一腳 0，馬達就轉；兩腳對調就反轉。','兩腳都 0 或一樣大，馬達煞車。送的 PWM 越大，轉越快。','ENA、ENB 的跳帽不拔。'],
 ['照「接線」頁接好：GND、IN1 到 27、IN2 到 26，馬達接 OUT1、OUT2。','先用電源供應器 7.4 V、限流 1 A。','只看左馬達就好。'],()=>CIR.spin(),
 ['SPEED 改成 120，再改成更小，找出最小還轉得動的數字。','方向相反：對調馬達兩條線，或把 L_DIR 改成 -1。','用手摸馬達軸，比較轉動時和煞車時的差別。'],
 ['錄一段馬達正轉、反轉各一次的影片。','寫下最小能轉的 SPEED。'],
 ['馬達不動：跳帽被拔掉、GND 沒接、電壓太低。','只會往一個方向：IN 線插錯腳位。','抖動不轉：SPEED 太小。','電流頂到限流：先關電，找短路。'],wMotor],
['e4','LAB04 雙馬達與函式',['把一組動作取一個名字，就是函式。','forward()、turnLeft() 等只管「怎麼轉」，轉多久由 loop 裡的 delay 決定。','轉彎就是左右馬達的方向不同。'],
 ['兩顆馬達都接上：IN1 到 27、IN2 到 26、IN3 到 33、IN4 到 32，GND 共地。','這一步不用電池，電源供應器 7.4 V、限流 1 A。'],()=>CIR.fns(),
 ['把 delay 改成自己的路線：直走 1 秒、右轉 0.5 秒…','新增 turnBack()，原地迴轉。','把速度改成函式的參數：forward(int speed)。'],
 ['錄 1 回合影片：前、右、左、後、停。','程式存成 txt，檔名：前後左右＋班級座號。'],
 ['左右相反：兩顆馬達的線對調，或 turnLeft、turnRight 的內容對調。','直走會偏：兩顆馬達不一樣快，調 SPEED 或在程式裡分開設。','一直轉不停：忘了 stopMotor()。'],wFn],
['e5','LAB05 手機遙控',['手機和 ESP32 在同一個 Wi-Fi，手機的瀏覽器打開 ESP32 的網頁，按鈕就會送出指令。','方法一：ESP32 連學校 Wi-Fi，用 Serial Monitor 查它的 IP。','方法二：機器人自己開 Wi-Fi（網址 192.168.4.1），不依賴學校網路，是系統預設的遙控程式。'],
 ['ESP32 接電腦，馬達先不用接。','要遙控時，接法和 LAB04 相同。'],()=>CIR.sta(),
 ['先查到 IP，手機輸入網址。','到「控制器（手機）」頁，用機器人自己的 Wi-Fi 遙控。','把機器人的 Wi-Fi 名稱改成自己組的編號。'],
 ['錄影要拍到手機畫面和機器人，包含前後左右停。','檔名：遙控＋班級座號。'],
 ['查不到 IP：Serial Monitor 右下角要選 115200，按板上的 EN 重開機。','手機打不開：不在同一個 Wi-Fi，或學校網路不給裝置互連，改用機器人自己的 Wi-Fi。','手機說「沒有網路」：這是正常的，不用管，繼續用。','Wi-Fi 名稱和密碼只寫在自己的程式裡，不要貼到公開的地方。'],null],
['e6','LAB06 AI 輔助改程式',['AI 能幫忙改程式，但你要先說清楚：硬體、腳位、想改什麼。','出錯時，把完整的紅字貼回去。','AI 改完你要看得懂，不懂就問它「這幾行在做什麼」。'],
 ['接法不變。'],null,['選一項：速度滑桿、前進亮燈、自己設計遙控畫面。','想做夾爪的，直接做加分頁的夾爪。','讓 AI 只改需要的地方，保留腳位表。'],
 ['上傳程式 txt、錄影。','寫下 AI 改了哪三行，你怎麼確認它是對的。'],
 ['AI 給舊語法（ledcSetup）：告訴它是 core 3.x。','AI 偷偷改了腳位：提示詞裡要寫「不要動這些腳位」。','編譯失敗：整段紅字貼回去，不要只寫「失敗了」。'],wPrompt]
];

const at={};for(const x of EXP)at[x[0]]=0;
function expArt(x,i){const[id,name,why,wire,prog,task,check,bug,wg]=x,a=art(id);
 const lead=el('div','lablead');lead.append(el('h2','',name));
 const S=[
  sec('原理',ul(why),...(wg&&id!=='e6'?[wg()]:[])),
  sec('接線',ul(wire)),
  sec('程式',...(id==='e6'?[wg()]:[]),...(prog?[code(prog())]:[el('p','','用你們組 LAB04 或手機遙控的程式。')]),...(id==='e1'||id==='e2'?[ul(SETUP)]:[]),...(id==='e5'?[(()=>{const b=el('button','','去「控制器（手機）」頁');b.type='button';b.onclick=()=>H.go('prog','ph');return b;})()]:[])),
  sec('修改任務',ul(task)),
  sec('驗證',ul(check),(()=>{const l=el('label','okrow'),c=el('input');c.type='checkbox';c.dataset.k=key(i);c.onchange=()=>H.mark(key(i),c.checked);l.append(c,el('span','','我做到了，影片和程式都傳了'));return l;})()),
  sec('常見錯誤',ul(bug))];
 S.forEach((s,k)=>{s.dataset.s=k;s.hidden=k>0;});a.append(lead,...S);return a;}

/* ---------- 成果 ---------- */
const END=[
['hand','繳交與拍攝',()=>art('hand',
 grid(sec('每次繳交',ul(['程式貼進文字文件，存成 txt，放桌面。','檔名：功能＋班級座號，例如「前後左右00000」。','下課前傳到雲端，老師才算分數。','電機錄影 3 到 5 秒，同樣傳雲端、同樣的檔名規則。'])),
  sec('作品影片和照片',ul(['影片要拍到班級組別、手機遙控畫面和機器人，包含前、後、左、右、停。','美照：背景乾淨，拍得到組別，多拍幾張。','每次錄影可以有一次移動機會（2 cm 內）。','「有傳才及格」，缺的先補傳。']))),
 el('p','lsub','期限和雲端網址由老師公布。'))],
['grip','加分：夾爪',()=>art('grip',
 grid(sec('目標',ul(['遙控前進，夾到牛奶罐後退。','屬於「造型與額外功能」的加分，不一定要做。','先確定機器人能遙控前後左右，再裝夾爪。'])),wServo()),
 grid(sec('接線',ul(['servo 訊號線（橘或黃）接主控板 13 號腳。','servo 紅線接降壓模組的 5 V 輸出，棕線接 GND。','降壓模組的輸入接馬達電池的正、負極。','降壓模組的 GND 和主控板的 GND 要接在一起。','servo 不要接主控板的 3V3。'])),
  sec('裝夾爪',ul(['螺絲由下往上鎖，servo 軸靠外側。','只有普通螺帽，其他用止滑螺帽，鎖到微鬆。','電池裝上去後，USB 線要「裝、拔、裝」，ESP32 亮了才算有電。','兩側先用膠帶固定，確定能走又能夾，再用瞬間膠黏住。']))),
 sec('測試程式',code(CIR.servo())),
 sec('常見錯誤',ul(['大角度可以、小角度不行：降壓模組輸出不足，檢查電池電量與接線。','servo 一直抖：GND 沒共地。','整台重開機：servo 電流太大，電要接降壓模組，不要從主控板拿。'])))],
['peer','互評與心得',()=>{const a=art('peer'),t=table(['組員','機電','設計','製作','紀錄','合計'],[1,2,3,4].map(n=>['','','','','','']));
 a.append(sec('組內互評表',el('p','lsub','每一欄的配分由老師公布。空白列印，填完交給老師，不存進設計檔。'),t),
 sec('心得',el('p','','寫 50 個字以上：這次最難的是什麼？你怎麼解決？'),(()=>{const x=el('textarea');x.rows=4;x.maxLength=400;const n=el('small','','0 字');x.oninput=()=>n.textContent=x.value.length+' 字';const d=el('div');d.append(x,n);return d;})()),
 (()=>{const b=el('button','','列印互評表');b.type='button';b.onclick=()=>window.print();return b;})());return a;}],
['back','回收與清點',()=>art('back',
 grid(sec('還給老師',ul(['18650 電池 3 顆，連同電池盒或電池板的規定由老師公布。','借用的工具。'])),sec('帶走',ul(['除了電池以外，其餘都帶走。','主控板、馬達驅動模組、馬達、機身、杜邦線。']))),
 sec('帶走前',ul(['作品照片、影片都傳雲端了。','互評表、心得交了。','平板按號碼充電，筆電按號碼收好。'])))]
];

function build(){
 const P={basic:$('p-basic'),exp:$('p-exp'),end:$('p-end')};
 for(const x of BASIC)P.basic.append(x[2]());
 EXP.forEach((x,i)=>P.exp.append(expArt(x,i)));
 for(const x of END)P.end.append(x[2]());
}
function $(i){return document.getElementById(i);}

const names=a=>a.map(x=>[x[0],x[1]]);
const api={BASIC:names(BASIC),EXP:names(EXP),END:names(END),KEYS,STEPS,key,
 bind:h=>Object.assign(H,h),
 /* 重畫打勾：設計檔換了或回到這一頁時呼叫 */
 sync(){for(const c of document.querySelectorAll('#p-exp input[type=checkbox]'))c.checked=H.done().includes(c.dataset.k);},
 all:()=>KEYS.every((k,i)=>H.done().includes(key(i))),
 step:id=>at[id]||0,
 to(id,i){at[id]=i;const a=$('d-'+id);if(!a)return;[...a.querySelectorAll(':scope>section')].forEach(s=>s.hidden=+s.dataset.s!==i);}
};
build();
return api;})();
