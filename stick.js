// 仿生六足：尺寸 mm、力 N、應力 MPa
const SK=(()=>{const M=typeof Mech!=='undefined'?Mech:require('./mech.js');const DS0=typeof DS!=='undefined'?DS:require('./design.js');
// 目前的設計。set() 之後，下面的計算都用新的機體尺寸、重量與電壓
let D=DS0.blank(),VF=1;const set=d=>{D=d;M.FX=d.FX;M.HALF=d.W/2+11;const q=DS0.legS(d);ST.w=q.w;ST.t=q.t;const b=DS0.bat(d);VF=((b?b.v:7.4)-2)/5.4;};
const ST={w:10,t:2,d:3.2,rho:.00065,E:10000,mor:60};
const side=(p,t)=>{M.C=p.C;M.G=p.G;return M.side(p,t);};
const feet=(pl,pr,a,b)=>{const l=side(pl,a),r=side(pr,b);return l&&r?M.feet(l,r):null;};
const mass=(n,load)=>DS0.weigh(D).reduce((s,q)=>s+q[1],0)+DS0.wood(D,n)*ST.rho+load;
// 走一圈：步幅、傾斜、每隻腳最大受力、曲柄扭矩
function cycle(pl,pr,n,load){const W=mass(n,load)/1000*9.81,N=240,d=-2*Math.PI/N;let x=0,z=0,h=0,slip=0,tilt=0,lo=1e9,hi=-1e9,tq=0;const leg=[0,0,0,0,0,0],inp=[0,0,0,0,0,0];
for(let i=0;i<N;i++){const t=i*d,f0=feet(pl,pr,t,t+Math.PI),f1=feet(pl,pr,t+d,t+d+Math.PI);if(!f0||!f1)return null;const s=M.support(f0),s1=M.support(f1);if(!s||!s1)return null;const m=M.move(f0,f1,s);
x+=m.x*Math.cos(h)+m.z*Math.sin(h);z+=-m.x*Math.sin(h)+m.z*Math.cos(h);h+=m.o;slip+=m.slip;tilt=Math.max(tilt,Math.atan(Math.hypot(s.k1,s.k2)));lo=Math.min(lo,-s.k0);hi=Math.max(hi,-s.k0);
tq=Math.max(tq,W*Math.max(0,s.k0-s1.k0)/-d+.5*W*m.slip/-d);
s.ids.forEach((k,j)=>{const F=s.w[j]*W*1.5,px=[M.FX,0,-M.FX][k%3];leg[k]=Math.max(leg[k],.5*F*Math.abs(f0[k][2]));if(k%3!==1)inp[k]=Math.max(inp[k],F*Math.abs(f0[k][0]-px)+.5*F*Math.abs(f0[k][2]));});}
const T=ST.t*n,Zs=(ST.w-ST.d)*T*T/6,Zi=T*(ST.w**3-ST.d**3)/(6*ST.w),I=ST.w*T**3/12;let worst=0;leg.forEach((v,i)=>{if(v>leg[worst])worst=i;});
const lev=worst%3===1?pl.e:pl.b,Fs=leg[worst]/lev,sig=leg[worst]/Zs,sin=Math.max(...inp)/Zi;
return{x,turn:h,slip,tilt:tilt*180/Math.PI,bob:hi-lo,W,sf:ST.mor/sig,sfIn:ST.mor/sin,sag:Fs*lev**3/(3*ST.E*I),worst,tq:tq/.5/2,use:tq/.5/2/(80*VF),low:lo};}
// 中腳和前後腳是同一平面，算最小縫隙
const pd=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);};
const gap=p=>{let g=99;for(let i=0;i<360;i+=5){const s=side(p,i*Math.PI/180);if(!s)return-9;for(const[a,b]of[[s.tf,s.ff],[s.tr,s.fr]]){const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);if(cr(a,b,s.tm)*cr(a,b,s.fm)<0&&cr(s.tm,s.fm,a)*cr(s.tm,s.fm,b)<0)return-9;g=Math.min(g,pd(a,s.tm,s.fm),pd(b,s.tm,s.fm),pd(s.tm,a,b),pd(s.fm,a,b));}}return g-ST.w;};
return{gap,set,vf:()=>VF,M,ST,side,feet,mass,cycle};})();
if(typeof module!=='undefined')module.exports=SK;
