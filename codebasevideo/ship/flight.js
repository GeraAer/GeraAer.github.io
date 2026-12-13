// EV · S01 / 11    World units are in tenths of a ship length. Time in seconds.
import * as T from './vendor/three.module.min.js';
export const V=(...args)=>new T.Vector3(...args), rad=Math.PI/180;
export const sat=t=>Math.max(0,Math.min(t,1));
export function ease(a,b,t){let u=sat((t-a)/(b-a));return u*u*(3-2*u)}
export const duration=4, fov=32;
const up=V(0,1,0);
export function direction(t){
 const h=rad*(13+39*ease(.26,2.55,t)-6*ease(2.6,4,t));
 const p=rad*(19+6*ease(.1,1.55,t)+21.5*ease(1.6,3.95,t));
 return V(Math.cos(h)*Math.cos(p),Math.sin(p),-Math.sin(h)*Math.cos(p))
}
export function speed(t){return 10+4*ease(.4,1.9,t)+48*ease(1.4,3.9,t)}
export function bank(t){return -4-26*ease(.04,1.19,t)+35*ease(1.19,2.83,t)-8*ease(2.83,4.31,t)}
// Integrate in world space. Sample the identical path for moving emitters and camera tests.
const dt=1/480, points=[V(-4.6,1.8,-16.2)];
for(let i=1;i<=5/dt;i++){
 const s=(i-.5)*dt;points.push(points[i-1].clone().addScaledVector(direction(s),dt*speed(s)));
}
export function position(t){
 if(t<=0)return points[0].clone().addScaledVector(direction(0),t*speed(0));
 const i=Math.floor(t/dt);
 return points[i].clone().lerp(points[i+1],t/dt-i)
}
export function pose(t){
 const front=direction(t+.088), side=front.clone().cross(up).normalize(), roof=side.clone().cross(front);
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(front,roof,side));
 q.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),rad*bank(t)));
 return {p:position(t),q}
}
function brake(t,a,b){
 // integrated constant velocity, coming smoothly to rest over [a,b]
 return t-(Math.max(t-a,0)**2-Math.max(t-b,0)**2)/(2*(b-a))
}
export function operate(cam,t){
 const x=2.1*brake(t,1.85,3.7)+2.8*ease(.45,2.8,t);
 const yaw=-6+8*brake(t,1.35,2.65)+1.3*ease(.25,1.45,t);
 const pitch=8.4+1.7*brake(t,1.8,2.8)+7.32*ease(.06,1.92,t);
 const roll=-.6-1.55*ease(.42,1.66,t)+2.35*ease(1.66,3.48,t);
 cam.position.set(x,.24*brake(t,2.1,3.9),-.25*t);
 cam.rotation.set(pitch*rad,-yaw*rad,roll*rad,'YXZ');cam.updateMatrixWorld(true)
}
export const timeAt=seconds=>.155+1.012*seconds;
