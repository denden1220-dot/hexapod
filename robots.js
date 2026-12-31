// 通識頁的立體模型：三類機器人、控制板、電池接法。零件與材質沿用 kit.js，單位 mm。每個函式回傳一個 Group，userData.tick(t) 做動作
const ROBOTS=(()=>{const K=KIT;let T,M;const{box,cyl,G,std,mesh}=K,init=()=>{K.init();T=K.T;M=K.MAT;};
const at=(g,x,y,z)=>{g.position.set(x,y,z);return g;};
const cap=(r,l,m)=>mesh(new T.CapsuleGeometry(r,l,8,24),m);
/* 工業：六軸手臂＋輸送帶 */
function arm(){const O=std('#e8772e',.42),D=M.dark,g=G();
 g.add(cyl(30,8,D,0,4,0,'y',48),cyl(22,16,O,0,16,0,'y',48));
 const tur=at(G(cyl(20,14,O,0,7,0,'y',48),box(14,34,26,O,-11,28,0,4),box(14,34,26,O,11,28,0,4),cyl(11,40,D,0,38,0,'x',36)),0,24,0);g.add(tur);
 const up=at(G(box(13,82,20,O,0,36,0,5),cyl(12,18,O,0,0,0,'x',36),cyl(11,26,D,0,74,0,'x',36)),0,38,0);tur.add(up);
 const fo=at(G(box(16,22,30,O,0,4,2,5),cyl(8.5,62,O,0,6,42,'z',32),cyl(9.6,5,D,0,6,70,'z',32)),0,74,0);up.add(fo);
 const wr=at(G(cyl(7,20,D,0,0,0,'x',28),box(9,16,11,O,0,-9,0,2),cyl(6,5,M.steel,0,-19,0,'y',28)),0,6,82);fo.add(wr);
 const grip=G(box(26,5,10,D,0,-24,0,1),box(3,17,8,M.steel,-11,-34,0,.6),box(3,17,8,M.steel,11,-34,0,.6));wr.add(grip);
 const wood=box(19,17,19,std('#c99a5b',.7),0,-39,0,1);wr.add(wood);
 const belt=at(G(box(46,7,200,std('#3a4245',.8),0,24,0,2),box(3,12,200,M.steel,-25,24,0,.6),box(3,12,200,M.steel,25,24,0,.6)),0,0,88);belt.rotation.y=Math.PI/2;for(const x of[-22,22])for(const z of[-80,80])belt.add(box(5,19,5,M.steel,x,9,z,.6));
 const a=box(19,17,19,std('#c99a5b',.7),-66,36,88,1),b=box(19,17,19,std('#c99a5b',.7),66,36,88,1);g.add(belt,a,b);
 g.userData.tick=t=>{const s=Math.sin(t*.8);tur.rotation.y=s*.28;up.rotation.x=.18+Math.cos(t*.8)*.04;fo.rotation.x=.2;wr.rotation.x=-(up.rotation.x+fo.rotation.x);};g.userData.tick(0);return g;}
/* 服務：送餐機器人 */
function serve(){const W=std('#f2f4f3',.32),A=std('#1f7a66',.4),D=M.dark,g=G();
 g.add(at(mesh(new T.CylinderGeometry(33,36,22,56),W),0,16,0),cyl(36.6,4,A,0,8,0,'y',56));
 for(const x of[-22,22])g.add(cyl(7,8,D,x,7,0,'x',28));
 for(const x of[-27,27])g.add(box(6,112,20,W,x,80,-10,2.6));
 for(const y of[44,76,108])g.add(box(58,4,46,W,0,y,4,1.8),box(52,1.4,40,std('#cfd8d5',.7),0,y+2.6,4,.6));
 const plate=(x,y,z,c)=>g.add(at(mesh(new T.CylinderGeometry(13,8,4,40),W),x,y+5,z),at(mesh(new T.SphereGeometry(8.5,28,16,0,Math.PI*2,0,Math.PI/2),std(c,.75)),x,y+6.4,z));
 plate(-11,46.6,6,'#d9882b');plate(12,78.6,8,'#4f9a52');plate(-9,78.6,2,'#c65a3a');g.add(cyl(6,15,std('#7fb8d6',.2),13,118,4,'y',30),cyl(6,15,std('#e9c46a',.2),-10,118,8,'y',30));
 const head=at(G(box(60,34,12,W,0,0,0,7),box(52,26,1.6,std('#10201d',.25),0,0,6.4,5)),0,150,-6);head.rotation.x=-.12;const e=new T.MeshBasicMaterial({color:'#6ff0cf'});for(const x of[-11,11]){const q=cap(3.2,4,e);q.position.set(x,2,7.6);q.castShadow=false;head.add(q);}const sm=new T.Mesh(new T.TorusGeometry(6,.9,10,24,Math.PI),e);sm.position.set(0,-4,7.4);sm.rotation.z=Math.PI;head.add(sm);g.add(head);
 g.userData.tick=t=>{g.position.z=Math.sin(t*.6)*8;head.rotation.y=Math.sin(t*.9)*.12;};return g;}
/* 教育：避障小車，板子與麵包板用班上同一套模型 */
function car(){const g=G(),P=std('#2f8fb3',.4);g.add(box(84,4,128,P,0,30,0,1.6));
 const w=[];for(const x of[-54,54])for(const z of[-40,40]){const q=at(G(cyl(20,14,M.blk,0,0,0,'x',44),cyl(13,14.6,M.yel,0,0,0,'x',32),cyl(4,15.4,M.wht,0,0,0,'x',20)),x,20,z);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;q.add(cyl(2.6,15,M.blk,0,Math.cos(a)*8.6,Math.sin(a)*8.6,'x',14));}g.add(q);w.push(q);g.add(box(20,16,34,M.yel,x*.62,20,z,2));}
 for(const x of[-32,32])for(const z of[-26,40])g.add(cyl(2,22,M.brass,x,43,z,'y',12));g.add(box(84,3,92,P,0,55,8,1.4));
 const e=K.esp();e.rotation.y=Math.PI/2;at(e,-18,56.5,6);const b=K.bb();b.rotation.y=Math.PI/2;at(b,20,56.5,6);g.add(e,b);
 const us=at(G(box(48,22,3,M.blue,0,0,0,.6)),0,46,66);for(const x of[-13,13])us.add(cyl(8.4,13,M.steel,x,0,7,'z',36),cyl(6.6,13.4,M.blk,x,0,7,'z',32));g.add(us,box(20,16,3,M.dark,0,35,63,.5));
 g.add(K.wire([[-18,62,20],[-10,76,34],[8,70,24],[20,66,14]],'#c8382c',1),K.wire([[-26,62,10],[-8,82,16],[10,76,6],[22,66,0]],'#3c9a55',1),K.wire([[-6,50,62],[-14,70,56],[-20,72,40],[-18,62,26]],'#e08a1e',1));
 g.userData.tick=t=>{for(const q of w)q.rotation.x=t*1.4;};return g;}
/* 控制板：同一比例。ESP32 用班上的模型，另外兩塊是簡化模型，只畫看得出差別的零件 */
const pins=(g,x0,n,z,y,h=8.5)=>g.add(box(n*2.54,h,2.6,M.blk,x0+(n-1)*1.27,y+h/2,z,.2));
function uno(){const y=5,g=G(box(68.6,1.6,53.4,std('#17798f',.5),0,y+.8,0,.6),K.label(68.6,53.4,0,y+1.7,0,'#17798f',t=>{t('Arduino Uno R3',40,20,5,0,'#fff',900);t('DIGITAL',40,7.5,2.4);t('POWER',32,46,2.4);t('ANALOG IN',55,46,2.4);}));
g.add(box(16,11,12,M.steel,-32.5,y+7,-11,.6),box(14,11,9,M.blk,-29,y+7,19,1),cyl(3.2,3,M.brass,-36.4,y+7,19,'x'));pins(g,-13,10,-24,y+1.6);pins(g,14.4,8,-24,y+1.6);pins(g,-5,8,24,y+1.6);pins(g,18,6,24,y+1.6);
g.add(box(35,4,8,M.dark,11,y+4.4,9,.6),box(8,1.6,8,M.dark,-13,y+2.4,-8,.4),cyl(3.2,5,M.steel,-16,y+4,9,'y'),cyl(3.2,5,M.steel,-16,y+4,17,'y'),box(6,3.6,6,M.steel,-30,y+3.4,-22,.5),cyl(1.6,1.6,M.red,-30,y+5.6,-22,'y'));for(let i=0;i<14;i++)for(const z of[4.2,13.8])g.add(box(.7,2.4,1.6,M.steel,-5.5+i*2.54,y+2.9,z,.1));
for(const x of[-31,31])for(const z of[-24,24])g.add(cyl(2,y,M.wht,x,y/2,z,'y'));return g;}
function pi(){const y=5,g=G(box(85,1.6,56,std('#1f7a4a',.5),0,y+.8,0,.8),K.label(85,56,0,y+1.7,0,'#1f7a4a',t=>{t('Raspberry Pi',30,42,5,0,'#fff',900);t('GPIO',37,9.4,2.4);}));
g.add(box(51,8.5,5.2,M.blk,-10,y+5.8,-24,.3));for(let i=0;i<20;i++)for(const z of[-25.3,-22.7])g.add(box(.7,4,.7,M.brass,-34.2+i*2.54,y+11,z,.1));
g.add(box(15,2.6,15,M.steel,-13,y+3,-4,.5),box(11,1.4,14,M.dark,5,y+2.4,-4,.3),box(9,1.2,9,M.dark,20,y+2.2,8,.3));for(const z of[-17,1]){g.add(box(17.5,16,14,M.steel,36,y+9.6,z,.6));for(const h of[6,13])g.add(box(1,4.6,11.6,M.blue,44.7,y+h,z,.1));}
g.add(box(21,13.5,16,M.steel,34,y+8.4,19.6,.6),box(1,9.6,11.6,M.blk,44.6,y+8,19.6,.1),box(9,3.2,7.4,M.steel,-31.4,y+3.2,25,.5),box(6.6,3.4,7.6,M.steel,-17,y+3.2,25,.4),box(6.6,3.4,7.6,M.steel,-3.6,y+3.2,25,.4));
for(const x of[-38,20])for(const z of[-24,24])g.add(cyl(2.2,y,M.wht,x,y/2,z,'y'));return g;}
/* 18650 的三種接法：one 一顆、ser 兩顆串聯、par 兩顆並聯。紅線是正極，黑線是負極，亮銅片把電池接在一起 */
function cells(k){const g=G(),C='#c8382c',B='#2b3032',cell=(x,z)=>G(cyl(9,63,M.cell,x,12,z,'x',40),cyl(9.05,3,std('#e7e9e6',.5),x+28,12,z,'x',40),cyl(3.4,2.4,M.steel,x+32.6,12,z,'x'),cyl(8.2,1,M.steel,x-31.8,12,z,'x',36)),sign=(t,x,z,c)=>{const l=K.label(12,12,x,.3,z,c,q=>q(t,6,6.4,10,0,'#fff',900));l.castShadow=false;return l;};
const lead=(x0,z0,x1,c)=>{const e=Math.sign(x1-x0);return K.wire([[x0,12,z0],[x0+e*8,12,z0],[x0+e*18,6,z0+10],[x1,2,z0+34],[x1,2,z0+52]],c,1.5);};
if(k==='par'){g.add(cell(0,-13),cell(0,13));for(const s of[-1,1])g.add(box(2,4,30,M.brass,s*34.4,12,0,.3));g.add(lead(35,13,62,C),lead(-35,13,-62,B),sign('＋',46,-13,C),sign('－',-46,-13,B));}
else if(k==='ser'){g.add(cell(-34.5,0),cell(34.5,0),lead(68,0,92,C),lead(-68,0,-92,B),sign('＋',82,-13,C),sign('－',-82,-13,B));g.add(box(3,8,8,M.brass,0,12,0,.6));}
else g.add(cell(0,0),lead(33.5,0,62,C),lead(-33.5,0,-62,B),sign('＋',47,-13,C),sign('－',-47,-13,B));return g;}
/* 仿生：救援機器狗，踩在瓦礫上。簡化造型，不是任何品牌的實際尺寸 */
function dog(){const g=G(),Y=std('#e8b21e',.42),D=M.dark,J=std('#2b3135',.5),W=std('#a9a49a',.95),W2=std('#8f8a80',.95),TAU=Math.PI*2;
 for(const[x,z,w,h,d,r,m]of[[-86,-34,60,16,44,.3,W],[-30,40,54,12,40,-.4,W2],[30,-38,50,18,38,.5,W],[84,30,62,14,46,-.2,W2],[4,2,40,7,30,.8,W],[-70,46,24,22,20,.9,W2],[96,-36,26,26,22,.2,W2],[52,62,20,9,18,.5,W],[-14,-66,30,10,20,.1,W2]]){const b=box(w,h,d,m,0,h/2,0,1.5);b.position.x=x;b.position.z=z;b.rotation.y=r;b.rotation.z=(r-.3)*.12;g.add(b);}
 for(const[x,z,r]of[[-100,6,.4],[70,-58,-.7]]){const b=cyl(1.6,60,M.steel,0,18,0,'x',10);b.position.x=x;b.position.z=z;b.rotation.y=r;b.rotation.z+=.35;g.add(b);}
 const bd=G();g.add(bd);bd.add(box(104,24,34,Y,0,0,0,7),box(90,6,35,D,0,-10,0,2),box(20,20,30,D,54,1,0,6),box(8,9,24,J,64,3,0,2),cyl(3.4,3,M.blue,66,4,-6,'x',20),cyl(3.4,3,M.blue,66,4,6,'x',20));
 /* 背上的攝影機與燈 */const hd=at(G(cyl(8,6,D,0,3,0,'y',28),box(16,13,18,J,2,13,0,3),cyl(4.6,5,M.blue,11,14,0,'x',24)),22,12,0);bd.add(hd);const lp=cyl(2.6,4,std('#e23b2e',.3),-30,15,0,'y',18);bd.add(lp);
 const L=[];for(const[x,z,p]of[[38,20,0],[38,-20,.5],[-38,20,.5],[-38,-20,0]]){const hip=at(G(cyl(10,11,J,0,0,0,'z',28)),x,-3,z+Math.sign(z)*4),th=G(box(13,40,9,Y,0,-18,0,4)),kn=at(G(cyl(6,10,J,0,0,0,'z',24),box(7,38,7,J,0,-19,0,3),mesh(new T.SphereGeometry(5,20,14),D)),0,-36,0);kn.children[2].position.y=-39;th.add(kn);hip.add(th);bd.add(hip);L.push([th,kn,p]);}
 g.userData.tick=t=>{const w=t*3.2;L.forEach(([a,b,p])=>{const u=w+p*TAU,s=Math.sin(u),c=Math.max(0,Math.cos(u));a.rotation.z=-.62+s*.2+c*.12;b.rotation.z=1.15+c*.42;});bd.position.y=72+Math.sin(w*2)*1.2;bd.rotation.x=Math.sin(w)*.02;hd.rotation.y=Math.sin(t*.9)*.7;};g.userData.tick(.6);return g;}
return{init,arm,serve,car,dog,uno,pi,cells,esp:()=>K.esp()};})();
/* 小張的立體圖：全部共用一個看不見的舞台，每張照好貼到自己的畫布，網頁才不會同時開太多 3D 畫面。
   拖曳或方向鍵可以轉；3D 開不起來時，換成預先拍好的同一張圖 */
const MINI=(()=>{let V=null,bad=false,cards=[],turn=0,clock=0;const W=640;
function stage(){if(V||bad)return V;try{if(!window.THREE)throw Error('沒有 three.js');SCENES.init();const e=document.createElement('div');e.style.cssText='position:fixed;left:-9999px;top:0;width:64px;height:48px';document.body.append(e);V=KIT.stage(e,{home:{a:0,e:.3,d:400},tags:e});}catch(x){bad=true;V=null;console.warn('通識立體圖開不起來，改用照片',x.message);}return V;}
/* make 回傳模型，view {a,e,d,x,y,z}，pic 是備用圖檔名 */
function card({name,make,view,pic,ratio=4/3,shot=null}){const c=document.createElement('canvas');c.width=W;c.height=Math.round(W/ratio);c.className='mini3';c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label',name+'的立體模型，拖曳或按方向鍵可以轉動');
const q={c,make,view:{...view},home:view,pic,shot,g:null,dirty:true,down:null};c.onpointerdown=e=>{q.down=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId);};c.onpointermove=e=>{if(!q.down)return;q.view.a-=(e.clientX-q.down[0])*.009;q.view.e=Math.min(1.45,Math.max(.05,q.view.e+(e.clientY-q.down[1])*.006));q.down=[e.clientX,e.clientY];q.dirty=true;};c.onpointerup=c.onpointercancel=()=>q.down=null;
c.onkeydown=e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!k)return;e.preventDefault();q.view.a+=k[0];q.view.e=Math.min(1.45,Math.max(.05,q.view.e+k[1]));q.dirty=true;};cards.push(q);
c.swap=(m,v)=>{q.make=m;if(q.g){KIT.dump(q.g);q.g=null;}if(v){q.view={...v};q.home=v;}q.dirty=true;};c.redraw=()=>q.dirty=true;/* 換視角、拿到目前的模型 */c.look=v=>{Object.assign(q.view,v);q.dirty=true;};c.model=()=>q.g;return c;}
/* 照相，再把零件的名稱寫在照片上。字的大小照畫布在網頁上的寬度換算 */
const names=(q,x,v)=>{const L=[];q.g.updateMatrixWorld(true);q.g.traverse(o=>{const t=o.userData.tag;if(t&&t[0]&&!o.userData.hide)L.push([t,o.getWorldPosition(new KIT.T.Vector3())]);});const w=q.c.width,h=q.c.height,p=V.snap(x,w,h,v,[v.x||0,v.y||0,v.z||0],L.map(l=>l[1])),k=Math.max(w/(q.c.clientWidth||w),h/(q.c.clientHeight||h)),f=Math.min(30,13.5*k),box=[];x.textAlign='center';x.textBaseline='middle';
L.map((l,i)=>[l[0],p[i]]).sort((a,b)=>a[1][1]-b[1][1]).forEach(([[t,c],[a,b]])=>{const one=t.length===1;x.font=`${one?900:700} ${one?f*1.05:f}px system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif`;const W2=one?f*.78:x.measureText(t).width/2+f*.5,H2=f*.78;let X=Math.min(w-W2-3,Math.max(W2+3,a)),Y=Math.min(h-H2-3,Math.max(H2+3,b));/* 名稱疊在一起時往下讓 */if(!one)for(let n=0;n<8;n++){const o=box.find(r=>Math.abs(r[0]-X)<r[2]+W2&&Math.abs(r[1]-Y)<r[3]+H2);if(!o)break;Y=o[1]+o[3]+H2+2;}if(!one)box.push([X,Y,W2,H2]);x.beginPath();x.roundRect(X-W2,Y-H2,W2*2,H2*2,one?H2:f*.32);x.fillStyle=c||(one?'#fff':'#1b2322');x.fill();if(one){x.lineWidth=2*k;x.strokeStyle='#1b2322';x.stroke();}x.fillStyle=one?'#1b2322':'#fff';x.fillText(t,X,Y+f*.05);});x.textAlign='start';x.textBaseline='alphabetic';};
const off=q=>{const i=document.createElement('img');i.src=`img/${typeof q.pic==='function'?q.pic():q.pic}.webp`;i.alt=q.c.getAttribute('aria-label').replace('，拖曳或按方向鍵可以轉動','');i.className='mini3';q.c.replaceWith(i);cards=cards.filter(x=>x!==q);const f=q.pic;if(typeof f==='function'){q.c.swap=()=>{i.src=`img/${f()}.webp`;};q.c.redraw=q.c.swap;}};
const c0=q=>q.c.onmake?.(q.g);function draw(q){const x=q.c.getContext('2d'),v=q.view;if(q.shot){if(q.shot(q.c,v)===false)return off(q);q.dirty=false;return;}
if(!stage())return off(q);try{if(!q.g){q.g=q.make();c0(q);}if(!KIT.calm)q.g.userData.tick?.(clock);V.S.add(q.g);names(q,x,v);q.dirty=false;}catch(e){console.error(e);return off(q);}finally{if(q.g)V.S.remove(q.g);}}
/* 一格最多照一張：會動的輪流照，不會動的照一次就好 */
function tick(dt){clock+=dt;const L=cards.filter(q=>q.c.isConnected&&q.c.offsetParent);if(!L.length||document.hidden)return;const m=L.filter(q=>q.dirty||!KIT.calm&&(q.shot?q.shot.live:!q.g||q.g.userData.tick));if(m.length)draw(m[turn++%m.length]);}
return{card,tick,all:()=>{for(const q of[...cards])if(q.c.offsetParent)draw(q);},state:()=>({on:!!V,bad,n:cards.length}),/* 產生備用圖：目前看得到的卡片與檔名 */shots:()=>cards.filter(q=>q.c.offsetParent).map(q=>{draw(q);return[typeof q.pic==='function'?q.pic():q.pic,q.c];})};})();
