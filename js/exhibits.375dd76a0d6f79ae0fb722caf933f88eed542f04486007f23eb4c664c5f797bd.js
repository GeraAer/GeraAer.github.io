(() => {
  const zh = document.documentElement.lang.startsWith("zh");
  const turn = Math.PI*2, {sin, cos} = Math;
  const rnd = i => { const n=sin(i*127.1+32.42)*48152.83; return n-Math.floor(n); };
  const dot = (g,x,y,r,color,a=1) => {
    g.fillStyle=color; g.globalAlpha=a; g.beginPath(); g.arc(x,y,r,0,turn); g.fill();
  };
  const line = (g,x,y,X,Y,color,a=1,weight=1) => {
    g.beginPath(); g.moveTo(x,y); g.lineTo(X,Y); g.lineWidth=weight; g.globalAlpha=a; g.strokeStyle=color; g.stroke();
  };
  function shine(g,x,y,r,tint,a) {
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,tint); glow.addColorStop(1,"transparent");
    g.globalAlpha=a; g.fillStyle=glow; g.fillRect(x-r,y-r,r*2,r*2);
  }
  function glint(g,x,y,r,color,a) {
    g.beginPath();
    for (let i=0;i<8;i++) {
      const angle=i*turn/8, size=i%2?r*.25:r;
      g.lineTo(x+size*cos(angle),y+size*sin(angle));
    }
    g.closePath(); g.fillStyle=color; g.globalAlpha=a; g.fill();
  }
  function ring(g,r,angle,start,end,a,color,dashes=[]) {
    g.strokeStyle=color; g.globalAlpha=a; g.lineWidth=.9; g.beginPath(); g.setLineDash(dashes);
    g.arc(0,0,r,start+angle,end+angle); g.stroke(); g.setLineDash([]);
  }
  function center(g,w,h) {
    g.save(); g.translate(w/2,h/2);
    const scale=Math.min(w/640,h/480);
    g.scale(scale,scale);
  }

  function helix({ctx:g,width:w,height:h,time:t,drift:d}) {
    center(g,w,h);
    const mint="#6effd9", gold="#ffcc64";
    g.globalCompositeOperation="lighter";
    shine(g,-8,4,220,"#008678",.24);
    ring(g,198,.08*t,0,turn,.32,mint,[1,5]);
    ring(g,173,-.21*t,0,3.15,.18,mint);
    ring(g,151,.14*t,1.3,5.9,.22,mint);
    for(let i=0;i<64;i++){
      let a=turn*i/64+.07*t;
      line(g,cos(a)*198,sin(a)*198,cos(a)*(i%8?201:211),sin(a)*(i%8?201:211),mint,i%8?.28:.72);
    }
    g.rotate(-.54+.12*d);
    for(let i=0;i<600;i++) {
      const a=turn*rnd(i)+t*(rnd(i+6)-.5)*.35;
      const r=135+rnd(i+43)*157+10*sin(t+i);
      const size=rnd(i+984);
      const x=cos(a)*r, y=sin(a)*r;
      const color=size<.34?gold:mint;
      dot(g,x,y,.35+size*1.44,color,.18+.45*rnd(i+296));
      if(i%39===0) { shine(g,x,y,13,color,.18); glint(g,x,y,4,color,.85); }
    }
    const position = (u,side) => {
      const angle=u*turn*1.5 + t*.62 + d*1.75 + side*Math.PI;
      const m=1-.21*Math.pow(Math.abs(2*u-1),3);
      return [u*554-277, sin(angle)*85*m+sin(3*u+t*.38)*10, .5+.5*cos(angle)];
    };
    for (let i=0;i<37;i++) {
      const u=(i+.5)/37;
      const [x,y]=position(u,0), [,end]=position(u,1);
      line(g,x,y,x,end,mint,.23,.84);
      for(let j=1;j<11;j++) dot(g,x,y+(end-y)*j/11,1.12,j<=5?mint:gold,.55);
    }
    for (let side=0;side<2;side++) {
      const color=side?gold:mint;
      for(let i=0;i<=104;i++) {
        const [x,y,z]=position(i/104,side);
        const rad=1.4+z*2.4;
        dot(g,x,y,rad,color,.4+.53*z);
        if(i%4===0)shine(g,x,y,14,color,.13+.13*z);
        for(let j=0;j<7;j++) {
          const a=(i*7+j);
          dot(g,x+(rnd(a+390)-.5)*12,y+(rnd(a+37)-.5)*(18+5*cos(t*2+i*.3)),rnd(a)*1.7+.4,color,.18+z*.47);
        }
      }
    }
    g.restore();
  }

  function solar({ctx:g,width:w,height:h,time:t,drift:d}) {
    center(g,w,h);
    g.globalCompositeOperation="lighter";
    for (let i=0;i<220;i++) {
      const x=rnd(i)*630-315,y=rnd(i+583)*466-233;
      const tone=i%4?"#bcddff":"#ffe6aa";
      const a=.5+.32*sin(t*1.4+i);
      if(i%14===0) glint(g,x,y,3.2+rnd(i+5)*3,tone,a);
      else dot(g,x,y,.6+1.21*rnd(i+63),tone,a);
    }
    g.translate(20*d,4*sin(t));
    const tracks=[
      [95,.63,-.32,.58,2.86,"#97ede6",13],
      [151,.69,.48,-.28,.36,"#f4a2cc",20],
      [223,.58,-.47,.20,5.8,"#a5cbff",24],
      [267,.74,-.27,-.13,3.4,"#f0db98",10]
    ];
    tracks.forEach(([r,k,angle,v,phase,color,size])=>{
      g.save(); g.rotate(angle+d*.25);
      const theta=t*v+phase;
      g.globalAlpha=.44; g.lineWidth=1; g.strokeStyle=color; g.beginPath(); g.ellipse(0,0,r,r*k,0,0,turn); g.stroke();
      for(let j=0;j<64;j++) {
        const a=theta-Math.sign(v)*j*.022;
        dot(g,r*cos(a),k*r*sin(a),Math.max(.5,2-j*.029),color,.72-j*.011);
      }
      g.translate(r*cos(theta),k*r*sin(theta)); g.rotate(-angle-d*.25);
      shine(g,0,0,size*2.45,color,.35);
      dot(g,0,0,size,color);
      g.globalCompositeOperation="source-over";
      for(const x of [-1,1]) dot(g,x*size*.34,-.06*size,size*.11,"#252541");
      if (size>=20) {
        g.rotate(-.33); g.beginPath(); g.ellipse(0,0,size*1.64,size*.56,0,0,Math.PI);
        g.strokeStyle="#fff6e7";g.globalAlpha=.76;g.lineWidth=2;g.stroke();
      }
      g.restore();
    });
    shine(g,0,0,130,"#ffae45",.44);
    g.globalCompositeOperation="source-over";
    g.beginPath();
    for(let i=0;i<32;i++) {
      const a=turn*i/32+t*.13, r=i%2===0?61+sin(i*4+t)*5:46;
      g.lineTo(r*cos(a),r*sin(a));
    }
    g.fillStyle="#ffc062"; g.globalAlpha=1; g.fill();
    dot(g,0,0,46,"#ffdc8a"); dot(g,-3,-4,40,"#ffe698");
    for(const side of [-1,1]) {
      dot(g,side*22,6,6,"#ffa788",.8);
      if(t%4.9>4.73) line(g,side*14-4,-4,side*14+4,-4,"#5a3b28",1,3);
      else dot(g,side*14+d*5,-4,3.7,"#5a3b28");
    }
    g.strokeStyle="#854424";g.lineWidth=2.5;g.beginPath();g.arc(0,3,6,.1*Math.PI,.9*Math.PI);g.stroke();
    g.restore();
  }

  function islands({ctx:g,width:w,height:h,time:t,drift:d}) {
    center(g,w,h);
    for(let i=0;i<3;i++){
      const x=(i===1?1:-1)*(180+cos(i*2)*55)+d*(i+1)*14;
      const y=i===0?-106:i===1?-57:41;
      g.save(); g.translate(x+sin(t*.3+i)*24,y+i*5);
      for(const [xx,yy,r] of [[-32,5,20],[0,-6,30],[32,4,21]]) dot(g,xx,yy,r,"#fff8f2",.84);
      g.fillStyle="#fff8f2"; g.fillRect(-32,4,64,21); g.restore();
    }
    g.translate(0,94+sin(t*.83)*6);
    g.globalAlpha=1;
    for(let i=20;i>=0;i--){
      g.fillStyle=i>4?(i%4?"#cb8e79":"#ac776b"):i?"#76ae87":"#a3cf8e";
      g.beginPath();g.ellipse(0,i*3,187-i*4.8,66-i*1.8,0,0,turn);g.fill();
    }
    // A stitched lane winds between the sugar trees and the castle door.
    g.lineCap="round";
    for (const [color,width] of [["#8eae74",27],["#ffe7b4",22],["#fff9e3",1.6]]) {
      g.strokeStyle=color;g.lineWidth=width;
      if(width<2)g.setLineDash([3,5]);
      g.beginPath(); g.moveTo(-50,54);g.bezierCurveTo(-68,23,75,39,0,-6);g.stroke();
      g.setLineDash([]);
    }
    for(let i=0;i<40;i++){
      const a=turn*i/40, x=cos(a)*166,y=sin(a)*51;
      if(i%4===0 || Math.abs(x)<56)continue;
      const r=4+rnd(i)*8;
      line(g,x,y,x,y-r-5,"#795e41",1,3);
      dot(g,x,y-r-6,r,i%3?"#4e936e":"#bc6380");
      dot(g,x-3,y-r-10,r*.8,i%3?"#71bb70":"#f1a7ba");
      dot(g,x-5,y-r-12,1.8,"#fff8da",.75);
    }
    for(let i=0;i<18;i++) {
      const x=(rnd(i)*55+198)*(i%2?1:-1),y=-110+rnd(i+498)*212;
      glint(g,x,y,4+Math.sin(t+i)*2,i%3?"#fff8d2":"#f8bd8b",.6+.33*sin(t*1.4+i));
    }
    for (let i=0;i<4;i++) {
      const x=sin(t*.48+i+1)*227,y=cos(t*.83+i*2)*34-80;
      const r=3.75+1.5*sin(t*7+i);
      dot(g,x-r,y,r,"#ff84a7");dot(g,x+r,y,r,"#f9ae6d");
      line(g,x,y-1,x,y+5,"#813a5d",1,1.8);
    }
    g.restore();
  }

  function flecks({ctx:g,width:w,height:h,time:t,drift:d},theme) {
    const flower=theme==="blossom", paper=theme==="vellum";
    const count=flower?27:paper?104:72;
    g.save();
    for(let i=0;i<count;i++) {
      const z=rnd(i+482);
      const u=(rnd(i)+(t*(.026+.067*z)))%1;
      const x=(rnd(i+78)*w+d*z*52+Math.sin(t*.72+i)*22);
      const y=h*(flower?u:1-u);
      const a=Math.pow(Math.sin(u*Math.PI),.53)*(.44+.35*sin(i+t));
      if (flower) {
        g.save();g.translate(x,y);g.rotate(i+t*.64);
        g.fillStyle=i%2?"#ffcee7":"#f797c3";g.globalAlpha=a;
        g.beginPath();g.ellipse(0,0,3+6*z,1.2+2*z*Math.abs(sin(i+t)),0,0,turn);g.fill();g.restore();
      } else {
        const color=paper?"#ffe3ac":i%3?"#fc8b59":"#ef344a";
        if(i%7===0) { shine(g,x,y,14,color,a*.33); glint(g,x,y,4,color,a); }
        else dot(g,x,y,.48+1.45*z,color,a);
      }
    }
    g.restore();
  }

  for(const canvas of document.querySelectorAll("canvas[data-art]")) {
    const style=canvas.dataset.art;
    canvas.paintScene = ({ helix, solar, islands })[style] || (stage=>flecks(stage,style));
  }
  document.querySelectorAll('a[href="#design-notes"]').forEach(link => {
    link.addEventListener("click", () => {document.getElementById("design-notes").open=true;});
  });
  if(location.hash==="#design-notes") document.querySelector("details#design-notes")?.setAttribute("open","");
  const appear = new IntersectionObserver(items => items.forEach(({isIntersecting,target})=>{
    if(!isIntersecting) return;
    appear.unobserve(target);
    if (target.getBoundingClientRect().top > innerHeight*.58 && !target.contains(document.activeElement)) target.classList.add("ms-arrive");
  }),{threshold:0});
  document.querySelectorAll(".showcase-gallery figure,.ms-play,.ms-watch,.print-edition,.ruri-cast,.ms-kingdom .xk-assets").forEach(node=>appear.observe(node));

  const views=[...document.querySelectorAll(".showcase-gallery a,.ms-capture a,.ms-print-photo a")];
  if (!window.HTMLDialogElement) return;
  document.querySelectorAll(".ruri-cast img").forEach(img=>{
    const trigger=document.createElement("button");
    trigger.type="button";trigger.className="ms-portray";
    img.replaceWith(trigger); trigger.append(img);
    trigger.setAttribute("aria-label",(zh?"查看大图，":"Open portrait, ")+img.alt);
    views.push(trigger);
  });
  const mural=document.querySelector(".ruri-page .featured-image");
  if (mural) views.forEach((trigger,i)=>{
    const area=document.createElement("button");
    area.type="button"; area.className="ms-cast-window";
    area.style.setProperty("--slot",i);
    area.setAttribute("aria-label",trigger.getAttribute("aria-label"));
    area.setAttribute("aria-haspopup","dialog");
    area.addEventListener("click",()=>show(i));
    mural.append(area);
  });
  if (!views.length) return;
  const viewer=document.createElement("dialog");
  viewer.className="ms-viewer";
  viewer.setAttribute("aria-label",zh?"原图浏览":"Image viewer");
  viewer.innerHTML='<img class="ms-view-photo" alt=""><button class="ms-exit" type="button">×</button><nav><button type="button">←</button><a target="_blank" rel="noopener" aria-live="polite"></a><button type="button">→</button></nav>';
  const [close,prev,next]=viewer.querySelectorAll('button');
  const caption=viewer.querySelector("a"), img=viewer.querySelector("img");
  close.setAttribute("aria-label",zh?"关闭":"Close");
  prev.setAttribute("aria-label",zh?"上一张":"Previous");
  next.setAttribute("aria-label",zh?"下一张":"Next");
  if(views.length===1) {prev.style.display=next.style.display="none";}
  let current=0;
  function show(i){
    current=(i+views.length)%views.length;
    const target=views[current],source=target.querySelector("img");
    img.src=target.href||source.src;img.alt=source.alt;
    const figure=target.closest("figure");
    const label=figure?.querySelector("figcaption strong")?.textContent||figure?.querySelector("figcaption")?.textContent||source.alt;
    caption.textContent=(current+1)+" / "+views.length+"　"+label+" ↗";
    caption.href=img.src;
    if (!viewer.isConnected) document.body.append(viewer);
    if (!viewer.open) viewer.showModal();
  }
  views.forEach((view,i)=>{
    view.setAttribute("aria-haspopup","dialog");
    view.addEventListener("click",e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
      e.preventDefault(); show(i);
    });
  });
  close.onclick=()=>viewer.close();prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
  viewer.onclick=e=>{if(e.target===viewer)viewer.close();};
  viewer.onkeydown=e=>{
    if (e.key==="ArrowLeft"||e.key==="ArrowRight") {
      e.preventDefault(); show(current+(e.key==="ArrowLeft"?-1:1));
    }
  };
  let touch;
  img.addEventListener("touchstart",e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
  img.addEventListener("touchend",e=>{
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)>43&&Math.abs(dx)>1.6*Math.abs(dy))show(current+(dx<0?1:-1));
  },{passive:true});
})();
