// 仿生六足：尺寸 mm、力 N、應力 MPa
const SK=(()=>{const M=typeof Mech!=='undefined'?Mech:require('./mech.js');const DS0=typeof DS!=='undefined'?DS:require('./design.js');
// 目前的設計。set() 之後，下面的計算都用新的機體尺寸、重量與電壓
let D=DS0.blank(),VF=1;const set=d=>{D=d;M.FX=d.FX;M.HALF=d.W/2+11;const q=DS0.legS(d);ST.w=q.w;ST.t=q.t;const c=DS0.cg(d);M.CX=c.x;M.CZ=c.z;const b=DS0.bat(d);VF=((b?b.v:7.4)-2)/5.4;};
const ST={w:10,t:2,d:3.2,rho:.00065,E:10000,mor:60};
const side=(p,t)=>{M.C=p.C;M.G=p.G;return M.side(p,t);};
const feet=(pl,pr,a,b)=>{const l=side(pl,a),r=side(pr,b);return l&&r?M.feet(l,r):null;};
const mass=(n,load)=>DS0.weigh(D).reduce((s,q)=>s+q[1],0)+DS0.wood(D,n)*ST.rho+load;
/* 機身底部的四個角。腳撐不住時，機身往下掉，這幾個點會碰到地面 */const base=()=>{const d=DS0.eff(D);if(d.T==null)return[];const y=(d.at==='under'?Math.min(-11,24-DS0.bat(d).h):-11)+ST.w/2,x=d.T/2,z=d.W/2;return[[x,-z,y],[x,z,y],[-x,-z,y],[-x,z,y]];},pts=(pl,pr,a,b)=>{const f=feet(pl,pr,a,b);return f&&f.concat(base());};
// 走一圈：步幅、傾斜、每隻腳最大受力、曲柄扭矩
/* 機身碰地超過一圈的 0.5 % 才算拖地 */const DRAG=.005;
function cycle(pl,pr,n,load){const W=mass(n,load)/1000*9.81,N=240,d=-2*Math.PI/N;let x=0,z=0,h=0,slip=0,tilt=0,lo=1e9,top=1e9,hi=-1e9,tq=0,belly=0;const leg=[0,0,0,0,0,0],inp=[0,0,0,0,0,0];
for(let i=0;i<N;i++){const t=i*d,f0=pts(pl,pr,t,t+Math.PI),f1=pts(pl,pr,t+d,t+d+Math.PI);if(!f0||!f1)return null;const s=M.support(f0),s1=M.support(f1);if(!s||!s1)return null;const m=M.move(f0,f1,s);
x+=m.x*Math.cos(h)+m.z*Math.sin(h);z+=-m.x*Math.sin(h)+m.z*Math.cos(h);h+=m.o;slip+=m.slip;tilt=Math.max(tilt,Math.atan(Math.hypot(s.k1,s.k2)));lo=Math.min(lo,-s.k0);hi=Math.max(hi,-s.kc);top=Math.min(top,-s.kc);
tq=Math.max(tq,W*Math.max(0,s.kc-s1.kc)/-d+.5*W*m.slip/-d);
if(s.ids.some((k,j)=>k>5&&s.w[j]>1e-6))belly++;s.ids.forEach((k,j)=>{if(k>5)return;const F=s.w[j]*W*1.5,px=[M.FX,0,-M.FX][k%3];leg[k]=Math.max(leg[k],.5*F*Math.abs(f0[k][2]));if(k%3!==1)inp[k]=Math.max(inp[k],F*Math.abs(f0[k][0]-px)+.5*F*Math.abs(f0[k][2]));});}
const T=ST.t*n,Zs=(ST.w-ST.d)*T*T/6,Zi=T*(ST.w**3-ST.d**3)/(6*ST.w),I=ST.w*T**3/12;let worst=0;leg.forEach((v,i)=>{if(v>leg[worst])worst=i;});
const lev=[pl.b,pl.e,pl.b2??pl.b][worst%3],Fs=leg[worst]/lev,sig=leg[worst]/Zs,sin=Math.max(...inp)/Zi;
return{x,belly:belly/N,turn:h,slip,tilt:tilt*180/Math.PI,bob:hi-top,W,sf:ST.mor/sig,sfIn:ST.mor/sin,sag:Fs*lev**3/(3*ST.E*I),worst,tq:tq/.5/2,use:tq/.5/2/(80*VF),low:lo};}
// 中腳和前後腳是同一平面，算最小縫隙
const pd=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);};
const gap=p=>{let g=99;for(let i=0;i<360;i+=5){const s=side(p,i*Math.PI/180);if(!s)return-9;for(const[m0,m1,a,b]of[[s.tm,s.fm,s.tf,s.ff],[s.tm,s.fm,s.tr,s.fr],[s.tf,s.ff,s.tr,s.fr]]){const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);if(cr(a,b,m0)*cr(a,b,m1)<0&&cr(m0,m1,a)*cr(m0,m1,b)<0)return-9;g=Math.min(g,pd(a,m0,m1),pd(b,m0,m1),pd(m0,a,b),pd(m1,a,b));}}return g-ST.w;};
return{DRAG,gap,pts,base,set,vf:()=>VF,M,ST,side,feet,mass,cycle};})();
if(typeof module!=='undefined')module.exports=SK;
