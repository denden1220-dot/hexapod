// 文件頁共用的小元件：複製、程式區、選擇題、這一組的馬達設定、每堂快速檢查
const UI=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const btn=(t,f,c)=>{const b=el('button',c,t);b.type='button';b.onclick=()=>f(b);return b;};
/* 複製：瀏覽器不給剪貼簿時，開視窗把文字全選好，讓學生自己按 Ctrl+C */
const pick=t=>{const w=el('div'),p=el('pre','lcode2',t);p.id='spin-code';p.tabIndex=0;w.append(el('p','','這個瀏覽器不能自動複製。文字已經全選，請按 Ctrl+C。'),p);window.popup('自己複製',w);getSelection().selectAllChildren(p);};
const copy=(t,b)=>{const n=b.dataset.n||(b.dataset.n=b.textContent);const ok=()=>{b.textContent='已複製';setTimeout(()=>b.textContent=n,2000);};if(!navigator.clipboard?.writeText)return pick(t);navigator.clipboard.writeText(t).then(ok,()=>pick(t));};
/* 程式區：行號不會被複製；這次新學的指令標底色 */
const KEY=/(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(const|int|void|bool|char|float|unsigned|long|volatile|if|else|for|while|return|switch|case|break|default|true|false|HIGH|LOW|OUTPUT|INPUT)\b|(#include)/g;
const code=(t,news=[])=>{const p=el('pre','lcode2 num2');p.tabIndex=0;p.setAttribute('aria-label','程式');const N=news.length?new RegExp('('+news.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')'):null;
const word=s=>{const f=document.createDocumentFragment();let i=0;const plain=x=>{if(!N)return f.append(x);for(const q of x.split(N))if(q)f.append(news.includes(q)?el('mark','',q):q);};for(const m of s.matchAll(KEY)){plain(s.slice(i,m.index));f.append(el('span',m[1]?'cm':m[2]?'st':'kw',m[0]));i=m.index+m[0].length;}plain(s.slice(i));return f;};
p.put=v=>{if(p.src===v)return;p.src=v;p.replaceChildren(...v.trimEnd().split('\n').map(s=>{const d=el('div');d.append(s?word(s):'\n');return d;}));};p.put(t);return p;};
/* 選擇題：[{q, o:[[選項, 對不對, 說明]]}]。答完說明原因，可以重做，不存檔 */
const quiz=(list)=>{const w=el('div','quiz'),L=el('ol'),n=el('span','lsub'),again=btn('重做',()=>draw());again.disabled=true;w.append(L,(()=>{const r=el('div','row');r.append(again,n);return r;})());n.setAttribute('role','status');
function draw(){let ok=0,did=0;again.disabled=true;n.textContent='';L.replaceChildren(...list.map(({q,o})=>{const li=el('li'),r=el('div','row'),say=el('p','qs');say.setAttribute('role','status');let done=false,first=true;r.append(...o.map(([t,y,why])=>btn(t,b=>{if(done)return;again.disabled=false;b.classList.add(y?'yes':'nope');b.setAttribute('aria-pressed','true');say.textContent=(y?'正確。':'再想一次。')+why;say.className='qs '+(y?'good':'bad');if(first&&y)ok++;first=false;if(y){done=true;did++;for(const x of r.children)x.disabled=x!==b;n.textContent=did===list.length?`全部完成，第一次就答對 ${ok}／${list.length} 題。`:'';}})));li.append(el('p','qq',q),r,say);return li;}));}
draw();return w;};
/* 這一組自己的馬達設定：設一次，之後的馬達程式都帶入。which：l、r、speed */
const rows=[],on=[],sync=()=>{for(const f of rows)f();for(const f of on)f();};
const own=(which='lrs')=>{const w=el('div','own'),O=CIR.own;w.append(el('b','','你們這組的馬達設定'));
const dir=(k,n)=>{const b=btn('',()=>{O[k]*=-1;sync();});rows.push(()=>{b.textContent=`${n} ${O[k]>0?'1':'-1（反向）'}`;b.setAttribute('aria-pressed',O[k]<0);});return b;};
const r=el('div','row');if(which.includes('l'))r.append(dir('l','L_DIR'));if(which.includes('r'))r.append(dir('r','R_DIR'));
if(which.includes('s')){const l=el('label','spd'),i=el('input'),o=el('output');i.type='range';i.min=0;i.max=255;i.step=5;i.setAttribute('aria-label','SPEED');i.oninput=()=>{O.speed=+i.value;sync();};rows.push(()=>{i.value=O.speed;o.textContent=O.speed;});l.append(el('span','','SPEED'),i,o);r.append(l);}
w.append(r,el('small','','設好以後，這個網頁上每一支馬達程式都會帶入。重新整理網頁就會恢復，不會存檔。'));for(const f of rows)f();return w;};
/* 每堂快速檢查：四張卡。頁面和 LAB 的視窗共用同一份勾選，不存檔 */
const Q=[['軟體','Arduino IDE 打得開，開發板選 ESP32 Dev Module。',['選單是英文：到「安裝與設定」改成中文。','找不到開發板：到「安裝與設定」安裝 ESP32 套件 3.3 版。']],['主控板','接上 USB，板上的紅色電源燈亮起。',['換一條能傳資料的 USB 線，或換一個 USB 孔。','仍然不亮，先停用這塊主控板，請老師檢查。']],['連接埠','「工具」的「連接埠」看得到 COM；序列埠監控窗選 115200。',['不確定是哪一個：拔掉 USB 再插回，多出來的就是。','完全沒有 COM：安裝 CH340 或 CP210x 驅動程式。']],['接線','電源先關再接線；杜邦線用電表蜂鳴檔測過會通；ENA、ENB、5V 致能的跳帽都在。',['對照「認識電路板」的腳位，一條一條檢查。','電線露出銅線，先用絕緣膠帶包好。']]],did=[0,0,0,0],qs=[];
const qsync=()=>{for(const f of qs)f();},qclear=()=>{did.fill(0);qsync();};
const quick=()=>{const w=el('div','qk'),g=el('div','qkg'),n=el('b','qn');n.setAttribute('role','status');Q.forEach(([t,s,fix],i)=>{const c=el('div','qc'),l=el('label'),x=el('input'),d=el('details'),u=el('ul');x.type='checkbox';x.onchange=()=>{did[i]=+x.checked;qsync();};const tx=el('span');tx.append(el('b','',`${i+1}　${t}`),el('span','',s));l.append(x,tx);u.append(...fix.map(q=>el('li','',q)));d.append(el('summary','','沒通過怎麼辦'),u);c.append(l,d);g.append(c);qs.push(()=>{x.checked=!!did[i];c.classList.toggle('ok',!!did[i]);});});
qs.push(()=>{const k=did.filter(Boolean).length;n.textContent=k===4?'4／4 通過，可以開始。':`${k}／4`;n.className='qn'+(k===4?' good':'');});const r=el('div','row');r.append(n,btn('新的一堂課，重設',qclear));w.append(g,r);for(const f of qs)f();return w;};
return{el,btn,copy,code,quiz,own,quick,qclear,onOwn:f=>on.push(f),resetOwn:()=>{Object.assign(CIR.own,{l:1,r:1,speed:180});sync();},sync};})();
