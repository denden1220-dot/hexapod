// 任務與通識的頁面內容：機器人通識、五要素、控制板比較、電池與電壓、每節領用。只有文字和版面，立體圖在 robots.js、labsim.js
const BASICS=(()=>{const{el,btn,quiz}=UI;
const art=(id,...n)=>{const a=el('article','bs');a.id='d-'+id;a.hidden=true;a.append(...n);return a;};
const goal=t=>{const p=el('p','goal');p.append(el('b','','學習目標'),t);return p;};
const sec=(h,...n)=>{const s=el('section');if(h)s.append(el('h2','',h));s.append(...n);return s;};
const P=(...n)=>{const p=el('p');p.append(...n);return p;};
/* 詞條：名詞、定義、例子 */const defs=l=>{const d=el('dl','defs');for(const[n,x,e]of l){const t=el('dt','',n),q=el('dd','',x);if(e){const s=el('span','eg');s.append(el('b','','例'),e);q.append(s);}d.append(t,q);}return d;};
const table=(head,rows,cls='')=>{const w=el('div','tbw'),t=el('table','ltb '+cls),h=el('tr');for(const x of head){const c=el('th','',x);c.scope='col';h.append(c);}t.append(h);for(const r of rows){const q=el('tr');r.forEach((x,i)=>{const c=el(i?'td':'th','',x);if(!i)c.scope='row';q.append(c);});t.append(q);}w.append(t);return w;};
/* 切換鈕：[名稱]，選到第幾個就呼叫 f */const seg=(label,names,f)=>{const s=el('div','seg');s.setAttribute('role','group');s.setAttribute('aria-label',label);const pick=i=>{[...s.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));f(i);};s.append(...names.map((n,i)=>btn(n,()=>pick(i))));s.pick=pick;return s;};
let H={};/* 整機畫面由 app.js 提供 */const WHOLE=(c,v)=>H.whole(c,v);WHOLE.live=true;

/* ---------- 機器人通識 ---------- */
const TYPES=[['arm','工業機器人','industrial robot','在固定的工作站執行高精度、高重複性的作業。','六軸手臂在汽車產線焊接車體、搬運零件。',{a:.75,e:.34,d:560,x:0,y:66,z:34},'bot_arm'],
['serve','服務機器人','service robot','在生活或公共空間提供服務，需要與人互動並避開障礙。','餐廳送餐、賣場導覽、居家清掃。',{a:.5,e:.2,d:470,x:0,y:84,z:0},'bot_serve'],
['car','娛樂與教育機器人','educational robot','構造簡單，容易操作與改造，用來學習控制原理。','用超音波感測器避開障礙的小車。',{a:.62,e:.5,d:390,x:0,y:34,z:4},'bot_car'],
['hexa','其他：仿生機器人','biomimetic robot','依特殊任務設計。仿生、探勘、醫療、救災都屬於這一類。','四足機器狗巡檢、火星探測車，以及本專題的六足機器人。',{a:.62,e:.28,d:540,x:10,y:46,z:0},'bot_hexa']];
const egp=x=>{const p=el('p','eg');p.append(el('b','','例'),x);return p;};
const robot=()=>{const g=el('div','c4');for(const[k,n,en,f,x,view,pic]of TYPES){const c=el('figure','bcard'),v=el('div','v3'),t=el('figcaption');v.append(MINI.card({name:n,make:()=>ROBOTS[k](),view,pic,shot:k==='hexa'?WHOLE:null}));if(k==='hexa')v.append(el('span','badge','本次專題'));t.append(el('h3','',n),el('small','',en),P(f),(()=>{const p=el('p','eg');p.append(el('b','','例'),x);return p;})());c.append(v,t);g.append(c);}
const way=el('div','c3');for(const[k,n,en,x,who,e]of[['remote','遙控','remote control','由人即時下達指令，機器人只負責執行。',['人觀察','人決定','無線傳送','機器人執行'],'本專題的基本款：手機按「前進」，六足才前進。'],['auto','自動','automatic','依照事先寫好的固定程式執行，環境改變時不會調整。',['寫好程式','依序執行','程式結束'],'LAB04 的程式：依序前進、轉彎、後退、停止。'],['self','自主','autonomous','由感測器取得環境資訊，經程式判斷後決定動作，並持續修正。',['感測','判斷','執行','再感測'],'掃地機器人偵測到牆壁後，自行改變路線。']]){const c=el('figure','bcard'),v=el('div','v3'),t=el('figcaption'),f=el('ol','chain'+(k==='self'?' loop':''));f.append(...who.map(q=>el('li','',q)));v.append(MINI.card({name:n+'的示範',make:()=>SCENES.ctrl(k),view:{a:.3,e:.66,d:500,x:-14,y:22,z:8},pic:'ctrl_'+k}));t.append(el('h3','',n),el('small','',en),P(x),f,egp(e));c.append(v,t);way.append(c);}
const ages=el('div','c3');for(const[k,n,en,x,e]of[[1,'第一代（1.0）','示教再現型','記住人教過的動作，然後不斷重複。沒有感測器回饋，零件放歪了也照原來的位置去夾。','產線上固定路線的焊接手臂。'],[2,'第二代（2.0）','感測回饋型','裝有視覺、觸覺或力量感測器，能依感測結果修正動作。','用相機找出零件位置再夾取的手臂。'],[3,'第三代（3.0）','智慧自主型','綜合多種感測器，自己判斷情況、規劃動作，能在變動的環境中工作。','自動駕駛車、能自己走動的人形機器人。']]){const c=el('figure','bcard'),v=el('div','v3'),t=el('figcaption');v.append(MINI.card({name:n,make:()=>SCENES.gen(k),view:k===3?{a:.55,e:.14,d:440,x:0,y:96,z:0}:{a:.75,e:.34,d:560,x:6,y:78,z:30},pic:'gen_'+k}));t.append(el('h3','',n),el('small','',en),P(x),egp(e));c.append(v,t);ages.append(c);}
return art('robot',goal('說明機器人的定義、四類用途、三種控制方式，以及各代機器人能力的差別。'),
 sec('機器人的定義',P('機器人（robot）是能依程式控制，以一定程度的自主性完成移動、操作物件等任務的機械裝置。機器人常用來代替人執行危險、粗重或高度重複的工作，例如噴漆、搬運重物、進入災區探勘。'),el('p','lsub','詞源：robot 一詞出自捷克作家恰佩克（Karel Čapek）1920 年的劇本《R.U.R.》，由捷克文 robota（勞役）衍生而來。')),
 sec('依用途分成四類',g,el('p','lsub','同一台機器人可能同時符合兩類，分類時看它「主要用來做什麼」。模型可以拖曳轉動。')),
 sec('依控制方式分成三種',P('同一台小車、同一個障礙物，差別在「由誰做決定」。'),way,table(['比較','遙控','自動','自主'],[['由誰決定','人','事先寫好的程式','程式依感測器的資料判斷'],['遇到沒預料的障礙','人看到就能避開','不知道，繼續照原來的程式走','偵測到就改變動作'],['需要感測器','不一定','不一定','一定需要'],['本專題','LAB05 手機遙控','LAB03、LAB04','選做：加裝感測器']])),
 sec('機器人的發展：1.0 到 3.0',ages,el('p','lsub','「幾代」是教學上方便說明的分法，各書的分界和名稱不完全相同。重點是能力的差別：只會重複、會修正、會判斷。加上了相機和感測器的產線手臂，可能已經屬於第二代。')));};

/* ---------- 五要素 ---------- */
const ELE=[['sen','感測器','sensor','偵測環境或自身狀態，轉換成電訊號。','雷射測距畫出房間地圖，碰撞感測器發現家具，紅外線感測器避免跌下樓梯。','攝影機看路，陀螺儀保持平衡，腳底壓力感測器確認踩穩了沒有。','基本款沒有感測器；磁簧開關是選用配備，用來偵測曲柄轉到哪裡。',[]],
['ctl','控制器','controller','讀取訊號、執行程式，並送出控制訊號。','控制板整理感測器的資料，決定往哪裡走、要不要轉彎。','胸口的控制板同時計算每個關節要轉幾度。','ESP32 主控板。收到手機的指令後，從 27、26、33、32 號腳送出訊號。',['esp']],
['act','致動器','actuator','把電能轉換成動作。','兩顆馬達各轉一個輪子，另一顆帶動風扇吸塵。','每個關節都有一顆馬達，全身常有二十顆以上。','左右各一顆 TT 減速馬達，由馬達驅動模組供電。',['motor','drv']],
['mec','機構','mechanism','傳遞或改變運動的形式與方向。','輪子把旋轉變成前進；滾刷、邊刷把灰塵掃進吸口。','大腿、小腿、腳掌與手臂把關節的轉動變成走路和拿東西。','曲柄、連桿、腳。把馬達的旋轉變成腳的抬起與踩地。',['crank','pin','rod','guide','legF','legM','legR','axle']],
['pow','驅動力','power source','提供整個系統需要的能量。','充電電池組。電量不足時，會自己回充電座。','身體裡的電池組，一次充電能動的時間有限，是目前的難題之一。','18650 充電電池：兩顆供電給馬達，一顆供電給主控板。',['bat','b2']]];
const parts=()=>{let cur='ctl';const box=el('div','ele'),info=el('div','bcard pad');info.setAttribute('aria-live','polite');
const N={sen:[20,14],ctl:[20,124],act:[20,234],mec:[20,344],pow:[256,179]},W=170,Hh=62;
const node=([k,n,en])=>{const[x,y]=N[k];return`<g class="en" data-k="${k}" role="button" tabindex="0" aria-label="${n}"><rect x="${x}" y="${y}" width="${W}" height="${Hh}" rx="8"/><text x="${x+W/2}" y="${y+28}" class="t1">${n}</text><text x="${x+W/2}" y="${y+49}" class="t2">${en}</text></g>`;};
const line=(d,t,x,y,c='')=>`<path class="ea ${c}" d="${d}" marker-end="url(#eh)"/><text x="${x}" y="${y}" class="t2" text-anchor="start">${t}</text>`;
box.innerHTML=`<svg viewBox="0 0 440 420" role="group" aria-label="五要素的關係：感測器把訊號送給控制器，控制器指揮致動器，致動器帶動機構；驅動力供電給控制器和致動器"><defs><marker id="eh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>${line('M105 76V122','環境資訊',116,104)}${line('M105 186V232','控制訊號',116,214)}${line('M105 296V342','動力',116,324)}${line('M256 196H224V155H192','',0,0,'pw')}${line('M256 224H224V265H192','電能',258,262,'pw')}${ELE.map(node).join('')}</svg>`;
const BODY=[['vac','掃地機器人',{a:.6,e:.3,d:500,x:0,y:108,z:10}],['human','人形機器人',{a:.45,e:.1,d:400,x:0,y:92,z:0}],['six','我們的六足']];let who=0,open=1;const FIT=()=>who===0?{...BODY[0][2],d:330+170*open,y:34+74*open}:BODY[1][2];
const cv=MINI.card({name:'掃地機器人與人形機器人',make:()=>SCENES[BODY[who][0]](),view:BODY[0][2],pic:()=>BODY[Math.min(who,1)][0]+'_'+cur,ratio:1.25}),c6=MINI.card({name:'六足機器人',view:{a:.62,e:.42,d:430,x:0,y:36,z:0},pic:()=>'ele_'+cur,ratio:1.25,shot:(c,v)=>H.elem(c,v,ELE.find(q=>q[0]===cur)[7])});
const paint=g=>{g.userData.open?.(open);g.userData.focus(all.getAttribute('aria-pressed')==='true'?'':cur);};cv.onmake=paint;const fresh=()=>{const m=cv.model?.();if(m&&who<2)paint(m);cv.redraw();c6.redraw();};
const all=btn('全部零件',()=>{all.setAttribute('aria-pressed','true');fresh();});all.setAttribute('aria-pressed','true');
const sl=el('label','sl'),rg=el('input');rg.type='range';rg.min=0;rg.max=100;rg.value=100;rg.id='ele-open';sl.append(el('span','','拆開'),rg);rg.oninput=()=>{open=rg.value/100;cv.look?.(FIT());fresh();};
const pick=(k,keep)=>{cur=k;const[,n,en,job,eg1,eg2,six]=ELE.find(q=>q[0]===k);if(!keep)all.setAttribute('aria-pressed','false');for(const g of box.querySelectorAll('.en')){g.classList.toggle('on',g.dataset.k===k);g.setAttribute('aria-pressed',g.dataset.k===k);}const p=el('p','eg');p.append(el('b','',BODY[who][1]),[eg1,eg2,six][who]);info.replaceChildren(el('h3','',`${n}（${en}）`),P(job),p);fresh();};
for(const g of box.querySelectorAll('.en')){g.onclick=()=>pick(g.dataset.k);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(g.dataset.k);}};}
const s0=seg('看哪一台機器人',BODY.map(q=>q[1]),i=>{who=i;const cvEl=v.children[0],c6El=v.children[1];cvEl.hidden=i===2;c6El.hidden=i!==2;sl.hidden=i!==0;all.hidden=i===2;if(i<2)cv.swap(()=>SCENES[BODY[i][0]](),FIT());pick(cur,true);});
const v=el('div','v3');v.append(cv,c6);const r=el('div','col'),ro=el('div','row');ro.append(all,sl);r.append(s0,v,ro,info);const g=el('div','pt2');const l=el('div','col');l.append(box,el('p','lsub','實線是訊號與動力，虛線是電能。點任一格，右邊的機器人只留下對應的零件。'));g.append(l,r);s0.pick(0);
const SEN=[['sIR','紅外線感測器','發射紅外線，看有沒有反射回來。','有沒有東西擋住、地面是深色還是淺色。','掃地機器人防跌落、循線小車'],['sUS','超音波感測器','發出聲波，計算回音花了多久。','前方障礙物的距離。','避障小車、倒車雷達'],['sBump','碰撞開關','被壓到時電路接通。','有沒有撞到東西。','掃地機器人的前緣'],['sGyro','陀螺儀模組','量測轉動的快慢與方向。','機身轉了幾度、有沒有傾斜。','空拍機、人形機器人'],['sReed','磁簧開關','磁鐵靠近時，裡面的簧片接通。','轉軸轉到哪個位置。','門窗警報；本專題的選用配備，偵測曲柄轉到哪裡'],['sCam','攝影機','拍下影像，再由程式辨識。','物體的種類、位置與顏色。','自動駕駛車、送餐機器人'],['sLight','光敏電阻','光線越強，電阻越小。','環境的明暗。','自動亮起的路燈'],['sTemp','溫溼度感測器','溫度與溼度改變時，輸出的訊號跟著改變。','室內的溫度與溼度。','冷氣、溫室']];
const sg=el('div','c4 sens');for(const[id,n,how,what,e]of SEN){const c=el('figure','bcard'),i=el('img'),t=el('figcaption');i.alt=n;PICS.put(i,id);const d=el('dl','two');d.append(el('dt','','原理'),el('dd','',how),el('dt','','量到'),el('dd','',what));t.append(el('h3','',n),d,egp(e));c.append(i,t);sg.append(c);}
return art('parts',goal('說出組成機器人的五個要素，並在真實的機器人上指出對應的零件。'),g,sec('常見的感測器',P('感測器是五要素中種類最多的一項。選用時先問「想知道什麼」，再選量得到這件事的感測器。'),sg,el('p','lsub','立體圖是常見教學模組的簡化模型。本專題的基本款由人遙控，沒有裝感測器。')));};

/* ---------- 控制板比較 ---------- */
const BOARDS=[['uno','Arduino Uno R3','入門微控制器'],['esp','ESP32','有無線功能的微控制器'],['pi','樹莓派','小型電腦']];
const board=()=>{const g=el('div','c3');for(const[k,n,s]of BOARDS){const c=el('figure','bcard'),v=el('div','v3'),t=el('figcaption');v.append(MINI.card({name:n,make:()=>ROBOTS[k](),view:{a:-.38,e:.82,d:205,x:0,y:4,z:0},pic:'board_'+k,ratio:1.7}));if(k==='esp')v.append(el('span','badge','本次使用'));t.append(el('h3','',n),el('small','',s));c.append(v,t);g.append(c);}
return art('board',goal('依照需求選擇控制板，並說明本專題使用 ESP32 的理由。'),
 sec('控制板是什麼',P('控制板是裝有處理器的電路板，負責讀取輸入、執行程式並控制輸出。依功能可分為微控制器（microcontroller）與單板電腦（single-board computer）：前者通電就執行單一程式，後者要先啟動作業系統。')),g,
 el('p','lsub','三塊板子依相同比例顯示。Arduino Uno 與樹莓派是簡化模型。'),
 table(['比較項目','Arduino Uno R3','ESP32','樹莓派（Raspberry Pi）'],[['定位','入門微控制器','有無線功能的微控制器','單板電腦'],['作業系統','不需安裝','不需安裝','需要安裝 Linux'],['內建無線','沒有','Wi-Fi、藍牙','多數新款有'],['腳位電壓','5 V','3.3 V','3.3 V'],['常用語言','C／C++','C／C++、MicroPython','Python 等'],['擅長的工作','感測器與馬達的基本控制','無線遙控、物聯網','影像處理、網路服務'],['本專題','不選：需另外加裝無線模組','選用：手機可直接遙控','不選：開機較久，功能超出需求']],'cmpb'));};

/* ---------- 電池與電壓 ---------- */
const CELL=[['一顆','one','約 3.7 V','充飽約 4.2 V。電壓低於 3.2 V 就要充電。',{a:.12,e:.62,d:250,x:0,y:6,z:18}],['兩顆串聯','ser','約 7.4 V','前一顆的正極接下一顆的負極，電壓相加：3.7 ＋ 3.7 ＝ 7.4 V；充飽約 8.4 V。可用容量和一顆相同。',{a:.12,e:.62,d:330,x:0,y:6,z:18}],['兩顆並聯','par','約 3.7 V','正極接正極、負極接負極，電壓不變，可用容量約為兩倍。並聯只講觀念，不可以自己連接：兩顆電量不同時，會互相大電流充放電，造成發燙。',{a:.12,e:.62,d:265,x:0,y:6,z:18}]];
const FEED=[['直接測馬達','電源供應器 5 V，限流 1 A，不經過馬達驅動模組。','不接。','單獨確認馬達會轉，或左、右側試跑時使用。'],['測馬達驅動模組','電源供應器 7.4 V，限流 1 A。驅動模組約吃掉 2 V，馬達約得到 5 V。','電腦 USB，5 V。','LAB03、LAB04、LAB05 使用。'],['裝電池走路','兩顆 18650 串聯，約 7.4 V，充飽約 8.4 V。','單節電池盒，5 V。','整機完成、離開電源供應器後使用。']];
const power=()=>{let cur='one';const say=el('div','bcard pad'),cv=MINI.card({name:'18650 電池的接法',make:()=>ROBOTS.cells(cur),view:CELL[0][4],pic:()=>'cell_'+cur,ratio:1.9});
const s1=seg('電池接法',CELL.map(q=>q[0]),i=>{const q=CELL[i];cur=q[1];cv.swap(()=>ROBOTS.cells(cur),q[4]);const b=el('p','volt',q[2]);say.replaceChildren(el('h3','',q[0]),b,P(q[3]));});say.setAttribute('aria-live','polite');s1.pick(0);
const v=el('div','v3');v.append(cv);const l=el('div','col');l.append(s1,v,say);
const g=el('div','pt2');g.append(sec('基本概念',defs([['電壓（voltage，V）','推動電荷流動的能力，單位是伏特。','一顆 18650 電池約 3.7 V；本專題的馬達電池約 7.4 V。'],['電流（current，A）','每秒通過的電荷量，單位是安培。','本專題單顆馬達空轉時只有零點幾安培；電源供應器限流 1 A，超過就自動降低電壓。']])),sec('電池的串聯與並聯',l));
return art('power',goal('分辨電壓與電流，並說明電池串聯、並聯之後電壓與容量的變化。'),g,el('p','lsub','馬達、主控板各要接哪一種電源，等馬達與手機遙控都測過，再到「供電方式整理」學。'));};
/* 教到裝電池之前才整理：這時三種情境學生都已經用過 */const feed=()=>{const f=el('div','bcard pad');f.setAttribute('aria-live','polite');const box=el('div','labbox pwbox');box.append(el('div','simslot'),table(['情境','馬達這一邊','主控板這一邊'],FEED.map(q=>q.slice(0,3)),'nosim'));const s2=seg('供電情境',FEED.map(q=>q[0]),i=>{SIM.set('power',{n:i});const q=FEED[i],d=el('dl','defs');d.append(el('dt','','馬達這一邊'),el('dd','',q[1]),el('dt','','主控板這一邊'),el('dd','',q[2]),el('dt','','使用時機'),el('dd','',q[3]));f.replaceChildren(d);});s2.pick(0);
return art('feed',goal('整理三種供電方式的使用時機，並說明兩邊分開供電、GND 相接的理由。'),
 sec('三種供電情境',P('前兩種在 LAB03 到 LAB05 已經用過，接下來要換成第三種。'),s2,(()=>{const q=el('div','pw2');q.append(box,f);return q;})(),el('p','lsub','「約吃掉 2 V」是概略值，會隨電流改變。')),
 sec('為什麼馬達和主控板要分開供電',P('馬達啟動的瞬間電流較大，電池電壓會短暫下降。如果主控板使用同一組電池，電壓過低時會重新開機。分開供電可以避免這個問題，但是兩邊的 GND 仍然要接在一起。'),defs([['共地（common ground）','把兩個電路的 0 V 接在一起，使雙方對電壓高低的判斷一致。','馬達驅動模組和主控板各用各的電源，但是 GND 必須相接，控制訊號才讀得懂。']]),el('p','lsub','單節電池盒接上後，主控板的燈沒有亮：把 USB 線插上、拔掉、再插上一次。')));};

/* ---------- 每節領用與收拾 ---------- */
const TABS=['LED','馬達與遙控','機構製作','結案'];let needPick=null;
const need=()=>{const box=el('div','bcard pad'),N=CIR.NEED;const list=l=>{const u=el('ul','chk');for(const[id,n,k]of l){const li=el('li'),lb=el('label'),c=el('input');c.type='checkbox';lb.append(c);if(id&&PICS.has(id)){const i=el('img');i.alt='';PICS.put(i,id);lb.append(i);}lb.append(el('span','',n));if(k)lb.append(el('b','','× '+k));li.append(lb);u.append(li);}return u;};
const BODY=[()=>[el('p','','LAB01、LAB02 使用。數量是實際最多同時用到的數量，備品由老師保管。'),list(N.led)],()=>[el('p','','馬達接線到 LAB06 使用。母對母杜邦線是 4 條控制線加 1 條共地線。'),list(N.motor)],()=>[el('p','','照「尺寸與加工準備」列出的零件表領冰棒棍。'),list([['','依零件表的窄棒、寬棒'],['','螺絲、螺帽、墊片、隔離柱'],['','曲柄',2],['','工具盒（借用）',1],['','護目鏡（每人一副）']])],()=>[el('p','','結案時的歸還與帶走，照「回收與清點」頁。'),list([['cell','歸還：18650 充電電池',3],['','歸還：借用的工具、電源供應器'],['','歸位：筆電、平板'],['','帶走：主控板、驅動模組、馬達、機身、杜邦線']]),btn('去「回收與清點」',()=>H.go('end','back'))]];
const s=seg('哪一個階段',TABS,i=>box.replaceChildren(...BODY[i](),(()=>{const r=el('div','row');r.append(btn('重設',()=>s.pick(i)),el('small','','勾選只給清點用，不會存檔。'));return r;})()));s.pick(0);needPick=i=>s.pick(i);
const c=el('div','c3');for(const[t,l]of[['不拆',['電路測通以後，整組收好，不拆線。','貼上組別，放回班級櫃。']],['每節必還',['工具、電源供應器。','筆電、平板照號碼歸位充電。','程式存成 txt，影片 3 到 5 秒，下課前上傳。']],['期末再分',['歸還 3 顆 18650 與借用的工具。','其餘零件由學生帶走。']]]){const q=el('div','bcard pad'),u=el('ul');u.append(...l.map(x=>el('li','',x)));q.append(el('h3','',t),u);c.append(q);}
return art('class',goal('依照清單領料、清點，並完成收拾與歸還。'),sec('這一節領什麼',s,box),sec('下課前怎麼收',c));};
/* 為什麼選這個材料：優點與代價 */
const trade=()=>sec('材料的取捨',P('選材料時沒有「最好」，只有「適不適合」。先看零件承受什麼力，再比較優點與代價。'),table(['材料','優點','代價','本專題用在'],[['窄棒','較厚，不容易側向彎曲','較窄，孔離邊緣近，容易裂','腳、連桿、支撐'],['寬棒','較寬，黏合面積大','較薄，單層容易彎','側板、直條'],['白膠','黏合強度高，膠層薄，孔位不會跑掉','要夾緊並等到隔天','疊層、大面積黏合'],['熱熔膠','十幾秒就固定','怕熱，受大力或彎折時容易脫落','底板、側板直條、支撐'],['螺絲與螺帽','可以拆卸，也能當轉軸','比較重，震動時可能鬆脫','會轉動或需要拆的接點'],['18650 電池','可以重複充電，能量較高','短路或過放有危險，要由老師管理','馬達與主控板供電']]));
const safety=()=>sec('安全判斷',el('p','lsub','判斷下面的做法可以做，還是不可以做。'),quiz([
 {q:'老師正在別組示範，我們先打開鑽床試鑽一個孔。',o:[['可以做',0,'鑽床、線鋸都要老師確認後才能操作，一次一個人。'],['不可以做',1,'鑽床、線鋸都要老師確認後才能操作，一次一個人。']]},
 {q:'換接馬達的線之前，先關掉電源供應器的輸出。',o:[['可以做',1,'先斷電再接線，可以避免短路和觸電。'],['不可以做',0,'這是正確的做法：任何接線動作之前都要先斷電。']]},
 {q:'18650 的外皮破了一點，用膠帶貼起來繼續用。',o:[['可以做',0,'外皮破損可能造成短路、發熱，要停用並交給老師。'],['不可以做',1,'外皮破損可能造成短路、發熱，要停用並交給老師。']]},
 {q:'裝電池之前，先看清楚電池盒上的 ＋、－ 記號。',o:[['可以做',1,'兩顆電池的方向相反，裝錯會短路。'],['不可以做',0,'一定要先看記號：裝錯方向會短路。']]},
 {q:'熱熔膠沾到手指，馬上用力把膠撕掉。',o:[['可以做',0,'撕膠可能連皮膚一起撕下。應立刻沖冷水，再請老師處理。'],['不可以做',1,'應立刻沖冷水，再請老師處理。']]}]));
return{feed,P:[['robot','機器人通識',robot],['parts','機器人五要素',parts],['board','控制板比較',board],['power','電池與電壓',power]],need,trade,safety,openNeed:i=>needPick?.(i),bind:h=>Object.assign(H,h),art,goal,sec,table,seg,defs,H};})();
