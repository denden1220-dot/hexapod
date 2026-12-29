// 底板配置圖、1:1 鑽孔圖與平面接線圖。1 單位 = 1 mm
const DECK=(()=>{const DS0=typeof DS!=='undefined'?DS:require('./design.js'),COL={esp:'var(--p-esp,#2b3a3a)',drv:'var(--p-drv,#a93226)',bat:'var(--p-bat,#3f8fb3)',bb:'var(--p-bb,#6b7672)',b2:'var(--p-b2,#8a6414)'},SHORT={esp:'主控板',drv:'馬達驅動模組',bat:'馬達電池',b2:'主控板電池',bb:'麵包板'};
const txt=(x,y,s,z=4,a='middle',w=700,f='var(--ink,#111)',more='')=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" font-weight="${w}" fill="${f}"${more}>${s}</text>`;
// 俯視圖：前側朝右。板外的零件排在下方等著拖進來
function plan(d,sel){const T=DS0.len(d),W=d.W,lay=DS0.layout(d);let o='';const sw=DS0.deckS(d).w;for(const x of DS0.deckX(d))o+=`<rect x="${x-sw/2+.3}" y="${-W/2}" width="${sw-.6}" height="${W}" rx="1.5" fill="var(--wood,#ecd3a6)" stroke="var(--rule,#bbb)" stroke-width=".4"/>`;
o+=`<path d="M${T/2+6} 0l-4 -4v8z" fill="var(--sub,#555)"/>`+txt(T/2+14.5,2,'前側',6.4,'middle',700,'var(--sub,#555)');
const spots=wait(d);for(const id of DS0.onDeck(d)){const p=d.pos[id]||spots[id],[l,w]=DS0.size(d,id,p[2]),bad=lay.bad.has(id);
o+=`<g class="cmp${id===sel?' sel':''}" data-id="${id}" transform="translate(${p[0]} ${p[1]})" tabindex="0" role="button" aria-label="${SHORT[id]}，拖曳或用方向鍵移動，按 R 旋轉"><rect x="${-l/2}" y="${-w/2}" width="${l}" height="${w}" rx="2" fill="${bad?'var(--no,#b3261e)':COL[id]}" fill-opacity="${d.pos[id]?.92:.55}" stroke="var(--ink,#111)" stroke-width="${id===sel?1.6:.6}"/>${txt(0,0,SHORT[id],7,'middle',900,'#fff')}${txt(0,9,`${id==='bb'?(l>w?'47 × 35':'35 × 47'):`${l} × ${w}`}`,6.4,'middle',500,'#fff')}${id==='esp'?usb(p[2],l,w):id==='drv'?term(p[2],l,w):''}</g>`;}
return o;}
const usb=(r,l,w)=>{const[x,y]=[[-l/2,0],[0,-w/2],[l/2,0],[0,w/2]][r%4];return`<rect x="${x-3.5}" y="${y-3.5}" width="7" height="7" rx="1" fill="#c3c7ca" stroke="#111" stroke-width=".4"/>`;};
const term=(r,l,w)=>{const h=[`${-14} ${w/2-4} 28 4`,`${-l/2} -14 4 28`,`-14 ${-w/2} 28 4`,`${l/2-4} -14 4 28`][r%4].split(' ');return`<rect x="${h[0]}" y="${h[1]}" width="${h[2]}" height="${h[3]}" fill="#2c67a8" stroke="#111" stroke-width=".4"/>`;};
const wait=d=>{const o={},ids=DS0.onDeck(d).filter(i=>!d.pos[i]);let x=-(ids.reduce((s,i)=>s+DS0.size(d,i,0)[0]+8,-8))/2;for(const id of ids){const[l]=DS0.size(d,id,0);o[id]=[Math.round((x+l/2)/5)*5,d.W/2+35,0];x+=l+8;}return o;};
const view=d=>{const T=DS0.len(d),n=DS0.onDeck(d).filter(i=>!d.pos[i]).length,w=Math.max(T/2+22,n>3?165:n?120:82);return[-w,-d.W/2-6,2*w,d.W+(n?76:12)];};
/* 1:1 底板圖：外框與零件位置。電路板用黏的，不鑽孔 */
function drill(d,mm=false,ink='var(--ink)',sub='var(--sub)',wood='var(--wood)'){const T=DS0.len(d),W=d.W,cx=T/2+2,cy=W/2+14;let o=`<text x="0" y="6" font-size="5.4" font-weight="900" fill="${ink}">F　底板 ${DS0.deckX(d).length} 支${DS0.deckS(d).name}並排，${T} × ${W}（俯視，前側朝右）</text>`;
const sw=DS0.deckS(d).w;for(const x of DS0.deckX(d))o+=`<rect x="${cx+x-sw/2}" y="14" width="${sw}" height="${W}" fill="${wood}" stroke="${ink}" stroke-width=".25"/>`;
for(const id of DS0.onDeck(d)){const p=d.pos[id];if(!p)continue;const[l,w]=DS0.size(d,id,p[2]),x=cx+p[0],y=cy+p[1];o+=`<rect x="${x-l/2}" y="${y-w/2}" width="${l}" height="${w}" fill="none" stroke="${ink}" stroke-width=".4" stroke-dasharray="2 1.4"/>`+txt(x,y+1.4,SHORT[id],4,'middle',700,ink);
}
o+=txt(0,W+21,'虛線是零件的位置。電路板用泡棉膠黏，電池用魔鬼氈，麵包板用背膠，都不用鑽孔。',3.6,'start',500,sub);const VW=Math.max(168,T+6),VH=W+26,turn=mm&&VW>186;/* 太長印不進 A4 時轉 90 度 */
return`<svg xmlns="http://www.w3.org/2000/svg"${mm?` width="${turn?VH:VW}mm" height="${turn?VW:VH}mm"`:''} viewBox="${turn?`0 0 ${VH} ${VW}`:`-2 0 ${VW} ${VH}`}" font-family="Noto Sans TC,Noto Sans CJK TC,sans-serif" role="img" aria-label="底板的零件位置圖">${turn?`<g transform="translate(${VH} 2) rotate(90)">${o}</g>`:o}</svg>`;}
/* 兩個電池各供各的：馬達電池只到馬達驅動模組，主控板電池只到主控板，兩邊共用 GND */
/* step 是接線第幾步：那一步的線變粗、其他變淡。第 7 到 9 步用電源供應器，之後才換成電池 */
const wiring=(bat='馬達電池',step=0)=>{const C=typeof KIT!=='undefined'?KIT.WIRE:['#c8382c','#2b3032','#3c9a55','#3576bd','#8353b0','#1e97a0'],N=[['GND','GND',4],['IN1','27',5],['IN2','26',5],['IN3','33',6],['IN4','32',6]],PS=step>=7&&step<=9,any=[3,4,5,6,7,10,11].includes(step);
const t=(x,y,s,z=20,a='start',w=700,f='var(--ink)')=>txt(x,y,s,z,a,w,f),b=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--soft)" stroke="var(--ink)" stroke-width="2"/>`,l=(d,c,k)=>{const on=any&&k===step;return`<g${on?' class="on"':''} opacity="${any&&!on?.3:1}"><path d="${d}" fill="none" stroke="var(--rule)" stroke-width="${on?15:8}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${on?10:5}"/></g>`;},pw=PS?7:10;let o='';
for(const[y,c,k]of[[70,0,pw],[115,1,pw],[215,0,3],[260,1,3],[350,0,3],[395,1,3]])o+=l(`M225 ${y}H345`,C[c],k);N.forEach((q,i)=>o+=l(`M565 ${70+i*48}H680`,C[1+i],q[2]));if(!PS)o+=l('M765 535V480','#dd8a12',11);
o+=b(10,40,215,105)+t(117,86,PS?'電源供應器':bat,22,'middle',900)+t(117,118,PS?'7.4 V，限流 1 A':'18650 兩顆，有開關',17,'middle',500,'var(--sub)')+b(10,185,215,105)+t(117,246,'左馬達',24,'middle',900)+b(10,320,215,105)+t(117,381,'右馬達',24,'middle',900)+b(345,20,220,460)+t(455,446,'馬達驅動模組',24,'middle',900)+t(455,471,'跳帽都留著',18,'middle',500,'var(--sub)')+b(680,20,170,460)+t(765,372,'主控板',24,'middle',900)+t(765,466,'USB 孔',19,'middle');if(!PS)o+=b(610,535,240,72)+t(730,565,'主控板電池',22,'middle',900)+t(730,592,'18650 一顆，有開關',17,'middle',500,'var(--sub)')+t(752,515,'短 USB 線',18,'end');
for(const[y,s]of[[70,'12V'],[115,'GND'],[215,'OUT1'],[260,'OUT2'],[350,'OUT3'],[395,'OUT4']])o+=t(357,y+7,s);N.forEach(([p,q],i)=>o+=t(553,77+i*48,p,20,'end')+t(692,77+i*48,q));
return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 620" font-family="Noto Sans TC,Noto Sans CJK TC,sans-serif" role="img" aria-label="主控板、馬達驅動模組、電源與馬達的接線圖">${o}</svg>`;};
return{plan,wait,view,drill,wiring,SHORT};})();
if(typeof module!=='undefined')module.exports=DECK;
