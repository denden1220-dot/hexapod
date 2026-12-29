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

/* 通識頁的大圖：自己畫的骨架示意圖，字少、圖大 */
const fig=(svg,cap)=>{const f=el('figure','cfig');f.innerHTML=svg;if(cap)f.append(el('figcaption','',cap));return f;};
const bx=(x,y,w,h,t,c='#e8f0ee',s2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" stroke="#14594a" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="16" font-weight="700" fill="#14302a">${t}</text>${s2?`<text x="${x+w/2}" y="${y+h/2+24}" text-anchor="middle" font-size="12" fill="#445">${s2}</text>`:''}`;
const ar=(x1,y1,x2,y2,t='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#14594a" stroke-width="3" marker-end="url(#ah)"/>${t?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-8}" text-anchor="middle" font-size="12" fill="#445">${t}</text>`:''}`;
const defs='<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#14594a"/></marker></defs>';
const FIG={
robot:()=>fig(`<svg viewBox="0 0 680 190" role="img" aria-label="四類機器人：工業機器人、服務型機器人、教育機器人、仿生機器人">${defs}
<g stroke="#14594a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(20 10)"><path d="M10 150h110M65 150v-50l40-40 40 20"/><circle cx="65" cy="100" r="6"/><circle cx="105" cy="60" r="6"/><path d="M145 80l12-8M145 80l12 8"/></g>
<g transform="translate(190 10)"><rect x="10" y="90" width="120" height="50" rx="12"/><circle cx="35" cy="150" r="12"/><circle cx="105" cy="150" r="12"/><path d="M40 90V60h60v30"/><circle cx="70" cy="40" r="14"/></g>
<g transform="translate(360 10)"><rect x="25" y="70" width="90" height="40" rx="10"/><path d="M35 110l-12 40M55 110l-4 40M85 110l4 40M105 110l12 40"/><circle cx="130" cy="82" r="3"/></g>
<g transform="translate(520 10)"><path d="M30 100q40-60 90 0q-45 20-90 0z"/><path d="M45 105l-14 40M70 112l-4 38M100 112l4 38M120 105l14 40M30 90l-18-14M120 90l18-14"/></g></g>
<g font-size="16" font-weight="700" fill="#14302a" text-anchor="middle"><text x="90" y="178">工業</text><text x="260" y="178">服務</text><text x="430" y="178">教育</text><text x="595" y="178">仿生</text></g></svg>`,'四大類：工業、服務、娛樂與教育、其他（仿生、探勘、醫療）。我們做的是教育和仿生。'),
parts:()=>fig(`<svg viewBox="0 0 680 220" role="img" aria-label="機器人五要素：感測器把訊號送給控制器，控制器指揮致動器，致動器推動機構，電池供應驅動力">${defs}
${bx(10,20,130,70,'感測器','#fff4d6','這次可選配')}${bx(190,20,130,70,'控制器','#e8f0ee','ESP32 主控板')}${bx(370,20,130,70,'致動器','#e8f0ee','TT 馬達')}${bx(540,20,130,70,'機構','#e8f0ee','曲柄、連桿、腳')}
${ar(140,55,190,55)}${ar(320,55,370,55)}${ar(500,55,540,55)}${bx(280,140,170,60,'驅動力','#ffe9e6','18650 電池')}${ar(335,140,260,92)}${ar(395,140,440,92)}</svg>`,'訊號從左傳到右；電池給控制器和馬達電。'),
board:()=>fig(`<svg viewBox="0 0 680 230" role="img" aria-label="ESP32 主控板：USB 孔、無線、腳位、EN 與 BOOT 鍵">
<rect x="150" y="50" width="380" height="130" rx="12" fill="#2f4f8f"/><rect x="165" y="95" width="46" height="46" rx="4" fill="#cfd6e4"/><rect x="330" y="65" width="110" height="60" rx="6" fill="#222"/><text x="385" y="100" text-anchor="middle" font-size="13" fill="#fff">ESP32</text><circle cx="490" cy="150" r="9" fill="#c9d6ee"/><circle cx="450" cy="150" r="9" fill="#c9d6ee"/><path d="M165 58h350M165 172h350" stroke="#d7b64a" stroke-width="5" stroke-dasharray="3 6"/>
<g font-size="14" fill="currentColor" font-weight="700"><text x="188" y="36" text-anchor="middle">USB 孔</text><path d="M188 42v50" stroke="currentColor" stroke-width="2"/><text x="385" y="36" text-anchor="middle">晶片：Wi-Fi、藍牙</text><path d="M385 42v22" stroke="currentColor" stroke-width="2"/><text x="340" y="212" text-anchor="middle">上下兩排腳位（GPIO）</text><path d="M340 196v-20" stroke="currentColor" stroke-width="2"/><text x="470" y="36" text-anchor="middle">EN／BOOT 鍵</text><path d="M470 42v98" stroke="currentColor" stroke-width="2"/></g></svg>`,'USB 供電和上傳程式；晶片內建無線；腳位輸出 HIGH、LOW 或 PWM。'),
power:()=>fig(`<svg viewBox="0 0 680 230" role="img" aria-label="供電：兩顆 18650 7.4 伏經馬達驅動模組到馬達；USB 5 伏給主控板；兩邊共地">${defs}
${bx(10,20,150,60,'2 顆 18650','#ffe9e6','7.4 V')}${bx(250,20,170,60,'馬達驅動模組','#e8f0ee','約吃掉 2 V')}${bx(520,20,150,60,'馬達','#e8f0ee','約 5 V')}${ar(160,50,250,50)}${ar(420,50,520,50)}
${bx(10,140,150,60,'USB／電池板','#ffe9e6','5 V')}${bx(250,140,170,60,'ESP32 主控板','#e8f0ee','控制訊號')}${ar(160,170,250,170)}${ar(335,140,335,82,'IN1–IN4')}
<path d="M10 118H670" stroke="#2b3032" stroke-width="3" stroke-dasharray="8 6"/><text x="600" y="112" font-size="13" fill="#2b3032">GND 共地</text></svg>`,'馬達和主控板分開供電，GND 接在一起。直接測馬達用 5 V，經過驅動模組用 7.4 V。'),
pins:()=>fig(`<svg viewBox="0 0 680 210" role="img" aria-label="這次用到的腳：27、26、33、32 接馬達驅動模組，13 夾爪，18、19 LED 和蜂鳴器，21、22 自動對位">
<g font-size="15" font-weight="700" text-anchor="middle">${[['27','IN1','#3c9a55'],['26','IN2','#3576bd'],['33','IN3','#8353b0'],['32','IN4','#1e97a0'],['13','夾爪','#d99a1b'],['18','LED','#c2410c'],['19','蜂鳴器','#c2410c'],['21','對位左','#667'],['22','對位右','#667']].map(([n,t,c],i)=>`<rect x="${12+i*73}" y="40" width="62" height="62" rx="10" fill="${c}"/><text x="${43+i*73}" y="78" fill="#fff" font-size="22">${n}</text><text x="${43+i*73}" y="128" fill="#14302a" font-size="14">${t}</text>`).join('')}</g>
<text x="12" y="24" font-size="13" fill="#445">馬達（必接）</text><text x="304" y="24" font-size="13" fill="#445">加分選做</text><path d="M10 160h660" stroke="#c2410c" stroke-width="2"/><text x="12" y="190" font-size="14" fill="#c2410c" font-weight="700">不要亂接：0、2、12、15（開機）　1、3（USB）　34–39（只能輸入）</text></svg>`,'板子上印的 D 或 GPIO 後面的數字，就是程式裡寫的腳位。')};
/* ---------- 通識 ---------- */
const BASIC=[
['robot','機器人通識',()=>art('robot',FIG.robot(),
 grid(sec('機器人是什麼',ul(['代替人做危險、粗重、重複的工作。','由程式控制，半自動或全自動完成。','「Robota」是捷克文的「工人」，後來才叫 Robot。'])),
  sec('四大類型',table(['類型','特色','例子'],[['工業機器人','高精度、重複性高','機械手臂、自動化產線'],['服務型機器人','和人互動','送餐、掃地、導覽'],['娛樂與教育機器人','結構簡單、好操作','這次的仿生六足'],['其他機器人','仿生、探勘、醫療、救災','四足機器狗、探測車']]))),
 sec('為什麼要跨領域',ul(['控制：讓它照指令動。','機械：骨架和連桿，讓它能動。','電機電子：電池、馬達、線路。','資訊與 AI：程式、無線、影像辨識。','仿生還要看生物怎麼走路。']),el('p','lsub','學習單一：寫出三種機器人和它們代替人做的事。'))
)],
['parts','五要素',()=>art('parts',FIG.parts(),
 sec('一台機器人的五個部分',table(['要素','做什麼','這次的六足'],[['控制器','大腦，算和下指令','ESP32 主控板'],['致動器','把訊號變成動作','TT 減速馬達'],['驅動力','動作需要的能量','18650 電池'],['機構','把動作傳出去、改方向','曲柄、連桿、腳'],['感測器','感覺外面的世界','基本款沒有；磁簧開關是選用']])),
 grid(sec('機件和機構',ul(['機件：一個零件，例如曲柄、螺絲。','機構：好幾個機件組成、彼此會動。','結構：不會動，撐住重量。'])),sec('想一想',ul(['沒有感測器，機器人怎麼知道走到哪？','換成更大的電池，哪個要素會被影響？']),el('p','lsub','學習單三：每桌一人找一項，查一個例子。')))
)],
['board','控制板比較',()=>art('board',FIG.board(),
 sec('常見的學習用控制板',table(['','Arduino','ESP32','樹莓派'],[['程式','Scratch、C/C++、Python','C/C++、Python 等','多種語言'],['作業系統','沒有','沒有','有'],['網路','要另外加模組','內建 Wi-Fi 和藍牙','Ethernet，部分有 Wi-Fi'],['性能','控制感測器、驅動元件','比 Arduino 強，適合無線','像小電腦，可處理影像'],['適合','智慧小車、機械手臂','遙控、物聯網','影像辨識、伺服器']])),
 grid(sec('為什麼選 ESP32',ul(['內建 Wi-Fi，手機可以直接遙控。','用 Arduino IDE 就能寫。','腳位夠多，也能接加分功能。'])),sec('微控制器在做什麼',ul(['腳位輸出高電壓（1）或低電壓（0）。','也可以讀進電子訊號。','PWM 能輸出不同大小的平均電壓，下一頁實驗會用到。']),el('p','lsub','學習單四：自己查一款控制板，填進同一張表。')))
)],
['power','電池與電壓',()=>art('power',FIG.power(),
 sec('這台機器人的電',table(['項目','電壓','說明'],[['一顆 18650','約 3.7 V（充飽 4.2 V）','低於 3.2 V 就要充電'],['兩顆串聯','約 7.4 V（充飽 8.4 V）','給馬達驅動模組，再送到馬達'],['單節電池板','5 V','USB 供電給主控板'],['TT 馬達','約 3 到 6 V','常見額定；要看自己的馬達型號'],['驅動模組','會吃掉約 2 V','7.4 V 進去，馬達約得 5 V']])),
 grid(sec('測試時用幾伏',ul(['馬達直接接電源供應器：5 V，限流 1 A。','經過馬達驅動模組：7.4 V，限流 1 A。','走路時：兩顆 18650 的電池盒。'])),sec('為什麼馬達和主控板分開供電',ul(['馬達一啟動，電壓會突然往下掉。','主控板共用電池會重開機。','兩邊只有 GND 要接在一起。'])))
)],
['pins','主控板腳位',()=>art('pins',FIG.pins(),
 sec('這次用到的腳',table(['腳','用途'],[['27、26','左馬達 IN1、IN2'],['33、32','右馬達 IN3、IN4'],['2','主控板上的小燈（LAB01、02）'],['13','夾爪 servo（加分選做）'],['18、19','加分的 LED、蜂鳴器'],['21、22','左右腳自動對位開關（選配）']])),
 sec('不要亂接的腳',table(['腳','為什麼'],[['34 到 39','只能輸入，不能輸出 PWM'],['0、2、12、15','開機模式腳，亂接會開不了機（2 號腳的小燈只當輸出用）'],['1、3','USB 上傳用，會干擾燒錄']])),
 sec('板子上的燈和鍵',ul(['PWR：電源燈。','EN：重新開機。BOOT：燒錄鍵。','D2：2 號腳的小燈。']))
)],
['class','每節取料與收拾',()=>art('class',
 grid(sec('上課開始',ul(['拿平板或筆電，插電、連網。','材料盒按組別從班級櫃拿。','工具盒按組別從推車拿。','清點零件，缺的馬上說。'])),
  sec('下課前',ul(['程式存成 txt，傳到雲端。','電機影片 3 到 5 秒，傳到雲端。','材料盒放回班級櫃，工具盒放回推車。','電源供應器關掉，筆電按號碼收好，平板按號碼充電。','零件裝夾鏈袋，工具還老師。']))),
 sec('LAB 的零件',table(['品項','數量'],[['ESP32 主控板','1'],['傳輸線（要能傳資料）','1'],['LED','3'],['麵包板','1'],['杜邦線 母對公','4'],['杜邦線 公對公','2']])),
 el('p','lsub','杜邦線用前用電表蜂鳴檔測通，盡量不要撕開排線。細節照班上的收納方式調整。'))]
,
['lang','Arduino 程式入門',()=>art('lang',
 grid(sec('程式的骨架',el('p','','Arduino 的程式（叫 sketch）一定有兩個函式：'),ul(['void setup()：開機後只做一次，用來設定腳位、開序列埠。','void loop()：做完 setup 後，一直重複做，直到斷電。']),el('p','lsub','void 的意思是這個函式做完不回傳東西。')),
  sec('第一支程式',code(`void setup() {
  pinMode(2, OUTPUT);     // 2 號腳設成輸出
  Serial.begin(115200);   // 打開序列埠，速度 115200
}

void loop() {
  digitalWrite(2, HIGH);  // 2 號腳輸出高電壓，小燈亮
  delay(500);             // 等 500 毫秒
  digitalWrite(2, LOW);   // 輸出低電壓，小燈滅
  delay(500);
}`))),
 sec('常用指令',table(['指令','做什麼','例子'],[['pinMode(腳, OUTPUT)','設定這支腳是輸出（INPUT 是輸入）','pinMode(2, OUTPUT);'],['digitalWrite(腳, HIGH／LOW)','輸出高電壓或低電壓','digitalWrite(2, HIGH);'],['delay(毫秒)','等一段時間，程式停在這裡','delay(500);'],['Serial.begin(速度)','打開序列埠，速度要和監控窗一致','Serial.begin(115200);'],['Serial.println(內容)','把文字或數字印到序列埠監控窗','Serial.println("ON");'],['ledcAttach(腳, 頻率, 位元數)','讓一支腳可以輸出 PWM（core 3.x）','ledcAttach(27, 5000, 8);'],['ledcWrite(腳, 數字)','輸出 PWM，數字 0 到 255','ledcWrite(27, 128);'],['for、if','重複做幾次、依條件決定做不做','for (int i = 0; i < 255; i++) { }']])),
 grid(sec('寫法的規定',ul(['每一行指令的最後要加分號 ;','大括號 { } 要成對。','大小寫不一樣就是不同的字：delay 不能寫成 Delay。','// 後面是註解，電腦不會執行，給人看的。','腳位編號是 GPIO 號碼，不是板子上印的順序。'])),
  sec('變數和常數',ul(['int speed = 180;：存一個整數，之後可以改。','const int IN1 = 27;：腳位這種不會變的數字，用 const 當名字，改腳位只要改一處。','名字要看得懂，例如 IN1 比 a 好。']))),
 sec('編譯出錯怎麼看',table(['紅字','通常是','怎麼辦'],[["expected ';' before …",'少了分號','看紅字指的那一行，和它的上一行'],["'xxx' was not declared in this scope",'名字拼錯，或函式、變數還沒宣告','檢查大小寫、拼字'],['ledcAttach 找不到','ESP32 套件太舊','開發板管理員更新到 3.x'],['Failed to connect to ESP32','主控板沒進入燒錄模式或連接埠選錯','檢查連接埠；按住 BOOT 再按上傳']])),
 el('p','lsub','腳位和接線的細節在「主控板腳位」，每個實驗都會把用到的指令再用一次。'))],
['quick','每堂快速檢查',()=>art('quick',
 el('p','','每堂課開始寫程式或接線之前，先照順序檢查這四項。全部通過再往下做，不通過就先處理，不要硬做。'),
 sec('四項檢查',table(['項目','怎麼看','沒通過怎麼辦'],[['1　軟體介面','Arduino IDE 打得開，選單是中文。左上選開發板是 ESP32 Dev Module。','到「電腦」頁，照步驟改中文、安裝或更新 ESP32 開發板。'],['2　主控板','USB 接上後，板上電源燈（PWR）亮。按左上的勾勾，編譯完沒有紅字。','換一條能傳資料的 USB 線；換一個 USB 孔；還是不亮請老師看。'],['3　連接埠','「工具→連接埠」有一個 COM。不確定是哪個，就拔掉再插，新出現的那個。序列埠監控窗右下角選 115200。','裝 CH340 或 CP210x 驅動程式；重新插拔；重開 Arduino IDE。'],['4　接線','杜邦線用電表蜂鳴檔測過會通。接線和「主控板腳位」一致。電池和電源供應器先關，確認沒有裸線碰在一起，再開電。','一條一條對照腳位表；有一條不確定就拔掉重接。']])),
 sec('30 秒小測試',ul(['傳「LAB01 閃爍」的程式。上傳成功，小燈會閃，序列埠監控窗會印 ON、OFF。','這代表軟體、主控板、連接埠、傳輸線四樣都正常。']),el('p','lsub','第一次上課要完整做一次；之後每堂課開始，用上面這四項看一眼就好。')))]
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
 const r=range(100,1500,500,v=>{ms=v;say.textContent=`亮 ${ms} 毫秒、暗 ${ms} 毫秒，一秒閃 ${(1000/(2*ms)).toFixed(1)} 次。delay(${ms});`;cx.code(c=>c.replace(/delay\(\d+\)/g,`delay(${ms})`));});r.oninput();
 run(()=>{if(!vis(w))return;t+=100;if(t>=ms){t=0;on=!on;led.classList.toggle('on',on);cx.sim({led:on?1:0});cx.log(on?'ON':'OFF');}});
 w.append(lbl('delay 幾毫秒',r),led,say);return w;}

function wPwm(){const cx=CTX,w=el('div','wg'),led=el('div','led'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),say=el('p','','');svg.setAttribute('viewBox','0 0 300 70');svg.setAttribute('role','img');svg.setAttribute('aria-label','PWM 波形，高的部分占整個週期的比例就是占空比');
 const draw=d=>{const p=d/255,u=75;let o='M0 60';for(let i=0;i<4;i++){const x=i*u;o+=`L${x} 10L${x+u*p} 10L${x+u*p} 60L${x+u} 60`;}svg.innerHTML=`<path d="${o}" fill="none" stroke="currentColor" stroke-width="3"/>`;cx.sim({led:p});led.style.opacity=.12+.88*p;led.classList.add('on');say.textContent=`ledcWrite(LED, ${d});　占空比 ${Math.round(p*100)}%，平均電壓約 ${(3.3*p).toFixed(1)} V`;};
 const r=range(0,255,128,v=>{draw(v);cx.log('duty = '+v+'（'+Math.round(v/2.55)+'%）');});draw(128);w.append(lbl('亮度 duty（0 到 255）',r),svg,led,say);return w;}

function wMotor(){const cx=CTX,w=el('div','wg'),m=el('div','mot'),say=el('p',''),a=el('p','lsub');let p=0,q=0;
 const draw=()=>{const n=p-q;m.style.animationDuration=n?(2.4-1.9*Math.abs(n)/255)+'s':'0s';m.style.animationDirection=n<0?'reverse':'normal';m.classList.toggle('stop',!n);
  say.textContent=n>0?`往前轉，速度 ${Math.round(n/2.55)}%`:n<0?`往後轉，速度 ${Math.round(-n/2.55)}%`:(p||q)?'兩腳一樣大：煞車，不會轉':'兩腳都是 0：停止';a.textContent=`IN1 = ${p}、IN2 = ${q}`;cx.sim({a:p,b:q});};
 const lg=()=>cx.log(`IN1=${p} IN2=${q}：${say.textContent}`),r1=range(0,255,0,v=>{p=v;draw();lg();}),r2=range(0,255,0,v=>{q=v;draw();lg();});draw();
 w.append(lbl('IN1 的 PWM',r1),lbl('IN2 的 PWM',r2),m,say,a);return w;}

function wFn(){const cx=CTX,w=el('div','wg'),say=el('p','lsub','點一列，看這個函式送出什麼、機器人怎麼動。');
 const rows=[['forward','前進','F'],['backward','後退','B'],['turnLeft','左轉','L'],['turnRight','右轉','R'],['stopMotor','停止','S']],t=el('table','ltb');
 const h=el('tr');for(const x of['函式','IN1','IN2','IN3','IN4','結果'])h.append(el('th','',x));t.append(h);
 for(const[fn,,c]of rows){const o=CIR.run(c,{speed:180}),q=el('tr','pick');q.tabIndex=0;q.append(el('th','',fn+'()'));for(const k of['IN1','IN2','IN3','IN4'])q.append(el('td','',o.pin[k]));q.append(el('td','',o.move));const hit=()=>{for(const y of t.querySelectorAll('tr.pick'))y.classList.toggle('on',y===q);say.textContent=`${fn}()：${o.move}`;cx.sim({a:o.pin.IN1,b:o.pin.IN2,c:o.pin.IN3,d:o.pin.IN4});cx.log(`${fn}() → IN1=${o.pin.IN1} IN2=${o.pin.IN2} IN3=${o.pin.IN3} IN4=${o.pin.IN4}`);};q.onclick=hit;q.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit();}};t.append(q);}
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

function figLed(){const w=el('div','figled');w.innerHTML=`<svg viewBox="0 0 420 220" role="img" aria-label="接線圖：2 號腳經 220 歐姆電阻接 LED 長腳，LED 短腳接 GND">
<rect x="10" y="60" width="130" height="100" rx="8" fill="#2f4f8f"/><text x="75" y="112" fill="#fff" font-size="15" text-anchor="middle" font-weight="700">ESP32</text><text x="75" y="134" fill="#cfe0ff" font-size="12" text-anchor="middle">主控板</text>
<circle cx="140" cy="85" r="5" fill="#d99a1b"/><circle cx="140" cy="135" r="5" fill="#2b3032"/>
<path d="M140 85H210" stroke="#d99a1b" stroke-width="4" fill="none"/><rect x="210" y="76" width="56" height="18" rx="4" fill="#d8b878" stroke="#7a5a1a" stroke-width="2"/>
<path d="M266 85H318" stroke="#d99a1b" stroke-width="4" fill="none"/><circle cx="340" cy="85" r="22" fill="#e04a3c" stroke="#8a1d12" stroke-width="3"/><path d="M318 85h-0" /><path d="M340 107V135H140" stroke="#2b3032" stroke-width="4" fill="none"/>
<g font-size="13" fill="currentColor"><text x="140" y="52" text-anchor="middle">2 號腳</text><text x="238" y="62" text-anchor="middle">220 Ω 電阻</text><text x="340" y="52" text-anchor="middle">LED（長腳靠電阻）</text><text x="240" y="158" text-anchor="middle">GND（短腳回這裡）</text></g></svg>`;return w;}
function figMotor(two){const w=el('div','figled');const right=two?`<rect x="330" y="150" width="70" height="34" rx="8" fill="#b9bfc4" stroke="#555" stroke-width="2"/><text x="365" y="172" text-anchor="middle" font-size="13" fill="#222">右馬達</text><path d="M246 118H290V167H330M246 134H300V177H330" stroke="#8353b0" stroke-width="3" fill="none"/>`:'';
w.innerHTML=`<svg viewBox="0 0 420 230" role="img" aria-label="接線圖：主控板的 27、26${two?'、33、32':''} 號腳接馬達驅動模組的 IN 腳，馬達接 OUT 端子"><rect x="8" y="50" width="100" height="120" rx="8" fill="#2f4f8f"/><text x="58" y="112" fill="#fff" font-size="15" text-anchor="middle" font-weight="700">ESP32</text>
<rect x="150" y="40" width="96" height="140" rx="8" fill="#a8312b"/><text x="198" y="62" fill="#fff" font-size="13" text-anchor="middle" font-weight="700">L298N</text><text x="198" y="170" fill="#ffe9a8" font-size="12" text-anchor="middle">跳帽留著</text>
<path d="M108 80H150" stroke="#3c9a55" stroke-width="3"/><path d="M108 96H150" stroke="#3576bd" stroke-width="3"/>${two?'<path d="M108 112H150" stroke="#8353b0" stroke-width="3"/><path d="M108 128H150" stroke="#1e97a0" stroke-width="3"/>':''}<path d="M108 150H150" stroke="#2b3032" stroke-width="3"/>
<g font-size="12" fill="#fff"><text x="154" y="84">IN1</text><text x="154" y="100">IN2</text>${two?'<text x="154" y="116">IN3</text><text x="154" y="132">IN4</text>':''}</g>
<g font-size="12" fill="currentColor"><text x="112" y="76" font-size="11">27</text><text x="112" y="92" font-size="11">26</text>${two?'<text x="112" y="108" font-size="11">33</text><text x="112" y="124" font-size="11">32</text>':''}<text x="112" y="146" font-size="11">GND</text></g>
<rect x="330" y="56" width="70" height="34" rx="8" fill="#b9bfc4" stroke="#555" stroke-width="2"/><text x="365" y="78" text-anchor="middle" font-size="13" fill="#222">左馬達</text><path d="M246 70H290V73H330M246 86H300V73H330" stroke="#3576bd" stroke-width="3" fill="none"/>${right}
<text x="290" y="60" font-size="11" fill="currentColor" text-anchor="middle">OUT1、OUT2</text>${two?'<text x="290" y="205" font-size="11" fill="currentColor" text-anchor="middle">OUT3、OUT4</text>':''}</svg>`;return w;}
const EXP=[
['e1','LAB01 閃爍',['腳位可以輸出高電壓（HIGH）或低電壓（LOW）。','2 號腳連到主控板上的小燈：HIGH 亮，LOW 滅。','delay() 的數字是等待的時間，單位是毫秒（1000 毫秒＝1 秒）。'],
 ['只接 USB 線，不用接其他線。','主控板沒有 2 號小燈的話：LED 長腳串 220 Ω 電阻接 2 號腳，短腳接 GND。'],()=>CIR.led(),
 ['小燈每秒閃一次：亮 0.5 秒、暗 0.5 秒。','序列埠監控窗每次交替印出 ON、OFF。'],
 ['改成快閃：亮、暗各 0.1 秒。','改成亮 0.2 秒、暗 1 秒。','再接一顆 LED 到 4 號腳（要串 220 Ω 電阻），讓兩顆輪流閃。'],
 ['上傳失敗：傳輸線只能充電，換一條能傳資料的線。','連接埠沒出現：安裝 CH340 或 CP210x 驅動程式。','燈不亮：板子可能沒有小燈，改看序列埠監控窗有沒有 ON、OFF。'],wBlink,'閃燈'],
['e2','LAB02 呼吸燈',['PWM 是很快地反覆開、關。開的時間占整個週期的比例，叫占空比。','占空比越大，平均電壓越高，燈就越亮。','頻率 5000 Hz 是每秒開關 5000 次，眼睛看不出在閃。'],
 ['接法和 LAB01 相同。'],()=>CIR.pwm(),
 ['小燈慢慢變亮，再慢慢變暗，一直重複。','序列埠監控窗印出 0 到 255 的亮度數字。'],
 ['把漸亮、漸暗的速度調快、調慢。','讓最亮只到 50%。','兩顆 LED（2、4 號腳）輪流呼吸，用 for 迴圈寫。'],
 ['找不到 ledcAttach：ESP32 開發板套件太舊，更新到 3.x。','網路上的 ledcSetup、ledcAttachPin 是 2.x 的寫法，3.x 不能用。問 AI 時要說明是 core 3.x。','燈沒有變化：用到 34 到 39 號腳，這幾支只能輸入。'],wPwm,'呼吸燈'],
['e3','LAB03 單顆馬達',['馬達驅動模組把控制腳的小訊號放大，才推得動馬達。','IN1、IN2 兩支腳：一支送 PWM、另一支維持 0，馬達就轉；兩支對調，轉向就相反。','兩支都是 0 或一樣大，馬達會煞車。PWM 數字越大，轉得越快。','ENA、ENB 的跳帽不要拔。'],
 ['照「接線」頁接好：GND、IN1 接 27、IN2 接 26，馬達接 OUT1、OUT2。','用電源供應器 7.4 V、限流 1 A。','這個實驗只看左邊那顆馬達。'],()=>CIR.spin(),
 ['馬達先正轉再反轉，每次轉一下就停。','SPEED 越小轉越慢，太小就不轉。'],
 ['把 SPEED 改成 120，再改更小，找出最小還轉得動的數字。','方向相反時，對調馬達的兩條線，或把 L_DIR 改成 -1。','把機器人架高固定，量一量停止指令送出後，馬達多久才完全停下來。'],
 ['馬達不動：跳帽被拔掉、GND 沒接，或電壓太低。','只往同一個方向轉：IN 線插錯腳位。','抖動但不轉：SPEED 太小。','電流頂到限流：先關電，檢查有沒有短路。','開機或上傳程式時，馬達抽動一下：跳帽不拔時的正常現象。機身先架高，先開主控板，再開馬達電池。','電池充飽約 8.4 V，SPEED 不要拉到 255，避免馬達電壓過高。'],wMotor,'馬達'],
['e4','LAB04 雙馬達與函式',['把一組動作取一個名字，就是函式。','forward()、turnLeft() 這些函式只決定馬達怎麼轉，轉多久由 loop 裡的 delay 決定。','轉彎就是左右兩顆馬達的轉向不同。'],
 ['兩顆馬達都接上：IN1 接 27、IN2 接 26、IN3 接 33、IN4 接 32，GND 共地。','這一步先不裝電池，用電源供應器 7.4 V、限流 1 A。'],()=>CIR.fns(),
 ['機器人依序做：前進、右轉、左轉、後退、停止，每個動作之間會先停一下。','表格列出每個函式送給四支腳的數字。'],
 ['把 delay 改成自己的路線：直走 1 秒、右轉 0.5 秒……','新增 turnBack() 函式，原地迴轉。','把速度改成函式的參數：forward(int speed)。'],
 ['左右相反：把兩顆馬達的線對調，或對調 turnLeft、turnRight 的內容。','直走會偏：兩顆馬達速度不同，調整各自的 SPEED。','一直轉不停：忘了呼叫 stopMotor()。'],wFn,'前後左右'],
['e5','LAB05 手機遙控',['手機的瀏覽器打開 ESP32 的網頁，按鈕會把指令送給 ESP32。','做法一：ESP32 連上學校 Wi-Fi，到序列埠監控窗查它的 IP。','做法二：機器人自己開一個 Wi-Fi（網址 192.168.4.1），不依賴學校網路，這是系統預設的遙控程式。'],
 ['ESP32 接電腦即可，馬達先不接。','要實際遙控時，接法和 LAB04 相同。'],()=>CIR.sta(),
 ['序列埠監控窗印出 ESP32 的 IP，手機輸入網址後能打開頁面。','改用「控制器（手機）」頁的遙控程式，手機上按前後左右停，機器人會照做。'],
 ['先查到 IP，再用手機輸入網址。','到「控制器（手機）」頁，用機器人自己的 Wi-Fi 遙控。','把機器人的 Wi-Fi 名稱改成自己組的編號。'],
 ['查不到 IP：序列埠監控窗右下角要選 115200，並按板上的 EN 鍵重開機。','手機打不開：手機和 ESP32 不在同一個 Wi-Fi，或學校網路不讓裝置互連，改用機器人自己的 Wi-Fi。','手機顯示「沒有網路」：這是正常的，繼續使用即可。','Wi-Fi 名稱和密碼只寫在自己的程式裡，不要貼到公開的地方。'],null,'遙控'],
['e6','LAB06 AI 輔助改程式',['AI 能幫忙改程式，但要先把硬體、腳位和想改的內容說清楚。','出錯時，把完整的紅字貼回去問。','AI 改完你要看得懂；不懂就問它「這幾行在做什麼」。'],
 ['接法不變。'],null,
 ['至少完成一項功能，程式能上傳、機器人照著做。','能說出 AI 改了哪三行，以及怎麼確認它改對了。'],
 ['選一項：速度滑桿、前進時亮燈、自己設計遙控畫面。','想做夾爪的，直接做「加分：夾爪」那一頁。','請 AI 只改需要的地方，保留腳位表。'],
 ['AI 給了舊寫法（ledcSetup）：告訴它是 core 3.x。','AI 偷偷改了腳位：提示詞要寫「不要動這些腳位」。','編譯失敗：把整段紅字貼回去，不要只寫「失敗了」。'],wPrompt,'AI改程式']
];

/* 一個實驗一頁：左邊是電路圖、即時模擬結果、序列埠輸出；右邊上面是程式，下面用分頁放說明、接線、結果、常見錯誤。
   改左邊的數字，右邊的程式和結果跟著變。 */
const TABS=['說明','接線','結果','常見錯誤'];
function expArt(x,i){const[id,name,why,wire,prog,result,task,bug,wg,fname]=x,a=art(id);
 const lead=el('div','lablead');lead.append(el('h2','',name));
 const qk=el('p','lsub','開始前先做「每堂快速檢查」（軟體、主控板、連接埠、接線，四項各看一眼）。'),qb=el('button','','去快速檢查');qb.type='button';qb.onclick=()=>H.go('basic','quick');qk.append(' ',qb);
 /* 程式和序列埠先建好，互動圖才能把結果送進來 */
 const base=prog?prog():'',code1=prog?code(base):el('p','','用你們組 LAB04 或手機遙控的程式。');
 const mon=el('pre','labmon');mon.setAttribute('aria-label','序列埠監控窗');const lines=[];
 const log=t=>{lines.push(t);if(lines.length>7)lines.shift();mon.textContent=lines.join('\n');mon.scrollTop=mon.scrollHeight;};
 CTX={sim:o=>SIM.set(id,o),log,code:fn=>{if(prog)code1.textContent=fn(base);}};
 const left=el('div','labl'),box=el('div','labbox');
 /* 立體接線放在 simslot；3D 開不起來才看得到平面圖 */if(SIM.has(id))box.append(el('div','simslot'));
 if(id==='e1'||id==='e2')box.append(figLed());else if(id==='e3')box.append(figMotor(false));else if(id==='e4')box.append(figMotor(true));
 if(wg)box.append(wg());else box.append(el('p','lsub nosim','這個實驗沒有互動圖，直接看右邊的程式和結果。'));
 const mh=el('div','labmh');mh.append(el('b','','序列埠監控窗'),el('span','lsub','115200 鮑率'));
 left.append(box,mh,mon);
 /* 右上：程式 */
 const cp=el('button','','複製程式');cp.type='button';cp.onclick=async()=>{try{await navigator.clipboard.writeText(code1.textContent);cp.textContent='已複製';}catch{cp.textContent='請選取後按 Ctrl+C';}setTimeout(()=>cp.textContent='複製程式',2000);};
 const ph=el('div','labph');ph.append(el('h3','','程式'),...(prog?[cp]:[]));
 const phone=id==='e5'?(()=>{const b=el('button','','去「控制器（手機）」頁');b.type='button';b.onclick=()=>H.go('prog','ph');return b;})():null;
 const right=el('div','labr');right.append(ph,code1,...(phone?[phone]:[]));
 /* 右下：分頁 */
 const bar=el('div','labtabs'),panes=[];bar.setAttribute('role','tablist');
 const ok=(()=>{const l=el('label','okrow'),c=el('input');c.type='checkbox';c.dataset.k=key(i);c.onchange=()=>H.mark(key(i),c.checked);l.append(c,el('span','','我做到了，程式和影片都交了（學生自評，老師會抽查）'));return l;})();
 const vid=el('p','lsub',`錄 3 到 5 秒影片，檔名：${fname}＋班級座號。程式存成 txt 一起交。`);
 const P=[[sec('這個實驗在做什麼',ul(why)),sec('再挑戰',ul(task))],[sec('接線',ul(wire))],[sec('看到什麼才算對',ul(result),vid,ok)],[sec('常見錯誤',ul(bug))]];
 const show=k=>{[...bar.children].forEach((b,j)=>{b.classList.toggle('on',j===k);b.setAttribute('aria-selected',j===k);});panes.forEach((p,j)=>p.hidden=j!==k);};
 TABS.forEach((t,k)=>{const b=el('button','labtab',t);b.type='button';b.setAttribute('role','tab');b.onclick=()=>show(k);bar.append(b);const p=el('div','labpane');p.setAttribute('role','tabpanel');p.append(...P[k]);panes.push(p);});
 show(0);right.append(bar,...panes);
 const g=el('div','labx');g.append(left,right);a.append(lead,qk,g);return a;}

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
const api={BASIC:names(BASIC),EXP:names(EXP),END:names(END),KEYS,key,
 bind:h=>Object.assign(H,h),
 /* 重畫打勾：設計檔換了或回到這一頁時呼叫 */
 sync(){for(const c of document.querySelectorAll('#p-exp input[type=checkbox]'))c.checked=H.done().includes(c.dataset.k);},
 all:()=>KEYS.every((k,i)=>H.done().includes(key(i))),
};
build();
return api;})();
