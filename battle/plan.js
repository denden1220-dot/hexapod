// 平面圖、坡道零件圖。1 單位＝0.5 公分，圖上標的數字都換成公分
const PLAN=(()=>{const F=typeof FIELD!=='undefined'?FIELD:require('./field.js').FIELD,Y=v=>240-v,pd=p=>'M'+p.map(q=>q[0].toFixed(2)+' '+Y(q[1]).toFixed(2)).join('L');
const COL={ink:'#111',sub:'#4d5956',out:'#1f5c4d',out2:'#fff',lane:'#fff',far:'#d6e8fb',hill:'#f0c98f',gravel:'#b9b7ae',stone:'#5f615c',grass:'#6fb05a',blade:'#3f7d33',flat:'#0d56a6',ramp:'#b3261e',go:'#0b8a4b',bar:'#d0321f',bump:'#8a5a22',bg:'#fff',grid:'#ffffff'};
const mk=()=>{const o=[],q={o,t:(x,y,s,z=6,a='middle',w=700,f='var(--ink,#111)',cls='')=>o.push(`<text class="${cls}" x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" font-weight="${w}" fill="${f}">${s}</text>`),
r:(x0,y0,x1,y1,f,st='none',w=0,ex='')=>o.push(`<rect x="${x0}" y="${Y(y1)}" width="${x1-x0}" height="${y1-y0}" fill="${f}" stroke="${st}" stroke-width="${w}" ${ex}/>`),
s:(p,st,w,ex='')=>o.push(`<path d="${pd(p)}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linejoin="round" ${ex}/>`),l:(x1,y1,x2,y2,w=.5,st='var(--sub,#555)')=>o.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${st}" stroke-width="${w}"/>`)};return q;};
// 賽道本體；label=false 給大圖輸出或 3D 貼圖
const track=(q,label=true,grid=false)=>{const c={...COL,...F.def.col},L=F.LINE,cap=k=>`stroke-linecap="${k==='left'?'round':'butt'}"`;q.r(0,0,360,240,c.out);
if(grid)for(let i=10;i<360;i+=10){q.o.push(`<path d="M${i} 0V240" stroke="#fff" stroke-opacity="${i%60?.18:.55}" stroke-width=".3"/>`);if(i<240)q.o.push(`<path d="M0 ${i}H360" stroke="#fff" stroke-opacity="${i%60?.18:.55}" stroke-width=".3"/>`);}
const loop=[...L.bot,...L.far.slice(1),...L.top.slice(1)],id='f'+Math.random().toString(36).slice(2,8);q.o.push(`<clipPath id="${id}b"><rect width="360" height="240"/></clipPath><g clip-path="url(#${id}b)">`);/* 彎道外緣切齊板邊 */
for(const[d,st]of[[2.4,'#111'],[0,c.lane]]){q.s(L.hill,st,F.WID.hill+d);q.s(L.left,st,F.WID.left+d,cap('left'));q.s(loop,st,F.LANE+d);}
q.o.push(`<clipPath id="${id}"><rect x="${F.SIDE[1][0]}" y="0" width="${360-F.SIDE[1][0]}" height="240"/></clipPath><g clip-path="url(#${id})">`);q.s(L.far,c.far,F.WID.far);q.o.push('</g></g>');
q.r(F.SIDE[0][2],F.HILL.y0,F.SIDE[1][0],F.HILL.y1,c.hill,'#111',.6);for(let i=1;i<6;i++)for(const s of[0,1]){const v=s?F.HILL.y1-i*F.HILL.run/6:F.HILL.y0+i*F.HILL.run/6;q.r(F.SIDE[0][2]+2,v-.5,F.SIDE[1][0]-2,v+.5,'#b98545');}
// 碎石
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;for(const g of F.GRAVEL){q.s(g.line,c.gravel,g.w);for(let i=1;i<g.line.length;i++){const a=g.line[i-1],b=g.line[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=d*g.w/5;for(let j=0;j<n;j++){const t=rnd(),s=(rnd()-.5)*(g.w-2),x=a[0]+(b[0]-a[0])*t-(b[1]-a[1])/d*s,y=a[1]+(b[1]-a[1])*t+(b[0]-a[0])/d*s;q.o.push(`<circle cx="${x.toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${(.5+rnd()*.55).toFixed(2)}" fill="${c.stone}"/>`);}}}
/* 草皮 */for(const g of F.GRASS){q.s(g.line,c.grass,g.w);for(let i=1;i<g.line.length;i++){const a=g.line[i-1],b=g.line[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let j=0;j<d*g.w/9;j++){const t=rnd(),s=(rnd()-.5)*(g.w-3),x=a[0]+(b[0]-a[0])*t-(b[1]-a[1])/d*s,y=Y(a[1]+(b[1]-a[1])*t+(b[0]-a[0])/d*s);q.o.push(`<path d="M${(x-.8).toFixed(1)} ${(y-1.6).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}L${(x+.9).toFixed(1)} ${(y-1.4).toFixed(1)}" fill="none" stroke="${c.blade}" stroke-width=".45"/>`);}}}
for(const b of F.BAR)q.r(...b,c.bar);for(const x of F.BUMP)q.r(x-.6,1,x+.6,F.LANE-1,c.bump);
for(const[x,y,a]of F.BOOST)q.o.push(`<g transform="translate(${x} ${Y(y)}) rotate(${-a*57.3})"><rect x="-9" y="${2-F.LANE/2}" width="18" height="${F.LANE-4}" fill="#111"/>${[-7,-1,5].map(i=>`<path d="M${i-1.5} ${4-F.LANE/2}L${i+3} 0L${i-1.5} ${F.LANE/2-4}" fill="none" stroke="#ffd21f" stroke-width="2.6"/>`).join('')}</g>`);
// 起點終點
q.r(F.STARTX-16,0,F.STARTX-3,F.LANE,c.go);q.o.push(`<text transform="translate(${F.STARTX-7.2} ${Y(27)}) rotate(-90)" font-size="8.4" font-weight="900" text-anchor="middle" fill="#fff">START</text>`);for(let i=0;i<F.LANE/3;i++)for(const k of[0,1])q.r(F.STARTX-3+k*3,i*3,F.STARTX+k*3,3+i*3,(i+k)%2?'#fff':'#111');
// 方向與路線
const ar=(x,y,a,f,s=1)=>q.o.push(`<path d="M-4 -4.5L5 0L-4 4.5L-1.6 0z" transform="translate(${x} ${Y(y)}) rotate(${-a}) scale(${s})" fill="${f}"/>`);
{const l=L.far;let s=0,nx=36;for(let i=1;i<l.length-6;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);s+=d;if(s>nx){nx+=46;ar(b[0],b[1],Math.atan2(b[1]-a[1],b[0]-a[0])*57.3,c.flat,1.25);}}}for(const y of[54,186])ar(170,y,90,c.ramp,1.25);for(const[x,y,a]of[[136,211,200],[51,194,-90],[36,146,-168],[36,94,-12],[51,50,-90],[134,27,0]])ar(x,y,a,'#111',1.1);
if(!label)return;const w='#fff',t=(x,y,s,z,f=w,a='middle',we=900)=>q.t(x,Y(y),s,z,a,we,f,'lb');
t(121,59,'① 起點・終點',6.4);t(108,88,'六足挑戰賽',13);t(108,77,'逆時針行進',6.5,w,'middle',500);t(108,152,'⑥ 草皮、碎石',8);t(108,144,'必經',6,w,'middle',500);t(76,123,'⑦ 擋板',8,w,'start');t(76,114.5,'左彎右繞',6,w,'start',500);t(72,59,'⑧ 減速條',5,w,'start');
t(170,118.5,'③ 爬坡',9,'#111');t(170,109,'近路',7,'#111');t(228,134,'④ 平地遠路',8);t(228,125,'彎道多',6,w,'middle',500);t(228,105,'⑤ 碎石，可繞過',5.6,w,'middle',700);t(228,82,'② 分岔口選路線',5.6,w,'middle',700);};
const dx=(q,xs,y)=>{q.l(xs[0],y,xs[xs.length-1],y,.35);xs.forEach((x,i)=>{q.l(x,y-2.5,x,y+2.5);if(i)q.t((x+xs[i-1])/2,y-1.7,+((x-xs[i-1])/F.S).toFixed(1),5,'middle',500,'var(--sub,#555)','lb');});},
dy=(q,ys,x)=>{q.l(x,Y(ys[0]),x,Y(ys[ys.length-1]),.35);ys.forEach((v,i)=>{q.l(x-2.5,Y(v),x+2.5,Y(v));if(i)q.o.push(`<text class="lb" transform="translate(${x-1.7} ${Y((v+ys[i-1])/2)}) rotate(-90)" font-size="5" text-anchor="middle" font-weight="500" fill="var(--sub,#555)">${+((v-ys[i-1])/F.S).toFixed(1)}</text>`);});};
const wrap=(o,vb,ex,l)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${ex} font-family="Noto Sans TC,Noto Sans CJK TC,sans-serif" role="img" aria-label="${l}">${o.join('')}</svg>`;
const field=print=>{const q=mk();track(q,true,true);dx(q,[0,360],-14);dx(q,[0,F.SIDE[0][2],F.SIDE[1][0],360],-5);dx(q,[0,72,82,92,112,360],250);dy(q,[0,240],-14);dy(q,[0,68,120,172,240],-5);dy(q,[0,F.HILL.y0,F.HILL.y1,240],368);
if(print)q.t(360,262,'六足競賽賽道　比例 1:5（A3 實際大小）　單位：公分　細格 5 公分，粗格 30 公分',5,'end',700,'#111');return wrap(q.o,`-22 -24 ${print?396:396} ${print?290:282}`,print?'width="396mm" height="290mm"':'','賽道平面圖，單位公分');};
const floor=()=>{const q=mk();track(q,true,false);return wrap(q.o,'0 0 360 240','width="2880" height="1920"','賽道');};
const full=()=>{const q=mk();track(q,true,false);return wrap(q.o,'0 0 360 240','width="1800mm" height="1200mm"','賽道 1:1');};
// 坡道零件
const parts=print=>{const q=mk(),r=F.HILL.run,tp=F.HILL.top,L=2*r+tp,ink='var(--ink,#111)',poly=(p,X,y0)=>q.o.push(`<path d="M${p.map(a=>`${(X+a[0]).toFixed(2)} ${(y0-a[1]).toFixed(2)}`).join('L')}z" fill="${COL.hill}" stroke="${ink}" stroke-width=".5"/>`),A=F.DEG*Math.PI/180,th=.9*F.S,rh=F.HILL.h-th/Math.cos(A),k=+(th/Math.sin(A)).toFixed(1),bw=F.LANE-2*th,cm=v=>+(v/F.S).toFixed(1);
q.t(0,8,'坡道零件，9 mm 合板',7,'start',900);poly([[0,0],[L,0],[L,3],[L-r,F.HILL.h+3],[r,F.HILL.h+3],[0,3]],6,31);q.t(6,41,'側板 2 片，高出坡面 1.5 當護欄',5,'start');dx(q,[6,6+r,6+r+tp,6+L],51);
const dv=(X,a,b,s)=>{q.l(X,a,X,b,.35);q.l(X-1.5,a,X+1.5,a);q.l(X-1.5,b,X+1.5,b);q.t(X+3,(a+b)/2+1.7,s,5,'start',500,'var(--sub,#555)');};dv(9+L,28,31,'1.5');dv(20+L,28-F.HILL.h,31,String(cm(F.HILL.h+3)));
poly([[k,0],[L-k,0],[L-r,rh],[r,rh]],6,70);q.t(6,80,'中間肋板 1 片',5,'start');dx(q,[6+k,6+r,6+r+tp,6+L-k],90);dv(9+L,70-rh,70,cm(rh));
let X=6;for(const[w,n]of[[+(r/Math.cos(A)).toFixed(1),'斜面 2 片'],[tp,'頂板 1 片']]){poly([[0,0],[w,0],[w,bw],[0,bw]],X,152);/* 頂板很窄，字寫在右邊 */const nr=w<28,tx=nr?X+w+3:X+w/2,al=nr?'start':'middle';q.t(tx,120,n,5.4,al,900,nr?ink:'#111');q.t(tx,128,`${cm(w)} × ${cm(bw)}`,5,al,500,nr?ink:'#111');X+=w+(nr?36:8);}
q.t(X,106,'組裝',5.6,'start',900);['1. 肋板放中間，兩片側板夾住坡面。','2. 斜面貼止滑墊或 #80 砂紙。','3. 斜面底端削斜，接地處不留台階。',`4. 總寬 ${cm(F.LANE)}，剛好放進走道。`].forEach((s,i)=>q.t(X,115+i*8.4,s,5,'start',500));return wrap(q.o,'0 0 224 156',print?'width="434mm"':'','坡道零件圖，單位公分');};
return{field,floor,full,parts};})();
if(typeof module!=='undefined')module.exports=PLAN;
