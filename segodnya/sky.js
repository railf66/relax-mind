// Луна и Солнце для Ташкента. Формулы: Ж. Меёс, «Астрономические алгоритмы» (сокращённые ряды).
// Всё считается в браузере. t — обычное время JavaScript (мс, UTC).
const SKY=(()=>{
const LAT=41.2995,LON=69.2401,TZ=5*36e5,DAY=864e5,R=Math.PI/180;
const sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),mod=(x,m=360)=>((x%m)+m)%m;
const wrap=x=>mod(x+180)-180;
const cent=t=>((t+69e3)/DAY+2440587.5-2451545)/36525; // 69 с — разница земного и всемирного времени
function sun(t){
 const T=cent(t),M=357.52911+35999.05029*T;
 const C=(1.914602-.004817*T)*sin(M)+(.019993-.000101*T)*sin(2*M)+.000289*sin(3*M);
 return mod(280.46646+36000.76983*T+C-.00569-.00478*sin(125.04-1934.136*T));
}
// [D, M, M', F, коэффициент в миллионных долях градуса]
const ML=[[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665]];
const MB=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200]];
function moon(t){
 const T=cent(t),D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,N=134.9633964+477198.8675055*T,F=93.272095+483202.0175233*T;
 const sum=a=>a.reduce((s,r)=>s+r[4]*sin(r[0]*D+r[1]*M+r[2]*N+r[3]*F),0)/1e6;
 return {lon:mod(218.3164477+481267.88123421*T+sum(ML)-.00478*sin(125.04-1934.136*T)),lat:sum(MB),
  par:.9507+.0518*cos(N)+.0095*cos(2*D-N)+.0078*cos(2*D)+.0028*cos(2*N)};
}
const elong=t=>mod(moon(t).lon-sun(t));
function alt(t,lon,lat){ // высота над горизонтом в Ташкенте
 const T=cent(t),e=23.4393-.013*T;
 const ra=Math.atan2(sin(lon)*cos(e)-Math.tan(lat*R)*sin(e),cos(lon))/R,dec=Math.asin(sin(lat)*cos(e)+cos(lat)*sin(e)*sin(lon))/R;
 const H=280.46061837+360.98564736629*(t/DAY+2440587.5-2451545)+LON-ra;
 return Math.asin(sin(LAT)*sin(dec)+cos(LAT)*cos(dec)*cos(H))/R;
}
const sunAlt=t=>alt(t,sun(t),0)+.833;
const moonAlt=t=>{const m=moon(t);return alt(t,m.lon,m.lat)-(.7275*m.par-.5667)};
function root(f,a,b){let fa=f(a);for(let i=0;i<30;i++){const c=(a+b)/2,fc=f(c);if((fa<0)===(fc<0)){a=c;fa=fc}else b=c}return (a+b)/2}
// моменты смены знака f с минуса на плюс (up) или наоборот
function cross(f,a,b,step,up){const r=[];let p=f(a);for(let t=a;t<b;){const n=Math.min(t+step,b),q=f(n);if(up?(p<0&&q>=0):(p>=0&&q<0))r.push(root(f,t,n));t=n;p=q}return r}
const midnight=t=>Math.floor((t+TZ)/DAY)*DAY-TZ; // начало суток в Ташкенте
// ближайший момент фазы ph (0, 90, 180, 270) после t или до t
function phase(ph,t,dir=1){const f=x=>wrap(elong(x)-ph);for(let i=0;i<32;i++){const a=dir>0?t+i*DAY:t-(i+1)*DAY,u=f(a),v=f(a+DAY);if(u<0&&v>=0&&v-u<90)return root(f,a,a+DAY)}}
const PH=[0,90,180,270];
function lunarDay(t){ // 1-й день от новолуния, дальше — от каждого восхода Луны
 const n=phase(0,t,-1),r=cross(moonAlt,n,t,12e5,true);
 return {n:1+r.length,from:r.length?r[r.length-1]:n,to:Math.min(cross(moonAlt,t+1e3,t+1.2*DAY,12e5,true)[0]||1/0,phase(0,t,1))};
}
function sunIn(t){const l=sun(t),i=Math.floor(l/30),f=x=>wrap(sun(x)-(i+1)*30);
 let a=t;while(f(a+DAY)<0)a+=DAY;const g=x=>wrap(sun(x)-i*30);let b=t;while(g(b-DAY)>=0)b-=DAY;
 return {i,from:root(g,b-DAY,b),to:root(f,a,a+DAY)}}
function day(t){
 const a=midnight(t),b=a+DAY,e=elong(t);
 const ev=PH.find(p=>{const x=phase(p,a);return x&&x<b});
 return {t,a,e,lit:(1-cos(e))/2,exact:ev,exactAt:ev===undefined?null:phase(ev,a),ld:lunarDay(t),sign:Math.floor(moon(t).lon/30),
  mrise:cross(moonAlt,a,b,12e5,true)[0],mset:cross(moonAlt,a,b,12e5,false)[0],
  rise:cross(sunAlt,a,b,18e5,true)[0],set:cross(sunAlt,a,b,18e5,false)[0],sun:sunIn(t),
  full:phase(180,t),fresh:phase(0,t),yday:cross(sunAlt,a-DAY,a,18e5,false)[0]-cross(sunAlt,a-DAY,a,18e5,true)[0]};
}
return {day,midnight,next:phase,TZ,DAY,sun,moon,elong};
})();
if(typeof module!=='undefined')module.exports=SKY;
