// 六足機構的計算：單位 mm，x 向前、y 向上，原點在馬達軸
const Mech={
STD:{r:12,L:69,a:45,b:70,e:68},FX:70,C:45,G:83.2,HALF:50,/* 重心在馬達軸的前面多少、右邊多少 */CX:0,CZ:0,
hit(A,ra,B,rb){const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy);if(d>ra+rb||d<Math.abs(ra-rb)||!d)return null;const u=(ra*ra-rb*rb+d*d)/(2*d),h=Math.sqrt(Math.max(0,ra*ra-u*u));return[A[0]+(dx*u-dy*h)/d,A[1]+(dy*u+dx*h)/d];},
side(p,t){const P=[p.r*Math.cos(t),p.r*Math.sin(t)],F=[Mech.FX,0],R=[-Mech.FX,0],tf=Mech.hit(P,p.L,F,p.a),L2=p.L2??p.L,a2=p.a2??p.a,b2=p.b2??p.b,/* 沒有另外給後腳尺寸時，和前腳相同 */tr=Mech.hit(R,a2,P,L2),tm=Mech.hit(R,Mech.G,P,Mech.C);if(!tf||!tr||!tm)return null;
const ext=(o,q,n,m)=>[o[0]-(q[0]-o[0])*m/n,o[1]-(q[1]-o[1])*m/n];return{P,F,R,tf,tr,tm,ff:ext(F,tf,p.a,p.b),fr:ext(R,tr,a2,b2),fm:ext(P,tm,Mech.C,p.e)};},
turns(p){for(let i=0;i<360;i++)if(!Mech.side(p,i*Math.PI/180))return false;return true;},
// 六隻腳 [x,側向z,高度y]：0-2 左前中後，3-5 右前中後
feet(l,r){return[[l.ff[0],-Mech.HALF,l.ff[1]],[l.fm[0],-Mech.HALF,l.fm[1]],[l.fr[0],-Mech.HALF,l.fr[1]],[r.ff[0],Mech.HALF,r.ff[1]],[r.fm[0],Mech.HALF,r.fm[1]],[r.fr[0],Mech.HALF,r.fr[1]]];},
// 靜力支撐：找出托住重心的三個點（前六個是腳，後面可以接機身的角），地面在機身座標為 y=k0+k1x+k2z
support(q){const cx=Mech.CX,cz=Mech.CZ,/* 先把重心當成原點來找，最後再換回馬達軸 */f=cx||cz?q.map(p=>[p[0]-cx,p[1]-cz,p[2]]):q,s=Mech.rest(f);return s&&{...s,/* 重心下方的地面高度 */kc:s.k0,k0:s.k0-s.k1*cx-s.k2*cz};},
rest(f){/* 三點快排成一線時會算出很斜的假地面，所以還要確認其他點都沒有陷進去 */let best=null,any=null;const N=f.length;for(let i=0;i<N-2;i++)for(let j=i+1;j<N-1;j++)for(let k=j+1;k<N;k++){const A=f[i],B=f[j],C=f[k],D=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(D)<1)continue;
const w1=(-A[0]*(C[1]-A[1])+(C[0]-A[0])*A[1])/D,w2=(-(B[0]-A[0])*A[1]+A[0]*(B[1]-A[1]))/D,w0=1-w1-w2;if(w0<-1e-6||w1<-1e-6||w2<-1e-6)continue;
const k0=w0*A[2]+w1*B[2]+w2*C[2];if(best&&k0>=best.k0)continue;const p=(B[2]-A[2]),q=(C[2]-A[2]),k1=(p*(C[1]-A[1])-q*(B[1]-A[1]))/D,k2=((B[0]-A[0])*q-(C[0]-A[0])*p)/D;const s={k0,k1,k2,ids:[i,j,k],w:[w0,w1,w2]};if(f.every(p=>p[2]-k0-k1*p[0]-k2*p[1]>-1e-4))best=s;else if(!any||k0<any.k0)any=s;}return best||any;},
// 著地腳不打滑時，機身這一小步的位移（最小平方）
move(f0,f1,s){let W=0,mx=0,mz=0,dx=0,dz=0;s.ids.forEach((i,n)=>{const w=s.w[n]+.02;W+=w;mx+=w*f0[i][0];mz+=w*f0[i][1];dx+=w*(f0[i][0]-f1[i][0]);dz+=w*(f0[i][1]-f1[i][1]);});mx/=W;mz/=W;dx/=W;dz/=W;let num=0,den=1e-9;
s.ids.forEach((i,n)=>{const w=s.w[n]+.02,x=f0[i][0]-mx,z=f0[i][1]-mz,u=f0[i][0]-f1[i][0]-dx,v=f0[i][1]-f1[i][1]-dz;num+=w*(z*u-x*v);den+=w*(x*x+z*z);});const o=num/den;let slip=0;
const tx=dx-o*mz,tz=dz+o*mx;s.ids.forEach((i,n)=>{slip+=s.w[n]*Math.hypot(f0[i][0]-f1[i][0]-tx-o*f0[i][1],f0[i][1]-f1[i][1]-tz+o*f0[i][0]);});return{x:tx,z:tz,o,slip};},
// 轉一圈的表現
rate(p,phase=Math.PI,sl=1,sr=1){if(!Mech.turns(p))return null;const N=360;let x=0,z=0,h=0,slip=0,lo=1e9,hi=-1e9,pit=0,lift=[1e9,-1e9];for(let i=0;i<N;i++){const t=-i*2*Math.PI/N,d=-2*Math.PI/N,g=q=>Mech.feet(Mech.side(p,q*sl),Mech.side(p,q*sr+phase)),f0=g(t),f1=g(t+d),s=Mech.support(f0);if(!s)return null;const m=Mech.move(f0,f1,s);
x+=m.x*Math.cos(h)+m.z*Math.sin(h);z+=-m.x*Math.sin(h)+m.z*Math.cos(h);h+=m.o;slip+=m.slip;lo=Math.min(lo,-s.k0);hi=Math.max(hi,-s.k0);pit=Math.max(pit,Math.atan(Math.hypot(s.k1,s.k2)));lift=[Math.min(lift[0],f0[1][2]),Math.max(lift[1],f0[1][2])];}
return{x,z,turn:h*180/Math.PI,slip,bob:hi-lo,tilt:pit*180/Math.PI,lift:lift[1]-lift[0]};}
};
if(typeof module!=='undefined')module.exports=Mech;
