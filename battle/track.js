// 辨識標籤 → 賽道座標（cm）
const TRACK=(()=>{const F=FIELD,CORNERS=[{id:20,x:6,y:6},{id:21,x:354,y:6},{id:22,x:354,y:234},{id:23,x:6,y:234}],SIZE=10,TAGH=13.4;
const solve=(A,b)=>{const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];if(Math.abs(A[i][i])<1e-12)return null;for(let r=i+1;r<n;r++){const k=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=k*A[i][c];b[r]-=k*b[i];}}const x=Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];}return x;};
// 最小平方單應矩陣：把 p 對應到 q
const fit=(p,q)=>{const A=Array.from({length:8},()=>Array(8).fill(0)),b=Array(8).fill(0),add=(r,v)=>{for(let i=0;i<8;i++){b[i]+=r[i]*v;for(let j=0;j<8;j++)A[i][j]+=r[i]*r[j];}};p.forEach(([x,y],i)=>{const[u,v]=q[i];add([x,y,1,0,0,0,-u*x,-u*y],u);add([0,0,0,x,y,1,-v*x,-v*y],v);});const h=solve(A,b);return h&&[...h,1];};
const app=(h,x,y)=>{const w=h[6]*x+h[7]*y+h[8];return[(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w];};
const inv=m=>{const[a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=a*A+b*B+c*C;return[A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,C,b*g-a*h,a*e-b*d].map(v=>v/D);};
// 由單應矩陣推攝影機位置，用來修正標籤離地造成的偏移
const pose=(H,f0)=>{let best=null;for(let k=-30;k<=30;k++){const f=f0*Math.exp(k*.02),a=[H[0]/f,H[3]/f,H[6]],b=[H[1]/f,H[4]/f,H[7]],t=[H[2]/f,H[5]/f,H[8]],n=v=>Math.hypot(...v),na=n(a),nb=n(b),dt=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(na*nb),c=dt*dt+(na/nb-1)**2+2e-4*(k*.02)**2;if(!best||c<best.c)best={c,f,a,b,t,s:2/(na+nb)};}
const s=best.t[2]<0?-best.s:best.s,r1=best.a.map(v=>v*s),r2=best.b.map(v=>v*s),t=best.t.map(v=>v*s),r3=[r1[1]*r2[2]-r1[2]*r2[1],r1[2]*r2[0]-r1[0]*r2[2],r1[0]*r2[1]-r1[1]*r2[0]],d=(u,v)=>-(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]);return{x:d(r1,t),y:d(r2,t),z:Math.abs(d(r3,t)),f:best.f};};
class Tracker{constructor(fov=70){this.det=new AR.Detector({dictionaryName:'ARUCO_MIP_36h12',maxHammingDistance:5});this.fov=fov;this.H=null;this.cam=null;this.found={};this.jump={};this.cand={};}
// 回傳 [{id,x,y,h,px:[u,v]}]
run(img){const w=img.width,h=img.height,ms=this.det.detectImage(w,h,img.data),c=[w/2,h/2];this.raw=ms;for(const q of CORNERS){const m=ms.find(k=>k.id===q.id);if(m){const p=m.corners.map(v=>[v.x,v.y]),o=this.found[q.id],near=(a,b)=>Math.hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])<w*.01;
if(!o)this.found[q.id]=p;else if(near(o,p)){this.jump[q.id]=0;this.found[q.id]=o.map((v,i)=>[v[0]*.8+p[i][0]*.2,v[1]*.8+p[i][1]*.2]);}
/* 突然跳走可能是認錯，要在同一個新位置累計 8 張才採用 */else{const c=this.cand[q.id];this.jump[q.id]=c&&near(c,p)?(this.jump[q.id]||0)+1:1;this.cand[q.id]=p;if(this.jump[q.id]>=8){this.jump[q.id]=0;this.found[q.id]=p;}}}}
if(CORNERS.every(q=>this.found[q.id])){const P=[],Q=[],s=SIZE/2,o=[[-s,s],[s,s],[s,-s],[-s,-s]];for(const q of CORNERS)this.found[q.id].forEach((v,i)=>{P.push([(q.x+o[i][0]-180)/180,(q.y+o[i][1]-120)/180]);Q.push([(v[0]-c[0])/w,(v[1]-c[1])/w]);});const g=fit(P,Q);if(g){const N=[g[0]/180,g[1]/180,g[2]-g[0]-g[1]*120/180,g[3]/180,g[4]/180,g[5]-g[3]-g[4]*120/180,g[6]/180,g[7]/180,g[8]-g[6]-g[7]*120/180];this.H=N;this.I=inv(N);this.cam=pose(N,.5/Math.tan(this.fov*Math.PI/360));}}
if(!this.H)return[];const C=this.cam,gnd=v=>app(this.I,(v[0]-c[0])/w,(v[1]-c[1])/w),out=[];for(const m of ms){if(m.id<1||m.id>12)continue;const p=m.corners.map(v=>[v.x,v.y]),dg=(a,b,k,d)=>{const x1=a[0],y1=a[1],x2=b[0],y2=b[1],x3=k[0],y3=k[1],x4=d[0],y4=d[1],D=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4),A=x1*y2-y1*x2,B=x3*y4-y3*x4;return[(A*(x3-x4)-(x1-x2)*B)/D,(A*(y3-y4)-(y1-y2)*B)/D];},mid=dg(p[0],p[2],p[1],p[3]),g=gnd(mid);let q=g;for(let i=0;i<3;i++){const k=(C.z-TAGH-F.height(q[0],q[1]))/C.z;q=[C.x+(g[0]-C.x)*k,C.y+(g[1]-C.y)*k];}
const G=p.map(gnd),fx=G[0][0]+G[1][0]-G[2][0]-G[3][0],fy=G[0][1]+G[1][1]-G[2][1]-G[3][1];out.push({id:m.id,x:q[0],y:q[1],h:Math.atan2(fy,fx),px:mid,corners:p});}return out;}
toPx(x,y,w,h){if(!this.H)return null;const q=app(this.H,x,y);return[q[0]*w+w/2,q[1]*w+h/2];}}
return{Tracker,CORNERS,SIZE,TAGH};})();
