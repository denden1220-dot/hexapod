// 組裝頁的「接點」：像炸開圖一樣，把一個接點沿著螺絲拆開，再一片一片裝回去。左右兩側各 6 個接點
const JOINT=(()=>{const $=i=>document.getElementById(i),DS0=typeof DS!=='undefined'?DS:require('./design.js'),TH=-2.5,GAP=15,H=125;
const LEG={前腳:'#dd7436',中腳:'#2a9a8c',後腳:'#8468cf'},IDS=['F','R','P','tf','tr','tm'],/* 接點用甲乙丙，才不會和零件的代號混在一起 */NO='甲乙丙丁戊己',SIDE={'-1':'左側','1':'右側'};
/* 由內往外要裝的東西，第一個是螺絲。u 是裝好後中心離螺絲頭底面多遠 */
const items=(d,id)=>{const j=DS0.joints(d).find(q=>q.id===id);let u=0;return{j,l:[{n:`M3 × ${j.screw} mm 螺絲`,t:j.screw,u:0,k:'screw'},...j.stack.map(([n,t])=>{u+=t;return{n,t,u:u-t/2,k:n.replace(/（.*/,'').replace(/ \d+ 片$/,'')};})]};};
if(typeof document==='undefined')return{items,IDS};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
let span=150,d=DS0.FULL,s=1,id='',V=null,root=null,ps=[],pos=null,T=0,play=false,n=0,view='all',tags=[],legM={},now=-2,to=[0,60,0],need=true;
const point=k=>pos[k];
/* 桿子：第一個孔在 a，朝 b 的方向。回傳以 o 為原點的模型 */
function bar(a,b,o,mk,m){const g=KIT.G(mk()),q=Math.atan2(b[1]-a[1],b[0]-a[0]);g.position.set(a[0]-m*Math.cos(q)-o[0],a[1]-m*Math.sin(q)-o[1],0);g.rotation.z=q;return g;}
const ring=(R,t,m,hex)=>{const S=new KIT.T.Shape(),h=new KIT.T.Path();if(hex)for(let i=0;i<6;i++)S[i?'lineTo':'moveTo'](R*Math.cos(i*Math.PI/3),R*Math.sin(i*Math.PI/3));else S.absarc(0,0,R,0,7);h.absarc(0,0,1.55,0,7,true);S.holes.push(h);const g=new KIT.T.ExtrudeGeometry(S,{depth:t,bevelEnabled:false,curveSegments:28});g.translate(0,0,-t/2);return KIT.mesh(g,m);};
const Q=()=>DS0.legS(d),QR=()=>DS0.rodS(d),holes=l=>l.map(x=>[x,3.2]),/* 腳：比一支冰棒棍長時，外側再接一段 */leg=(name,z=s)=>()=>{const w={前腳:'f',中腳:'m',後腳:'r'}[name],l=DS0.legLen(d,w),x=DS0.legAdd(d,w),q=Q();return KIT.leg(l,x,holes([q.m,q.m+d[DS0.LEG[w].a]]),q,legM[name],z,d.n||1);},rod=l=>()=>KIT.stick(DS0.rodLen(d,l),holes([QR().m,QR().m+l]),[false,DS0.rodLen(d,l)<QR().l],QR());
/* 一個零件的模型，原點在螺絲的中心線上 */
function model(q,o){const M=KIT.MAT,{P,tf,tr,tm,R}=pos,B=DS0.STK.B,m=Q().m,mr=QR().m,g=KIT.G(),layers=(mk,k,t)=>{for(let i=0;i<k;i++){const x=mk();x.position.z=(i-(k-1)/2)*(t+.02);g.add(x);}return g;};
switch(q.k){case'screw':{const c=KIT.cyl(1.5,q.t,HW,0,0,s*q.t/2),h=KIT.cyl(2.9,2.2,HW,0,0,-s*1.1);return KIT.G(c,h,KIT.cyl(1.3,.3,M.dark,0,0,-s*2.2,'z',6));}
case'墊片':return ring(3.5,q.t,HW);case'隔離柱':return ring(3,q.t,M.wht);case'一般螺帽':return ring(3.4,q.t,HW,1);
case'防鬆螺帽':{const a=ring(3.4,q.t-1.2,HW,1),b=ring(2.7,1.2,M.blue);a.position.z=-s*.6;b.position.z=s*(q.t/2-.6);return KIT.G(a,b);}
case'曲柄':{const c=KIT.crank(DS0.CR);c.rotation.z=TH;c.position.set(-P[0],-P[1],-s*.8);return KIT.G(c);}
case'中腳':return bar(tm,P,o,()=>layers(leg('中腳'),d.n||1,Q().t),m);case'前腳':return bar(tf,pos.F,o,()=>layers(leg('前腳'),d.n||1,Q().t),m);case'後腳':return bar(tr,R,o,()=>layers(leg('後腳'),d.n||1,Q().t),m);
case'前連桿':return bar(P,tf,o,rod(d.L),mr);case'後連桿':return bar(P,tr,o,rod(d.Lr),mr);case'連桿':return bar(P,id==='tf'?tf:tr,o,rod(id==='tf'?d.L:d.Lr),mr);case'中搖桿':return bar(R,tm,o,rod(d.G),mr);
case'側板兩層':case'側板外層':{const k=q.k==='側板兩層'?2:1;layers(()=>{const x=KIT.stick(90,[[45,3.2]],[true,true],B);x.position.x=-45;return x;},k,B.t);return g;}
case'側板直條':{const x=KIT.stick(34,[[8.5,3.2]],[true,true],B);x.rotation.z=Math.PI/2;x.position.y=-8.5;return KIT.G(x);}}
return g;}
/* 全部接點：兩側都畫，沒選的那一側是半透明 */
function all(){const M=KIT.MAT,B=DS0.STK.B,W=d.W/2,L=d.T,{P,tf,tr,tm,F,R}=pos,O=[0,0],m=Q().m,mr=QR().m,t=Q().t,n=d.n||1,/* 腳的內側離側板 10，往外依腳的層數和連桿厚度疊 */nt=n*t,rt=DS0.rodS(d).t,zl=10+nt/2,z1=10+nt+.5+rt/2,z2=z1+rt+.5,many=mk=>()=>{const g=KIT.G();for(let i=0;i<n;i++){const x=mk();x.position.z=(i-(n-1)/2)*(t+.02);g.add(x);}return g;};for(const z of[-1,1]){const g=KIT.G(),put=(x,zz)=>{x.position.z=z*(W+zz);g.add(x);return x;};
for(const y of[0,17])for(const[a,b]of L>B.l?[[-L/2,0],[0,L/2]]:[[-L/2,L/2]]){const x=KIT.stick(b-a,[],[true,true],B);x.position.set(a,y,0);put(x,-.75);}for(const x of[F[0],R[0]]){const q=KIT.stick(34,[],[true,true],B);q.rotation.z=Math.PI/2;q.position.set(x,-8.5,0);put(q,.75);}put(KIT.motor(z),-13.6);
const c=KIT.G(KIT.crank(DS0.CR));c.rotation.z=TH;put(c,3);put(bar(tf,F,O,many(leg('前腳',z)),m),zl);put(bar(tr,R,O,many(leg('後腳',z)),m),zl);put(bar(tm,P,O,many(leg('中腳',z)),m),zl);put(bar(R,tm,O,rod(d.G),mr),9-rt/2);put(bar(P,tf,O,rod(d.L),mr),z1);put(bar(P,tr,O,rod(d.Lr),mr),z2);
for(const[k,a,b]of[['P',2,z2+5],['tf',8,z1+5],['tr',8,z2+5],['tm',5,zl+nt/2+5],['F',-3,zl+nt/2+5],['R',-3,zl+nt/2+5]]){const p=pos[k],x=KIT.cyl(2.6,b-a,M.steel,p[0],p[1],0);put(x,(a+b)/2);if(z===s)tags.push({id:'j'+k,t:`${NO[IDS.indexOf(k)]} ${name(k)}`,p:[p[0],p[1]+H,z*(W+b)],show:true,info:()=>pick(k)});}
if(z!==s)g.traverse(q=>{if(q.isMesh)q.material=KIT.MAT.ghost;});root.add(g);}
for(const[k,p]of[['前腳',pos.ff],['中腳',pos.fm],['後腳',pos.fr]])tags.push({id:'l'+k,t:k,p:[p[0],p[1]+H-14,s*(W+11)],show:true,info:null});}
const name=k=>DS0.joints(d).find(q=>q.id===k).name;
const clear=()=>{if(root)KIT.dump(root);ps=[];tags=[];};
const go=v=>{view=v;const c=v==='all'?'diag':v,out=s>0?0:Math.PI,f=Math.PI/2;for(const b of $('jcam').querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',b.dataset.v===c);V?.go({a:c==='front'?f:c==='side'?out:out+(f-out)*(id?.62:.34),e:c==='diag'?.3:.08,d:id?c==='side'?330:Math.max(230,(span+40)*1.42):480});};
function build(){if(!V||!need)return;need=false;clear();root.position.set(0,H,0);const M=KIT.MAT;
/* 前側方向的箭頭 */{const S=new KIT.T.Shape();S.moveTo(0,-5);S.lineTo(34,-5);S.lineTo(34,-13);S.lineTo(56,0);S.lineTo(34,13);S.lineTo(34,5);S.lineTo(0,5);const a=KIT.mesh(new KIT.T.ShapeGeometry(S),M.yel),x=id?70:d.T/2+20;a.rotation.x=-Math.PI/2;a.position.set(id?46:x,id?-52:-H+.6,0);a.castShadow=false;root.add(a);tags.push({id:'head',t:'前側',p:id?[84,H-50,0]:[x+30,4,0],show:true,info:null});}
if(!id){all();to=[0,82,0];return;}
const{j,l}=items(d,id),o=pos[id],E=span=j.sum+GAP*l.length;l.forEach((q,i)=>{const g=KIT.G(model(q,o));root.add(g);const a=-E/2+q.u,b=a+GAP*i;ps.push({g,a,b,q});tags.push({id:'p'+i,t:`${q.n.replace(/ mm 螺絲/,' 螺絲').replace(/（.*/,'')}`,show:true,info:null,part:ps[i],p:[0,0,0]});});
tags.push({id:'in',t:'內側（機身）',p:[0,H-26,-s*(E/2+4)],show:true,info:null},{id:'out',t:SIDE[s]+'外側',p:[0,H-26,s*(E/2-2)],show:true,info:null});n=l.length;to=[0,H-8,0];}
/* t 是裝到第幾片。每一片從外側沿著螺絲滑進去 */
const ez=f=>1-(1-f)**3,place=()=>{/* 越裝越短，整疊跟著往中間移 */const mid=n?GAP/2*Math.min(T,n):0;ps.forEach(({g,a,b},i)=>{const f=ez(Math.max(0,Math.min(1,T-i)));g.position.z=s*(b+(a-b)*f+mid);});const k=play||T>0&&T<n?Math.min(n-1,Math.floor(T)):-1;if(k!==now){now=k;[...$('jl').children].forEach((e,i)=>e.classList.toggle('now',i===k));}for(const t of tags)if(t.part){t.p=[0,H+(t.part.q.t>8||/曲柄/.test(t.part.q.n)?9:5),t.part.g.position.z];if(t.part.q.k==='screw')t.p[2]-=s*3;/* 裝好的疊在一起，標籤只留正在裝的 */t.show=T<.02||T-ps.indexOf(t.part)<1.05&&T<n;}$('j-ex').value=Math.round(100-T/Math.max(1,n)*100);};
/* 側面小圖：從那一側的外面看，點號碼就換接點 */
function map(){const f=s,X=v=>(v[0]*f).toFixed(1),Y=v=>(-v[1]).toFixed(1),ln=(a,b,c,w)=>`<path d="M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,{P,F,R,tf,tr,tm,ff,fm,fr}=pos,lo=Math.min(ff[1],fm[1],fr[1]),hi=Math.max(tf[1],tr[1],tm[1])+14,T2=d.T/2;let o=`<rect x="${-T2}" y="-25" width="${2*T2}" height="34" rx="2" fill="var(--wood)" opacity=".55"/>`+ln([0,0],P,'#d4552b',9);
for(const[a,b]of[[P,tf],[P,tr],[R,tm]])o+=ln(a,b,'var(--sub)',3.5);for(const[a,b,k]of[[tf,ff,'前腳'],[tm,fm,'中腳'],[tr,fr,'後腳']])o+=ln(a,b,LEG[k],7)+`<text x="${X(b)}" y="${(-b[1]+15).toFixed(1)}" text-anchor="middle">${k}</text>`;
IDS.forEach((k,i)=>{const p=pos[k];o+=`<g class="jd${k===id?' on':''}" data-k="${k}" role="button" tabindex="0" aria-label="${SIDE[s]} ${NO[i]} ${name(k)}"><circle cx="${X(p)}" cy="${Y(p)}" r="8"/><text x="${X(p)}" y="${(-p[1]+3.8).toFixed(1)}" text-anchor="middle">${NO[i]}</text></g>`;});
o+=`<text x="${f*(T2+8)}" y="-6" text-anchor="${f>0?'start':'end'}">前側${f>0?' →':''}</text>`+(f<0?`<text x="${-T2-40}" y="-6" text-anchor="end">←</text>`:'');
const xs=[P,F,R,tf,tr,tm,ff,fm,fr].map(p=>p[0]*f),x0=Math.min(-130,...xs.map(x=>x-18)),x1=Math.max(130,...xs.map(x=>x+18));$('jmap').setAttribute('viewBox',`${x0.toFixed(0)} ${(-hi).toFixed(0)} ${(x1-x0).toFixed(0)} ${(hi-lo+22).toFixed(0)}`);$('jmap').innerHTML=o;}
function panel(){for(const b of $('jside').children)b.setAttribute('aria-pressed',+b.dataset.v===s);map();const J=DS0.joints(d);$('jt').replaceChildren(...J.map((q,i)=>{const b=el('button','',`${NO[i]} ${q.name}`);b.type='button';b.dataset.k=q.id;b.setAttribute('aria-pressed',q.id===id);b.onclick=()=>pick(q.id);return b;}));
$('jone').hidden=!id;$('jnone').hidden=!!id;$('jcam').querySelector('label').hidden=!id;$('j-all').setAttribute('aria-pressed',!id);if(!id)return;const{j,l}=items(d,id);$('jh').textContent=`${SIDE[s]}：${j.name}`;$('jw').textContent=j.why+'。';$('jl').replaceChildren(...l.map((q,i)=>{const li=el('li');li.append(el('span','',q.n),el('b','',i?q.t+' mm':''));return li;}));$('jn').textContent=`疊起來 ${j.sum.toFixed(1)} mm。左右兩側作法一樣，方向相反。`;INFO.link($('jone'));now=-2;}
function pick(k,keep){id=k;T=0;play=false;need=true;panel();build();go(id?(view==='all'?'diag':view):'all');if(!keep&&id)start();}
const start=()=>{T=0;play=true;hold=.9;if(KIT.calm){T=n;play=false;}};let hold=0,HW=null;
function init(){if(V)return;KIT.init();for(const k in LEG){legM[k]=KIT.std(LEG[k],.6);legM[k].userData.keep=1;}/* 小五金用亮一點的顏色，深色背景才看得清楚 */HW=KIT.std('#eef1f2',.45,.15);HW.userData.keep=1;KIT.onbg(()=>HW.color.set(KIT.white?'#8d979b':'#eef1f2'));V=KIT.stage($('v-joint'),{home:{a:.6,e:.3,d:430,x:0,y:95,z:0},tags:$('jtags'),fit:1.3});root=KIT.G();V.S.add(root);}
function show(design,demo,note=''){const p=DS0.ready(design)&&!DS0.why(design)&&(SK.set(design),SK.side(DS0.P(design),TH)),q=p?design:DS0.FULL;if(!p)SK.set(q);pos=p||SK.side(DS0.P(q),TH);d=q;if(!p)SK.set(design);$('jdemo').textContent=demo||!p?'尺寸還沒決定，或現在走不動，先用範例。':note;try{init();}catch(e){console.error(e);}need=true;panel();build();go(id?view==='all'?'diag':view:'all');}
$('jside').onclick=e=>{const b=e.target.closest('button');if(b){s=+b.dataset.v;need=true;panel();build();go(view);if(id)start();}};
$('jmap').onclick=e=>{const g=e.target.closest('.jd');if(g)pick(g.dataset.k);};$('jmap').onkeydown=e=>{const g=e.target.closest('.jd');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const k=g.dataset.k;pick(k);$('jmap').querySelector(`[data-k="${k}"]`)?.focus();}};
$('j-play').onclick=start;$('j-open').onclick=()=>{T=0;play=false;};$('j-all').onclick=()=>pick('');for(const b of $('jcam').querySelectorAll('[data-v]'))b.onclick=()=>go(b.dataset.v);
$('j-ex').oninput=e=>{play=false;T=(100-e.target.value)/100*n;};
const frame=dt=>{if(!V)return;if(play){if(hold>0)hold-=dt;else T+=dt*.8;if(T>=n){T=n;play=false;}}if(id)place();V.render(dt,to,tags);};
return{items,IDS,show,frame,pick,side:v=>{s=v;pick(id,true);},state:()=>({id,s,T,n,view,z:ps.map(q=>q.g.position.z)}),seek:t=>{T=t;play=false;}};})();
if(typeof module!=='undefined')module.exports=JOINT;
