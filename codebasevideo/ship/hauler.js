// Hull cross sections, cargo sockets, engine bells & runner fairings. +X points to the bow.
import * as T from './vendor/three.module.min.js';
import {V,rad} from './flight.js';
const ship=new T.Group();ship.name='ORBITAL   /   ore hauler';
const uniforms={burn:{value:1},distanceFade:{value:0}};
const palette={
 white:'#e3e2fa', bright:'#f9f3ff',grey:'#b6bcde',shade:'#989ec2',rim:'#727da6',trench:'#3b4669',
 band:'#395798',deep:'#262f52',dark:'#151a38',yellow:'#ffba65',latch:'#7e8db3',glow:'#ffcf79',ice:'#bfeaff',lit:'#fffbd8',window:'#202039'
};
let mats={};
const ink=new T.LineBasicMaterial({color:0x242747,transparent:true,opacity:.65,depthWrite:false});
const lightInk=new T.LineBasicMaterial({color:0x353862,transparent:true,opacity:.37,depthWrite:false});
function material(key) {
 if(mats[key])return mats[key];
 const col=new T.Color(palette[key]||key).convertLinearToSRGB();
 return mats[key]=new T.ShaderMaterial({uniforms:{...uniforms,base:{value:col},lamp:{value:{glow:1,lit:2,ice:1,window:0}[key]||0}},
 side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,
 vertexShader:`
 varying vec3 n,p;
 void main(){n=mat3(modelMatrix)*normal;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:`
 varying vec3 n,p;
 uniform vec3 base;
 uniform float lamp,burn,distanceFade;
 void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-p);
 if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(vec3(-.32,.92,.19));
 float d=dot(N,L),f=1.-clamp(dot(N,V),0.,1.);
 float light=.055+.21*smoothstep(-.48,.6,d)+.235*smoothstep(-.074,.048,d)+.184*smoothstep(.38,.56,d)+.225*smoothstep(.64,1.,d);
 vec3 dark=base*vec3(.385,.447,.62)+vec3(.026,.038,.084);
 vec3 color=mix(dark,base*vec3(1.076,1.04,1.025),light);
 float spec=dot(N,normalize(V+normalize(vec3(.38,.75,-.51))));
 color+=vec3(.099,.125,.17)*(smoothstep(.92,.965,spec)+.58*smoothstep(.976,.99,spec));
 color+=vec3(.20,.245,.31)*(smoothstep(.79,.86,f)*smoothstep(-.54,.1,N.y)+.23*pow(f,3.));
 color+=vec3(.069,.048,.031)*smoothstep(.15,.82,d);
 float refl=dot(N,normalize(V+normalize(vec3(-.34,.86,-.55))));
 color+=vec3(.12,.155,.20)*smoothstep(.933,.99,refl);
 if(lamp>0.)color=base*(lamp>1.5?burn:1.08);
 gl_FragColor=vec4(mix(color,vec3(.36,.5,.8),distanceFade*(lamp>0.?.27:1.)),1.);
 }`});
}
function mesh(parent,g,key,edge=0){
 if(!g.attributes.normal)g.computeVertexNormals();
 const m=new T.Mesh(g,material(key));parent.add(m);
 if(edge){
  let l=new T.LineSegments(new T.EdgesGeometry(g,typeof edge==='number'?edge:35),edge==='fine'?lightInk:ink);l.renderOrder=1;m.add(l)
 }
 return m
}
function group(x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);ship.add(g);return g}
function block(p,k,x,y,z,dx,dy,dz,edge=0){
 let m=mesh(p,new T.BoxGeometry(dx,dy,dz),k,edge);m.position.set(x,y,z);return m
}
function poly(p,k,verts,faces,edge=0){
 let g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));
 g.setIndex(faces);g=g.toNonIndexed();g.computeVertexNormals();return mesh(p,g,k,edge)
}
// All rings are lofted, so side faces genuinely turn away and occlude one another.
function loft(p,k,rings,edge,section){
 let vs=[],fs=[],n=section.length;
 for(let i=0;i<rings.length;i++){
  let [x,ry,rz,cy=0,cz=0]=rings[i];
  for(let j=0;j<n;j++){
   let [u,v]=section[j];vs.push([x,cy+u*ry,cz+v*rz]);
   let a=i*n+j,b=i*n+(j+1)%n;
   if(i)fs.push(a-n,b-n,b,b,a,a-n)
  }
 }
 let end=vs.length-n;
 for(let j=1;j<n-1;j++)fs.push(0,j+1,j,end,end+j,end+j+1);
 return poly(p,k,vs,fs,edge)
}
const oct=[[1,.48],[.87,.78],[.55,1],[-.5,1],[-.86,.77],[-1,.46],[-1,-.46],[-.86,-.77],[-.5,-1],[.55,-1],[.87,-.78],[1,-.48]];
const ellipse=n=>Array.from({length:n},(_,j)=>[Math.cos(2*Math.PI*j/n),Math.sin(2*Math.PI*j/n)]);
function panel(p,k,x,y,z,w,h,depth,b=.045,edge=0){
 const path=new T.Shape(),a=w/2,c=h/2,d=Math.min(b,a*.9,c*.9);
 path.moveTo(-a+d,c);path.lineTo(a-d,c);path.lineTo(a,c-d);path.lineTo(a,-c+d);path.lineTo(a-d,-c);path.lineTo(-a+d,-c);path.lineTo(-a,-c+d);path.lineTo(-a,c-d);path.closePath();
 let g=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false});let m=mesh(p,g,k,edge);m.position.set(x,y,z);return m
}
function ring(p,k,x,z,spec,edge=0,y=.02){
 const rings=spec.map(([o,r])=>[x+o,r,r,y,z]);return loft(p,k,rings,edge,ellipse(32))
}
const main=(k,r,e=42)=>loft(ship,k,r,e,oct);
main('grey',[[-4.42,.92,1.25],[-4.23,1.12,1.45],[-3.4,1.27,1.51],[-1.8,1.32,1.48]]);
main('trench',[[-4.48,.9,1.2],[-4.44,.98,1.31],[-4.24,1.065,1.39]],44);
main('band',[[-2.23,1.335,1.52],[-2.17,1.37,1.54],[-1.50,1.37,1.52],[-1.37,1.32,1.47]]);
main('deep',[[-1.53,1.34,1.505],[-1.30,1.335,1.49]]);
main('white',[[-1.395,1.29,1.405],[-1.27,1.355,1.47],[2.94,1.355,1.47],[3.44,1.28,1.40],[4.28,1.08,1.15,.062],[4.72,.81,.90,.104],[4.94,.56,.68,.15]]);
main('window',[[3.46,.22,1.28,.41],[4.36,.191,1.17,.4],[4.84,.17,.93,.4],[5.01,.164,.67,.4]],55);
main('glow',[[4.11,.058,1.20,.39],[4.37,.057,1.18,.39],[4.85,.049,.94,.39],[5.032,.05,.654,.39]],0);
main('bright',[[3.37,.21,1.07,.956],[4.09,.245,1.22,.863],[4.67,.164,.99,.773],[4.985,.055,.697,.63]],50);
main('shade',[[3.2,.17,.61,-1.084],[3.51,.14,.65,-1.141],[4.4,.117,.49,-.857],[4.6,.09,.36,-.69]],55);
block(ship,'trench',.68,-1.365,0,3.76,.05,.76,35);
for(let k=0;k<3;k++)block(ship,'shade',-.59+k*1.21,-1.436,0,1.139,.037,.55,40);
block(ship,'grey',.64,-1.404,0,3.6,.055,.58);
block(ship,'bright',.7,1.363,0,3.5,.042,.74,40);
for(let s of [-1,1]){
 let side=group();if(s<0)side.rotation.x=Math.PI; // rotate paired door plane, preserve vertical via local sign below
 for(let x of [-.22,1.83]){
   panel(side,'trench',x,0,1.469,1.94,1.348,.029,.26,48);
   panel(side,'grey',x,.026*s,1.502,1.86,1.26,.066,.233,42);
   panel(side,'#c8cbe5',x,.03*s,1.571,1.795,1.198,.01,.217);
   panel(side,'rim',x,.54*s,1.587,.62,.115,.022,.04);
   panel(side,'trench',x,.567*s,1.611,.54,.041,.009,.012);
   panel(side,'latch',x,-.598*s,1.584,.34,.248,.037,.028,38);
   block(side,'grey',x,-.547*s,1.627,.295,.065,.025);
   block(side,'shade',x,-.702*s,1.609,.31,.073,.027);
   for(let i=0;i<2;i++)block(side,'rim',x-.601+i*1.202,-.492*s,1.586,.053,.018,.01);
   let tab=block(side,'yellow',x,.831*s,1.402,.76,.32,.022);tab.rotation.x=-.572*s;
   block(side,'yellow',x,.687*s,1.482,.76,.089,.029);
   let trim=block(side,'bright',x,1.219*s,.951,1.82,.022,.437);trim.rotation.x=.374*s;
 }
 panel(side,'rim',3.105,0,1.453,.038,1.11,.012,.012);
 for(let i=0;i<4;i++)panel(side,'trench',-3.09+i*.132,-.049*s,1.524,.058,.45,.021,.018);
 // Dorsal and ventral runner fairings
 let brace=group();brace.rotation.x=s*Math.PI/2;
 const z=1.45;
 let fairing=[[-4.63,.052,.054,0,z],[-4.52,.173,.17,0,z],[-4.13,.39,.333,0,z],[-3.56,.56,.455,0,z],[-2.66,.59,.484,0,z],[-1.9,.53,.4,0,z],[-1.46,.35,.294,0,z],[-1.19,.075,.082,0,z]];
 loft(brace,'white',fairing,43,ellipse(14));
 loft(brace,'grey',[[-3.856,.482,.421,0,z],[-3.81,.489,.428,0,z]],0,ellipse(14));
 for(let f of [-1,1]){
   let wing=group();wing.position.set(-3.42,-s*1.505,.57*f);wing.rotation.x=.158*s*f;
   block(wing,'trench',0,0,0,.663,.164,.06,45);
   block(wing,'glow',0,.001,f*.032,.507,.083,.034);
 }
 panel(side,'latch',-3.12,0,1.523,1.48,1.013,.023,.21,44);
 panel(side,'#a5accd',-3.12,0,1.549,1.406,.961,.014,.205);
 for(let i=0;i<4;i++)panel(side,'trench',-3.44+i*.143,-.024*s,1.569,.061,.384,.025,.015);
 block(side,'grey',-2.677,.21*s,1.58,.164,.046,.016);
 panel(side,'trench',3.7,.267*s,1.335,.39,.086,.023,.012).rotation.y=.267;
  for(let x of [.63,3.85]){
  const top=x>3?-.88:-1.135;
  let lamp=block(ship,'trench',x,top,s*(x>3?.867:1.144),.86,.064,.192,30);lamp.rotation.x=s*.77;
  let glass=block(ship,'glow',x,top-.039,s*(x>3?.901:1.177),.675,.033,.099);glass.rotation.x=lamp.rotation.x
 }
 const nozzle=group(0,0,0),c=.684*s;
 ring(nozzle,'deep',-4.0,c,[[-.37,.69],[-.56,.681],[-.7,.655]],38);
 ring(nozzle,'rim',-4.0,c,[[-.52,.688],[-.57,.686]],0);
 ring(nozzle,'shade',-4,c,[[-.6,.648],[-.89,.586]],42);
 for(let j=0;j<16;j++){
  let a=j*Math.PI/8,b=block(ship,'trench',-4.779,.02+.614*Math.cos(a),c+.614*Math.sin(a),.253,.019,.023);
  b.rotation.x=a;b.rotateZ(.207);
 }
 ring(nozzle,'deep',-4,c,[[-.837,.608],[-.949,.59],[-.98,.545]],38);
 ring(nozzle,'yellow',-4,c,[[-.977,.513],[-.991,.484]]);
 ring(nozzle,'lit',-4,c,[[-.992,.436],[-1.004,.394]]);
}
export function model(){return ship}
export function setLight(power,haze,fire){
 uniforms.burn.value=fire?power:.45;uniforms.distanceFade.value=haze;
 ink.opacity=.68*(1-haze*1.52);lightInk.opacity=.35*(1-haze*1.52);
}
