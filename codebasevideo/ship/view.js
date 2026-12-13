import * as T from './vendor/three.module.min.js';
import {V,rad,sat,ease,position,pose,operate,timeAt,duration,fov,direction,speed,bank} from './flight.js';
import {model,setLight} from './hauler.js';
const $=s=>document.getElementById(s);
const canvas=$('film'),c=canvas.getContext('2d',{alpha:false});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(fov,16/9,.3,1850);
const engine=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:true});
const ship=model();scene.add(ship);
const args=new URLSearchParams(location.search),W=innerWidth<550?704:960,H=W*9/16;
canvas.width=W;canvas.height=H;engine.setSize(W,H,false);
const U=1600,D=900;
const PV=new T.Matrix4();
function xy(p){p=p.clone().applyMatrix4(PV);return [(p.x+1)*800,(1-p.y)*450,p.z]}
function path(points){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i])}
function fill(a,col){path(a);c.closePath();c.fillStyle=col;c.fill()}
function stroke(a,col,w){path(a);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function grad(x0,y0,x1,y1,cs){const g=c.createLinearGradient(x0,y0,x1,y1);for(let [k,v] of cs)g.addColorStop(k,v);return g}
function halo(x,y,r,color,strength,stretch=1,theta=0){
 if(r<.04||strength<=0)return;
 c.save();c.translate(x,y);c.rotate(theta);c.scale(stretch,1);c.globalAlpha*=Math.min(strength,1);
 let g=c.createRadialGradient(0,0,0,0,0,r);
 for(let [a,b] of [[0,1],[.13,.74],[.33,.34],[.67,.065],[1,0]])g.addColorStop(a,'rgba('+color+','+b+')');
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
let seed=134461;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rand=(a,b)=>a+(b-a)*rnd();
let stars=[];
for(let i=0;i<690;i++){
 let a=rand(-.9,1.35),b=rand(.025,.93),r=.31+1.36*(rnd()**5);stars.push([V(850*Math.sin(a),850*Math.tan(b),-850*Math.cos(a)),r,rnd(),i])
}
function sky(t){
 // Horizon is found by projecting the actual camera rotation, not by scrolling a texture.
 let [a,h]=xy(V(0,0,-1100)),[b,k]=xy(V(1000,0,-1100)),m=(k-h)/(b-a),y=h+m*(800-a);
 c.fillStyle=grad(800+1100*m,y-1100,800-85*m,y+85,[[0,'#060c23'],[.24,'#101f4f'],[.56,'#233d80'],[.78,'#3d61a5'],[.886,'#7298d2'],[.94,'#b1c8f4'],[1,'#8a9ddb']]);c.fillRect(0,0,U,D);
 const [lx,ly]=xy(V(-100,42,-520));
 c.globalCompositeOperation='screen';halo(lx,ly,364,'86,124,202',.41,2.25,Math.atan(m));
 for(let [p,r,a,id] of stars){
  let [x,y,z]=xy(p);if(x<0||x>U||y<0||y>D||z>1)continue;
  c.globalAlpha=(.53+.47*a)*ease(50,280,p.y)*(.93+.07*Math.sin(t*2.07+id));
  if(r>1.26)halo(x,y,r*6.7,'164,197,255',.45);
  c.fillStyle=a>.72?'#ffeacd':'#d5e7ff';
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  if(r>1.49){stroke([[x-r*2,y],[x+r*2,y]],'#a4cdfb',.78);stroke([[x,y-2.8*r],[x,y+2.8*r]],'#cfe2ff',.68)}
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
}
// Jagged ridges and stepped benches, all projected from world coordinates.
function noise(x){return Math.sin(x)*.44+Math.cos(2.2*x)*.26+Math.sin(4.8*x)*.15+Math.sin(9.7*x)*.08+Math.cos(22.3*x)*.05+Math.cos(54.5*x)*.02}
const ranges=[];
function range(dist,level,amp,phase,size,colors,n){
 let ridge=[];
 for(let i=0;i<=n;i++){
  const x=(-1.15+i*2.67/n)*dist,u=phase+size*x/dist;
  let h=level+amp*(noise(u)+rand(-.052,.052)),p=V(x,h,-dist);
  let valley=x+.039*dist*noise(phase+u*.39)+.023*dist*noise(u*1.33);
  let q=V(.72*x+.28*valley,h*.54+level*.46-amp*.22,-dist*.985);
  let r=V(valley,level-amp*.85+amp*.1*noise(u*1.8),-dist*.956);
  const s=V(valley-.039*dist,level-amp*1.23,-dist*.947);
  ridge.push({p,q,r,s,c:rnd(),u});
 }
 ranges.push({ridge,colors})
}
range(420,10,15,9,12,['#93afe2','#adc8f3','#d9e2ff','#b2bde9','#c8d5f8'],350);
range(185,1.6,5.55,3,15,['#687fc1','#879ad4','#ced5fd','#a3b4e5','#97a7da'],355);
range(98,-1.48,1.95,35,12,['#5269aa','#7084c0','#b0bdec','#8f9cd5','#9eafdf'],220);
function terrain(){
 for(let {ridge,colors:pal} of ranges){
  let prev;
  for(let {p,q,r,s,u,c:noiseValue} of ridge){
   let a=xy(p),b=xy(q),d=xy(r),e=xy(s);
   if(prev&&((a[0]>-245&&prev.a[0]<1830)||a[2]<0)){
    let lit=-(p.y-prev.p.y)/(p.x-prev.p.x)+.21*noise(u*.93)+noiseValue*.18;
    let j=lit<-.102?2:lit<.055?3:lit<.17?1:0;
    if(Math.min(prev.a[1],a[1],b[1])<916){
     fill([[prev.a[0]-1,prev.a[1]],a,[a[0]+1,1040],[prev.a[0]-1,1040]],pal[0]);
     fill([prev.a,a,b,prev.b],pal[j]);
     fill([prev.b,b,d,prev.d],pal[lit<.01?1:0]);
     if(j==2)fill([prev.a,b,noiseValue<.65?prev.d:d],pal[3]);
     if(noiseValue>.59)fill([prev.a,b,a],pal[Math.max(0,j-1)]);
     if(noiseValue>.52)fill([prev.d,d,e,prev.e],pal[1]);
     stroke([prev.a,a],pal[2],1.22)
    }
   }
   prev={a,b,d,e,p}
  }
 }
 // Terraced quarry in the lower field.
 for(let i=0;i<5;i++){
  let radius=39-i*3.77,y=-1.97-i*.72,top=[],foot=[],road=[],rim=[],back=[];
  for(let j=0;j<=145;j++){
   let a=-1.035+j*.015,z=-(-2+radius*Math.cos(a)),x=16+radius*Math.sin(a);
   if(z>-9)continue;
   const pt=(dr,dy)=>xy(V(x+dr*Math.sin(a),y+dy,z-dr*Math.cos(a)));
   top.push(pt(0,0));foot.push(pt(-.37,-.735));rim.push(pt(-.13,-.035));road.push(pt(.55,.002));back.push(pt(3.32,0));
  }
  if(top.length<2||Math.min(...top.map(p=>p[1]))>927)continue;
  if(i===0)fill([...top,[2200,1090],[-1000,1090]],'#6377ae');
  fill([...top,...back.reverse()],i%2?'#929ed3':'#8999cf');
  fill([...top,...foot.slice().reverse()],'#435c99');
  for(let j=1;j<foot.length;j++)if(j%9<3||j%17===5)
   fill([top[j-1],top[j],foot[j],foot[j-1]],j%9===0?'#506ba8':'#495f9c');
  stroke(back,'#7b90c8',1.86);stroke(top,'#c5cdef',1.47);stroke(road,'#b3bfef',1.13);stroke(rim,'#7489c1',.79)
 }
}
// Mist is projected on several planes beyond the ore pit.
const wisps=Array.from({length:38},(_,j)=>{
 let z=rand(64,154),x=rand(-.82,.98)*z,h=rand(.029,.168)*z,len=rand(.045,.387)*z;
 let verts=[];for(let i=0;i<=38;i++){
  const u=i/38,w=Math.sin(Math.PI*u);
  verts.push(V(x+len*u,h+len*(.021*w*(.66+noise(6*u+j))+.045*u),-z))
 }
 verts.push(V(x+len*.32,h+.007*len,-z));return [verts,rand(.021,.128)]
});
function clouds(t){
 for(let [v,alpha] of wisps){
  let points=v.map(p=>xy(V(p.x+.09*t,p.y,p.z)));
  if(points[0][1]<950)fill(points,'rgba(178,208,255,'+alpha+')')
 }
}
function onShip(p,m){return p.applyQuaternion(m.q).add(m.p)}
function trail(t,m,fire){
 if(!fire)return;
 const nose=direction(t+.088),power=.85+.55*ease(.65,1.82,t),flick=.99+.016*Math.sin(t*31)+.017*Math.cos(t*43);
 c.globalCompositeOperation='lighter';
 for(let side of [-1,1]){
  let mouth=onShip(V(-5.015,.02,.684*side),m),[x,y]=xy(mouth);
  let facing=sat(mouth.clone().sub(cam.position).normalize().dot(nose));
  let R=704/mouth.distanceTo(cam.position);
  let a=xy(mouth.clone().addScaledVector(nose,-1)),theta=Math.atan2(a[1]-y,a[0]-x);
  const strength=.65+.35*ease(.05,.3,facing);
  const samples=[];
  for(let i=0;i<=110;i++){
   let age=i*.022,lag=t-age,p=pose(lag),e=onShip(V(-5,.02,.684*side*(1-.89*ease(.12,1.45,age))),p);
   // The two wakes keep the position of each nozzle at emission. Drift increases with age.
   e.addScaledVector(direction(lag+.088),-(1-Math.exp(-age*4))*2.5);
   e.y+=age*(.053+.046*Math.sin(4.5*lag+side));e.x+=age*.43;
   const [u,v]=xy(e);samples.push([u,v,age,Math.min(1.92,24/e.distanceTo(cam.position))])
  }
  let ribbon=(w,pal,opa)=>{
   let l=[],r=[];
   for(let i=0;i<samples.length;i++){
    let [x,y,h,z]=samples[i],p=samples[Math.max(i-1,0)],q=samples[Math.min(i+1,samples.length-1)];
    let a=Math.atan2(q[1]-p[1],q[0]-p[0]),b=w*(.92+.9*h)*z*(.92+.08*Math.sin(t*8-h*8+side));
    l.push([x-Math.sin(a)*b,y+Math.cos(a)*b]);r.push([x+Math.sin(a)*b,y-Math.cos(a)*b])
   }
   let last=samples[samples.length-1];
   const g=grad(x,y,last[0],last[1],[[0,'rgba('+pal+','+opa+')'],[.23,'rgba('+pal+','+opa*.64+')'],[.78,'rgba('+pal+','+opa*.18+')'],[1,'rgba('+pal+',0)']]);
   fill([...l,...r.reverse()],g)
  };
  c.globalAlpha=.82*strength;
  ribbon(9.6,'89,145,247',.059);ribbon(4.8,'114,167,250',.109);ribbon(1.8,'161,196,255',.25);ribbon(.88,'224,218,242',.22);
  const flash=.95*ease(1.29,1.99,t)*(1-ease(2.01,2.87,t));
  halo(x,y,R*.195,'255,182,102',.43*flash,9.2,-.027);
  halo(x,y,R*3.5,'255,145,85',.41*flash,1.22,theta);
  const len=Math.max(.24,Math.sqrt(1-facing*facing))*R*5.1*power*flick;
  let plume=(s,b,color,alpha)=>{
   c.save();c.translate(x,y);c.rotate(theta);
   let g=grad(0,0,s*len,0,[[0,'rgba('+color+','+alpha+')'],[.24,'rgba('+color+','+alpha*.68+')'],[1,'rgba('+color+',0)']]);
   c.fillStyle=g;c.beginPath();c.moveTo(-R*.11,R*b);c.quadraticCurveTo(len*s*.49,b*R*.38,len*s,0);
   c.quadraticCurveTo(len*s*.44,-R*b*.28,-R*.11,-R*b);c.fill();c.restore()
  };
  plume(1.41,.87,'169,197,255',.119);plume(.88,.61,'245,171,118',.29);plume(.54,.44,'255,223,157',.55);
  halo(x,y,R*2.62,'254,128,48',.59*power,1.4,theta);
  halo(x,y,R*.94,'255,181,91',.87,1.5,theta);
  halo(x,y,R*.47,'255,239,193',1);
  c.globalAlpha=1
 }
 c.globalCompositeOperation='source-over'
}
function finish(){
 const v=c.createRadialGradient(830,420,318,820,410,990);
 v.addColorStop(0,'rgba(7,11,38,0)');v.addColorStop(1,'rgba(7,9,33,.256)');c.fillStyle=v;c.fillRect(0,0,U,D)
}
export function render(seconds,fire=true){
 const t=timeAt(seconds),m=pose(t);operate(cam,t);ship.position.copy(m.p);ship.quaternion.copy(m.q);
 PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const dist=m.p.distanceTo(cam.position);
 setLight(1+.2*ease(.55,1.5,t),.42*ease(20,124,dist),fire);
 engine.render(scene,cam);
 c.setTransform(W/U,0,0,H/D,0,0);sky(t);clouds(t);terrain();
 c.drawImage(engine.domElement,0,0,U,D);trail(t,m,fire);
 if(fire){
 c.globalCompositeOperation='screen';
 for(let s of [1,-1]){
 const [a,b]=xy(onShip(V(-3.42,1.505*s,.626),m));
 halo(a,b,323/dist,'255,158,58',.36*(1-ease(1.35,2.05,t)),1.65,-.38)
 }
 c.globalCompositeOperation='source-over'}
 finish();
 const center=xy(m.p),nose=xy(onShip(V(5,0,0),m)),stern=xy(onShip(V(-5,0,0),m));
 $('dist').textContent=dist.toFixed(1)
 $('angle').textContent=(direction(t+.088).angleTo(m.p.clone().sub(cam.position))/rad).toFixed(1)+'°'
 $('bank').textContent=bank(t).toFixed(1)+'°'
 return {seconds,dist,bank:bank(t),angle:direction(t+.088).angleTo(m.p.clone().sub(cam.position))/rad,scale:ship.scale.toArray(),center,nose,stern}
}
window.frame=render;window.ready=true;
const en=args.get('lang')==='en';let t0=0,playing=!args.has('capture'),last=0,fire=true;
function loop(ms){
 if(playing)t0=((ms-last)*.001+t0)%duration;
 last=ms;if(playing){render(t0,fire);$('seek').value=t0;$('clock').textContent=t0.toFixed(2)+' s'}
 requestAnimationFrame(loop)
}
$('seek').oninput=()=>{playing=false;t0=+$('seek').value;render(t0,fire);$('clock').textContent=t0.toFixed(2)+' s';$('toggle').textContent=en?'Play':'播放'};
$('toggle').onclick=()=>{playing=!playing;$('toggle').textContent=playing?(en?'Pause':'暂停'):(en?'Play':'播放')};
$('plume').onchange=()=>{fire=$('plume').checked;render(t0,fire)};
if(!args.has('capture')){render(0);last=performance.now();requestAnimationFrame(loop)}
document.addEventListener('keydown',ev=>{
 if(ev.key===' '){ev.preventDefault();$('toggle').click()}
 if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
  ev.preventDefault(); const n=Math.max(0,Math.min(95,Math.round(t0*24)+(ev.key==='ArrowLeft'?-1:1)));
  $('seek').value=n/24;$('seek').oninput()
 }
});
