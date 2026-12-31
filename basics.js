// 任務與通識的頁面內容：機器人通識、五要素、控制板比較、電池與電壓、每節領用。只有文字和版面，立體圖在 robots.js、labsim.js
const BASICS=(()=>{const{el,btn,quiz,sld}=UI;
const art=(id,...n)=>{const a=el('article','bs');a.id='d-'+id;a.hidden=true;a.append(...n);return a;};
const sec=(h,...n)=>{const s=el('section');if(h)s.append(el('h2','',h));s.append(...n);return s;};
const P=(...n)=>{const p=el('p');p.append(...n);return p;};
/* 詞條：名詞、定義、例子 */const defs=l=>{const d=el('dl','defs');for(const[n,x,e]of l){const t=el('dt','',n),q=el('dd','',x);if(e){const s=el('span','eg');s.append(el('b','','例'),e);q.append(s);}d.append(t,q);}return d;};
const table=(head,rows,cls='')=>{const w=el('div','tbw'),t=el('table','ltb '+cls),h=el('tr');for(const x of head){const c=el('th','',x);c.scope='col';h.append(c);}t.append(h);for(const r of rows){const q=el('tr');r.forEach((x,i)=>{const c=el(i?'td':'th','',x);if(!i)c.scope='row';q.append(c);});t.append(q);}w.append(t);return w;};
/* 切換鈕：[名稱]，選到第幾個就呼叫 f */const seg=(label,names,f)=>{const s=el('div','seg');s.setAttribute('role','group');s.setAttribute('aria-label',label);const pick=i=>{[...s.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));f(i);};s.append(...names.map((n,i)=>btn(n,()=>pick(i))));s.pick=pick;return s;};
let H={};/* 整機畫面由 app.js 提供 */const WHOLE=(c,v)=>H.whole(c,v);WHOLE.live=true;

/* ---------- 機器人通識 ---------- */
const TYPES=[['arm','工業機器人','六軸手臂焊接車體、搬零件',{a:.75,e:.34,d:560,x:0,y:66,z:34},'bot_arm'],
['serve','服務機器人','餐廳送餐、賣場導覽',{a:.5,e:.2,d:470,x:0,y:84,z:0},'bot_serve'],
['car','教育機器人','用感測器避障的小車',{a:.62,e:.5,d:390,x:0,y:34,z:4},'bot_car'],
['hexa','仿生機器人','學動物走路：機器狗、六足',{a:.62,e:.28,d:540,x:10,y:46,z:0},'bot_hexa']];
/* 三張一排或四張一排的圖卡：圖、名稱、一句話 */const pic=(name,x,badge,...more)=>{const c=el('figure','bcard'),v=el('div','v3'),t=el('figcaption');v.append(MINI.card(name));if(badge)v.append(el('span','badge',badge));t.append(el('h3','',name.name),P(x),...more);c.append(v,t);return c;};
const out=(t,u)=>{const a=el('a','btn',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a;};
const robot=()=>{const g=el('div','c4');for(const[k,n,x,view,p]of TYPES)g.append(pic({name:n,make:()=>ROBOTS[k](),view,pic:p,shot:k==='hexa'?WHOLE:null},x,k==='hexa'?'本次專題':''));
const dog=el('div','pw2 dogx'),dv=el('div','v3'),dr=el('div','col');dv.append(MINI.card({name:'在瓦礫上走路的救援機器狗',make:()=>ROBOTS.dog(),view:{a:.7,e:.22,d:430,x:4,y:44,z:0},pic:'bot_dog',ratio:1.35}));
dr.append(defs([['學誰','狗的四條腿，踩得過輪子過不去的地方。'],['真實任務','2023 年紐約停車場倒塌，消防局派機器狗 Spot 進去走動，把影像即時傳給外面的指揮官。'],['為什麼派它','建築隨時會再塌，不必讓人冒險。'],['我們的六足','學昆蟲：三隻腳撐住，三隻腳往前，更不容易倒。']]),(()=>{const r=el('div','row');r.append(out('▶ 看影片（英文）','https://www.youtube.com/watch?v=zFUHi3_oiXk'),out('讀案例（英文）','https://bostondynamics.com/blog/spot-to-the-rescue/'));return r;})(),el('small','','影片與案例來源：Boston Dynamics 官方。左邊是簡化模型。'));dog.append(dv,dr);
const way=el('div','c3');for(const[k,n,x,who,e]of[['remote','遙控','人下指令，機器人照做',['人看','人決定','機器人做'],'手機按「前進」，六足才走'],['auto','自動','照寫好的程式做，不看環境',['寫好程式','依序執行','結束'],'LAB04：前進、轉彎、停止'],['self','自主','自己看、自己決定',['感測','判斷','執行'],'掃地機器人遇到牆就轉彎']]){const f=el('ol','chain'+(k==='self'?' loop':''));f.append(...who.map(q=>el('li','',q)));way.append(pic({name:n,make:()=>SCENES.ctrl(k),view:{a:.3,e:.66,d:500,x:-14,y:22,z:8},pic:'ctrl_'+k,ratio:1.6},x,'',f,egp(e)));}
const ages=el('div','c3');for(const[k,n,x,e]of[[1,'1.0　只會重複','記住教過的動作，零件放歪也照夾','固定路線的焊接手臂'],[2,'2.0　會修正','有感測器，看結果調整動作','用相機找零件再夾'],[3,'3.0　會判斷','自己規劃，環境變了也能做','自動駕駛車、人形機器人']])ages.append(pic({name:n,make:()=>SCENES.gen(k),view:k===3?{a:.55,e:.14,d:440,x:0,y:96,z:0}:{a:.75,e:.34,d:560,x:6,y:78,z:30},pic:'gen_'+k,ratio:1.6},x,'',egp(e)));
return art('robot',sld('機器人：照程式做事的機械',g),sld('仿生機器人：走進災區的機器狗',dog),sld('誰決定動作：人、程式，還是自己',way),sld('機器人的三代：重複、修正、判斷',ages));};
const egp=x=>{const p=el('p','eg');p.append(el('b','','例'),x);return p;};

/* ---------- 五要素 ---------- */
const ELE=[['sen','感測器','sensor','偵測環境，變成電訊號。','雷射畫地圖，紅外線防跌落。','攝影機看路，陀螺儀保持平衡。','基本款沒有；可加磁簧開關。',[]],
['ctl','控制器','controller','執行程式，送出控制訊號。','控制板決定往哪裡走。','控制板計算每個關節轉幾度。','ESP32 主控板，收手機的指令。',['esp']],
['act','致動器','actuator','把電變成動作。','馬達轉輪子、轉風扇。','每個關節一顆馬達。','左右各一顆 TT 減速馬達。',['motor','drv']],
['mec','機構','mechanism','傳遞、改變運動。','輪子把旋轉變成前進。','大腿、小腿把轉動變成走路。','曲柄、連桿把旋轉變成抬腳。',['crank','pin','rod','guide','legF','legM','legR','axle']],
['pow','驅動力','power source','提供能量。','充電電池，會自己回去充電。','身體裡的電池組。','18650 電池：馬達兩顆，主控板一顆。',['bat','b2']]];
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
const v=el('div','v3');v.append(cv,c6);const r=el('div','col'),ro=el('div','row');ro.append(all,sl);r.append(s0,v,ro,info);const g=el('div','pt2');const l=el('div','col');l.append(box,el('p','lsub','實線：訊號與動力。虛線：電能。'));g.append(l,r);s0.pick(0);
const SEN=[['sIR','紅外線','有沒有東西、深色或淺色','掃地機器人防跌落'],['sUS','超音波','前方多遠','倒車雷達'],['sBump','碰撞開關','有沒有撞到','掃地機器人前緣'],['sGyro','陀螺儀','轉了幾度、有沒有歪','空拍機'],['sReed','磁簧開關','轉到哪個位置','本專題選用'],['sCam','攝影機','是什麼、在哪裡','自動駕駛車'],['sLight','光敏電阻','亮或暗','路燈'],['sTemp','溫溼度','幾度、多潮濕','冷氣']];
const sg=el('div','c4 sens');for(const[id,n,what,e]of SEN){const c=el('figure','bcard'),i=el('img'),t=el('figcaption');i.alt=n;PICS.put(i,id);t.append(el('h3','',n),P('量：'+what),egp(e));c.append(i,t);sg.append(c);}
return art('parts',sld('機器人的五要素：點一個，看它在哪裡',g),sld('感測器：先問「想知道什麼」',sg));};

/* ---------- 控制板比較 ---------- */
const BOARDS=[['uno','Arduino Uno',[['無線','沒有'],['擅長','感測器、馬達的基本控制']],'✗ 要另外加裝無線模組'],['esp','ESP32',[['無線','Wi-Fi、藍牙'],['擅長','無線遙控、物聯網']],'✓ 手機可以直接遙控'],['pi','樹莓派',[['無線','多數新款有'],['擅長','影像、網路服務（要裝作業系統）']],'✗ 開機久，功能用不到']];
const board=()=>{const g=el('div','c3');for(const[k,n,d,w]of BOARDS)g.append(pic({name:n,make:()=>ROBOTS[k](),view:{a:-.38,e:.82,d:205,x:0,y:4,z:0},pic:'board_'+k,ratio:1.7},'',k==='esp'?'本次使用':'',defs(d),el('b',k==='esp'?'good':'',w)));
return art('board',sld('為什麼選 ESP32：要能用手機遙控',g,el('small','','三塊板子依相同比例。Uno 與樹莓派是簡化模型。')));};

/* ---------- 電池與電壓 ---------- */
const CELL=[['一顆','one','約 3.7 V','充飽 4.2 V，低於 3.2 V 要充電。',{a:.12,e:.62,d:250,x:0,y:6,z:18}],['兩顆串聯','ser','約 7.4 V','頭接尾，電壓相加，容量不變。馬達用這種。',{a:.12,e:.62,d:330,x:0,y:6,z:18}],['兩顆並聯','par','約 3.7 V','頭接頭、尾接尾，電壓不變，容量加倍。只懂觀念就好，不可以自己接：電量不同會發燙。',{a:.12,e:.62,d:265,x:0,y:6,z:18}]];
const FEED=[['直接測馬達','電源供應器 5 V，限流 1 A','不接','單側試跑'],['測馬達驅動模組','電源供應器 7.4 V，限流 1 A（模組約吃掉 2 V）','電腦 USB 5 V','LAB03 到 LAB05'],['裝電池走路','兩顆 18650 串聯，約 7.4 V','單節電池盒 5 V','整機完成後']];
const power=()=>{let cur='one';const say=el('div','bcard pad'),cv=MINI.card({name:'18650 電池的接法',make:()=>ROBOTS.cells(cur),view:CELL[0][4],pic:()=>'cell_'+cur,ratio:1.9});
const s1=seg('電池接法',CELL.map(q=>q[0]),i=>{const q=CELL[i];cur=q[1];cv.swap(()=>ROBOTS.cells(cur),q[4]);const b=el('p','volt',q[2]);say.replaceChildren(el('h3','',q[0]),b,P(q[3]));});say.setAttribute('aria-live','polite');s1.pick(0);
const v=el('div','v3');v.append(cv);const l=el('div','col'),r=el('div','col');l.append(s1,v);
const big=(t,u,x)=>{const c=el('div','bcard pad');c.append(el('h3','',t),el('p','volt',u),P(x));return c;};r.append(say,big('電壓：推力多大','伏特 V','一顆 18650 約 3.7 V'),big('電流：流過多少','安培 A','馬達空轉只有零點幾安培；電源供應器限流 1 A'));const g=el('div','pw2');g.append(l,r);
return art('power',sld('串聯電壓相加，並聯容量相加',g));};
/* 教到裝電池之前才整理：這時三種情境學生都已經用過 */const feed=()=>{const f=el('div','bcard pad');f.setAttribute('aria-live','polite');const box=el('div','labbox pwbox');box.append(el('div','simslot'),table(['情境','馬達這一邊','主控板這一邊'],FEED.map(q=>q.slice(0,3)),'nosim'));const s2=seg('供電情境',FEED.map(q=>q[0]),i=>{SIM.set('power',{n:i});const q=FEED[i],d=el('dl','defs');d.append(el('dt','','馬達這一邊'),el('dd','',q[1]),el('dt','','主控板這一邊'),el('dd','',q[2]),el('dt','','使用時機'),el('dd','',q[3]));f.replaceChildren(d);});s2.pick(0);
const why=el('div');why.className='gnd2';why.innerHTML=`<svg viewBox="0 0 900 300" role="img" aria-label="馬達電池接馬達驅動模組，單節電池盒接主控板，兩塊板子的 GND 用一條黑線接在一起"><g font-weight="700" text-anchor="middle" font-size="20"><g fill="#fff" stroke="#1b2322" stroke-width="2.5"><rect x="30" y="40" width="190" height="80" rx="10"/><rect x="340" y="40" width="220" height="80" rx="10"/><rect x="680" y="40" width="190" height="80" rx="10"/><rect x="30" y="190" width="190" height="80" rx="10"/><rect x="340" y="190" width="220" height="80" rx="10"/></g><text x="125" y="75">馬達電池</text><text x="125" y="102" font-size="17" fill="#c8382c">7.4 V</text><text x="450" y="87">馬達驅動模組</text><text x="775" y="87">兩顆馬達</text><text x="125" y="225">單節電池盒</text><text x="125" y="252" font-size="17" fill="#c8382c">5 V</text><text x="450" y="237">主控板</text></g><g fill="none" stroke-width="6"><path d="M220 80H340M560 80H680M220 230H340" stroke="#c8382c"/><path d="M390 120V190" stroke="#1b2322"/><path d="M510 190V120" stroke="#3c9a55" stroke-dasharray="10 8"/></g><g font-size="18" font-weight="700"><text x="378" y="161" text-anchor="end">共地 GND</text><text x="524" y="161" fill="#2c7a43">控制訊號</text></g></svg>`;
const tw=el('div','two');const c1=el('div','bcard pad'),c2=el('div','bcard pad');c1.append(el('h3','','分開供電'),P('馬達一啟動電壓會往下掉。共用電池，主控板可能重新開機。'));c2.append(el('h3','','GND 要接在一起'),P('兩塊板子的 0 V 一樣，控制訊號才讀得懂。'));tw.append(c1,c2);
return art('feed',sld('三種供電：測馬達、測模組、裝電池',s2,(()=>{const q=el('div','pw2');q.append(box,f);return q;})()),sld('馬達和主控板分開供電，GND 相接',why,tw,el('small','','單節電池盒接上後主控板沒亮：USB 線拔掉再插一次。')));};

/* ---------- 每節領用與收拾 ---------- */
const TABS=['LED','馬達與遙控','機構製作','結案'];let needPick=null;
const need=()=>{const box=el('div','bcard pad'),N=CIR.NEED;const list=l=>{const u=el('ul','chk');for(const[id,n,k]of l){const li=el('li'),lb=el('label'),c=el('input');c.type='checkbox';lb.append(c);if(id&&PICS.has(id)){const i=el('img');i.alt='';PICS.put(i,id);lb.append(i);}lb.append(el('span','',n));if(k)lb.append(el('b','','× '+k));li.append(lb);u.append(li);}return u;};
const BODY=[()=>[list(N.led)],()=>[list(N.motor)],()=>[list([['','依零件表的窄棒、寬棒'],['','螺絲、螺帽、墊片、隔離柱'],['','曲柄',2],['','工具盒（借用）',1],['','護目鏡（每人一副）']])],()=>[list([['cell','歸還：18650 充電電池',3],['','歸還：借用的工具、電源供應器'],['','歸位：筆電、平板'],['','帶走：主控板、驅動模組、馬達、機身、杜邦線']]),btn('去「收拾歸還」',()=>H.go('end','back'))]];
const s=seg('哪一個階段',TABS,i=>box.replaceChildren(...BODY[i](),(()=>{const r=el('div','row');r.append(btn('重設',()=>s.pick(i)),el('small','','只給清點用，不存檔。'));return r;})()));s.pick(0);needPick=i=>s.pick(i);
const c=el('div','c3');for(const[t,l]of[['不拆',['電路測通以後，整組收好，不拆線。','貼上組別，放回班級櫃。']],['每節必還',['工具、電源供應器。','筆電、平板照號碼歸位充電。','程式存成 txt，影片 3 到 5 秒，下課前上傳。']],['期末再分',['歸還 3 顆 18650 與借用的工具。','其餘零件由學生帶走。']]]){const q=el('div','bcard pad'),u=el('ul');u.append(...l.map(x=>el('li','',x)));q.append(el('h3','',t),u);c.append(q);}
return art('class',sld('這一節領什麼',s,box),sld('下課前怎麼收',c));};
const safety=()=>sld('可以做，還是不可以做？',quiz([
 {q:'老師正在別組示範，我們先打開鑽床試鑽一個孔。',o:[['可以做',0,'鑽床、線鋸都要老師確認後才能操作，一次一個人。'],['不可以做',1,'鑽床、線鋸都要老師確認後才能操作，一次一個人。']]},
 {q:'換接馬達的線之前，先關掉電源供應器的輸出。',o:[['可以做',1,'先斷電再接線，可以避免短路和觸電。'],['不可以做',0,'這是正確的做法：任何接線動作之前都要先斷電。']]},
 {q:'18650 的外皮破了一點，用膠帶貼起來繼續用。',o:[['可以做',0,'外皮破損可能造成短路、發熱，要停用並交給老師。'],['不可以做',1,'外皮破損可能造成短路、發熱，要停用並交給老師。']]},
 {q:'裝電池之前，先看清楚電池盒上的 ＋、－ 記號。',o:[['可以做',1,'兩顆電池的方向相反，裝錯會短路。'],['不可以做',0,'一定要先看記號：裝錯方向會短路。']]},
 {q:'熱熔膠沾到手指，馬上用力把膠撕掉。',o:[['可以做',0,'撕膠可能連皮膚一起撕下。應立刻沖冷水，再請老師處理。'],['不可以做',1,'應立刻沖冷水，再請老師處理。']]}]));
return{feed,P:[['robot','機器人通識',robot],['parts','機器人五要素',parts],['board','控制板比較',board],['power','電池與電壓',power]],need,safety,openNeed:i=>needPick?.(i),bind:h=>Object.assign(H,h),art,sec,table,seg,defs,H};})();
