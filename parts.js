// 冰棒棍裁切與鑽孔圖，1 單位 = 1 mm。零件表由 design.js 依設計算出
const PARTS=(()=>{const DS0=typeof DS!=='undefined'?DS:require('./design.js'),ROW=9;
// 列印後用鋼尺核對的 100 mm 比例尺
const RULER=`<svg width="104mm" height="8mm" viewBox="-2 0 104 8" xmlns="http://www.w3.org/2000/svg"><path d="M0 1v5M100 1v5M0 3.5h100${Array.from({length:9},(_,i)=>`M${(i+1)*10} 2.2v2.6`).join('')}" fill="none" stroke="#111" stroke-width=".3"/><text x="50" y="7.8" font-size="3.2" text-anchor="middle">100 mm</text></svg>`;
const svg=(ink='var(--ink)',sub='var(--sub)',wood='var(--wood)',list=[],mm=false)=>{const row=mm?25:29,H=list.length*row+6;let o='';const t=(x,y,s,z=4,a='start',w=500,f=ink)=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" font-weight="${w}" fill="${f}">${s}</text>`,ln=(a,b,c,d)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${ink}" stroke-width=".18"/>`;
list.forEach(([k,n,l,h,q,u,c,note,s],i)=>{const Q=DS0.STK[s],y=i*row+9,X=48,cutL=l<Q.l,e=l<=42,r=Q.w/2,cy=y+r;o+=t(0,y+4.6,k,k.length>1?5.4:7,'start',900)+t(9,y+2.6,n,n.length>8?3.6:4,'start',700)+t(9,y+8,`${Q.name}，${q} ${u}，${c}`,3.4,'start',500,sub)+(note?t(9,y+13,note,3.2,'start',500,sub):'');
/* 腳留下原本的圓頭當腳尖，所以從有孔的那一端裁；接在別支前面的那幾段，平的一端在左邊；其他零件圓頭在左邊 */const L=l,foot=['A','B','D2','F1','K2'].includes(k),lc=e||foot&&cutL,rc=e||!foot&&cutL;o+=`<path d="M${X+(lc?0:r)} ${y}H${X+L-(rc?0:r)}${rc?`v${Q.w}`:`a${r} ${r} 0 0 1 0 ${Q.w}`}H${X+(lc?0:r)}${lc?`v${-Q.w}`:`a${r} ${r} 0 0 1 0 ${-Q.w}`}z" fill="${wood}" stroke="${ink}" stroke-width=".35"/>`;
const pts=[0,...h.map(a=>a[0]),l];h.forEach(([x,d])=>{o+=`<circle cx="${X+x}" cy="${cy}" r="${d/2}" fill="var(--bg,#fff)" stroke="${ink}" stroke-width=".3"/>`+ln(X+x,y-1.5,X+x,y+Q.w+6.5);if(d>5)o+=t(X+x+4.5,cy+1.3,'Ø'+d,3.2);});
for(const x of[0,l])o+=ln(X+x,y+Q.w+.5,X+x,y+Q.w+6.5);o+=ln(X,y+Q.w+5.4,X+l,y+Q.w+5.4);for(let j=1;j<pts.length;j++){const a=pts[j-1],b=pts[j];o+=t(X+(a+b)/2,y+Q.w+4.5,b-a,3.2,'middle');}});
return`<svg xmlns="http://www.w3.org/2000/svg"${mm?` width="200mm" height="${H}mm"`:''} viewBox="-2 0 200 ${H}" font-family="Noto Sans TC,Noto Sans CJK TC,sans-serif" role="img" aria-label="各零件的長度與孔位">${o}</svg>`;};
// 實際大小的列印頁，一頁最多 9 種零件
const page=(list,deck,title)=>{const c=['#111','#555','#f3e3c3'],pg=[];for(let i=0;i<list.length;i+=ROW)pg.push(list.slice(i,i+ROW));const fix=s=>s.replace(/var\(--bg,#fff\)/g,'#fff');
return`<!DOCTYPE html><html lang="zh-Hant-TW"><meta charset="utf-8"><title>${title}</title><style>@page{size:A4;margin:0}body{margin:0;font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif;color:#111}div{padding:10mm 5mm 0;break-after:page}h1{font-size:15pt;margin:0 0 1mm}p{font-size:9pt;margin:0 0 2mm}svg{display:block}</style>`+
pg.map((l,i)=>`<div><h1>${title}　裁切與鑽孔圖 ${i+1}／${pg.length}</h1><p>列印選「實際大小」。先用鋼尺量下面的比例尺，要剛好 100 mm，不對就不能照圖做。未標示的孔都是 Ø3.2。單位 mm。</p>${RULER}${fix(svg(...c,l,true))}</div>`).join('')+`<div style="padding:10mm 10mm 0"><p>列印選「實際大小」，比例尺要剛好 100 mm。</p>${RULER}${fix(deck)}</div></html>`;};
return{svg,page};})();
if(typeof module!=='undefined')module.exports=PARTS;
