// 程式入門與導線的教材頁：流程圖、逐步執行、麵包板、杜邦線、單芯線。立體圖在 scenes.js、pics.js
const CODING=(()=>{const{el,btn}=UI,{art,goal,sec,table,seg,defs}=BASICS;const P=t=>el('p','',t);
/* ---------- 流程圖：圓角是開始與結束、方框是處理、平行四邊形是輸入輸出、菱形是判斷 ---------- */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const txt=(x,y,s,z=15,w=700,a='middle',c='')=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" text-anchor="${a}" class="${c}">${esc(s)}</text>`;
const node=(k,x,y,w,h,s,id='')=>{const X=x-w/2,d={end:`<rect x="${X}" y="${y}" width="${w}" height="${h}" rx="${h/2}"/>`,do:`<rect x="${X}" y="${y}" width="${w}" height="${h}" rx="3"/>`,io:`<path d="M${X+12} ${y}H${X+w}L${X+w-12} ${y+h}H${X}z"/>`,if:`<path d="M${x} ${y}L${x+w/2} ${y+h/2}L${x} ${y+h}L${x-w/2} ${y+h/2}z"/>`}[k],L=[].concat(s);return`<g class="fn ${k}"${id?` data-i="${id}"`:''}>${d}${L.map((q,i)=>txt(x,y+h/2+5+(i-(L.length-1)/2)*18,q,L.length>1?14:15)).join('')}</g>`;};
const arr=(d,s='',x=0,y=0,a='start')=>`<path class="fa" d="${d}" marker-end="url(#fh)"/>`+(s?txt(x,y,s,14,700,a,'fs'):'');
let no=0;const chart=(w,h,label,o)=>{const id='fh'+(++no);const f=el('div','flowc');f.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="fz"/></marker></defs>${o.replaceAll('#fh','#'+id)}</svg>`;return f;};
const pre=(L)=>{const p=el('pre','lcode2 steps');for(const[t,i]of L){const s=el('span','cl',t||' ');if(i!=null)s.dataset.i=i;p.append(s);}return p;};

const legend=()=>{const g=el('div','flegend');for(const[k,n,s]of[['end','開始／結束','程式從哪裡開始、到哪裡停'],['do','處理','做一件事，例如等待、計算'],['io','輸入／輸出','讀感測器，或讓燈亮、印出文字'],['if','判斷','問一個問題，依「是」或「否」走不同的路']]){const c=el('div');c.append(chart(150,64,n,node(k,75,6,130,52,n)),el('small','',s));g.append(c);}return g;};

/* ---------- 一支程式從開機跑到斷電：流程圖、程式、小燈、監控窗同步 ---------- */
const run=()=>{const S=[['do','設定 2 號腳為輸出',2],['do','打開序列埠',3],['io','2 號腳輸出高電位，燈亮',7],['io','印出 ON',8],['do','等 500 毫秒',9],['io','2 號腳輸出低電位，燈滅',10],['io','印出 OFF',11],['do','等 500 毫秒',12]];
const X=215,W=230,Hh=36,y0=[74,124],y1=i=>236+i*50;let o=node('end',X,6,120,34,'接上電源')+arr(`M${X} 40V72`)+`<rect class="fr1" x="70" y="58" width="306" height="116" rx="10"/>`+txt(72,52,'setup()：做 1 次',14,900,'start','fk1')+`<rect class="fr2" x="70" y="220" width="306" height="314" rx="10"/>`+txt(80,212,'loop()：一直重複',14,900,'start','fk2');
S.forEach((q,i)=>{const y=i<2?y0[i]:y1(i-2);o+=node(q[0],X,y,W,Hh,q[1],String(i));});o+=arr(`M${X} 110V122`)+arr(`M${X} 160V234`);for(let i=0;i<5;i++)o+=arr(`M${X} ${y1(i)+Hh}V${y1(i+1)-2}`);
o+=arr(`M${X} ${y1(5)+Hh}V552H36V${y1(0)+18}H98`)+[...'回到第一行'].map((c,i)=>txt(18,356+i*19,c,14,700,'middle','fs')).join('');
const fc=chart(400,566,'程式的流程圖：接上電源後，setup 裡的兩件事各做一次，接著 loop 裡的六件事不斷重複',o);
const code=pre([['void setup() {'],['  pinMode(2, OUTPUT);',0],['  Serial.begin(115200);',1],['}'],[''],['void loop() {'],['  digitalWrite(2, HIGH);',2],['  Serial.println("ON");',3],['  delay(500);',4],['  digitalWrite(2, LOW);',5],['  Serial.println("OFF");',6],['  delay(500);',7],['}']]);
const led=el('div','led'),mon=el('div','rmon'),cnt=el('p','rcnt'),say=el('p','rsay');say.setAttribute('role','status');let at=-1,n=0,on=false,log=[],play=null;
const paint=()=>{for(const e of[...fc.querySelectorAll('.fn[data-i]'),...code.querySelectorAll('[data-i]')])e.classList.toggle('on',+e.dataset.i===at);led.classList.toggle('on',on);mon.replaceChildren(...(log.length?log.slice(-4).map(t=>el('div','',t)):[el('div','dim','（還沒有印出文字）')]));cnt.replaceChildren(el('span','k1',`setup 執行 ${at<0?0:1} 次`),el('span','k2',`loop 第 ${n} 次`));
say.textContent=at<0?'按「下一步」，一次執行一行。':at<2?`setup：${S[at][1]}。這一行不會再執行第二次。`:`loop 第 ${n} 次：${S[at][1]}。${at===4||at===7?'程式停在這裡等，燈維持原狀。':''}`;};
const step=()=>{at=at===7?2:at+1;if(at===2){n++;on=true;}if(at===5)on=false;if(at===3)log.push('ON');if(at===6)log.push('OFF');paint();};
const stop=()=>{clearTimeout(play);play=null;b2.textContent='連續播放';};const auto=()=>{if(!fc.isConnected||fc.offsetParent===null)return stop();step();play=setTimeout(auto,at===4||at===7?1300:800);};
const b1=btn('下一步',()=>{stop();step();},'next'),b2=btn('連續播放',()=>{if(play)return stop();b2.textContent='暫停';auto();}),b3=btn('拔掉電源，重來',()=>{stop();at=-1;n=0;on=false;log=[];paint();});const r=el('div','row');r.append(b1,b2,b3);
const right=el('div','col'),out=el('div','rout');const lw=el('div','rled');lw.append(led,el('small','','2 號腳的燈'));const mw=el('div','rmonw');mw.append(el('small','','序列埠監控窗'),mon);out.append(lw,mw);right.append(r,cnt,say,code,out);paint();const g=el('div','pt2 runx');g.append(fc,right);return g;};

/* ---------- 四種寫法，每一種都有流程圖和對應的程式 ---------- */
const forms=()=>{const g=el('div','c4 forms'),C=130;
const add=(n,s,f,code,use)=>{const c=el('figure','bcard'),t=el('figcaption'),p=el('pre','lcode2');p.textContent=code;const e=el('p','eg');e.append(el('b','','用在'),use);t.append(el('h3','',n),P(s),f,p,e);c.append(t);g.append(c);};
add('順序','由上往下，一行做完才做下一行。',chart(260,300,'順序：前進、等 1 秒、停止，依序執行',arr(`M${C} 4V36`)+node('io',C,38,170,40,'前進')+arr(`M${C} 78V110`)+node('do',C,112,170,40,'等 1 秒')+arr(`M${C} 152V184`)+node('io',C,186,170,40,'停止')+arr(`M${C} 226V262`)),'forward();\ndelay(1000);\nstopMotor();','LAB04 依序做五個動作');
add('重複（for）','同一件事做固定的次數。每做一次，計數就加 1。',chart(260,300,'重複：計數小於 3 就閃一次並加 1，否則離開',arr(`M${C} 4V22`)+node('do',C,24,120,34,'i = 0')+arr(`M${C} 58V80`)+node('if',C,82,140,62,'i < 3？')+arr(`M${C} 144V172`,'是',C+8,164)+node('io',C,174,150,36,'燈閃一次')+arr(`M${C} 210V230`)+node('do',C,232,120,32,'i 加 1')+arr('M70 248H26V113H58')+arr('M200 113H238V288','否',206,106)),'for (int i=0; i<3; i++) {\n  blink();\n}','LAB02 讓亮度一格一格變亮');
add('判斷（if）','先問一個問題，答案不同就做不同的事。',chart(260,300,'判斷：收到 F 就前進，否則停止',arr(`M${C} 4V36`)+node('if',C,38,170,76,'收到 F？')+arr('M45 76H40V148','是',22,70)+arr('M215 76H220V148','否',228,70)+node('io',62,150,108,40,'前進')+node('io',198,150,108,40,'停止')+arr(`M62 190V228H${C}V262`)+`<path class="fa" d="M198 190V228H${C}"/>`),"if (cmd == 'F') {\n  forward();\n} else {\n  stopMotor();\n}",'LAB05 依手機的指令決定動作');
add('函式','把好幾行取一個名字，要用時叫它的名字就好。',chart(260,300,'函式：loop 呼叫 forward，forward 做完兩件事再回來',node('do',64,60,104,40,'forward()')+`<rect class="fr2" x="146" y="16" width="110" height="150" rx="8"/>`+txt(201,36,'函式裡面',13,700,'middle','fk2')+arr('M116 69H158')+node('io',201,50,92,38,'左輪往前')+arr('M201 88V104')+node('io',201,106,92,38,'右輪往前')+arr('M201 144V190H64V102','做完回來',132,208,'middle')+arr('M64 4V58')+`<path class="fa" d="M38 100V262" marker-end="url(#fh)"/>`),'void forward() {\n  // 左、右輪往前\n}\n\nvoid loop() {\n  forward();\n}','LAB04 的五個動作函式');return g;};

const lang=()=>art('lang',goal('看懂流程圖，說明 setup 和 loop 的執行順序，並讀懂每一行指令的作用。'),
 sec('先認識流程圖',P('流程圖（flowchart）用固定的圖形表示程式的步驟，寫程式之前先畫出來，順序就不容易弄錯。箭頭代表接下來做哪一步。'),legend()),
 sec('程式怎麼執行：setup 做一次，loop 一直重複',P('Arduino 的程式（稱為 sketch）一定有兩個函式。接上電源後先執行 setup()，做完就不再回來；接著執行 loop()，做到最後一行又回到第一行，直到斷電。'),run(),
  table(['','setup()','loop()'],[['執行幾次','開機後 1 次','一直重複，直到斷電'],['適合放','設定腳位、打開序列埠、開啟 Wi-Fi','讀取指令或感測器、控制馬達與燈'],['放錯會怎樣','把閃燈寫在這裡：燈只閃一次','把 Serial.begin 寫在這裡：每一圈都重新設定，拖慢程式'],['生活中的例子','上課前開燈、開投影機','老師講解、學生練習，一段接一段重複']]),el('p','lsub','void 的意思是「這個函式做完，不回傳結果」。按主控板的 EN 鍵會重新開機，setup 會再做一次。')),
 sec('四種基本寫法',forms()),
 sec('常用指令',table(['指令','作用','例子'],[['pinMode(腳, OUTPUT)','設定這支腳是輸出（INPUT 是輸入）','pinMode(2, OUTPUT);'],['digitalWrite(腳, HIGH／LOW)','輸出高電位或低電位','digitalWrite(2, HIGH);'],['delay(毫秒)','等一段時間，程式停在這裡','delay(500);'],['Serial.begin(鮑率)','打開序列埠，鮑率要和監控窗一致','Serial.begin(115200);'],['Serial.println(內容)','把文字或數字印到序列埠監控窗','Serial.println("ON");'],['ledcAttach(腳, 頻率, 位元數)','讓一支腳可以輸出 PWM（ESP32 套件 3.x）','ledcAttach(27, 5000, 8);'],['ledcWrite(腳, 數字)','輸出 PWM，數字 0 到 255','ledcWrite(27, 128);']])),
 (()=>{const g=el('div','two'),u=a=>{const l=el('ul');l.append(...a.map(x=>el('li','',x)));return l;};g.append(sec('寫法的規定',u(['每一行指令的最後要加分號 ;','大括號 { } 要成對。','大小寫不同就是不同的字：delay 不能寫成 Delay。','// 後面是註解，電腦不會執行。','腳位編號是 GPIO 號碼，不是板子上排列的順序。'])),sec('變數和常數',u(['int speed = 180;：存一個整數，之後可以改。','const int IN1 = 27;：不會變的數字用 const 取名字，要改腳位時只改一處。','名字要看得懂，例如 IN1 比 a 好。'])));return g;})(),
 sec('編譯出錯怎麼看',table(['紅字','通常是','處理方法'],[["expected ';' before …",'少了分號','看紅字指的那一行，和它的上一行'],["'xxx' was not declared in this scope",'名字拼錯，或還沒有宣告','檢查大小寫、拼字'],['ledcAttach 找不到','ESP32 套件太舊','到開發板管理員更新到 3.x'],['Failed to connect to ESP32','主控板沒有進入燒錄模式，或連接埠選錯','檢查連接埠；按住 BOOT 再按「上傳」']])),
 el('p','lsub','腳位和接線在「認識電路板」。每個實驗都會把用到的指令再用一次。'));

/* ---------- 麵包板與導線 ---------- */
const wires=()=>{let open=1;const view={a:0,e:1.05,d:112,x:0,y:2,z:0},cv=MINI.card({name:'麵包板',make:()=>SCENES.board(open),view,pic:()=>'bread_'+(open?'in':'out'),ratio:1.5}),s=seg('麵包板看哪裡',['看外觀','看裡面的銅片'],i=>{open=i;cv.swap(()=>SCENES.board(open),view);});s.pick(1);
const v=el('div','v3');v.append(cv);const l=el('div','col');l.append(s,v);const g=el('div','pt2');g.append(l,sec('',defs([['麵包板（breadboard）','不用焊接就能把零件和電線接在一起的板子，插錯可以拔起來重插。'],['直的 5 個孔','裡面是同一片銅片，插在同一直排就等於接在一起。','電阻的一腳和 LED 的長腳插同一直排，兩者就接通了。'],['中間的溝','把上、下兩半隔開，兩邊不通。'],['左右相鄰的直排','互相不通。','同一個電阻的兩支腳要插在不同的直排；插在同一直排，電流會直接從銅片走過去，電阻等於沒有接。']])));
const dv={a:0,e:.85,d:235,x:0,y:3,z:0},d=MINI.card({name:'杜邦線的三種接頭',make:()=>SCENES.dup(),view:dv,pic:'dupont',ratio:1.7}),dw=el('div','v3');dw.append(d);const g2=el('div','pt2');g2.append(dw,(()=>{const q=el('div','col');q.append(P('杜邦線的兩端已經做好接頭，插上就能用。接頭有「針」和「孔」兩種：針稱為公頭，孔稱為母頭。'),table(['種類','接在哪裡','本專題'],[['公對公','麵包板的孔到麵包板的孔','擴充電路時使用'],['公對母','麵包板的孔到主控板的針','LAB01、LAB02，用 4 條'],['母對母','主控板的針到驅動模組的針','馬達控制，用 5 條']]),el('p','lsub','先看兩端要接的是孔還是針：遇到孔用公頭，遇到針用母頭。'));return q;})());
const st=el('div','c4 sens');for(const[id,n,x]of[['solid','1　剪線','單芯線（solid wire）裡面是一根實心銅線。長度抓兩孔的距離再多 2 公分。'],['strip','2　剝線','剝線鉗選和銅線一樣粗的孔，兩端各剝 6 到 8 mm。銅線上有刻痕就剪掉重剝，不然容易斷。'],['bend','3　折線','尖嘴鉗夾住銅線根部，把線折成直角，兩端朝同一個方向。'],['plug','4　插線','兩端垂直插到底，線貼著板面。輕拉不會掉就完成。']]){const c=el('figure','bcard'),i=el('img'),t=el('figcaption');i.alt=n.slice(2);PICS.put(i,id);t.append(el('h3','',n),P(x));c.append(i,t);st.append(c);}
return art('wires',goal('說明麵包板哪些孔相通，並依照兩端的接點選出正確的導線。'),sec('麵包板裡面怎麼接通',g),sec('杜邦線：公頭和母頭',g2),sec('單芯線：自己剝、自己折',st,table(['比較','杜邦線','單芯線'],[['準備','直接使用','要剪、剝、折'],['整齊度','線長固定，容易垂下來勾到東西','貼著板面，整齊'],['適合','主控板和模組之間、需要常拔插的地方','麵包板上固定不動的短距離連接'],['不適合','需要長期固定、會被拉扯的地方','會移動、反覆彎折的地方：實心銅線會斷']])),
 sec('接線的規則',(()=>{const u=el('ul');u.append(...['先斷電，再插拔任何一條線。','紅色接電源正極，黑色接 GND，其他顏色給訊號。','拔杜邦線時抓黑色接頭，不要拉線。','同一直排只接要相通的東西，接完照著電路圖檢查一次。'].map(x=>el('li','',x)));return u;})()));};
return{lang,wires,node,arr,chart};})();
