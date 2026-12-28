// 學生的設計。單位 mm、g、元。學生自己決定的尺寸一律 5 mm 一格，開始時都是空白（null），頁面不提供建議值
const DS=(()=>{
/* 兩種冰棒棍：l 長、w 寬、t 厚。m 是孔到棍頭的距離，tip 是腳長再到腳尖圓弧中心的距離 */
const STK={A:{id:'A',name:'窄棒',l:140,w:10,t:2,m:7.5,tip:2.5},B:{id:'B',name:'寬棒',l:150,w:17,t:1.5,m:10,tip:1.5}},spec=q=>`${q.l} × ${q.w} × ${q.t} mm`;
const F=[ // 欄位：代號、名稱、最小、最大、一格、說明
['FX','軸距',40,90,5,'馬達軸到前、後固定軸的距離'],
/* 三種腳各自決定：腳長、孔距、推它的那支桿子 */
['S','前腳長度',60,160,5,'最上面的孔到腳尖'],['a','前腳孔距',15,85,5,'最上面的孔到固定軸的孔'],['L','前連桿長度',20,125,5,'曲柄銷到前腳'],
['Sm','中腳長度',60,160,5,'最上面的孔到腳尖'],['C','中腳孔距',15,85,5,'最上面的孔到曲柄銷的孔'],['G','中搖桿長度',20,125,5,'後固定軸到中腳'],
['Sr','後腳長度',60,160,5,'最上面的孔到腳尖'],['ar','後腳孔距',15,85,5,'最上面的孔到固定軸的孔'],['Lr','後連桿長度',20,125,5,'曲柄銷到後腳'],['n','每隻腳黏幾層',1,3,1,''],
['T','機體長度',100,200,10,'要比兩個固定軸的距離再多 20 mm 以上'],['W','機體寬度',70,130,5,'就是底板冰棒棍的長度']];
/* 曲柄只有一種，孔距 10 mm，由老師統一製作，學生不能改 */const CR=10;
/* 每種腳用到的欄位。f 前腳、m 中腳、r 後腳 */const LEG={f:{n:'前腳',S:'S',a:'a',l:'L',rod:'連桿'},m:{n:'中腳',S:'Sm',a:'C',l:'G',rod:'中搖桿'},r:{n:'後腳',S:'Sr',a:'ar',l:'Lr',rod:'連桿'}};
/* v7 以前三種腳共用腳長，前後腳共用孔距和連桿 */const OLDK={Sm:'S',Sr:'S',ar:'a',Lr:'L'},trio=o=>{const q={...o};for(const k in OLDK)if(q[k]===undefined&&q[OLDK[k]]!==undefined)q[k]=q[OLDK[k]];return q;};
/* 腳比一支冰棒棍長時，用第二支接長，疊 LAP mm 黏在外側。中腳外面還有前連桿，孔距 85 又用寬棒連桿時會碰到，改疊 35 */const LAP=40,SHORT=15;
/* 畫面上的代號：結構用英文字母，機構用數字（1 前腳、2 中腳、3 後腳，推它們的桿子是 4、5、6）。左邊是程式和設計檔用的內部代號，不能改，舊檔的打勾才對得上 */
const CODE={A:'A',A1:'A後',A2:'A前',B:'B',C:'C',C1:'C前',C2:'C後',D:'D',E:'E',E1:'E後',E2:'E前',F:'F',G:'G',H:'H',P:'J',P1:'J前',P2:'J後',Q:'K',R:'L',S:'M',J:'1',J2:'1接',K:'2',K2:'2接',T:'3',T2:'3接',L:'4',M:'5',U:'6',N:'尺'},tag=c=>CODE[c]||c,RANK=Object.keys(CODE),byTag=(a,b)=>RANK.indexOf(a)-RANK.indexOf(b),sorted=l=>[...l].sort((a,b)=>byTag(a[0],b[0]));
const FIELD=Object.fromEntries(F.map(([k,name,min,max,step,note])=>[k,{k,name,min,max,step,note}])),KEYS=F.map(f=>f[0]);
/* 一定要放得下的零件。l×w×h 已進位到 5 mm，real 是常見實際尺寸 */
const PARTS=[
{id:'esp',name:'主控板',l:55,w:30,h:20,g:10,real:'型號 ESP32（30 腳），約 52 × 28 mm',use:'機器人的大腦。收手機的指令，告訴馬達驅動模組兩顆馬達怎麼轉。',tip:'排針朝上。USB 那一端前面要留空位，才插得進傳輸線。'},
{id:'drv',name:'馬達驅動模組',l:45,w:45,h:30,g:30,real:'型號 L298N，約 43 × 43 mm',use:'把馬達電池的大電流交給馬達，依主控板的訊號決定方向和快慢。',tip:'黑色散熱片會燙，不要讓電線貼著。端子要朝外，螺絲起子才伸得進去。'},
{id:'motor',name:'TT 減速馬達（2 顆）',l:70,w:20,h:25,g:60,real:'約 70 × 22 × 19 mm，軸徑 5.5 mm',use:'左右各一顆，用齒輪減速換成較大的力氣，帶動曲柄。',tip:'固定在側板內側，兩顆合起來要占 50 mm 寬。'},
{id:'bb',name:'麵包板',l:50,w:35,h:10,g:13,real:'47 × 35 × 9 mm，170 孔',use:'不用焊接就能接線。加裝 LED、蜂鳴器時，把 GND 和訊號線接到這裡。',tip:'同一組的 5 個孔裡面是通的，中間的溝兩邊不通。背面有膠，撕開就能貼。不做加分功能可以先不放。'}];
/* 可以不放的零件：不影響能不能裁切、上賽道 */const OPT=['bb'];
const BATS=[
{id:'li2',name:'18650 兩節電池盒',l:75,w:40,h:20,g:110,v:7.4,label:'7.4 V',price:23,use:'兩顆 18650 串聯成 7.4 V，只供電給馬達驅動模組和馬達。',tip:'裝進盒子前看清楚正負極，裝反會短路。只能由老師充電，外皮破損、鼓起就停用。'},
/* 主控板自己一顆電池：電池板把 3.7 V 升成 5 V，用短 USB 線接到主控板 */{id:'b2',name:'18650 單節電池板',l:100,w:30,h:25,g:75,v:5,label:'5 V',price:null,real:'約 98 × 29 mm',use:'一顆 18650，板子把 3.7 V 升成 5 V，平常只供電給主控板。馬達再出力，主控板也不會跟著斷電。',tip:'用短 USB 線接到主控板。電池裝反會燒掉充電晶片，先看板子上的 ＋、－。'}],OLDBAT=['aa6','aa4','9v'];
const PLACE=[['top','平放在底板上','好拿，但占底板面積。'],['under','平貼在底板下面','不占底板，但要塞進兩顆馬達中間。']];
/* 外觀：每個位置的款式。0 都是不裝。FREE 只給造型想像，材料和做法由學生自己決定，不進裁切表 */const FREE=['front','back','rear'];
const LOOK={front:['前側',['不裝','觸角','大顎','複眼','獨角','長吻','羽毛觸角','凸眼']],back:['背部',['不裝','甲殼','背刺','背鰭','螺旋殼']],rear:['後側',['不裝','尾刺','尾毛','翅膀','螢光尾','尾鋏']],side:['側欄',['不裝','一道橫桿','兩道橫桿','人字欄']],roof:['上蓋',['不裝','平頂','斜頂']]};
const PAINT=[['wood','原木','#e3c795'],['red','紅','#b8392c'],['orange','橘','#d9762b'],['yellow','黃','#dcae2f'],['green','綠','#3f8a5a'],['blue','藍','#2f6da8'],['black','黑','#2f3638'],['white','白','#eceae2'],['pink','粉紅','#d9799a'],['purple','紫','#7a57a8'],['teal','藍綠','#2a8f8c'],['bee','黃黑條紋','#dcae2f'],['zebra','黑白條紋','#eceae2'],['lady','紅底黑點','#b8392c'],['dots','黃底黑點','#dcae2f']];
/* 整組造型：按一次放好，再自己改。側欄、上蓋會影響材料，不跟著換 */const THEME=[['螞蟻',{front:1,back:0,rear:0,paint:'black'}],['獨角仙',{front:4,back:1,rear:0,paint:'black'}],['瓢蟲',{front:1,back:1,rear:0,paint:'lady'}],['蜜蜂',{front:1,back:0,rear:3,paint:'bee'}],['蠍子',{front:2,back:0,rear:1,paint:'orange'}],['蜻蜓',{front:3,back:0,rear:3,paint:'blue'}],['刺蝟蟲',{front:3,back:2,rear:2,paint:'green'}],['象鼻蟲',{front:5,back:1,rear:0,paint:'purple'}],['蛾',{front:6,back:0,rear:3,paint:'white'}],['蝸牛',{front:7,back:4,rear:0,paint:'pink'}],['螢火蟲',{front:1,back:1,rear:4,paint:'black'}],['恐龍',{front:0,back:3,rear:1,paint:'teal'}],['蠼螋',{front:1,back:0,rear:5,paint:'zebra'}],['都不裝',{front:0,back:0,rear:0,paint:'wood'}]];
const LK=Object.keys(LOOK),look0=()=>({...Object.fromEntries(LK.map(k=>[k,0])),paint:'wood'}),posts=d=>d.look.side>0||d.look.roof>0;
const blank=()=>({v:10,r:CR,leg:null,rod:null,deck:null,...Object.fromEntries(KEYS.map(k=>[k,null])),bat:'li2',at:null,look:look0(),pos:{esp:null,drv:null,bat:null,b2:null,bb:null},log:[],done:[],meas:{},sets:{}});
const bat=d=>BATS.find(b=>b.id===d.bat)||null,len=d=>d.T,hasBody=d=>d.T!=null&&d.W!=null,LINKS=['FX','S','a','L','Sm','C','G','Sr','ar','Lr'];
/* 機體夠長時，尾端下方也放得下一支支撐，不會碰到馬達 */const tail=d=>d.T>=130;
/* 固定軸到側板端至少留 10 mm，不然鑽孔會裂 */
const minT=d=>2*d.FX+20,short=d=>d.T!=null&&d.FX!=null&&d.T<minT(d);
/* 機架還沒決定時，連桿和步態先用這組估算 */
const eff=d=>({...d,T:d.T??(d.FX==null?null:Math.ceil(minT(d)/10)*10),W:d.W??90,bat:d.bat||'li2',at:d.at||'top'});
const missing=d=>[...KEYS.filter(k=>d[k]==null).map(k=>FIELD[k].name),...(d.leg?[]:['腳的冰棒棍']),...(d.rod?[]:['連桿的冰棒棍']),...(d.deck?[]:['底板的冰棒棍']),...(d.at?[]:['電池位置'])];
const hasLinks=d=>LINKS.every(k=>d[k]!=null),ready=d=>hasLinks(d);
/* 還沒選冰棒棍時先用窄棒計算 */
const legS=d=>STK[d.leg]||STK.A,rodS=d=>STK[d.rod]||legS(d),deckS=d=>STK[d.deck]||STK.A,legLen=(d,k='f')=>{const q=legS(d);return d[LEG[k].S]+q.m+q.tip+q.w/2;},lap=(d,k)=>k==='m'&&legS(d).l-LAP-legS(d).m-d.C<rodS(d).w/2+1?LAP-5:LAP,/* 接長的那一段多長，0 是不用接 */legAdd=(d,k)=>{const l=legLen(d,k),q=legS(d);return l>q.l?l-q.l+lap(d,k):0;},rodLen=(d,v)=>v+2*rodS(d).m;
const P=d=>{const t=legS(d).tip;return{r:d.r,L:d.L,a:d.a,b:d.S+t-d.a,C:d.C,G:d.G,e:d.Sm+t-d.C,L2:d.Lr,a2:d.ar,b2:d.Sr+t-d.ar};};
/* 底板每支冰棒棍的中心。寬棒排不滿時，平均留縫 */
const deckX=d=>{const T=len(d),w=deckS(d).w,n=Math.floor(T/w),g=n>1?(T-n*w)/(n-1):0;return Array.from({length:n},(_,i)=>-T/2+w/2+i*(w+g));};
/* 機體和連桿的關係：能不能轉一圈（三角形兩邊和要大於第三邊，曲柄轉到最遠和最近都要成立） */
const cond=d=>{const o=[];for(const w in LEG){const{n:who,S:s0,a,l,rod}=LEG[w],add=(t,v,ok,tip,no='卡死')=>o.push({who,w,t,v,ok,no,tip}),A=d[l],B=d[a],X=d.FX,has=X!=null&&A!=null&&B!=null;
add('伸得到',has&&`${A+B}\u00a0${A+B>X+d.r?'＞':'≤'}\u00a0${X+d.r}`,has?A+B>X+d.r:null,`${rod}＋孔距，要大於軸距＋曲柄。不然曲柄轉到最遠時，桿子會被扯開。`);
add('收得回',has&&`${Math.abs(A-B)}\u00a0${Math.abs(A-B)<X-d.r?'＜':'≥'}\u00a0${X-d.r}`,has?Math.abs(A-B)<X-d.r:null,`${rod}和孔距相差多少，要小於軸距－曲柄。不然曲柄轉到最近時，桿子會頂住。`);
const L=d[s0];add('踩得到',L!=null&&B!=null&&`多 ${L-B} mm`,L!=null&&B!=null?L-B>=SHORT:null,`腳長要比孔距多 ${SHORT} mm 以上，孔的下面才有腳。`,'太短');}return o;};
/* 連桿不能用的原因；可以用或還沒填完是空字串 */const why=d=>{const b=cond(d).filter(c=>c.ok===false);return!b.length?'':b.some(c=>c.no==='卡死')?'連桿會卡死，轉不了一圈':[...new Set(b.map(c=>c.who))].join('、')+'太短，孔的下面沒有腳了';};
/* 有沒有哪隻腳短到孔的下面沒有木頭，這種畫不出裁切圖 */const stub=d=>cond(d).some(c=>c.no==='太短'&&c.ok===false);
/* ---------- 底板配置：x 向前、z 向右，中心是原點，rot 是 90 度的倍數 ---------- */
const comp=(d,id)=>id==='bat'?bat(d):id==='b2'?BATS[1]:PARTS.find(p=>p.id===id);
const size=(d,id,rot)=>{const c=comp(d,id);return rot%2?[c.w,c.l]:[c.l,c.w];};
const onDeck=d=>['drv','esp',...(d.at==='top'?['bat']:[]),'b2','bb'];
const rect=(d,id)=>{const p=d.pos[id];if(!p)return null;const[l,w]=size(d,id,p[2]);return[p[0]-l/2,p[1]-w/2,p[0]+l/2,p[1]+w/2];};
const inner=d=>d.W-50; // 兩顆馬達中間的寬度
function layout(d){const T=len(d),o=[],bad=new Set();if(!hasBody(d))return{msg:[],bad,wait:onDeck(d)};if(short(d)){bad.add('frame');o.push(`機體太短，前後固定軸鎖不到側板。軸距 ${d.FX} mm，機體至少要 ${minT(d)} mm。`);}const ids=onDeck(d),wait=ids.filter(i=>!d.pos[i]&&!OPT.includes(i)),nm=i=>comp(d,i).name;
for(const i of ids){const r=rect(d,i);if(r&&(r[0]<-T/2||r[2]>T/2||r[1]<-d.W/2||r[3]>d.W/2)){bad.add(i);o.push(`${nm(i)}超出底板。`);}}
for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=rect(d,ids[i]),b=rect(d,ids[j]);if(a&&b&&a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3]){bad.add(ids[i]).add(ids[j]);o.push(`${nm(ids[i])}和${nm(ids[j])}疊在一起。`);}}
const b=bat(d);
/* 平貼在底板下：寬度要塞得進兩顆馬達中間 */if(b&&d.at==='under'&&inner(d)<b.w){bad.add('bat');o.unshift(`底板下塞不進馬達電池，兩顆馬達中間還差 ${b.w-inner(d)} mm。`);}
return{msg:o,bad,wait};}
/* 零件中心能放的範圍，5 mm 一格 */
const lim=d=>[len(d)/2,Math.floor(d.W/10)*5];
/* ---------- 冰棒棍裁切表：[代號, 名稱, 長度, [[孔位, 直徑]], 要裁幾支, 單位, 作法, 說明, 冰棒棍] ---------- */
function list(d,n=d.n||1){const T=len(d),o=[],h=3.2,ax=[T/2-d.FX,T/2,T/2+d.FX],K=d.look,Lg=legS(d),Rd=rodS(d),Dk=deckS(d),A=STK.A,B=STK.B,add=(k,n,l,hs,q,u,s,note='')=>o.push([k,n,l,hs,q,u,(l>=s.l?'不用裁':/* 側板、底板先整支黏好，再一起鋸齊 */l>42&&/* 長機體的內側那一段要先裁好才接得起來 *//^([ACEFS]|[ACE]2)$/.test(k)?`黏好再一起鋸成 ${l}`:flat(l,k)?`用邊料裁 ${l}`:`裁成 ${l}`),note,s.id]),m=Lg.m;
for(const[w,c,r,rn]of[['f','J','L','前連桿'],['m','K','M','中搖桿'],['r','T','U','後連桿']]){const q=LEG[w],l=legLen(d,w),x=legAdd(d,w);add(c,q.n,Math.min(l,Lg.l),[[m,h],[m+d[q.a],h]],2*n,'支',Lg,x?`${n} 層黏成 1 隻，下端再接 ${tag(c+'2')}`:`${n} 層黏成 1 隻，共 2 隻`);if(x)add(c+'2',q.n+'接長',x,[],2*n,'支',Lg,`疊 ${lap(d,w)} mm 黏在 ${tag(c)} 的外側`);add(r,rn,rodLen(d,d[q.l]),[[Rd.m,h],[Rd.m+d[q.l],h]],2,'支',Rd);}
if(T<=B.l)add('A','側板下排外層',T,[[ax[0],h],[ax[1],6],[ax[2],h]],2,'支',B);else{const q=rear(d);add('A1','側板下排外層（後段）',q,[[ax[0],h],[ax[1],6],[ax[2],h]].filter(p=>p[0]<q-5),2,'支',B,'圖左是後側');add('A2','側板下排外層（前段）',T-q,[[ax[2]-q,h]].filter(p=>p[0]>5),2,'支',B,'圖左接 A後，圖右是前側');}
{const e=inLen(d);add('B','側板下排內層',e,[[T-ax[2],h],[T-ax[1],6],[T-ax[0],h]].filter(p=>p[0]<=e-10),2,'支',B,'圖左是前側，對齊前端');}
if(T<=B.l)add('C','側板上排',T,[],2,'支',B);else{const q=rear(d);add('C1','側板上排（前段）',q,[],2,'支',B);add('C2','側板上排（後段）',T-q,[],2,'支',B);}
add('D','側板直條',34,[[8.5,h]],4,'支',B,'整支貼住側板上、下排');add('G','支撐（斜）',24,[],4,'支',A,'兩端磨成 45 度');
if(T<=B.l)add('E','底板直條',T,[],2,'支',B,'貼在底板下面');else{const q=rear(d);add('E1','底板直條長段',q,[],2,'支',B);add('E2','底板直條短段',T-q,[],2,'支',B);}
add('F','底板',d.W,[],deckX(d).length,'支',Dk);add('H','支撐（橫）',d.W,[],tail(d)?4:3,'支',A,tail(d)?'前下 2、後下 1、後面立著 1':'前下 2、後面立著 1');
add('N','校正尺',d.FX-d.r+20,[[10,6],[10+d.FX-d.r,6]],1,'支',B,'對準左右曲柄用');
if(posts(d)){if(K.roof===2){add('P1','側欄直條（前）',45,[],2,'支',A);add('P2','側欄直條（後）',65,[],2,'支',A);}else add('P','側欄直條',55,[],4,'支',A);const t=Math.max(1,K.side===2?2:1);add('Q','側欄橫桿',T<=A.l?T:T/2+15,[],(T<=A.l?2:4)*t,'支',A);if(K.side===3)add('R','人字斜桿',legN(d),[],4,'支',A);}
if(K.roof)add('S','上蓋',d.W,[],deckX(d).length,'支',Dk);
return o.sort((a,b)=>a[0]<b[0]?-1:1);}
/* 內層由前端量起。後固定軸的孔要嘛離內層的邊 10 mm 以上，要嘛整個露在外面；落在邊上就把內層縮短 */
const inLen=d=>{const e=Math.min(STK.B.l,len(d)-15),p=len(d)/2+d.FX;return d.FX!=null&&e>p-5&&e<p+10?p-10:e;},legN=d=>Math.round(Math.hypot(len(d)/2-6,24));
const /* 長機體的側板下排分兩段：接縫離孔至少 10 mm，而且兩邊都有內層蓋住 */
rear=d=>{const T=len(d),ax=[T/2-d.FX,T/2,T/2+d.FX];for(let q=Math.min(STK.B.l,T-20);q>=T-inLen(d)+20;q-=5)if(ax.every(x=>Math.abs(x-q)>=10))return q;return Math.min(STK.B.l,T-20);};
/* 兩種冰棒棍各要幾支：長的先裁，短的用剩料 */
/* 42 mm 以下的短件兩端都是平的；腳和接長段一定留一個圓頭當腳尖 */const flat=(l,c)=>l<=42&&!/^[JKT]2?$/.test(c);function nest(d,n=d.n||1){const o={};for(const s of['A','B']){const L=[];for(const[c,,l,h,q,,,,k]of list(d,n))if(k===s)for(let i=0;i<q;i++)L.push({c,l,h});L.sort((a,b)=>b.l-a.l);const bin=[];/* 每鋸一刀少 1 mm；兩端都要平的短件（flat）不能用到棍子的圓頭 */const need=p=>p.reduce((v,q)=>v+q.l,0)+p.length-1+Math.max(0,2-p.filter(q=>!flat(q.l,q.c)).length)*STK[s].w/2;for(const p of L){const b=bin.find(b=>need([...b,p])<=STK[s].l&&/* 一支只有兩個圓頭，最多給兩隻腳 */[...b,p].filter(q=>/^[JKT]2?$/.test(q.c)).length<3);b?b.push(p):bin.push([p]);}o[s]=bin;}return o;}
const sticks=(d,n)=>{const o=nest(d,n);return{A:o.A.length,B:o.B.length};};
const wood=(d,n)=>list(d,n).reduce((v,q)=>v+q[2]*STK[q[8]].w*STK[q[8]].t*q[4],0);
/* ---------- 活動接點：由內往外一層一層疊，算出要用多長的 M3 螺絲 ---------- */
function joints(d,n=d.n||1){const t=legS(d).t,rt=rodS(d).t,L=['腳',n*t,'w'],w=['墊片',.5,'s'],c=['隔離柱',4,'p'],K=['防鬆螺帽',4,'n'],B=['側板兩層',2*STK.B.t,'w'],B1=['側板外層',STK.B.t,'w'],U=['側板直條',STK.B.t,'w'],pad=rt/.5+1,N=['一般螺帽',2.4,'n'],rod=['連桿',rt,'w'],G=['中搖桿',rt,'w'];
const J=[['F','前固定軸','前腳的第二個孔。螺絲先鎖死在側板，腳才掛上去',2,[B,U,N,c,w,['前腳',n*t,'w'],w,K]],['R','後固定軸','後腳的第二個孔，和中搖桿共用。螺絲先鎖死在側板',2,[d.T!=null&&inLen(d)-10>=d.T/2+d.FX?B:B1,U,N,w,w,G,w,w,['後腳',n*t,'w'],w,K]],
['P','曲柄銷','曲柄、中腳的第二個孔和兩支連桿，串在同一支螺絲上',2,[['曲柄（螺絲頭沉進去）',1.8,'k'],c,w,['中腳',n*t,'w'],w,['前連桿',rt,'w'],w,['後連桿',rt,'w'],w,K]],
['tf','前腳和連桿','前腳最上面的孔',2,[w,['前腳',n*t,'w'],w,rod,w,K]],['tr','後腳和連桿','後腳最上面的孔。後連桿在前連桿外面，所以要用墊片墊高，和它在曲柄銷那一端一樣高，連桿才不會歪',2,[w,['後腳',n*t,'w'],[`墊片 ${pad+1} 片`,(pad+1)*.5,'s',pad+1],rod,w,K]],
['tm','中腳和中搖桿','中腳最上面的孔，中搖桿在內側',2,[w,G,w,w,['中腳',n*t,'w'],w,K]]];
return J.map(([id,name,why,q,s])=>{const sum=s.reduce((v,x)=>v+x[1],0);return{id,name,why,q,stack:s,sum,screw:[12,16,20,25,30,35].find(l=>l>=sum+1)};});}
/* ---------- 重量 ---------- */
const weigh=d=>[['主控板',10],['馬達驅動模組',30],['TT 減速馬達 2 顆',60],['馬達電池',bat(d)?bat(d).g:0],['主控板電池',BATS[1].g],...(d.pos.bb?[['麵包板',13]]:[]),['螺絲、螺帽、墊片',45],['電線、束帶、膠',35],['3D 列印曲柄 2 個',5]];
/* 重心在哪裡（mm，x 向前、z 向右，原點是馬達軸）。底板上的零件照擺放位置算，還沒放的當成在正中間；
馬達本體在軸的後面，取中點；木頭、腳、螺絲、電線左右前後大致對稱，都算在正中間 */
const MOTORX=-24,cg=d=>{const g=id=>comp(d,id).g,on=onDeck(d).filter(i=>d.pos[i]).map(i=>[i,g(i),d.pos[i][0],d.pos[i][1]]),l=[...on,['motor',60,MOTORX,0]],m=weigh(d).reduce((s,q)=>s+q[1],0)+(hasLinks(d)&&hasBody(d)?wood(d,d.n||1)*.00065:60);return{x:l.reduce((s,q)=>s+q[1]*q[2],0)/m,z:l.reduce((s,q)=>s+q[1]*q[3],0)/m,m,parts:l};};
/* ---------- 材料清單。單價取自 3_course_plan/course_and_materials.xlsx；null 是還沒詢價 ---------- */
function bom(d){const t=bat(d),s=sticks(d),J=joints(d),cnt=k=>J.reduce((v,j)=>v+j.q*j.stack.filter(x=>x[0].startsWith(k)).reduce((s,x)=>s+(x[3]||1),0),0),SC={12:.7,16:.8,20:.9,25:1,30:1.1,35:1.2},len3=[...new Set(J.map(j=>j.screw))].sort((a,b)=>a-b),row=(type,name,spec,q,u,price)=>({type,name,spec,q,u,price,sum:price==null?null:price*q});
return[...['A','B'].filter(k=>s[k]).map(k=>row('結構',`冰棒棍（${STK[k].name}）`,`${spec(STK[k])}，製作 ${s[k]}、實驗與備用 ${Math.max(4,Math.ceil(s[k]*.3))}`,s[k]+Math.max(4,Math.ceil(s[k]*.3)),'支',null)),row('結構','白膠','腳和側板疊層用，木工用',20,'g',.18),...(d.look.paint!=='wood'?[row('結構','壓克力顏料',({bee:'黃、黑',zebra:'白、黑',lady:'紅、黑',dots:'黃、黑'}[d.look.paint]||PAINT.find(p=>p[0]===d.look.paint)[1])+'色，每組少量共用',1,'份',null)]:[]),row('結構','熱熔膠條','底板、側板直條、支撐用',3,'條',null),row('結構','砂紙','#240',.25,'張',12),
row('傳動','TT 減速馬達','1:48、單軸、附線',2,'顆',18),row('傳動','曲柄',`孔距 ${CR} mm，老師統一製作發放`,2,'個',.7),row('傳動','曲柄固定螺絲','M2 × 8 自攻，加墊片，從軸心鎖進去',2,'組',null),
...len3.map(l=>row('接合',`M3 螺絲 ${l} mm`,J.filter(j=>j.screw===l).map(j=>j.name).join('、'),J.filter(j=>j.screw===l).reduce((v,j)=>v+j.q,0),'支',SC[l])),row('接合','M3 防鬆螺帽','尼龍圈',cnt('防鬆螺帽'),'個',.8),row('接合','M3 一般螺帽','固定軸鎖在側板',cnt('一般螺帽'),'個',.4),row('接合','M3 平墊片',`外徑 7 mm 以內，用 ${cnt('墊片')}，其餘備用與調間隙`,cnt('墊片')+12,'片',.3),row('接合','M3 尼龍隔離柱','長 4 mm、無牙',cnt('隔離柱'),'個',.8),
row('固定','束帶','2.5 × 100 mm',6,'條',.3),row('固定','背膠魔鬼氈','寬 20 mm，固定兩個電池',d.at==='under'?.45:.3,'m',24),row('固定','泡棉雙面膠','寬 12 mm，馬達貼側板、電路板貼底板',.4,'m',12),row('固定','絕緣膠帶','',.1,'捲',15),
row('電控','主控板','型號 ESP32（WROOM-32），30 腳，已焊排針',1,'片',207),row('電控','馬達驅動模組','型號 L298N，有螺絲端子',1,'片',75),row('電控','18650 兩節電池盒',`約 ${t.l} × ${t.w} × ${t.h} mm，附開關、帶線，接馬達驅動模組`,1,'個',t.price),row('電控','18650 單節電池板',`${BATS[1].real}，附 5 V 升壓、開關、USB 孔，接主控板`,1,'個',null),row('電控','短 USB 線','10 到 15 cm，單節電池板接主控板，頭型看主控板',1,'條',null),row('電控','杜邦線 母對母','20 cm，馬達驅動模組接主控板，用 7 備 3',10,'條',1.25),row('電控','18650 充電電池','平頭或尖頭依電池盒，老師保管、充電。馬達 2 顆、主控板 1 顆',3,'顆',null),row('電控','USB 傳輸線','上傳程式用，要能傳資料，全班輪流用',1,'條',null),...(d.pos.bb?[row('加分','麵包板','170 孔，47 × 35 × 9 mm，背膠',1,'片',null),row('加分','杜邦線 公對母','20 cm，麵包板接主控板',5,'條',1.25),row('加分','LED 燈','5 mm，顏色自選',1,'個',null),row('加分','電阻 220 Ω','1/4 W',1,'個',null),row('加分','有源蜂鳴器模組','3.3 V，三支腳',1,'個',null)]:[])];}
const total=d=>bom(d).reduce((s,r)=>s+(r.sum||0),0);
/* ---------- 設計檔：匯出、讀回 ---------- */
/* 實測：左側、右側單側試跑，整機 */const MEAS=['ol','or','all'],LOGK=['date','see','why','fix','ok'],obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),clean=v=>(v||'').replace(/[\u0000-\u001f\u007f]/g,' ');
const SETS=['A','B','C'],/* 一組參數只留尺寸、零件位置和外觀 */slim=d=>{const{log,done,meas,sets,...q}=JSON.parse(JSON.stringify(d));return q;};
const pack=(d,extra={})=>JSON.stringify({app:'hexapod',...extra,design:{...d,v:10}},null,1);
/* 只挑認得的欄位、逐一檢查範圍；有一項不對就整份不收，原本的設計不動 */
function unpack(text){let j;try{j=JSON.parse(text);}catch(e){return{err:'這個檔案不是設計檔。'};}const s=obj(j)&&j.app==='hexapod'&&j.design;if(!obj(s))return{err:'這個檔案不是六足的設計檔。'};if(Number.isInteger(s.v)&&s.v>10)return{err:'這是比較新的版本做的設計檔，請重新整理網頁再讀一次。'};if(![3,4,5,6,7,8,9,10].includes(s.v))return{err:'這是舊版的設計檔，尺寸規則不同，請重新設計。'};
const d=blank(),note=[];for(const[k,n]of[['leg','腳'],['rod','連桿'],['deck','底板']]){const v=s.v===3?'A':k==='rod'&&s.v<6?s.leg:s[k];if(v==null)continue;if(v!=='A'&&v!=='B')return{err:`檔案裡${n}用的冰棒棍不對，沒有讀入。`};d[k]=v;} /* v3 只有一種冰棒棍，讀成窄棒；v3、v4 的機體長度由軸距決定 */
for(const k of KEYS){const v=k==='T'&&s.v<5?(typeof s.FX==='number'?2*s.FX+20:null):s.v<8&&OLDK[k]?s[OLDK[k]]:s[k];if(v==null)continue;const f=FIELD[k];if(typeof v!=='number'||v<f.min||v>f.max||(v-f.min)%f.step)return{err:`檔案裡的「${f.name}」不對，沒有讀入。`};d[k]=v;}
/* v5 以前曲柄可以選 10、15、20，電池有四種。現在都只剩一種，讀入時換掉並說明 */if(s.r!=null&&s.r!==CR){if(s.v>5||![15,20].includes(s.r))return{err:'檔案裡的「曲柄長度」不對，沒有讀入。'};note.push(`曲柄從 ${s.r} mm 換成統一的 ${CR} mm，請重看步態`);}
if(s.bat!=null&&s.bat!=='li2'){if(s.v>5||!OLDBAT.includes(s.bat))return{err:'檔案裡的電池不對，沒有讀入。'};note.push('電池換成 18650 兩節，請重看底板位置');}if(s.at!=null){if(!PLACE.some(p=>p[0]===s.at))return{err:'檔案裡的電池位置不對，沒有讀入。'};d.at=s.at;}if(s.v<5){if(![0,1,2].includes(s.top))return{err:'檔案裡的側欄設定不對，沒有讀入。'};d.look.side=s.top>0?2:0;d.look.roof=s.top>1?1:0;}else{const l=s.look;if(!obj(l)||!LK.every(k=>k==='back'&&s.v<7&&l[k]==null||Number.isInteger(l[k])&&l[k]>=0&&l[k]<LOOK[k][1].length)||!PAINT.some(p=>p[0]===l.paint))return{err:'檔案裡的外觀設定不對，沒有讀入。'};for(const k of[...LK,'paint'])d.look[k]=l[k]??0;/* v5 的前後兩端是車子造型，已經換成昆蟲造型 */if(s.v<6&&FREE.some(k=>l[k])){for(const k of FREE)d.look[k]=0;note.push('前側、後側的造型換新，請到「外觀設計」重選');}}if(s.pos!==undefined&&!obj(s.pos))return{err:'檔案裡的零件位置不對，沒有讀入。'};
for(const i of['esp','drv','bat','b2','bb']){const p=s.pos&&s.pos[i];if(p==null)continue;if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||!hasBody(d)||p[0]%5||p[1]%5||Math.abs(p[0])>lim(d)[0]||Math.abs(p[1])>lim(d)[1]||![0,1,2,3].includes(p[2]))return{err:'檔案裡的零件位置不對，沒有讀入。'};d.pos[i]=[p[0],p[1],p[2]];}
if(d.pos.bat&&d.at!=='top')return{err:'檔案裡的電池位置不對，沒有讀入。'};
/* v6 以前只有一個電池盒 */if(s.v<7&&hasBody(d))note.push('多了主控板專用的電池，請到「結構設計」放到底板上');
if(s.log!==undefined){const ok=v=>v===undefined||typeof v==='string'&&v.length<=200;if(!Array.isArray(s.log)||s.log.length>60||!s.log.every(r=>obj(r)&&LOGK.every(k=>ok(r[k]))&&['','1',undefined].includes(r.ok)))return{err:'檔案裡的測試紀錄不對，沒有讀入。'};d.log=s.log.map(r=>Object.fromEntries(LOGK.map(k=>[k,clean(r[k])])));}
/* v9 多了手冊的打勾和實測；舊檔沒有，當成空的 */if(s.done!==undefined){if(!Array.isArray(s.done)||s.done.length>120||!s.done.every(k=>typeof k==='string'&&/^[a-z]{2,6}\.\w{1,4}@[0-9a-z]{1,8}$/.test(k)))return{err:'檔案裡的手冊進度不對，沒有讀入。'};d.done=[...new Set(s.done)];}
if(s.meas!==undefined){const ok=(q,k)=>obj(q)&&typeof q.s==='string'&&/^[0-9a-z]{1,8}$/.test(q.s)&&Array.isArray(q.v)&&q.v.length<=(k==='all'?18:5)&&q.v.some(v=>v!==null)&&q.v.every(v=>v===null||typeof v==='number'&&v>=0&&v<=9999);if(!obj(s.meas)||!Object.keys(s.meas).every(k=>MEAS.includes(k)&&ok(s.meas[k],k)))return{err:'檔案裡的實測數字不對，沒有讀入。'};for(const k in s.meas)d.meas[k]={s:s.meas[k].s,v:[...s.meas[k].v]};}
/* v10 多了記下來的 A、B、C 三組參數。每一組照同一套規則檢查，裡面不能再帶紀錄或別的組 */if(s.sets!==undefined){if(!obj(s.sets)||!Object.keys(s.sets).every(k=>SETS.includes(k)&&obj(s.sets[k])))return{err:'檔案裡記錄的三組參數不對，沒有讀入。'};for(const k of SETS)if(s.sets[k]){const{sets,log,done,meas,...q}=s.sets[k],r=unpack(JSON.stringify({app:'hexapod',design:{...q,v:10}}));if(r.err||!ready(r.d))return{err:`檔案裡記錄的 ${k} 組不對，沒有讀入。`};d.sets[k]=slim(r.d);}}
return{d,note:note.length?note.join('；')+'。':''};}
/* 基本款：腳全部同一種、連桿全部同一種，做起來最簡單，走得動但不快 */
const BASIC={FX:50,S:100,a:60,L:70,Sm:100,C:60,G:70,Sr:100,ar:60,Lr:70,n:1,leg:'A',rod:'A'};
/* 機架的基本尺寸，第一次進「結構設計」就放好 */const FRAME={T:140,W:100,deck:'B',at:'under'};
/* 「認識全機」示範用的一整台 */
const FULL={...blank(),...BASIC,...FRAME,pos:{drv:[-45,-10,1],esp:[5,-30,0],bat:null,b2:[10,35,0],bb:[50,-10,1]}};
return{CODE,tag,sorted,byTag,CR,why,stub,LEG,LAP,lap,trio,legAdd,OPT,FREE,tail,rodS,STK,spec,legS,deckS,legLen,rodLen,deckX,wood,joints,BASIC,FULL,LOOK,LK,PAINT,THEME,posts,minT,short,eff,inLen,legN,FIELD,KEYS,LINKS,PARTS,BATS,PLACE,blank,bat,len,hasBody,hasLinks,ready,missing,P,cond,comp,size,rect,onDeck,inner,lim,layout,list,rear,nest,flat,sticks,weigh,cg,bom,total,pack,unpack,SETS,slim,FRAME};})();
if(typeof module!=='undefined')module.exports=DS;
