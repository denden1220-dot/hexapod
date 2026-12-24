// 底板配置圖、1:1 鑽孔圖與平面接線圖。1 單位 = 1 mm
const DECK=(()=>{const DS0=typeof DS!=='undefined'?DS:require('./design.js'),COL={esp:'var(--p-esp,#2b3a3a)',drv:'var(--p-drv,#a93226)',bat:'var(--p-bat,#3f8fb3)',bb:'var(--p-bb,#6b7672)',b2:'var(--p-b2,#8a6414)'},SHORT={esp:'ESP32',drv:'L298N',bat:'馬達電池',b2:'ESP32 電池',bb:'麵包板'};
const txt=(x,y,s,z=4,a='middle',w=700,f='var(--ink,#111)',more='')=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" font-weight="${w}" fill="${f}"${more}>${s}</text>`;
// 俯視圖：前側朝右。板外的零件排在下方等著拖進來
function plan(d,sel){const T=DS0.len(d),W=d.W,lay=DS0.layout(d);let o='';const sw=DS0.deckS(d).w;for(const x of DS0.deckX(d))o+=`<rect x="${x-sw/2+.3}" y="${-W/2}" width="${sw-.6}" height="${W}" rx="1.5" fill="var(--wood,#ecd3a6)" stroke="var(--rule,#bbb)" stroke-width=".4"/>`;
o+=`<path d="M${T/2+6} 0l-4 -4v8z" fill="var(--sub,#555)"/>`+txt(T/2+14.5,2,'前側',6.4,'middle',700,'var(--sub,#555)');
const spots=wait(d);for(const id of DS0.onDeck(d)){const p=d.pos[id]||spots[id],[l,w]=DS0.size(d,id,p[2]),bad=lay.bad.has(id);
o+=`<g class="cmp${id===sel?' sel':''}" data-id="${id}" transform="translate(${p[0]} ${p[1]})" tabindex="0" role="button" aria-label="${SHORT[id]}，拖曳或用方向鍵移動，按 R 旋轉"><rect x="${-l/2}" y="${-w/2}" width="${l}" height="${w}" rx="2" fill="${bad?'var(--no,#b3261e)':COL[id]}" fill-opacity="${d.pos[id]?.92:.55}" stroke="var(--ink,#111)" stroke-width="${id===sel?1.6:.6}"/>${txt(0,0,SHORT[id],7,'middle',900,'#fff')}${txt(0,9,`${l} × ${w}`,6.4,'middle',500,'#fff')}${id==='esp'?usb(p[2],l,w):id==='drv'?term(p[2],l,w):''}</g>`;}
return o;}
const usb=(r,l,w)=>{const[x,y]=[[-l/2,0],[0,-w/2],[l/2,0],[0,w/2]][r%4];return`<rect x="${x-3.5}" y="${y-3.5}" width="7" height="7" rx="1" fill="#c3c7ca" stroke="#111" stroke-width=".4"/>`;};
const term=(r,l,w)=>{const h=[`${-14} ${w/2-4} 28 4`,`${-l/2} -14 4 28`,`-14 ${-w/2} 28 4`,`${l/2-4} -14 4 28`][r%4].split(' ');return`<rect x="${h[0]}" y="${h[1]}" width="${h[2]}" height="${h[3]}" fill="#2c67a8" stroke="#111" stroke-width=".4"/>`;};
const wait=d=>{const o={},ids=DS0.onDeck(d).filter(i=>!d.pos[i]);let x=-(ids.reduce((s,i)=>s+DS0.size(d,i,0)[0]+8,-8))/2;for(const id of ids){const[l]=DS0.size(d,id,0);o[id]=[Math.round((x+l/2)/5)*5,d.W/2+35,0];x+=l+8;}return o;};
const view=d=>{const T=DS0.len(d),n=DS0.onDeck(d).filter(i=>!d.pos[i]).length,w=Math.max(T/2+22,n>3?165:n?120:82);return[-w,-d.W/2-6,2*w,d.W+(n?76:12)];};
/* 1:1 底板圖：外框與孔位。L298N 孔距 37；ESP32 各家不同，用實物當樣板點孔 */
function drill(d,mm=false,ink='var(--ink)',sub='var(--sub)',wood='var(--wood)'){const T=DS0.len(d),W=d.W,cx=T/2+2,cy=W/2+14;let o=`<text x="0" y="6" font-size="5.4" font-weight="900" fill="${ink}">F　底板 ${DS0.deckX(d).length} 支${DS0.deckS(d).name}並排，${T} × ${W}（俯視，前側朝右）</text>`;
const sw=DS0.deckS(d).w;for(const x of DS0.deckX(d))o+=`<rect x="${cx+x-sw/2}" y="14" width="${sw}" height="${W}" fill="${wood}" stroke="${ink}" stroke-width=".25"/>`;
for(const id of DS0.onDeck(d)){const p=d.pos[id];if(!p)continue;const[l,w]=DS0.size(d,id,p[2]),x=cx+p[0],y=cy+p[1];o+=`<rect x="${x-l/2}" y="${y-w/2}" width="${l}" height="${w}" fill="none" stroke="${ink}" stroke-width=".4" stroke-dasharray="2 1.4"/>`+txt(x,y+1.4,SHORT[id],4,'middle',700,ink);
if(id==='drv')for(const a of[-18.5,18.5])for(const b of[-18.5,18.5])o+=`<circle cx="${x+a}" cy="${y+b}" r="1.6" fill="#fff" stroke="${ink}" stroke-width=".3"/><path d="M${x+a-2.6} ${y+b}h5.2M${x+a} ${y+b-2.6}v5.2" stroke="${ink}" stroke-width=".18"/>`;}
o+=txt(0,W+21,'L298N 四孔 Ø3.2、孔距 37。ESP32 把實物放上去，用筆描孔再鑽。電池用魔鬼氈，麵包板用背膠貼。',3.6,'start',500,sub);const VW=Math.max(168,T+6),VH=W+26,turn=mm&&VW>186;/* 太長印不進 A4 時轉 90 度 */
return`<svg xmlns="http://www.w3.org/2000/svg"${mm?` width="${turn?VH:VW}mm" height="${turn?VW:VH}mm"`:''} viewBox="${turn?`0 0 ${VH} ${VW}`:`-2 0 ${VW} ${VH}`}" font-family="Noto Sans TC,Noto Sans CJK TC,sans-serif" role="img" aria-label="底板的零件位置與鑽孔圖">${turn?`<g transform="translate(${VH} 2) rotate(90)">${o}</g>`:o}</svg>`;}
/* 兩個電池各供各的：馬達電池只到 L298N，ESP32 電池只到 ESP32，兩邊共用 GND */
const wiring=(bat='馬達電池')=>{const C=typeof KIT!=='undefined'?KIT.WIRE:['#c8382c','#2b3032','#dd8a12','#3c9a55','#3576bd','#8353b0','#1e97a0','#c23f78'],N=[['GND','GND'],['ENA','13'],['IN1','27'],['IN2','26'],['IN3','25'],['IN4','33'],['ENB','32']],G=[1,2,3,4,5,6,7];
const t=(x,y,s,z=15,a='start',w=700,f='var(--ink)')=>txt(x,y,s,z,a,w,f),b=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>`,l=(d,c)=>`<path d="${d}" fill="none" stroke="var(--rule)" stroke-width="7"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4"/>`;let o='';
for(const[y,c]of[[82,0],[118,1],[222,0],[252,1],[342,0],[372,1]])o+=l(`M190 ${y}H330`,C[c]);N.forEach((q,i)=>o+=l(`M510 ${82+i*44}H670`,C[G[i]]));o+=l('M755 500V430','#dd8a12');
o+=b(20,50,170,100)+t(105,92,bat,16,'middle',900)+t(105,118,'兩顆 18650，附開關',13,'middle',500,'var(--sub)')+b(20,192,170,90)+t(105,243,'左馬達',17,'middle',900)+b(20,312,170,90)+t(105,363,'右馬達',17,'middle',900)+b(330,30,180,400)+t(420,238,'L298N',19,'middle',900)+b(670,30,170,400)+t(782,238,'ESP32',19,'middle',900)+b(600,500,240,60)+t(720,525,'ESP32 電池',16,'middle',900)+t(720,547,'一顆 18650，升壓 5 V，附開關',13,'middle',500,'var(--sub)')+t(768,470,'短 USB 線',14)+t(755,420,'USB 孔',14,'middle');
for(const[y,s]of[[82,'12V'],[118,'GND'],[222,'OUT1'],[252,'OUT2'],[342,'OUT3'],[372,'OUT4']])o+=t(340,y+5,s,14);N.forEach(([p,q],i)=>o+=t(500,87+i*44,p,14,'end')+t(680,87+i*44,q,14));
return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 575" font-family="Noto Sans TC,Noto Sans CJK TC,sans-serif" role="img" aria-label="ESP32、L298N、兩個電池與馬達的接線圖">${o}</svg>`;};
return{plan,wait,view,drill,wiring,SHORT};})();
if(typeof module!=='undefined')module.exports=DECK;
